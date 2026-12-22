// Run with: node test.mjs
import assert from 'node:assert/strict';
import * as E from './engine.js';
import { encodeHand, decodeHand, plausible } from './record.js';
const sameTricks = (a, b) => a.every((c, i) => c === b[i]);

const h = (s) => { const n = {}; return s.split(' ').map((c) => { n[c] = (n[c] || 0) + 1; return c + n[c]; }); };
const pts = (s, t) => E.meldOf(h(s), t).points;

// Meld
assert.equal(pts('AS TS KS QS JS', 'S'), 150);
assert.equal(pts('AS TS KS QS JS KS QS', 'S'), 190, 'extra marriage beside a run');
assert.equal(pts('AS TS KS QS JS KS', 'S'), 170, 'extra king beside a family adds 20');
assert.equal(pts('AS TS KS QS JS QS', 'S'), 170, 'extra queen beside a family adds 20');
assert.equal(pts('AS TS KS QS JS KS QS', 'S'), 190, 'both add 40');
assert.equal(pts('AS TS KS KS JS', 'S'), 0); assert.equal(pts('AS KS QS KS JS', 'S'), 40, 'no family: one marriage only');
assert.equal(pts('AS TS KS QS JS AS TS KS QS JS', 'S'), 1500);
assert.equal(pts('KH QH KH QH', 'S'), 40);
assert.equal(pts('KH QH KH QH', 'H'), 80);
assert.equal(pts('QS JD', 'H'), 40);
assert.equal(pts('QS JD QS JD', 'H'), 300);
assert.equal(pts('AS AH AC AD', 'H'), 100);
assert.equal(pts('AS AH AC AD AS AH AC AD', 'H'), 1000);
assert.equal(pts('KS KH KC KD QS QH QC QD', 'S'), 240, 'roundhouse');
assert.equal(pts('9H 9H', 'H'), 20);

const names = (s, t) => E.meldOf(h(s), t).items.map((i) => i.name).join();
assert.equal(names('KS KH KC KD QS QH QC QD', 'S'), 'Round robin');
assert.equal(pts('KS KH KC KD QS QH QC QD KH QH', 'S'), 260, 'round robin and a spare marriage');
assert.equal(pts('KS KH KC KD QS QH QC QD AS TS JS', 'S'), 350, 'family with a marriage in the other three suits');
assert.throws(() => { const x = E.newGame(); x.seats.fill({}); E.deal(x); E.apply(x, x.turn, { t: 'bid', n: 255 }); }, /steps of 10/);

// Tricks
const L = (hand, trick, t) => E.legalCards(h(hand), h(trick), t).map((c) => c.slice(0, 2)).join(' ');
assert.equal(L('AS 9S KH', 'KS', 'H'), 'AS', 'must beat');
assert.equal(L('QS 9S KH', 'KS', 'H'), 'QS 9S', 'cannot beat, must follow');
assert.equal(L('AS 9S KH', 'KS 9H', 'H'), 'AS 9S', 'already trumped, follow freely');
assert.equal(L('KH 9H AD', 'KS', 'H'), 'KH 9H', 'must trump');
assert.equal(L('KH 9H AD', 'KS QH', 'H'), 'KH', 'must overtrump');
assert.equal(L('JH 9H AD', 'KS QH', 'H'), 'JH 9H', 'must undertrump');
assert.equal(L('AD QC', 'KS', 'H'), 'AD QC', 'free discard');
assert.equal(E.winningIndex(h('AS AS KS 9S'), 'H'), 0, 'first identical card wins');
assert.equal(E.winningIndex(h('AS TS 9H AS'), 'H'), 2);

// Taking the rest
const C = (hand, unseen, t) => E.surelyTakesRest(h(hand), h(unseen), t);
assert.equal(C('AS AS KH', 'TS QH 9D', 'C'), true);
assert.equal(C('AS KH', 'TS AH', 'C'), false, 'a higher heart is out');
assert.equal(C('AS KH', 'TS 9C', 'C'), false, 'a trump is out');
assert.equal(C('AC KH', 'TC QH', 'C'), true, 'one trump pulls the last trump');
assert.equal(C('AC KH', 'TC 9C', 'C'), false, 'two trumps could sit in one hand');
assert.equal(C('TC 9C', 'JC AD', 'C'), false);

// Bidding
const table = () => { const g = E.newGame(); g.seats = [0, 1, 2, 3].map((i) => ({ name: 'P' + i, token: 't' + i, bot: false, away: false })); g.dealer = 3; E.deal(g); return g; };
let g = table();
for (const s of [0, 1, 2, 3]) { assert.equal(g.turn, s); E.apply(g, s, { t: s % 2 ? 'pass' : 'bunch' }); }
assert.equal(g.phase, 'bunched'); E.tick(g);
assert.equal(g.phase, 'bid'); assert.equal(g.dealer, 0); assert.equal(g.turn, 1);

