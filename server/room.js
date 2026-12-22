// Room logic for online games. Storage is passed in, so it can be tested without a database.
import * as E from './engine.js';
import { encodeHand } from './record.js';

const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ';
const IDLE_MS = 40000;
export class UserError extends Error {}
const bad = (m) => { throw new UserError(m); };

function makeCode() {
  const a = crypto.getRandomValues(new Uint32Array(5));
  return [...a].map((n) => LETTERS[n % LETTERS.length]).join('');
}
function cleanName(n) {
  const s = String(n ?? '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, 14);
  return s || bad('Enter your name first.');
}
const DONE = ['handEnd', 'gameEnd', 'bunched'];
const host = E.hostOf;

async function reply(store, code, room, seat, extra = {}) {
  const seen = await store.seen(code);
  const now = Date.now();
  const idle = room.state.seats.map((s, i) => !!(s && !s.bot && !s.away && i !== seat && now - (seen[i] ?? 0) > IDLE_MS));
  return { v: room.version, code, host: host(room.state), idle, view: E.view(room.state, seat), ...extra };
}

export async function handle(store, b) {
  const op = b?.op;
  if (op === 'create') {
    const name = cleanName(b.name);
    if (!(await store.roomAvailable())) bad('Too many tables are open right now. Try again later.');
    const g = E.newGame(b.opts || {});
    const token = crypto.randomUUID();
    g.seats[0] = { name, token, bot: false, away: false, host: true };
    for (let i = 0; i < 5; i++) {
      const code = makeCode();
      if (await store.insert(code, g)) {
        await store.touch(code, 0);
        return reply(store, code, { version: 1, state: g }, 0, { token });
      }
    }
    bad('Could not open a table. Try again.');
  }

  const code = String(b?.code ?? '').toUpperCase();
  if (!/^[A-Z]{5}$/.test(code)) bad('Table codes are 5 letters.');

  for (let attempt = 0; attempt < 6; attempt++) {
    const room = await store.get(code);
    if (!room) bad('No table has that code.');
    const g = room.state;
    const before = g.phase;
    if (g.phase === 'bid' && !g.dealt) g.dealt = g.hands.map((h) => [...h]); // dealt before recording began

    if (op === 'join') {
      const name = cleanName(b.name);
      if (g.seats.some((s) => s && !s.bot && s.name.toLowerCase() === name.toLowerCase())) bad('Someone at that table already uses that name.');
      // Sit opposite the host first, then beside; mid-game, take over a bot
      const order = [2, 1, 3, 0];
      const seat = g.phase === 'lobby' ? order.find((i) => !g.seats[i]) : order.find((i) => g.seats[i]?.bot && !g.seats[i].keep);
      if (seat === undefined) bad(g.seats.some((s) => s?.keep) ? 'No open seats. The host can open one that a bot has.' : 'That table is full.');
      const token = crypto.randomUUID();
      g.seats[seat] = { name, token, bot: false, away: false, ai: b.ai === true };
      if (g.ready) g.ready[seat] = false;
      if (!(await store.save(code, room.version, g))) continue;
      await store.touch(code, seat);
      return reply(store, code, { version: room.version + 1, state: g }, seat, { token });
    }

    const token = typeof b.token === 'string' ? b.token : '';
    let seat = token ? g.seats.findIndex((s) => s && s.token === token) : -1;
    if (seat < 0) bad('You are not seated at this table.');

    if (op === 'view') {
      await store.touch(code, seat);
      return reply(store, code, room, seat);
    }

    let gone = false;
    if (op === 'tick') {
      if (b.v !== room.version || !E.tick(g)) return reply(store, code, room, seat);
    } else if (op === 'act') {
      if (g.phase === 'lobby') bad('The game has not started.');
      if (g.seats[seat].away) g.seats[seat].away = false;
      try { E.apply(g, seat, b.action || {}); } catch (e) { bad(e.message); }
    } else if (op === 'sit') {
      if (g.phase !== 'lobby') bad('Seats are fixed once the game starts.');
      if (![0, 1, 2, 3].includes(b.seat) || g.seats[b.seat]) bad('That seat is taken.');
      g.seats[b.seat] = g.seats[seat]; g.seats[seat] = null;
      seat = b.seat;
      await store.touch(code, seat);
    } else if (op === 'swap') { // the host arranges the table before the start; empty seats and bots can move too
      if (g.phase !== 'lobby') bad('Seats are fixed once the game starts.');
      if (seat !== host(g)) bad('Only the host can move people.');
      const { a, b: c } = b;
      if (![a, c].every((x) => [0, 1, 2, 3].includes(x)) || a === c) bad('Pick two seats.');
      g.seats[seat].host = true;
      [g.seats[a], g.seats[c]] = [g.seats[c], g.seats[a]];
      if (seat === a || seat === c) seat = a + c - seat;
      for (const x of [a, c]) if (g.seats[x] && !g.seats[x].bot) await store.touch(code, x);
    } else if (op === 'bot') { // the host keeps a seat for a bot, or opens it to people
      if (seat !== host(g)) bad('Only the host can choose the bots.');
      const t = [0, 1, 2, 3].includes(b.seat) ? g.seats[b.seat] : bad('Pick a seat.');
      if (t && !t.bot) bad(`${t.name} is in that seat.`);
      if (t && g.phase !== 'lobby') t.keep = b.on === true;
      else if (g.phase === 'lobby' && !!t !== (b.on === true)) g.seats[b.seat] = t ? null : E.keptBot(g);
      else return reply(store, code, room, seat);
    } else if (op === 'start') {
      if (g.phase !== 'lobby') bad('The game has already started.');
      if (seat !== host(g)) bad('Only the host can start the game.');
      E.startGame(g);
    } else if (op === 'cover') { // let a bot play for someone who has dropped off
      const t = g.seats[b.seat];
      if (!t || t.bot || t.away || b.seat === seat || g.phase === 'lobby') return reply(store, code, room, seat);
      const seen = await store.seen(code);
      if (Date.now() - (seen[b.seat] ?? 0) <= IDLE_MS) bad(`${t.name} is still connected.`);
      t.away = true;
      E.settle(g);
    } else if (op === 'back') {
      if (!g.seats[seat].away) return reply(store, code, room, seat);
      g.seats[seat].away = false;
    } else if (op === 'leave') {
      gone = true;
      if (g.phase === 'lobby') g.seats[seat] = null;
      else { g.seats[seat] = { name: g.seats[seat].name, token: null, bot: true, away: false }; E.settle(g); }
      const h = host(g);
      if (h >= 0) g.seats[h].host = true; // someone else takes over as host, and keeps it
    } else bad('Unknown request.');

    if (gone && !g.seats.some((s) => s && !s.bot)) { await store.remove(code); return { left: true }; }
    if (!(await store.save(code, room.version, g))) continue; // someone else moved first: reload and retry
    // Saved only once per hand, because only one request can win the save above
    if (DONE.includes(g.phase) && !DONE.includes(before)) await store.record(encodeHand(g));
    if (gone) return { left: true };
    return reply(store, code, { version: room.version + 1, state: g }, seat);
  }
  bad('The table is busy. Try again.');
}
