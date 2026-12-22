// Packs one finished hand into 30 to 61 bytes, for training the bots later.
//   0-14  the first three dealt hands, 5 bytes each (a count of 0-2 for each of the 24 cards, in base 3;
//         the fourth hand is whatever is left)
//   15-18 the most each seat called: 0 passed at once, 1 bid or bunch and nothing more, 2 never called,
//         otherwise its highest bid / 10 (version 1 kept only the last call, so losing bids read as 0)
//   19    who sat where, 2 bits a seat: 0 bot, 1 person, 2 Claude
//   20    dealer (2 bits), bidder (2), trump (2), cards were passed (1), bid was made (1)
//   21-23 the four cards the partner passed to the bidder, 5 bits each
//   24-26 the four cards the bidder passed back
//   27    winning bid / 10, or 0 if nobody opened
//   28    trick points won by the bidding team / 10, or 255 if the bidder ended the hand at the meld
//   29    format version, plus 128 for a game against bots (sent by the player's browser, not dealt by the server)
//         and 16 x how confidently the bots bid: 1 to 5 for 80% to 120%, 0 for hands from before that setting (100%)
// Version 3 adds the play of the cards:
//   30    how many cards were played (48, or fewer when someone took the rest or the hand ended at the meld)
//   31-   each card in the order played, 5 bits each. Who played it follows from the rules: the bidder
//         leads the first trick and whoever wins a trick leads the next.
// No names, table codes or times are stored. Meld is left out because it follows from the cards.
import { SUITS, RANKS, meldOf, legalCards, winningIndex, surelyTakesRest } from './engine.js';

const SIZE = 30, VERSION = 3;
const CARDS = SUITS.flatMap((s) => RANKS.map((r) => r + s));
const idx = (c) => CARDS.indexOf(c.slice(0, 2));
const counts = (h) => { const n = Array(24).fill(0); for (const c of h) n[idx(c)]++; return n; };
const put = (b, at, len, v) => { for (let i = len - 1; i >= 0; i--) { b[at + i] = v % 256; v = Math.floor(v / 256); } };
const get = (b, at, len) => { let v = 0; for (let i = 0; i < len; i++) v = v * 256 + b[at + i]; return v; };
const pack4 = (cs) => cs.map(idx).sort((a, b) => a - b).reduce((v, i) => v * 32 + i, 0);
const unpack4 = (v) => [3, 2, 1, 0].map((i) => CARDS[Math.floor(v / 32 ** i) % 32]);

export function encodeHand(g, solo = false) {
  if (!g.dealt) return null;
  const b = new Uint8Array(SIZE);
  for (let s = 0; s < 3; s++) put(b, s * 5, 5, counts(g.dealt[s]).reduce((v, n) => v * 3 + n, 0));
  (g.top ?? g.calls).forEach((c, s) => { b[15 + s] = c === null ? 2 : c === 'pass' ? 0 : c === 'bunch' ? 1 : c / 10; });
  b[19] = g.seats.reduce((v, x) => v * 4 + (x.bot || x.away ? 0 : x.ai ? 2 : 1), 0);
  const opened = g.bidder !== null;
  const to = opened && g.passed?.[g.bidder], back = opened && g.passed?.[(g.bidder + 2) % 4];
  const passed = !!(to && back);
  b[20] = g.dealer * 64 + (opened ? g.bidder * 16 + SUITS.indexOf(g.trump) * 4 : 0) + (passed ? 2 : 0) + (g.result?.made ? 1 : 0);
  if (passed) { put(b, 21, 3, pack4(to)); put(b, 24, 3, pack4(back)); }
  b[27] = opened ? g.high / 10 : 0;
  b[28] = g.conceded ? 255 : opened ? g.points[g.bidder % 2] / 10 : 0;
  const plays = g.plays && g.top ? g.plays : null; // hands begun before a format existed keep the older one
  b[29] = (plays ? 3 : g.top ? 2 : 1) + 16 * (g.opts?.confidence ? g.opts.confidence / 10 - 7 : 0) + (solo ? 128 : 0);
  let tail = [];
  if (plays) {
    let bits = plays.map((c) => idx(c).toString(2).padStart(5, '0')).join('');
    bits += '0'.repeat((8 - (bits.length % 8)) % 8);
    tail = [plays.length, ...(bits.match(/.{8}/g) || []).map((x) => parseInt(x, 2))];
  }
  return [...b, ...tail].map((x) => x.toString(16).padStart(2, '0')).join('');
}