g = table();
E.apply(g, 0, { t: 'bunch' }); E.apply(g, 1, { t: 'pass' }); E.apply(g, 2, { t: 'bunch' }); E.apply(g, 3, { t: 'bid', n: 250 });
assert.equal(g.turn, 0, 'bunch player gets back in');
assert.throws(() => E.apply(g, 0, { t: 'bunch' }), /opened/);
assert.throws(() => E.apply(g, 0, { t: 'bid', n: 250 }), /at least 260/);
E.apply(g, 0, { t: 'bid', n: 260 });
assert.equal(g.turn, 2, 'plain pass is out for good');
E.apply(g, 2, { t: 'pass' }); E.apply(g, 3, { t: 'pass' });
assert.equal(g.phase, 'trump'); assert.equal(g.bidder, 0); assert.deepEqual(g.top, [260, 'pass', 'bunch', 250]);
assert.throws(() => E.apply(g, 1, { t: 'trump', suit: 'S' }));
E.apply(g, 0, { t: 'trump', suit: 'S' });
assert.equal(g.turn, 2, 'partner passes first');
E.apply(g, 2, { t: 'give', cards: g.hands[2].slice(0, 4) });
assert.equal(g.hands[0].length, 16);
E.apply(g, 0, { t: 'give', cards: g.hands[0].slice(0, 4) });
assert.deepEqual(g.hands.map((x) => x.length), [12, 12, 12, 12]); assert.equal(g.phase, 'meld');
// Nobody's hidden cards or tokens appear in another player's view (melds are public)
const { melds, ...rest } = E.view(g, 1);
const s1 = JSON.stringify(rest);
for (const o of [0, 2, 3]) { for (const c of g.hands[o]) assert(!s1.includes(c)); assert(!s1.includes('"t' + o)); }

g = table();
for (const s of [0, 1, 2]) E.apply(g, s, { t: 'pass' });
E.apply(g, 3, { t: 'bid', n: 250 }); assert.equal(g.phase, 'trump');

// Scoring a finished hand: nines of trump survive a set, and meld needs a counter
const finish = (bidderHand, otherHand, lastTrick, pts, counters, need = true) => {
  const x = table(); x.opts.needTrick = need;
  Object.assign(x, { phase: 'trickEnd', bidder: 0, high: 250, trump: 'S', leader: 0, trick: h(lastTrick), hands: [[], [], [], []], points: pts, counters });
  x.melds = [h(bidderHand), h(otherHand), [], []].map((c) => E.meldOf(c, 'S'));
  E.tick(x); return x.result;
};
let r = finish('9S 9S KS QS', 'AS AH AC AD', 'AH 9H 9H 9H', [60, 170], [6, 17]);
assert.equal(r.made, false); assert.deepEqual(r.delta, [-230, 270]);
r = finish('AS TS KS QS JS 9S', '9S KH QH', 'AH 9H 9H 9H', [230, 0], [23, 0]);
assert.deepEqual(r.delta, [410, 10], 'no counter: meld lost, nine kept');
r = finish('9S KH QH', '', '9H QC QD JC', [0, 240], [0, 24]);
assert.deepEqual(r.delta, [-240, 240], 'last trick alone is not a counter');
r = finish('', '9S KH QH', 'AH 9H 9H 9H', [230, 0], [23, 0], false);
assert.deepEqual(r.delta, [-250 + 0, 30].map((v, i) => (i ? 30 : r.made ? 250 : v)));

// Ending a hopeless hand at the meld
{
  const x = table();
  Object.assign(x, { phase: 'meld', bidder: 0, high: 300, trump: 'S', calls: [300, 'pass', 'pass', 'pass'], ready: [false, false, false, false] });
  x.melds = [h('9S KH QH'), h('AS AH AC AD'), [], []].map((c) => E.meldOf(c, 'S'));
  assert.equal(E.canConcede(x, 0), true); assert.equal(E.canConcede(x, 1), false);
  const y = JSON.parse(JSON.stringify(x)); y.high = 230; assert.equal(E.canConcede(y, 0), true, 'needs exactly 200'); y.high = 220; assert.equal(E.canConcede(y, 0), false, 'needs 190');
  E.apply(x, 0, { t: 'concede' });
  assert.deepEqual(x.result.delta, [-290, 100]); assert.equal(x.phase, 'handEnd');
  const d = decodeHand(encodeHand(x)); assert.equal(d.conceded, true); assert.equal(d.made, false); assert.equal(d.bid, 300);
}

