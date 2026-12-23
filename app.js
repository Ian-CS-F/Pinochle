import * as E from './engine.js?v=30';
import { encodeHand } from './record.js?v=30';
import { DECKS, deckName, useDeck, loadDeck, faceSvg, backSvg, worldSvg } from './cards.js?v=30';

/* ---------- connection settings ---------- */
const SOLO = document.documentElement.hasAttribute('data-solo'); // a bots-only copy that never contacts the server
const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
const REF = 'tejqxvipwmiahnsbjgvk';
const API = LOCAL ? '/api' : `https://${REF}.supabase.co/functions/v1/pinochle`;
const KEY = 'sb_publishable_a3-uccVPw5KnBLPXKiHM8A_Q8MDMdBL'; // public by design; it cannot read hands

const $ = (s) => document.querySelector(s);
const app = $('#app'), sheet = $('#sheet'), toastEl = $('#toast');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const mem = {
  get(k) { try { return JSON.parse(localStorage.getItem('pinochle.' + k)); } catch { return null; } },
  set(k, v) { try { v === null ? localStorage.removeItem('pinochle.' + k) : localStorage.setItem('pinochle.' + k, JSON.stringify(v)); } catch { /* private mode */ } },
};
function applyDeck(id) {
  useDeck(id);
  $('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--field').trim());
}
applyDeck(mem.get('deck') || 'norse');
const G = { S: '♠\uFE0E', H: '♥\uFE0E', C: '♣\uFE0E', D: '♦\uFE0E' };
const SN = { S: 'spades', H: 'hearts', C: 'clubs', D: 'diamonds' };
const RN = { A: 'Ace', T: '10', K: 'King', Q: 'Queen', J: 'Jack', 9: '9' };
const red = (s) => (s === 'H' || s === 'D' ? 'r' : '');
const label = (c) => `${RN[c[0]]} of ${SN[c[1]]}`;
const glyph = (s) => `<span class="${red(s)}" role="img" aria-label="${SN[s]}">${G[s]}</span>`;

let toastTimer;
function toast(m) {
  toastEl.textContent = m; toastEl.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('on'), 3200);
}

/* ---------- transports: online table, or solo in this browser ---------- */

async function post(body) {
  let r;
  try {
    r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY }, body: JSON.stringify(body) });
  } catch { throw new Error('Can\'t reach the game server. Check your connection.'); }
  const j = await r.json().catch(() => ({ error: 'The game server had a problem.' }));
  if (!r.ok || j.error) throw Object.assign(new Error(j.error || 'The game server had a problem.'), { status: r.status });
  return j;
}

function online(code, token) {
  let ws, beat, retry, closed = false, ref = 0, live = false;
  const push = (topic, event, payload) => ws.send(JSON.stringify({ topic, event, payload, ref: String(++ref) }));
  function connect() {
    if (closed || LOCAL) return;
    ws = new WebSocket(`wss://${REF}.supabase.co/realtime/v1/websocket?apikey=${KEY}&vsn=1.0.0`);
    ws.onopen = () => {
      push(`realtime:pinochle-${code}`, 'phx_join', { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, postgres_changes: [], private: false } });
      beat = setInterval(() => push('phoenix', 'heartbeat', {}), 25000);
    };
    ws.onmessage = (m) => {
      const d = JSON.parse(m.data);
      if (d.event === 'phx_reply' && d.payload?.status === 'ok' && d.topic !== 'phoenix') live = true;
      if (d.event === 'broadcast' && d.payload?.payload?.v > (cur?.v ?? 0)) refresh();
    };
    ws.onclose = () => { live = false; clearInterval(beat); if (!closed) retry = setTimeout(connect, 3000); };
  }
  connect();
  return {
    kind: 'online', code,
    call: (op, extra) => post({ op, code, token, ...extra }),
    pollMs: () => (LOCAL ? 700 : live ? 12000 : 2500),
    close() { closed = true; clearTimeout(retry); clearInterval(beat); ws?.close(); },
  };
}

// Finished hands from games against bots are sent in without any name, to help train the bots.
// They wait in this browser until the server has them.
const DONE = ['handEnd', 'gameEnd', 'bunched'];
let sending = false;
async function sendHands(hex) {
  if (SOLO) return;
  const q = mem.get('unsent') || [];
  if (hex) { q.push(hex); mem.set('unsent', q.slice(-200)); }
  if (sending || !q.length) return;
  sending = true;
  const batch = q.slice(-200).slice(0, 50);
  try {
    await post({ op: 'record', hands: batch });
    const left = (mem.get('unsent') || []).slice(batch.length);
    mem.set('unsent', left.length ? left : null);
  } catch { /* offline: try again after the next hand */ }
  sending = false;
}

function solo(saved, name, opts) {
  let s = saved;
  if (!s) {
    const g = E.newGame(opts);
    g.seats[0] = { name, token: null, bot: false, away: false };
    E.startGame(g);
    s = { v: 1, g };
  }
  E.onWhy((seat, text, g) => { // reasons behind bot moves, kept for the current hand
    if (!thinking()) return;
    if (s.why?.[0]?.hand !== g.handNo) s.why = [];
    s.why.push({ hand: g.handNo, seat, text });
  });
  const out = () => ({ why: thinking() ? (s.why || []).filter((x) => x.hand === s.g.handNo) : [], v: s.v, host: 0, idle: [], view: JSON.parse(JSON.stringify(E.view(s.g, 0))) });
  return {
    kind: 'solo',
    async call(op, x = {}) {
      if (op === 'leave') { mem.set('solo', null); return { left: true }; }
      const before = s.g.phase;
      if (op === 'act') { E.apply(s.g, 0, x.action); s.v++; } else if (op === 'tick') { if (x.v === s.v && E.tick(s.g)) s.v++; }
      mem.set('solo', s);
      if (DONE.includes(s.g.phase) && !DONE.includes(before)) sendHands(encodeHand(s.g, true));
      return out();
    },
    pollMs: () => 0, close() {},
  };
}