export function decodeHand(hex) {
  const b = hex.replace(/^\\x/, '').match(/../g).map((x) => parseInt(x, 16));
  const left = Array(24).fill(2), hands = [];
  for (let s = 0; s < 3; s++) {
    let v = get(b, s * 5, 5);
    const n = Array(24);
    for (let i = 23; i >= 0; i--) { n[i] = v % 3; v = Math.floor(v / 3); left[i] -= n[i]; }
    hands.push(n);
  }
  hands.push(left);
  const f = b[20], opened = b[27] > 0;
  let plays = null;
  if ((b[29] & 15) >= 3 && b.length > SIZE) {
    const bits = b.slice(SIZE + 1).map((x) => x.toString(2).padStart(8, '0')).join('');
    plays = [...Array(b[SIZE])].map((_, i) => CARDS[parseInt(bits.slice(i * 5, i * 5 + 5), 2)]);
  }
  return {
    plays,
    hands: hands.map((n) => n.flatMap((k, i) => Array(k).fill(CARDS[i]))),
    calls: b.slice(15, 19).map((c) => ['pass', 'bunch', null][c] !== undefined ? ['pass', 'bunch', null][c] : c * 10),
    players: [0, 1, 2, 3].map((s) => ['bot', 'person', 'claude'][(b[19] >> (6 - 2 * s)) & 3]),
    dealer: f >> 6, bidder: opened ? (f >> 4) & 3 : null, trump: opened ? SUITS[(f >> 2) & 3] : null,
    toBidder: f & 2 ? unpack4(get(b, 21, 3)) : null, toPartner: f & 2 ? unpack4(get(b, 24, 3)) : null,
    version: b[29] & 15, confidence: (((b[29] >> 4) & 7) || 3) * 10 + 70, solo: b[29] > 127, bid: b[27] * 10, trickPoints: b[28] === 255 ? null : b[28] * 10, conceded: b[28] === 255, made: opened ? !!(f & 1) : null,
  };
}

// Checks that a record sent in by a browser describes a hand that could really have happened
export function plausible(hex) {
  if (typeof hex !== 'string' || !/^[0-9a-f]{62,122}$/.test(hex) || hex.length % 2) return false;
  const d = decodeHand(hex);
  if (!d.solo || d.version !== VERSION) return false;
  if (d.hands.some((h) => h.length !== 12) || d.players.filter((p) => p === 'person').length !== 1 || d.players.includes('claude')) return false;
  if (d.hands.flat().some((c) => !c) || !d.plays || d.plays.some((c) => !c)) return false;
  if (hex.length !== 2 * (SIZE + 1 + Math.ceil((d.plays.length * 5) / 8))) return false;
  const top = Math.max(0, ...d.calls.filter(Number.isInteger));
  if (d.bidder === null) return top === 0 && !d.plays.length;
  if (d.bid !== top || d.bid !== d.calls[d.bidder] || d.bid < 150) return false;
  if (d.conceded) return !d.made && !d.plays.length;
  if (d.trickPoints > 250) return false;
  const p = (d.bidder + 2) % 4, hands = [[...d.hands[d.bidder]], [...d.hands[p]]];
  const move = (from, to, cards) => cards.every((c) => { const i = from.indexOf(c); if (i < 0) return false; from.splice(i, 1); to.push(c); return true; });
  if (d.toBidder && !(move(hands[1], hands[0], d.toBidder) && move(hands[0], hands[1], d.toPartner))) return false;
  const all = d.hands.map((h) => [...h]);
  all[d.bidder] = hands[0]; all[p] = hands[1];
  const tp = played(all, d.plays, d.bidder, d.trump);
  if (tp === null || tp[d.bidder % 2] !== d.trickPoints) return false;
  const meld = hands.reduce((a, h) => a + meldOf(h.map((c, i) => c + i), d.trump).points, 0);
  return d.trickPoints <= 10 || d.made === (meld + d.trickPoints >= d.bid); // with no counters, house rules decide the meld
}

// Replays the cards and returns the trick points each team took, or null if a play breaks the rules.
// A hand that stops early must stop where the player on lead could take every remaining trick.
export function played(hands, plays, leader, trump) {
  const left = hands.map((h) => h.map((c, i) => c.slice(0, 2) + i));
  const pts = [0, 0], isPoint = (c) => 'ATK'.includes(c[0]);
  let trick = [], turn = leader;
  for (const c of plays) {
    const i = left[turn].findIndex((x) => x.startsWith(c));
    if (i < 0 || !legalCards(left[turn], trick, trump).some((x) => x.startsWith(c))) return null;
    trick.push(left[turn].splice(i, 1)[0]);
    if (trick.length < 4) { turn = (turn + 1) % 4; continue; }
    const w = (turn + 1 + winningIndex(trick, trump)) % 4;
    pts[w % 2] += trick.filter(isPoint).length * 10;
    trick = []; turn = w;
  }
  if (trick.length) return null;
  if (plays.length < 48) {
    if (!surelyTakesRest(left[turn], left.flatMap((h, i) => (i === turn ? [] : h)), trump)) return null;
    pts[turn % 2] += left.flat().filter(isPoint).length * 10;
  }
  pts[turn % 2] += 10; // the last trick
  return pts;
}