// Seating by the host, through the real room code
{
  const { handle } = await import('./server/room.js');
  const rooms = new Map(), cp = (x) => JSON.parse(JSON.stringify(x));
  const store = { roomAvailable: async () => true, insert: async (c, s) => !!rooms.set(c, { version: 1, state: cp(s) }), get: async (c) => (rooms.has(c) ? cp(rooms.get(c)) : null),
    save: async (c, v, s) => rooms.get(c)?.version === v && !!rooms.set(c, { version: v + 1, state: cp(s) }), record: async () => {}, remove: async (c) => rooms.delete(c), touch: async () => {}, seen: async () => ({}) };
  const H = await handle(store, { op: 'create', name: 'Hal' }), code = H.code, as = (who, op, x = {}) => handle(store, { op, code, token: who.token, ...x }), names = (r) => r.view.seats.map((s) => s && (s.bot ? 'bot' : s.name));
  const U = await handle(store, { op: 'join', code, name: 'Una' });
  assert.deepEqual(names(U), ['Hal', null, 'Una', null]);
  await assert.rejects(as(U, 'swap', { a: 0, b: 1 }), /host/); await assert.rejects(as(U, 'bot', { seat: 1, on: true }), /host/);
  let r = await as(H, 'swap', { a: 0, b: 3 });
  assert.deepEqual(names(r), [null, null, 'Una', 'Hal']); assert.equal(r.host, 3, 'the host stays host in a new seat'); assert.equal(r.view.you, 3);
  assert.equal((await as(U, 'view')).host, 3);
  await assert.rejects(as(H, 'bot', { seat: 2, on: true }), /Una/); await assert.rejects(as(H, 'swap', { a: 1, b: 1 })); await assert.rejects(as(H, 'swap', { a: 1, b: 9 }));
  r = await as(H, 'bot', { seat: 1, on: true }); assert.deepEqual(names(r), [null, 'bot', 'Una', 'Hal']);
  const V = await handle(store, { op: 'join', code, name: 'Vic' }); assert.equal(V.view.you, 0, 'people only get open seats');
  await assert.rejects(handle(store, { op: 'join', code, name: 'Wes' }), /No open seats/);
  r = await as(H, 'swap', { a: 1, b: 2 }); assert.deepEqual(names(r), ['Vic', 'Una', 'bot', 'Hal']);
  await as(H, 'start'); await assert.rejects(as(H, 'swap', { a: 1, b: 2 }), /fixed/); await assert.rejects(handle(store, { op: 'join', code, name: 'Wes' }), /No open seats/);
  r = await as(H, 'bot', { seat: 2, on: false }); assert.equal(r.view.seats[2].bot, true); assert.equal(r.view.seats[2].keep, false);
  const X = await handle(store, { op: 'join', code, name: 'Wes' }); assert.equal(X.view.you, 2);
  await as(H, 'leave'); r = await as(X, 'view'); assert.equal(r.host, 0); await as(X, 'act', { action: { t: 'confidence', n: 90 } }).then(() => assert.fail(), () => {});
  assert(!JSON.stringify(r).includes(V.token), 'no seat tokens leak');
}

// Bot confidence can change during a game: at once before any call, otherwise from the next deal, and only by the host
{
  const x = table();
  E.apply(x, 0, { t: 'confidence', n: 120 }); assert.equal(x.opts.confidence, 120);
  E.apply(x, 0, { t: 'pass' }); E.apply(x, 0, { t: 'confidence', n: 80 });
  assert.equal(x.opts.confidence, 120); assert.equal(E.view(x, 1).opts.nextConfidence, 80);
  assert.throws(() => E.apply(x, 1, { t: 'confidence', n: 90 }), /host/); assert.throws(() => E.apply(x, 0, { t: 'confidence', n: 95 })); assert.throws(() => E.apply(x, 0, { t: 'confidence', n: 'toString' }));
  E.deal(x); assert.equal(x.opts.confidence, 80); assert(!('nextConfidence' in x.opts));
  E.apply(x, 0, { t: 'pass' }); E.apply(x, 0, { t: 'confidence', n: 110 }); E.apply(x, 0, { t: 'confidence', n: 80 });
  assert(!('nextConfidence' in x.opts), 'choosing the current level again cancels a waiting change');
}