/* ---------- bot thinking: shows why each bot did what it did, in games against bots only ---------- */
const THINK_WORD = 'pine'; // keeps the mode out of casual reach; anyone reading this file can see it
const thinking = () => mem.get('think') === true;
function askThink() {
  openSheet(`<h2>Show bot thinking</h2><p>See why each bot bid, passed or played as it did. It gives away the bots' cards, so it only works in games against bots.</p>
    <form data-form="think"><label class="field">Password<input id="think" type="password" autocomplete="off" autocapitalize="none" spellcheck="false"></label><p id="thinkbad" role="alert"></p><button class="btn main">Turn on</button></form>`);
  $('#think').focus();
}
function setThink(on) {
  mem.set('think', on || null);
  const box = $('.home [data-act=think]'); if (box) box.checked = on;
  if (cur) render();
}
function whyHtml(v) {
  if (tx?.kind !== 'solo' || !thinking()) return '';
  const w = cur.why?.at(-1);
  return `<button class="why" data-act="whylog"><span>${w ? `<b>${nm(v, w.seat)}</b> ${w.text}` : 'Bot thinking is on. Reasons appear here after a bot acts.'}</span></button>`;
}
const whyLog = (v) => `<h2>Bot thinking, this hand</h2><p class="muted">An <b>estimate</b> is the meld plus trick points the bot expects its team to score with that trump. The number beside each <b>card</b> is how its team's score for the hand compares with the other team's, on average, if it plays that card. Higher is better. Newest first.</p>${cur.why?.length ? `<ol class="whylog">${[...cur.why].reverse().map((w) => `<li><b>${nm(v, w.seat)}</b> ${w.text}</li>`).join('')}</ol>` : '<p>No bot has acted yet this hand with bot thinking turned on.</p>'}`;

/* ---------- session ---------- */

let tx = null, cur = null, busy = false, tickTimer, pollTimer;
let ui = { bid: null, sel: new Set(), key: '', seenTrick: '' };

function enter(t, reply) {
  tx = t; cur = null; ui = { bid: null, sel: new Set(), key: '', seenTrick: '' };
  take(reply); poll();
}
function exit(msg) {
  clearTimeout(tickTimer); clearTimeout(pollTimer);
  tx?.close(); tx = null; cur = null;
  if (sheet.open) sheet.close();
  history.replaceState(null, '', location.pathname + location.search);
  home(); if (msg) toast(msg);
}
function take(r) {
  if (!tx || !r?.view) return;
  if (cur && r.v < cur.v) return; // an older answer arrived late
  const same = cur && r.v === cur.v && JSON.stringify(r) === JSON.stringify(cur);
  cur = r;
  const k = `${r.view.handNo}.${r.view.phase}.${r.view.high}`;
  if (k !== ui.key) { ui.key = k; ui.bid = null; ui.sel = new Set(); }
  if (!same) render();
  schedule();
}
function schedule() {
  const v = cur.view;
  const who = cur.v + ':' + cur.idle.join();
  if (v.needsTick && ui.tickFor === who) return; // already timed; a refresh must not restart the wait
  clearTimeout(tickTimer);
  ui.tickFor = v.needsTick ? who : '';
  if (!v.needsTick) return;
  const base = { trickEnd: 1500, bunched: 2600, redeal: 3200, play: 750 }[v.phase] ?? 1000;
  // One player's browser nudges the table along; the others step in only if it doesn't
  const people = v.seats.map((s, i) => (s && !s.bot && !s.away && !cur.idle[i] ? i : -1)).filter((i) => i >= 0);
  const slow = tx.kind === 'solo' && thinking(); // time to read each reason
  const wait = (slow ? Math.max(base, 3500) : base) + Math.max(0, people.indexOf(v.you)) * 2500;
  const at = cur.v, t = tx;
  const nudge = async () => {
    if (slow && sheet.open) { tickTimer = setTimeout(nudge, 500); return; } // hold the game while the log is open
    try { const r = await t.call('tick', { v: at }); if (t === tx) take(r); } catch { if (t === tx && cur.v === at) tickTimer = setTimeout(nudge, 2000); }
  };
  tickTimer = setTimeout(nudge, wait);
}
async function refresh() {
  const t = tx;
  if (!t) return;
  try { const r = await t.call('view'); if (t === tx) take(r); } catch (e) {
    if (t === tx && !t.leaving && e.status === 400) { mem.set('online', null); exit(e.message); }
  }
}
function poll() {
  clearTimeout(pollTimer);
  const ms = tx?.pollMs();
  if (!ms) return;
  pollTimer = setTimeout(async () => { if (document.visibilityState === 'visible') await refresh(); poll(); }, ms);
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && tx?.kind === 'online') refresh(); });

async function send(op, extra) {
  if (busy || !tx) return;
  busy = true;
  const t = tx;
  t.leaving = op === 'leave'; // a refresh that lands while leaving is not an error
  try {
    const r = await t.call(op, extra);
    if (t !== tx) return;
    if (r.left) { if (t.kind === 'online') mem.set('online', null); exit(); } else take(r);
  } catch (e) { toast(e.message); if (t.kind === 'online') refresh(); } finally { busy = false; }
}
const act = (action) => send('act', { action });

/* ---------- pieces ---------- */

function card(c, o = {}) {
  const tag = o.act ? 'button' : 'div';
  const cls = ['card', red(c[1]), o.dim && 'dim', o.sel && 'sel', o.isNew && 'new'].filter(Boolean).join(' ');
  const attrs = o.act
    ? `type="button" data-act="${o.act}" data-card="${c}" data-key="c${c}" aria-label="${label(c)}${o.isNew ? ', passed to you' : ''}" ${o.act === 'pick' ? `aria-pressed="${!!o.sel}"` : ''} ${o.off ? 'disabled' : ''}`
    : `role="img" aria-label="${label(c)}"`;
  return `<${tag} class="${cls}" ${attrs}>${faceSvg(c)}</${tag}>`;
}
const sortHand = (h) => [...h].sort((a, b) => 'SHCD'.indexOf(a[1]) - 'SHCD'.indexOf(b[1]) || E.RANKS.indexOf(b[0]) - E.RANKS.indexOf(a[0]) || (a < b ? -1 : 1));

