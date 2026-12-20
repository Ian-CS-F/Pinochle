// Packs one finished hand into 30 bytes, for training the bots later.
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
//   29    format version
// No names, table codes or times are stored. Meld is left out because it follows from the cards.
import { SUITS, RANKS } from './engine.js';

const SIZE = 30, VERSION = 2;
const CARDS = SUITS.flatMap((s) => RANKS.map((r) => r + s));
const idx = (c) => CARDS.indexOf(c.slice(0, 2));
const counts = (h) => { const n = Array(24).fill(0); for (const c of h) n[idx(c)]++; return n; };
const put = (b, at, len, v) => { for (let i = len - 1; i >= 0; i--) { b[at + i] = v % 256; v = Math.floor(v / 256); } };
const get = (b, at, len) => { let v = 0; for (let i = 0; i < len; i++) v = v * 256 + b[at + i]; return v; };
const pack4 = (cs) => cs.map(idx).sort((a, b) => a - b).reduce((v, i) => v * 32 + i, 0);
const unpack4 = (v) => [3, 2, 1, 0].map((i) => CARDS[Math.floor(v / 32 ** i) % 32]);

export function encodeHand(g) {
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
  b[29] = g.top ? VERSION : 1;
  return [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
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
  return {
    hands: hands.map((n) => n.flatMap((k, i) => Array(k).fill(CARDS[i]))),
    calls: b.slice(15, 19).map((c) => ['pass', 'bunch', null][c] !== undefined ? ['pass', 'bunch', null][c] : c * 10),
    players: [0, 1, 2, 3].map((s) => ['bot', 'person', 'claude'][(b[19] >> (6 - 2 * s)) & 3]),
    dealer: f >> 6, bidder: opened ? (f >> 4) & 3 : null, trump: opened ? SUITS[(f >> 2) & 3] : null,
    toBidder: f & 2 ? unpack4(get(b, 21, 3)) : null, toPartner: f & 2 ? unpack4(get(b, 24, 3)) : null,
    version: b[29], bid: b[27] * 10, trickPoints: b[28] === 255 ? null : b[28] * 10, conceded: b[28] === 255, made: opened ? !!(f & 1) : null,
  };
}