// Five nines: the holder may have the cards redealt, by the same dealer, until their first call
{
  const ord = (a, b) => (a < b ? -1 : 1), deck = E.newDeck(), take = (pred, n) => deck.filter(pred).slice(0, n);
  const nn = take((c) => c[0] === '9', 5), rest = deck.filter((c) => !nn.includes(c));
  const x = table(); E.deal(x, [...rest.slice(0, 12), ...nn, ...rest.slice(12, 19), ...rest.slice(19)]); x.handNo = 1;
  assert.equal(E.nines(x.hands[1]), 5); assert(E.canRedeal(x, 1)); assert(!E.canRedeal(x, 0));
  assert.throws(() => E.apply(x, 0, { t: 'redeal' }));
  assert(E.view(x, 1).redeal); assert(!E.view(x, 0).redeal);
  E.apply(x, 1, { t: 'redeal' });                     // allowed even before it is their turn
  assert.equal(x.phase, 'redeal'); assert.equal(E.view(x, 2).redealNines.length, 5); E.tick(x);
  assert.equal(x.phase, 'bid'); assert.equal(x.dealer, 3); assert.equal(x.handNo, 1); assert.equal(x.turn, 0);
  const y = table(); E.deal(y, [...rest.slice(0, 12), ...nn, ...rest.slice(12)]);
  E.apply(y, 0, { t: 'pass' }); E.apply(y, 1, { t: 'pass' });
  assert.throws(() => E.apply(y, 1, { t: 'redeal' }), /first bid/);
  const weak = [...take((c) => ['QH', 'QC', 'JH'].includes(c.slice(0, 2)), 6), take((c) => c.startsWith('JC'), 1)[0]], other = rest.filter((c) => !weak.includes(c));
  const z = table(); E.deal(z, [...other.slice(0, 12), ...nn, ...weak, ...other.slice(12)]); z.seats[1].bot = true; E.apply(z, 0, { t: 'pass' });
  assert.deepEqual(E.botMove(z, 1), { t: 'redeal' }, 'a bot with five nines and a weak hand calls a redeal');
}

// A bot bidder gives up a bid it cannot reach, once the people have seen the meld
{
  const x = table();
  Object.assign(x, { phase: 'meld', bidder: 1, high: 400, trump: 'S', calls: ['pass', 400, 'pass', 'pass'], top: ['pass', 400, 'pass', 'pass'] });
  x.seats[1].bot = true;
  x.melds = [h('9S'), h('KH QH'), [], h('KC QC')].map((c) => E.meldOf(c, 'S'));
  x.ready = [false, true, true, true];
  E.apply(x, 0, { t: 'ready' });
  assert.equal(x.phase, 'handEnd'); assert.equal(x.result.conceded, true); assert.equal(x.result.made, false);
  const y = table();
  Object.assign(y, { phase: 'meld', bidder: 1, high: 260, trump: 'S', calls: ['pass', 260, 'pass', 'pass'] });
  y.seats[1].bot = true; y.melds = [h('9S'), h('KH QH'), [], h('KC QC')].map((c) => E.meldOf(c, 'S')); y.ready = [false, true, true, true];
  E.apply(y, 0, { t: 'ready' });
  assert.equal(y.phase, 'play', 'a bid that can still be made is played out');
}