/* Rearranging: a player's own card order, kept in their browser for the current hand. Nobody else sees it. */
const orderKey = (v) => `${tx.kind}.${cur.code || ''}.${v.handNo}`;
function myOrder(v) {
  const o = mem.get('order');
  if (o?.k !== orderKey(v)) return null;
  return v.hand.filter((c) => !o.cards.includes(c)).length > 4 ? null : o.cards; // more than a pass worth of new cards means a new deal
}
function myHand(v) {
  const auto = sortHand(v.hand), order = myOrder(v);
  if (!order) return auto;
  const out = order.filter((c) => v.hand.includes(c));
  for (const c of auto) if (!out.includes(c)) { // cards from a pass go beside their suit
    const i = auto.indexOf(c), before = out.findIndex((x) => x[1] === c[1] && auto.indexOf(x) > i), last = out.findLastIndex((x) => x[1] === c[1]);
    out.splice(before >= 0 ? before : last >= 0 ? last + 1 : out.length, 0, c);
  }
  return out;
}
const setOrder = (cards) => { mem.set('order', cards && { k: orderKey(cur.view), cards }); };
let drag = null;
const inBox = (r, x, y) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
document.addEventListener('pointerdown', (e) => {
  const hand = e.target.closest?.('.hand');
  if (!hand || drag || e.button || !e.isPrimary) return;
  const rows = [...hand.querySelectorAll('.hr')].map((r) => [...r.children].map((el) => ({ el, c: el.dataset.card, r: el.getBoundingClientRect() })));
  const hit = rows.flat().findLast((x) => inBox(x.r, e.clientX, e.clientY)); // later cards lie on top
  if (hit) drag = { hand, rows, hit, x: e.clientX, y: e.clientY, id: e.pointerId, on: false };
});
document.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.on) {
    if (Math.hypot(dx, dy) < 8) return; // still a tap
    drag.on = true;
    drag.mark = document.createElement('i'); drag.mark.className = 'dropmark'; drag.hand.append(drag.mark);
    drag.hit.el.classList.add('drag');
    try { drag.hand.setPointerCapture(e.pointerId); } catch { /* the pointer has already gone */ }
  }
  drag.hit.el.style.transform = `translate(${dx}px,${dy}px) scale(1.06)`;
  // Find the gap nearest the pointer
  let row = 0;
  drag.rows.forEach((r, i) => { if (i && e.clientY >= Math.min(...r.map((x) => x.r.top))) row = i; });
  const r = drag.rows[row], step = r.length > 1 ? r[1].r.left - r[0].r.left : r[0].r.width;
  let n = r.findIndex((x, i) => e.clientX < x.r.left + (i === r.length - 1 ? x.r.width : step) / 2);
  if (n < 0) n = r.length;
  drag.at = drag.rows.slice(0, row).flat().length + n;
  const box = drag.hand.getBoundingClientRect(), a = r[Math.min(n, r.length - 1)].r;
  drag.mark.style.cssText = `left:${(n === r.length ? a.right + 2 : a.left - 2) - box.left}px;top:${a.top - box.top - 4}px;height:${a.height + 4}px`;
});
let dragged = 0;
function endDrag(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag; drag = null;
  if (!d.on) return;
  dragged = Date.now();
  if (!cur || cur.view.phase === 'lobby') return;
  if (e.type === 'pointerup') {
    const all = d.rows.flat().map((x) => x.c), from = all.indexOf(d.hit.c), to = d.at > from ? d.at - 1 : d.at;
    if (to !== from) { all.splice(from, 1); all.splice(to, 0, d.hit.c); setOrder(all); }
  }
  render();
}
document.addEventListener('pointerup', endDrag);
document.addEventListener('pointercancel', endDrag);
document.addEventListener('click', (e) => { if (Date.now() - dragged < 350 && e.target.closest('.hand')) { e.stopPropagation(); e.preventDefault(); } }, true); // letting go of a card must not play it
document.addEventListener('keydown', (e) => { // Shift and an arrow moves the focused card
  const c = e.shiftKey && { ArrowLeft: -1, ArrowRight: 1 }[e.key] && document.activeElement?.closest?.('.hand') && document.activeElement.dataset.card;
  if (!c) return;
  const all = myHand(cur.view), i = all.indexOf(c), j = i + (e.key === 'ArrowLeft' ? -1 : 1);
  if (j < 0 || j >= all.length) return;
  e.preventDefault(); [all[i], all[j]] = [all[j], all[i]]; setOrder(all); render();
});

function handHtml(v) {
  const picking = (v.phase === 'passTo' || v.phase === 'passBack') && v.turn === v.you;
  const playing = v.phase === 'play' && v.turn === v.you;
  const h = myHand(v);
  const wide = innerWidth >= 720;
  const rows = h.length > (wide ? 16 : 7) ? [h.slice(0, Math.ceil(h.length / 2)), h.slice(Math.ceil(h.length / 2))] : [h];
  return `<div class="hand" role="group" aria-label="Your hand">${rows.filter((r) => r.length).map((r) => `<div class="hr" style="grid-template-columns:${r.length > 1 ? `repeat(${r.length - 1},minmax(0,1fr)) ` : ''}var(--cw);max-width:calc(${r.length}*(var(--cw) + 5px) - 5px)">${r.map((c) => card(c, {
    act: picking ? 'pick' : 'play', off: !picking && !(playing && v.legal.includes(c)),
    dim: playing && !v.legal.includes(c), sel: ui.sel.has(c), isNew: v.phase === 'passBack' && picking && v.received?.includes(c),
  })).join('')}</div>`).join('')}</div>`;
}

const nm = (v, s) => (s === v.you ? 'You' : esc(v.seats[s].name));
const team = (v, t) => (t === v.you % 2 ? `You and ${nm(v, (v.you + 2) % 4)}` : `${nm(v, (v.you + 1) % 4)} and ${nm(v, (v.you + 3) % 4)}`);

function callHtml(v, s) {
  if (!['bid', 'bunched', 'redeal', 'trump'].includes(v.phase)) return '';
  const c = v.calls[s];
  if (c === null) return '';
  if (c === 'pass') return '<span class="call out">Pass</span>';
  if (c === 'bunch') return '<span class="call">Bid or bunch</span>';
  return `<span class="call ${s === v.bidder ? 'hi' : ''}">${c}</span>`;
}
function player(v, rel) {
  const s = (v.you + rel) % 4, p = v.seats[s];
  const tag = p.away ? 'bot filling in' : p.bot ? 'bot' : rel === 2 ? 'partner' : '';
  const backs = `<span class="backs" aria-hidden="true">${backSvg().repeat(v.counts[s])}</span>`;
  return `<div class="p p${rel} ${v.turn === s ? 'turn' : ''}"><span class="name">${nm(v, s)}</span>${backs}
    <small>${[rel === 2 && p.bot && !p.away ? 'partner, bot' : tag, `${v.counts[s]} cards`, v.dealer === s && v.phase === 'bid' ? 'dealer' : ''].filter(Boolean).join(' · ')}</small>
    ${callHtml(v, s)}${cur.idle[s] ? `<button class="btn text" data-act="cover" data-seat="${s}">Away. Let a bot play</button>` : ''}</div>`;
}
function header(v) {
  const us = v.you % 2;
  const bidTeam = v.bidder !== null && v.bidder !== undefined ? v.bidder % 2 : null;
  let con = '';
  if (v.trump) {
    con = `<b>${nm(v, v.bidder)} bid ${v.high} in ${glyph(v.trump)}</b>`;
    if (['play', 'trickEnd'].includes(v.phase)) {
      const need = v.high - E.teamMeld(v, bidTeam) - v.points[bidTeam];
      con += `<br>${need > 0 ? `${bidTeam === us ? 'We' : 'They'} need ${need} more` : `${bidTeam === us ? 'We' : 'They'} made the bid`}`;
    }
  } else if (v.high) con = `<b>High bid ${v.high}</b><br>${nm(v, v.bidder)}`;
  else con = `Playing to ${v.opts.target}`;
  return `<header class="top"><div class="score"><div><small>Us</small><b>${v.scores[us]}</b></div><div><small>Them</small><b>${v.scores[1 - us]}</b></div></div>
    <div class="contract onfield">${con}</div><button class="menu" data-act="menu" aria-label="Menu">☰</button></header>`;
}

function mid(v) {
  if (v.phase === 'bid') return '';
  if (v.phase === 'redeal') return `<div class="note"><b>${v.redealBy === v.you ? 'You have' : nm(v, v.redealBy) + ' has'} ${v.redealNines.length} nines</b><span class="muted">The cards are thrown in. ${v.dealer === v.you ? 'You deal' : nm(v, v.dealer) + ' deals'} again.</span></div>`;
  if (v.phase === 'bunched') return '<div class="note"><b>Nobody bid</b><span class="muted">Cards are thrown in. Next dealer deals.</span></div>';
  if (v.phase !== 'play' && v.phase !== 'trickEnd') return '';
  const win = v.phase === 'trickEnd' ? E.winningIndex(v.trick, v.trump) : -1;
  return v.trick.map((c, i) => {
    const rel = (v.leader + i - v.you + 4) % 4;
    const fresh = i === v.trick.length - 1 && !ui.seenTrick.includes(c);
    return `<div class="slot s${rel} ${i === win ? 'win' : ''} ${fresh ? 'fresh' : ''}">${card(c)}</div>`;
  }).join('');
}

// A bid the team would reach a little more than 4 times in 5, fitted on 140,000 simulated hands:
// the expected total from handValue, less the usual spread, rounded down to a legal bid
const safeBid = (v, s) => Math.max(0, Math.floor((0.908 * E.handValue(v.hand, s, v.opts.pass) - 50) / E.BID_STEP) * E.BID_STEP);

function meldStrip(v) {
  if (mem.get('safe')) {
    const next = v.phase === 'bid' ? (v.high ? v.high + E.BID_STEP : v.opts.minBid) : Infinity;
    const safe = E.SUITS.map((s) => safeBid(v, s));
    return `<table class="safe onfield"><thead><tr><th scope="col">If trump is</th>${E.SUITS.map((s) => `<th scope="col">${glyph(s)}</th>`).join('')}</tr></thead><tbody>
      <tr><th scope="row">Your meld</th>${E.SUITS.map((s) => `<td>${v.meldBySuit[s]}</td>`).join('')}</tr>
      <tr><th scope="row">Safe bid</th>${safe.map((n) => `<td class="${n >= next ? 'go' : ''}">${n}</td>`).join('')}</tr></tbody></table>`;
  }
  return `<div class="ms onfield"><span>Your meld if trump is</span>${E.SUITS.map((s) => `<span>${glyph(s)} <b>${v.meldBySuit[s]}</b></span>`).join('')}</div>`;
}

function action(v) {
  const mine = v.turn === v.you;
  const who = v.turn === null ? '' : nm(v, v.turn);
  const partner = nm(v, (v.you + 2) % 4);
  const p = (t) => `<p class="say">${t}</p>`;
  switch (v.phase) {
    case 'bid': {
      const my = v.calls[v.you];
      const mark = my === null || mine ? '' : `<p class="muted">You said: ${my === 'pass' ? 'pass' : my === 'bunch' ? 'bid or bunch' : my}</p>`;
      const nineRow = v.redeal ? `<div class="row"><button class="btn" data-act="redeal">Redeal: I have ${v.hand.filter((c) => c[0] === '9').length} nines</button></div>` : '';
      if (!mine) return p(`${who} is deciding on a bid`) + mark + meldStrip(v) + nineRow;
      const min = v.high ? v.high + E.BID_STEP : v.opts.minBid;
      const n = Math.max(min, ui.bid ?? min);
      return p(my === 'bunch' ? `${nm(v, v.bidder)} opened the bidding. Bid or pass?` : 'Your bid') + meldStrip(v) +
        `<div class="row"><div class="step"><button data-act="dn" data-key="dn" aria-label="Lower bid" ${n <= min ? 'disabled' : ''}>−</button><output aria-live="polite">${n}</output><button data-act="up" data-key="up" aria-label="Raise bid">+</button></div>
        <button class="btn main" data-act="bid" data-n="${n}">Bid ${n}</button></div>
        <div class="row">${v.bidder === null ? '<button class="btn" data-act="bunch">Bid or bunch</button>' : ''}<button class="btn" data-act="pass">Pass</button></div>` + nineRow;
    }
    case 'trump':
      if (!mine) return p(`${who} won the bid at ${v.high} and is naming trump`) + meldStrip(v);
      return p(`You won the bid at ${v.high}. Name trump:`) + `<div class="row">${E.SUITS.map((s) => `<button class="suit ${red(s)}" data-act="trump" data-suit="${s}" aria-label="${SN[s]}, ${v.meldBySuit[s]} meld">${G[s]}<small>${v.meldBySuit[s]} meld</small></button>`).join('')}</div>`;
    case 'passTo': case 'passBack': {
      if (!mine) return p(`${who} is choosing 4 cards to pass${v.turn === (v.you + 2) % 4 ? ' to you' : ''}`);
      const left = v.hand.filter((c) => !ui.sel.has(c));
      return p(v.phase === 'passTo' ? `Pass 4 cards to ${partner}. Trump is ${G[v.trump]}` : `${partner} passed the 4 outlined cards. Pass 4 back`) +
        (v.phase === 'passBack' ? `<p class="muted">Meld in the cards you keep: ${E.meldOf(left, v.trump).points}</p>` : '') +
        `<button class="btn main" data-act="give" ${ui.sel.size === 4 ? '' : 'disabled'}>${ui.sel.size === 4 ? 'Pass these 4 cards' : `Choose ${4 - ui.sel.size} more`}</button>`;
    }
    case 'play': return p(mine ? (v.trick.length ? 'Your turn' : 'Your lead') : `${who} to play`)
      + (v.claim ? `<button class="btn main" data-act="claim">Take the last ${v.hand.length} tricks</button>` : '');
    case 'trickEnd': {
      const w = (v.leader + E.winningIndex(v.trick, v.trump)) % 4;
      return p(`${nm(v, w)} ${w === v.you ? 'take' : 'takes'} the trick`);
    }
    default: return '';
  }
}