// Simulated games
const N = Number(process.argv[2] || 1500);
let swaps = 0, legalSwaps = 0, gaveUp = 0, plays = 0, claims = 0, records = 0, hands = 0, made = 0, bunched = 0, bids = 0, opts;
for (let i = 0; i < N; i++) {
  opts = { pass: i % 2 === 0, needTrick: i % 3 === 0, target: [1000, 1500, 2000][i % 3], minBid: [150, 200, 250][i % 3] };
  const x = E.newGame(opts);
  let seen = '';
  x.seats[0] = { name: 'H', token: 'h', bot: false, away: false };
  E.startGame(x);
  for (let k = 0; x.phase !== 'gameEnd'; k++) {
    assert(k < 20000, 'game never ended');
    if (x.phase === 'bunched') bunched++;
    if (['handEnd', 'gameEnd', 'bunched'].includes(x.phase) && seen !== `${i}.${x.handNo}`) {
      seen = `${i}.${x.handNo}`; records++;
      const hex = encodeHand(x), d = decodeHand('\\x' + hex);
      const two = (h) => h.map((c) => c.slice(0, 2)).sort();
      assert.equal(hex.length, 62 + 2 * Math.ceil(x.plays.length * 5 / 8)); assert(hex.length <= 122);
      const sent = encodeHand(x, true);
      assert(plausible(sent), 'a real hand is accepted'); assert(!plausible(hex));
      assert.deepEqual(d.plays, x.plays.map((c) => c.slice(0, 2))); plays += d.plays.length;
      if (d.plays.length > 8) { const q = decodeHand(sent).plays; [q[4], q[5]] = [q[5], q[4]]; const y = { ...x, plays: q.map((c) => c + '0') }; if (!sameTricks(q, d.plays)) {
          // The swap is a real hand only if both players held both cards, so check that from the cards themselves
          const held = d.hands.map((h) => [...h]), mv = (f, t, cs) => cs.forEach((c) => { held[f].splice(held[f].indexOf(c), 1); held[t].push(c); }), p2 = (d.bidder + 2) % 4;
          if (d.toBidder) { mv(p2, d.bidder, d.toBidder); mv(d.bidder, p2, d.toPartner); }
          const first = d.plays.slice(0, 4), lead = (d.bidder + E.winningIndex(first, d.trump)) % 4;
          first.forEach((c, k) => { const s = (d.bidder + k) % 4; held[s].splice(held[s].indexOf(c), 1); });
          const both = held[lead].includes(d.plays[5]) && held[(lead + 1) % 4].includes(d.plays[4]);
          swaps++; if (both) legalSwaps++; else assert(!plausible(encodeHand(y, true)), 'reordered plays are refused');
        } } assert.equal(decodeHand(sent).solo, true);
      if (x.result && x.result.points[x.bidder % 2] > 10) { const f = parseInt(sent.slice(40, 42), 16) ^ 1; assert(!plausible(sent.slice(0, 40) + f.toString(16).padStart(2, '0') + sent.slice(42)), 'a false result is refused'); }
      assert.deepEqual(d.hands.map(two), x.dealt.map(two)); assert.deepEqual(d.calls, x.top); assert.equal(Math.max(0, ...d.calls.filter(Number.isInteger)), x.high); assert.equal(d.dealer, x.dealer);
      assert.equal(d.bidder, x.bidder); assert.equal(d.trump, x.trump); assert.equal(d.bid, x.high);
      assert.deepEqual(d.players, ['person', 'bot', 'bot', 'bot']);
      if (x.result) { assert.equal(d.made, x.result.made); assert.equal(d.trickPoints, x.result.conceded ? null : x.result.points[x.bidder % 2]); if (x.result.conceded) gaveUp++; }
      if (x.opts.pass && x.result) { assert.deepEqual(two(d.toBidder), two(x.passed[x.bidder])); assert.deepEqual(two(d.toPartner), two(x.passed[(x.bidder + 2) % 4])); }
    }
    if (x.hands.flat().length + x.trick.length + 4 * 0 > 48) assert.fail('extra cards');
    if (x.phase === 'meld' || x.phase === 'handEnd') {
      if (x.phase === 'handEnd') { hands++; made += x.result.made; bids += x.result.bid; assert.equal(x.result.points[0] + x.result.points[1], x.result.conceded ? 0 : 250); }
      E.apply(x, 0, { t: 'ready' });
    } else {
      // A claim must match what playing every card out would give, however the others play
      const s = x.turn;
      if (x.phase === 'play' && E.canClaim(x, s)) {
        claims++;
        const y = JSON.parse(JSON.stringify(x)); const t = s % 2;
        while (y.phase === 'play' || y.phase === 'trickEnd') {
          if (y.phase === 'trickEnd') { E.tick(y); continue; }
          if (y.turn === s) { assert(!y.trick.length); const tr = y.hands[s].filter((c) => c[1] === y.trump); E.apply(y, s, { t: 'play', card: tr[0] || y.hands[s][0] }); } else {
            const l = E.legalCards(y.hands[y.turn], y.trick, y.trump); E.apply(y, y.turn, { t: 'play', card: l[Math.floor(Math.random() * l.length)] });
          }
        }
        const z = JSON.parse(JSON.stringify(x)); E.apply(z, s, { t: 'claim' });
        assert.deepEqual(z.result.points, y.result.points); assert.deepEqual(z.scores, y.scores);
      }
      if (!E.tick(x)) E.apply(x, 0, E.botMove(x, 0));
    }
  }
  assert(x.scores[x.winner] >= x.opts.target);
  E.apply(x, 0, { t: 'ready' }); assert.equal(x.phase, 'bid'); assert.deepEqual(x.scores, [0, 0]);
}
console.log(`All checks passed. ${N} games, ${hands} hands, bids made ${(100 * made / hands).toFixed(0)}%, average bid ${(bids / hands).toFixed(1)}, thrown in ${bunched}, records checked ${records}, claims checked ${claims}, cards played recorded ${plays}, hopeless bids ended by bots ${gaveUp}, reordered hands checked ${swaps} (${legalSwaps} still possible)`);