function readyRow(v, text) {
  const wait = v.seats.map((s, i) => (!v.ready[i] && !s.bot && !s.away ? i : -1)).filter((i) => i >= 0);
  return v.ready[v.you]
    ? `<p class="say">Waiting for ${wait.map((i) => nm(v, i)).join(', ')}</p>`
    : v.concede ? `<p>${v.high - E.teamMeld(v, v.bidder % 2) > E.TRICK_TOTAL ? 'Even every trick can\'t make this bid.' : 'You can give up this hand or play for it.'}</p><div class="row"><button class="btn main" data-act="concede">End the hand, lose ${v.high}</button><button class="btn" data-act="ready">Play it out</button></div>`
      : `<button class="btn main" data-act="ready">${text}</button>`;
}

function meldPanel(v) {
  const us = v.you % 2, bt = v.bidder % 2;
  const tot = (t) => E.teamMeld(v, t);
  const need = v.high - tot(bt);
  return `<div class="panel onfield"><h2>Meld</h2><p>${bt === us ? 'We' : 'They'} bid ${v.high} and melded ${tot(bt)}, so ${bt === us ? 'we' : 'they'} ${need > 0 ? `need ${need} of the 250 trick points${need > 250 ? '. That can\'t be made' : ''}.` : 'have already covered the bid.'}</p>
    ${[0, 2, 1, 3].map((r) => { const s = (v.you + r) % 4, m = v.melds[s];
    return `<section class="mp"><header><span>${nm(v, s)}${r === 2 ? ' (partner)' : ''}</span><b>${m.points}</b></header>${m.points ? `<div class="mc">${sortHand(m.cards).map((c) => card(c)).join('')}</div><small>${m.items.map((i) => `${i.name}${i.suit ? ' ' + G[i.suit] : ''}: ${i.points}`).join(', ')}</small>` : '<small>No meld</small>'}</section>`; }).join('')}</div>
    <div class="act">${readyRow(v, 'Start the tricks')}</div><div></div>`;
}

function scorePanel(v) {
  const us = v.you % 2, r = v.result, t = [us, 1 - us], over = v.phase === 'gameEnd';
  const title = over ? (v.winner === us ? 'You win the game' : 'They win the game') : r.made ? `${r.bidder % 2 === us ? 'We' : 'They'} made the bid` : `${r.bidder % 2 === us ? 'We' : 'They'} went set`;
  return `<div class="panel onfield"><h2>${title}</h2><p>${nm(v, r.bidder)} bid ${r.bid} in ${glyph(r.trump)}. ${r.made ? '' : `The team fell short, so it loses its points for the hand and the ${r.bid} bid.${r.nines?.[r.bidder % 2] ? ` It keeps ${r.nines[r.bidder % 2]} for 9s of trump.` : ''}`}</p>
    ${r.conceded ? `<p class="muted">${nm(v, r.bidder)} ended the hand at the meld, so no tricks were played. The other team scores its meld.</p>` : ''}${r.claim ? `<p class="muted">${nm(v, r.claim.by)} took the last ${r.claim.tricks} tricks at once, because no card left could beat them.</p>` : ''}<table><thead><tr><th></th><th scope="col">Us</th><th scope="col">Them</th></tr></thead><tbody>
    <tr><th scope="row">Meld</th>${t.map((x) => `<td>${r.meld[x]}${r.meld[x] !== r.rawMeld[x] ? ` (lost ${r.rawMeld[x]})` : ''}</td>`).join('')}</tr>
    <tr><th scope="row">Trick points</th>${t.map((x) => `<td>${r.points[x]}</td>`).join('')}</tr>
    <tr><th scope="row">This hand</th>${t.map((x) => `<td>${r.delta[x] > 0 ? '+' : ''}${r.delta[x]}</td>`).join('')}</tr>
    <tr class="sum"><th scope="row">Score</th>${t.map((x) => `<td>${r.scores[x]}</td>`).join('')}</tr></tbody></table>
    ${v.history.length > 1 ? historyTable(v) : ''}</div>
    <div class="act">${readyRow(v, over ? 'Play another game' : 'Deal the next hand')}</div><div></div>`;
}
function historyTable(v) {
  const us = v.you % 2;
  return `<table><thead><tr><th scope="col">Hand</th><th scope="col">Bid</th><th scope="col">Us</th><th scope="col">Them</th></tr></thead><tbody>${v.history.map((h, i) => `<tr><td>${i + 1}</td><td>${h.bidder % 2 === us ? 'Us' : 'Them'} ${h.bid}${h.made ? '' : ', set'}</td><td>${h.scores[us]}</td><td>${h.scores[1 - us]}</td></tr>`).join('')}</tbody></table>`;
}

/* ---------- screens ---------- */

function render() {
  if (drag?.on) return; // drawn when the card is let go
  const v = cur.view;
  const key = document.activeElement?.dataset?.key || document.activeElement?.dataset?.act;
  const scroll = $('.panel')?.scrollTop;
  if (v.phase === 'lobby') lobby(v);
  else {
    const away = v.seats[v.you].away ? '<div class="away"><span>A bot is playing for you</span><button class="btn" data-act="back">I\'m back</button></div>' : '';
    const body = v.phase === 'meld' ? meldPanel(v) : v.phase === 'handEnd' || v.phase === 'gameEnd' ? scorePanel(v)
      : `<section class="table" aria-label="Table">${player(v, 2)}${player(v, 1)}<div class="mid">${worldSvg()}${mid(v)}</div>${player(v, 3)}</section>
        <div class="act">${away}${whyHtml(v)}${action(v)}</div>${handHtml(v)}`;
    app.innerHTML = `<div class="game">${header(v)}${body}</div>`;
    ui.seenTrick = (v.trick || []).join();
    if (scroll && $('.panel')) $('.panel').scrollTop = scroll;
  }
  if (key) (app.querySelector(`[data-key="${key}"]:not(:disabled)`) || app.querySelector(`[data-act="${key}"]:not(:disabled)`))?.focus({ preventScroll: true });
}

const optsHtml = () => {
  const o = { ...E.DEFAULT_OPTS, ...mem.get('rules2') };
  const sel = (id, l, vals) => `<label class="field">${l}<select id="${id}">${vals.map((x) => `<option ${o[id] === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>`;
  return `<details><summary>House rules and bot confidence</summary><div class="opts"><div class="two">${sel('target', 'Play to', [1000, 1500, 2000, 2500])}${sel('minBid', 'Minimum bid', [150, 200, 250])}</div>
    <label class="field">Bot confidence<select id="confidence">${Object.entries(E.CONFIDENCE).map(([n, l]) => `<option value="${n}" ${o.confidence === +n ? 'selected' : ''}>${l}, up to ${n}%</option>`).join('')}</select><small class="muted">How much of a hand's estimated score a bot will bid. Against Even bots in test games, Timid made 87% of its bids, Careful 77%, Bold 63% and Reckless 56%.</small></label>
    <label class="check"><input type="checkbox" id="pass" ${o.pass ? 'checked' : ''}><span>Pass 4 cards<br><small class="muted">The bidder's partner passes 4, then the bidder passes 4 back.</small></span></label>
    <label class="check"><input type="checkbox" id="needTrick" ${o.needTrick ? 'checked' : ''}><span>Win a counter to keep your meld<br><small class="muted">A team that takes no A, 10 or K loses its meld, except 9s of trump.</small></span></label></div></details>`;
};
function readOpts() {
  const o = { target: +$('#target').value, minBid: +$('#minBid').value, confidence: +$('#confidence').value, pass: $('#pass').checked, needTrick: $('#needTrick').checked };
  mem.set('rules2', o); return o;
}
const hashCode = () => (/^#[A-Za-z]{5}$/.test(location.hash) ? location.hash.slice(1).toUpperCase() : '');

function home() {
  const code = hashCode(), saved = mem.get('online'), s = mem.get('solo');
  const joining = !!code;
  app.innerHTML = `<div class="home"><div class="fan" aria-hidden="true">${worldSvg()}${['AH1', 'TH1', 'KH1', 'QH1', 'JH1'].map((c, i) => card(c).replace('class="card', `style="transform:rotate(${(i - 2) * 9}deg)" class="card`)).join('')}</div>
    <h1>Pinochle</h1><p class="lead">Four players, two partnerships, one 48-card deck.</p>
    <label class="field">Your name<input id="name" maxlength="14" autocomplete="nickname" value="${esc(mem.get('name') || '')}"></label>
${SOLO ? '<div class="stack">' : `
    ${saved && (!code || saved.code === code) ? `<button class="btn main" data-act="rejoin">Return to table ${esc(saved.code)}</button>` : ''}
    <form class="join" data-form="join"><input id="code" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Table code" aria-label="Table code" value="${code}"><button class="btn ${joining ? 'main' : ''}">Join table</button></form>
    <div class="stack"><button class="btn ${joining ? '' : 'main'}" data-act="create">Open a table for friends</button>
    `}<button class="btn" data-act="solo">Play against bots</button><button class="btn" data-act="decks">Change deck: ${DECKS[deckName()].name}</button>${s ? '<button class="btn text" data-act="resume">Resume your last bot game</button>' : ''}</div>
    <label class="check"><input type="checkbox" data-act="safe" ${mem.get('safe') ? 'checked' : ''}><span>Show safe bids<br><small class="muted">While bidding, see a cautious bid for each trump suit, one your team should make about 4 times in 5.</small></span></label>
    <label class="check"><input type="checkbox" data-act="think" ${thinking() ? 'checked' : ''}><span>Show bot thinking<br><small class="muted">In games against bots, see the reason behind each bot's move. Needs a password.</small></span></label>
    ${optsHtml()}<div class="row"><button class="btn text" data-act="rules">How to play</button><button class="btn text" data-act="court">Meet the court</button></div>
    ${SOLO ? '' : '<p class="muted" style="text-align:center;font-size:14px">Cards, bids and results are saved without names to help train the bots.</p>'}</div>`;
}

function lobby(v) {
  const isHost = cur.host === v.you;
  const n = v.seats.filter(Boolean).length;
  const o = v.opts;
  if (!isHost) ui.move = null;
  const pick = ui.move ?? null;
  const seatHtml = (s) => {
    const p = v.seats[s], t = s % 2 ? 'Team B' : 'Team A';
    const name = p ? `${esc(p.name)}${s === v.you ? ' (you)' : ''}` : 'Open seat';
    const note = `${t}${s === cur.host ? ', host' : p?.bot ? ', bot' : ''}`;
    const cls = `seat ${s === v.you ? 'me' : ''} ${p ? '' : 'open'} ${s === pick ? 'moving' : ''}`;
    if (!isHost) return p ? `<div class="${cls}"><b>${name}</b><small>${note}</small></div>` : `<button class="${cls}" data-act="sit" data-seat="${s}"><b>Sit here</b><small>${t}</small></button>`;
    return `<div class="${cls}"><button class="who" data-act="move" data-seat="${s}" data-key="m${s}" aria-pressed="${s === pick}"><b>${name}</b><small>${pick !== null && s !== pick ? 'Swap here' : note}</small></button>${!p || p.bot ? `<button class="sw" data-act="setbot" data-seat="${s}" data-on="${p ? '' : 1}" data-key="b${s}">${p ? 'Open to a person' : 'Give to a bot'}</button>` : ''}</div>`;
  };
  const open = 4 - n;
  app.innerHTML = `<div class="home"><p class="lead" style="margin:0">Table code</p><div class="code">${cur.code}</div>
    ${open ? '<button class="btn main" data-act="invite">Invite friends</button>' : ''}
    ${isHost ? `<p class="say" role="status">${pick === null ? 'Tap a seat to move whoever is in it.' : `Now tap the seat to swap with ${v.seats[pick] ? esc(v.seats[pick].name) : 'the open seat'}.`}</p>` : ''}
    <div class="seats">${[0, 2, 1, 3].map(seatHtml).join('')}</div>
    <p class="muted">Partners share a team, side by side here. ${open ? `Bots fill ${open === 1 ? 'the open seat' : 'open seats'} when the game starts, and friends can still join later and take over.` : ''}${isHost ? ' A seat you give to a bot stays a bot until you open it.' : ''}</p>
    <p class="muted">Playing to ${o.target}, minimum bid ${o.minBid}, ${o.pass ? 'passing 4 cards' : 'no passing'}${o.needTrick ? ', counter needed to keep meld' : ''}. ${E.CONFIDENCE[o.confidence ?? 100]} bots.</p>
    <div class="stack">${isHost ? `<button class="btn main" data-act="start">Start the game</button>` : `<p class="say" style="text-align:center">Waiting for ${esc(v.seats[cur.host].name)} to start</p>`}
    <button class="btn text" data-act="leave">Leave table</button></div></div>`;
}
function botSeats() {
  const v = cur.view, host = cur.host === v.you;
  openSheet(`<h2>Bot seats</h2><p>An open seat can be taken over by a friend who joins with the code <b>${cur.code}</b>. A kept seat stays a bot.</p>${host ? '' : `<p>Only the host, ${nm(v, cur.host)}, can change these.</p>`}
    <div class="stack">${v.seats.map((p, s) => (p.bot ? `<button class="btn conf" data-act="setbot" data-seat="${s}" data-on="${p.keep ? '' : 1}" ${host ? '' : 'disabled'}><b>${nm(v, s)}: ${p.keep ? 'kept for a bot' : 'open to friends'}</b><small>${s % 2 === v.you % 2 ? 'Your partner' : 'Other team'}${host ? `. Tap to ${p.keep ? 'open it' : 'keep the bot'}` : ''}</small></button>` : '')).join('') || '<p>No bots are playing.</p>'}</div>`);
}

function openSheet(html) {
  sheet.innerHTML = html + '<div class="stack"><button class="btn" data-act="close">Close</button></div>';
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
}
function decks() {
  Object.keys(DECKS).forEach(loadDeck);
  openSheet(`<h2>Choose a deck</h2><p>Only you see this choice. The corners and pips are the same in every deck.</p><div class="decks">${Object.entries(DECKS).map(([id, k]) => `<button type="button" class="deck" data-act="deck" data-deck="${id}" aria-pressed="${id === deckName()}"><span class="dk" aria-hidden="true">${['KS', 'QH', 'JD'].map((c) => `<span class="card">${faceSvg(c, id)}</span>`).join('')}<span class="card">${backSvg(id)}</span></span><b>${k.name}</b></button>`).join('')}</div>`);
}
const confNow = (v) => v.opts.nextConfidence ?? v.opts.confidence ?? 100;
const CONF_NOTE = { 80: 'made 87% of its bids, won 25% of games', 90: 'made 77%, won 39%', 100: 'the standard bots', 110: 'made 63%, won 56%', 120: 'made 56%, won 52%' };
function confSheet() {
  const v = cur.view, host = cur.host === v.you, now = confNow(v), wait = v.opts.nextConfidence;
  openSheet(`<h2>Bot confidence</h2><p>How much of a hand's estimated score a bot will bid. The results are from test games against Even bots.</p>
    <p class="say">${wait ? `${E.CONFIDENCE[wait]} starts with the next hand.` : `The bots are ${E.CONFIDENCE[now]} now.`}</p>${host ? '' : `<p>Only the host, ${nm(v, cur.host)}, can change this.</p>`}
    <div class="stack">${Object.entries(E.CONFIDENCE).map(([n, l]) => `<button class="btn conf ${+n === now ? 'main' : ''}" data-act="confset" data-n="${n}" aria-pressed="${+n === now}" ${host ? '' : 'disabled'}><b>${l}, up to ${n}%</b><small>${CONF_NOTE[n]}</small></button>`).join('')}</div>`);
}
function menu() {
  const v = cur.view;
  openSheet(`<h2>Menu</h2><div class="stack" style="margin-top:0">
    <button class="btn" data-act="last" ${v.lastTrick ? '' : 'disabled'}>Last trick</button>
    <button class="btn" data-act="scores" ${v.history.length ? '' : 'disabled'}>Score sheet</button>
    ${v.hand?.length && myOrder(v) ? '<button class="btn" data-act="sort">Sort my hand</button>' : ''}
    <button class="btn" data-act="rules">How to play</button>
    <button class="btn" data-act="court">Meet the court</button>
    <button class="btn" data-act="decks">Change deck: ${DECKS[deckName()].name}</button>
    <button class="btn" data-act="safe" aria-pressed="${!!mem.get('safe')}">Safe bids: ${mem.get('safe') ? 'on' : 'off'}</button>
    ${tx.kind === 'solo' ? `<button class="btn" data-act="think" aria-pressed="${thinking()}">Bot thinking: ${thinking() ? 'on' : 'off'}</button>${thinking() ? '<button class="btn" data-act="whylog">Bot thinking, this hand</button>' : ''}` : ''}
    ${v.seats.some((s) => s?.bot || s?.away) ? `<button class="btn" data-act="conf">Bot confidence: ${E.CONFIDENCE[confNow(v)]}</button>` : ''}
    ${tx.kind === 'online' && v.seats.some((s) => s?.bot) ? '<button class="btn" data-act="botseats">Bot seats</button>' : ''}
    ${tx.kind === 'online' ? `<button class="btn" data-act="invite">Invite friends (${cur.code})</button>` : ''}
    <button class="btn" data-act="askleave">Leave game</button></div>`);
}
const RULES = `<h2>How to play</h2>
<p>Partners sit opposite each other. Cards rank A, 10, K, Q, J, 9, with two of every card.</p>
<h3>Bidding</h3><p>Bid the points you think your team can make from meld and tricks. The high bidder names trump.</p>
<p><b>Safe bids</b> is a setting in the menu. For each trump suit it shows a cautious bid that a team should make about 4 times in 5, based on simulated hands. Gold means it covers the next bid. It only looks at your own cards, so it doesn't know what your partner or the others have called.</p>
<p><b>Pass</b> puts you out of the auction for good.</p>
<p><b>Bid or bunch</b> is a pass unless somebody opens. If someone does, your turn comes back and you can bid or pass. If nobody opens, the cards are thrown in and the next dealer deals.</p>
<p><b>Five nines:</b> anyone dealt 5 or more nines can call a redeal before their first bid. The cards are thrown in and the same dealer deals again.</p>
<h3>Your hand</h3><p>Drag a card to move it anywhere in your hand, at any time. <b>Sort my hand</b> in the menu puts the cards back in order. Nobody else sees how you arrange them.</p>
<h3>Passing</h3><p>The bidder's partner passes 4 cards to the bidder, who then passes any 4 back.</p>
<h3>Meld</h3><table><thead><tr><th>Combination</th><th>One</th><th>Two</th></tr></thead><tbody>
<tr><td>Family: A 10 K Q J of trump</td><td>150</td><td>1500</td></tr><tr><td>Extra K or Q of trump with a family</td><td>20</td><td>40</td></tr><tr><td>Round robin: K Q in every suit</td><td>240</td><td>–</td></tr><tr><td>Aces, one of each suit</td><td>100</td><td>1000</td></tr><tr><td>Kings, one of each suit</td><td>80</td><td>800</td></tr><tr><td>Queens, one of each suit</td><td>60</td><td>600</td></tr><tr><td>Jacks, one of each suit</td><td>40</td><td>400</td></tr><tr><td>Pinochle: Q♠\uFE0E J♦\uFE0E</td><td>40</td><td>300</td></tr><tr><td>Marriage: K Q of trump</td><td>40</td><td>80</td></tr><tr><td>Marriage: K Q of another suit</td><td>20</td><td>40</td></tr><tr><td>9 of trump</td><td>10</td><td>20</td></tr></tbody></table>
<p>If the bidding team needs 200 or more trick points to make its bid, the bidder can end the hand there. The bid is lost, no tricks are played and the other team scores its meld.</p>
<h3>Tricks</h3><p>The bidder leads. Follow suit and beat the winning card if you can. If you can't follow, play trump, and beat any trump already there if you can. If someone has already trumped the led suit, you follow with any card of it. The first of two identical cards wins.</p>
<p>Each A, 10 and K you take is a counter worth 10, and the last trick is worth 10 more, 250 in all.</p><p>If you are on lead and no card left can beat any of yours, a button lets you take the remaining tricks at once.</p>
<h3>Scoring</h3><p>If the bidding team's meld and tricks reach the bid, it scores them all. If not, it loses everything it made that hand and the amount of its bid. A 9 of trump can't be lost, so its 10 points always count.</p><p>The other team scores what it made. A team must win at least one counter to keep its meld, apart from 9s of trump. If both teams reach the target on the same hand, the bidding team wins.</p>`;

async function invite() {
  const url = `${location.origin}${location.pathname}#${cur.code}`;
  if (navigator.share) { try { await navigator.share({ title: 'Pinochle', text: `Join my pinochle table, code ${cur.code}`, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(url); toast('Invite link copied'); } catch { openSheet(`<h2>Invite link</h2><p style="word-break:break-all">${esc(url)}</p>`); }
}
function myName() {
  const n = $('#name').value.trim();
  if (!n) { toast('Enter your name first.'); $('#name').focus(); return null; }
  mem.set('name', n); return n;
}
async function openOnline(body) {
  if (busy) return;
  busy = true;
  try {
    const r = await post(body);
    mem.set('online', { code: r.code, token: r.token });
    history.replaceState(null, '', '#' + r.code);
    enter(online(r.code, r.token), r);
  } catch (e) { toast(e.message); } finally { busy = false; }
}

/* ---------- input ---------- */

document.addEventListener('submit', (e) => {
  e.preventDefault();
  if (e.target.dataset.form === 'think') {
    if ($('#think').value.trim().toLowerCase() !== THINK_WORD) { $('#thinkbad').textContent = 'That password is not right.'; $('#think').select(); return; }
    setThink(true); sheet.close(); toast('Bot thinking is on.'); return;
  }
  const name = myName();
  if (name) openOnline({ op: 'join', code: $('#code').value, name });
});
document.addEventListener('click', async (e) => {
  if (e.target === sheet) return sheet.close();
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled) return;
  const d = b.dataset, v = cur?.view;
  switch (d.act) {
    case 'create': { const name = myName(); if (name) openOnline({ op: 'create', name, opts: readOpts() }); break; }
    case 'rejoin': {
      const s = mem.get('online');
      try { const r = await post({ op: 'view', ...s }); history.replaceState(null, '', '#' + s.code); enter(online(s.code, s.token), r); } catch (err) { if (err.status === 400) mem.set('online', null); home(); toast(err.message); }
      break;
    }
    case 'solo': { const t = solo(null, myNameOr(), readOpts()); enter(t, await t.call('view')); break; }
    case 'resume': { const t = solo(mem.get('solo')); enter(t, await t.call('view')); break; }
    case 'sit': send('sit', { seat: +d.seat }); break;
    case 'move': {
      const s = +d.seat, from = ui.move ?? null;
      ui.move = from === null ? s : null;
      if (from === null || from === s) render(); else await send('swap', { a: from, b: s });
      break;
    }
    case 'setbot': await send('bot', { seat: +d.seat, on: d.on === '1' }); if (cur && sheet.open && cur.view.phase !== 'lobby') botSeats(); break;
    case 'botseats': botSeats(); break;
    case 'start': case 'back': send(d.act); break;
    case 'cover': send('cover', { seat: +d.seat }); break;
    case 'invite': if (sheet.open) sheet.close(); invite(); break;
    case 'up': case 'dn': { const min = v.high ? v.high + E.BID_STEP : v.opts.minBid; ui.bid = Math.max(min, (ui.bid ?? min) + (d.act === 'up' ? E.BID_STEP : -E.BID_STEP)); render(); break; }
    case 'bid': act({ t: 'bid', n: +d.n }); break;
    case 'pass': case 'bunch': case 'redeal': case 'ready': case 'claim': case 'concede': act({ t: d.act }); break;
    case 'trump': act({ t: 'trump', suit: d.suit }); break;
    case 'pick': if (ui.sel.has(d.card)) ui.sel.delete(d.card); else if (ui.sel.size < 4) ui.sel.add(d.card); else toast('You can only pass 4 cards.'); render(); break;
    case 'give': act({ t: 'give', cards: [...ui.sel] }); break;
    case 'play': act({ t: 'play', card: d.card }); break;
    case 'menu': menu(); break;
    case 'sort': setOrder(null); sheet.close(); render(); break;
    case 'conf': confSheet(); break;
    case 'confset': await act({ t: 'confidence', n: +d.n }); if (cur && sheet.open) confSheet(); break;
    case 'rules': openSheet(RULES); break;
    case 'safe': mem.set('safe', mem.get('safe') ? null : true); if (cur) { render(); menu(); } break;
    case 'think': if (thinking()) { setThink(false); if (cur) menu(); } else { e.preventDefault(); askThink(); } break;
    case 'whylog': openSheet(whyLog(v)); break;
    case 'decks': decks(); break;
    case 'deck': {
      const name = $('#name')?.value, code = $('#code')?.value;
      mem.set('deck', d.deck); applyDeck(d.deck);
      if (cur) render(); else { home(); $('#name').value = name; if ($('#code')) $('#code').value = code; }
      decks(); sheet.querySelector(`[data-deck="${d.deck}"]`).focus(); break;
    }
    case 'court': openSheet(`<h2>Meet the court</h2><p>${DECKS[deckName()].about}</p><div class="court">${Object.entries(DECKS[deckName()].court).map(([c, [n, t]]) => `<figure>${card(c)}<figcaption><b>${n}</b>${t}</figcaption></figure>`).join('')}</div>`); break;
    case 'scores': openSheet(`<h2>Score sheet</h2>${historyTable(v)}`); break;
    case 'last': { const l = v.lastTrick; openSheet(`<h2>Last trick</h2><div class="lt">${l.cards.map((c, i) => { const s = (l.leader + i) % 4; return `<div>${card(c)}<span>${nm(v, s)}${s === l.winner ? '<br><b>won</b>' : ''}</span></div>`; }).join('')}</div>`); break; }
    case 'askleave': openSheet(`<h2>Leave this game?</h2><p>${tx.kind === 'online' ? 'A bot takes your seat and the others can keep playing.' : 'This bot game will be cleared.'}</p><div class="stack"><button class="btn main" data-act="leave">Leave game</button></div>`); break;
    case 'leave': send('leave'); break;
    case 'close': sheet.close(); break;
  }
});
function myNameOr() { const n = $('#name').value.trim(); if (n) mem.set('name', n); return n || 'You'; }
addEventListener('resize', () => { if (cur) render(); });
sendHands();
addEventListener('hashchange', () => { if (!tx) home(); });
home();
