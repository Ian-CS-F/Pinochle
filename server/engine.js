// Pinochle rules engine: single deck, four-handed partnership.
// Pure logic with no network or page code, so the server and the browser share it.
// A card is a 3-character string: rank + suit + copy, e.g. "AS1", "TH2" (T = 10).

export const SUITS = ['S', 'H', 'C', 'D'];
export const RANKS = ['9', 'J', 'Q', 'K', 'T', 'A']; // low to high
export const MELD = {
  run: [0, 150, 1500], royal: [0, 40, 80], marriage: [0, 20, 40], dix: [0, 10, 20],
  aces: [0, 100, 1000], kings: [0, 80, 800], queens: [0, 60, 600], jacks: [0, 40, 400],
  pinochle: [0, 40, 300],
};
export const ROUND_ROBIN = 240; // a marriage in every suit: 80 kings + 60 queens + 40 + 3 x 20
export const COUNTER = 10; // each A, 10 or K taken, and the last trick
export const TRICK_TOTAL = 250;
export const BID_STEP = 10;
export const DEFAULT_OPTS = { target: 1500, minBid: 250, pass: true, needTrick: true, confidence: 100 };
// How far bots bid: the percentage of a hand's estimated score they will go up to
export const CONFIDENCE = { 80: 'Timid', 90: 'Careful', 100: 'Even', 110: 'Bold', 120: 'Reckless' };
const MAX_BID = 4000;

const rank = (c) => c[0];
const suit = (c) => c[1];
const pow = (c) => RANKS.indexOf(c[0]);
const isPoint = (c) => 'ATK'.includes(c[0]);
const next = (s) => (s + 1) % 4;
export const teamOf = (s) => s % 2;

function rnd(n) {
  const a = new Uint32Array(1);
  const lim = Math.floor(0x100000000 / n) * n;
  do crypto.getRandomValues(a); while (a[0] >= lim);
  return a[0] % n;
}

export function newDeck() {
  const d = [];
  for (const s of SUITS) for (const r of RANKS) d.push(r + s + '1', r + s + '2');
  return d;
}

function shuffle(d) {
  for (let i = d.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}

/* ---------- melding ---------- */

export function meldOf(hand, trump) {
  const n = {};
  for (const c of hand) n[c[0] + c[1]] = (n[c[0] + c[1]] || 0) + 1;
  const q = (r, s) => n[r + s] || 0;
  const items = [];
  const used = new Set();
  const use = (r, s, k) => {
    for (const c of hand) if (k > 0 && rank(c) === r && suit(c) === s) { used.add(c); k--; }
  };
  const add = (name, points) => items.push({ name, points });

  const runs = Math.min(...['A', 'T', 'K', 'Q', 'J'].map((r) => q(r, trump)));
  if (runs) {
    add(runs === 2 ? 'Double family' : 'Family', MELD.run[runs]);
    for (const r of 'ATKQJ') use(r, trump, runs);
  }
  const pairsIn = (s) => Math.min(q('K', s), q('Q', s));
  const robin = !runs && SUITS.every(pairsIn) && SUITS.some((s) => q('K', s) < 2) && SUITS.some((s) => q('Q', s) < 2);
  if (robin) { add('Round robin', ROUND_ROBIN); for (const s of SUITS) { use('K', s, 1); use('Q', s, 1); } }
  for (const s of SUITS) {
    const pairs = pairsIn(s);
    const k = (s === trump ? pairs - runs : pairs) - (robin ? 1 : 0);
    if (k > 0) {
      const label = s === trump ? 'Trump marriage' : 'Marriage';
      add(k === 2 ? `${label} x2` : label, (s === trump ? MELD.royal : MELD.marriage)[k]);
      items[items.length - 1].suit = s;
      use('K', s, pairs); use('Q', s, pairs);
    }
  }
  if (runs === 1) for (const [r, name] of [['K', 'king'], ['Q', 'queen']]) { // beside a family, a lone extra king or queen makes one more marriage
    if (q(r, trump) === 2 && pairsIn(trump) === 1) { add(`Extra ${name} with family`, MELD.marriage[1]); use(r, trump, 2); }
  }
  const dix = q('9', trump);
  if (dix) { add(dix === 2 ? '9 of trump x2' : '9 of trump', MELD.dix[dix]); items[items.length - 1].nine = true; use('9', trump, dix); }
  for (const [r, key, label] of [['A', 'aces', 'Aces'], ['K', 'kings', 'Kings'], ['Q', 'queens', 'Queens'], ['J', 'jacks', 'Jacks']]) {
    if (robin && (r === 'K' || r === 'Q')) continue; // already inside the round robin
    const k = Math.min(...SUITS.map((s) => q(r, s)));
    if (k) { add(k === 2 ? `Double ${label.toLowerCase()} around` : `${label} around`, MELD[key][k]); for (const s of SUITS) use(r, s, k); }
  }
  const p = Math.min(q('Q', 'S'), q('J', 'D'));
  if (p) { add(p === 2 ? 'Double pinochle' : 'Pinochle', MELD.pinochle[p]); use('Q', 'S', p); use('J', 'D', p); }
  return { points: items.reduce((a, i) => a + i.points, 0), items, cards: [...used] };
}

/* ---------- tricks ---------- */

export function winningIndex(cards, trump) {
  let w = 0;
  for (let i = 1; i < cards.length; i++) {
    const a = cards[i], b = cards[w];
    if (suit(a) === suit(b) ? pow(a) > pow(b) : suit(a) === trump) w = i;
  }
  return w; // strict ">" means the first of two identical cards wins
}

export function legalCards(hand, trickCards, trump) {
  if (!trickCards.length) return [...hand];
  const led = suit(trickCards[0]);
  const best = trickCards[winningIndex(trickCards, trump)];
  const follow = hand.filter((c) => suit(c) === led);
  if (follow.length) {
    if (suit(best) !== led) return follow; // already trumped: follow, no need to play high
    const over = follow.filter((c) => pow(c) > pow(best));
    return over.length ? over : follow;
  }
  const trumps = hand.filter((c) => suit(c) === trump);
  if (trumps.length) {
    const over = suit(best) === trump ? trumps.filter((c) => pow(c) > pow(best)) : trumps;
    return over.length ? over : trumps;
  }
  return [...hand];
}

// True when the player on lead is certain to win every remaining trick, judging only from their own
// cards and which cards have not been played yet (never from who holds them).
export function surelyTakesRest(hand, unseen, trump) {
  if (hand.length < 2) return false;
  const high = (c) => !unseen.some((u) => suit(u) === suit(c) && pow(u) > pow(c)); // a tie goes to the card led first
  if (!hand.every(high)) return false;
  const out = unseen.filter((c) => suit(c) === trump).length;
  // Leading trumps first must pull every missing trump, even if one player holds them all
  return out === 0 || hand.every((c) => suit(c) === trump) || hand.filter((c) => suit(c) === trump).length >= out;
}
export const canClaim = (g, s) => g.phase === 'play' && g.turn === s && !g.trick.length
  && surelyTakesRest(g.hands[s], g.hands.flatMap((h, i) => (i === s ? [] : h)), g.trump);

/* ---------- game state ---------- */

export function newGame(opts = {}) {
  const o = { ...DEFAULT_OPTS };
  if ([1000, 1500, 2000, 2500].includes(opts.target)) o.target = opts.target;
  if ([150, 200, 250].includes(opts.minBid)) o.minBid = opts.minBid;
  if (Object.hasOwn(CONFIDENCE, opts.confidence)) o.confidence = Number(opts.confidence);
  if (typeof opts.pass === 'boolean') o.pass = opts.pass;
  if (typeof opts.needTrick === 'boolean') o.needTrick = opts.needTrick;
  return {
    opts: o, phase: 'lobby', handNo: 0, dealer: 0, turn: null,
    seats: [null, null, null, null], // {name, token, bot, away}
    scores: [0, 0], history: [],
  };
}

const BOT_NAMES = ['Juniper', 'Aspen', 'Rowan', 'Alder', 'Hazel', 'Linden', 'Laurel', 'Tamarack'];
const freeNames = (g) => shuffle(BOT_NAMES.filter((n) => !g.seats.some((s) => s && s.name === n)));
export function fillBots(g) {
  const free = freeNames(g);
  g.seats = g.seats.map((s) => s || { name: free.pop(), token: null, bot: true, away: false });
}
// A bot the host chose for a seat. keep: people who join later can't take the seat over
export const keptBot = (g) => ({ name: freeNames(g)[0], token: null, bot: true, away: false, keep: true });
// The host is marked on the person, so it stays with them when seats change; otherwise it is the first person
export const hostOf = (g) => { const i = g.seats.findIndex((s) => s?.host && !s.bot); return i >= 0 ? i : g.seats.findIndex((s) => s && !s.bot); };
const auto = (g, s) => g.seats[s].bot || g.seats[s].away;

export function deal(g, fixed) {
  if (g.opts.nextConfidence) { g.opts.confidence = g.opts.nextConfidence; delete g.opts.nextConfidence; }
  const d = fixed || shuffle(newDeck());
  g.handNo++;
  g.hands = [0, 1, 2, 3].map((i) => d.slice(i * 12, i * 12 + 12));
  g.dealt = g.hands.map((h) => [...h]); // kept for the hand record, never shown to players
  Object.assign(g, {
    phase: 'bid', turn: next(g.dealer), calls: [null, null, null, null], top: [null, null, null, null], high: 0, bidder: null,
    trump: null, passed: null, melds: null, ready: null, trick: [], leader: null, lastTrick: null, conceded: false, plays: [],
    points: [0, 0], counters: [0, 0], tricks: [0, 0], result: null,
  });
}

export function startGame(g) {
  fillBots(g);
  g.scores = [0, 0]; g.history = []; g.handNo = 0; g.dealer = rnd(4);
  deal(g);
}

function fail(msg) { throw new Error(msg); }

// calls[s]: null = not called yet, 'pass' = out, 'bunch' = said "bid or bunch", number = last bid
function advanceBid(g) {
  const opened = g.bidder !== null;
  for (let i = 1; i <= 4; i++) {
    const s = (g.turn + i) % 4;
    if (s === g.bidder) { // everyone else is out
      g.turn = s; g.phase = 'trump';
      return;
    }
    const c = g.calls[s];
    if (c === null || (opened && c !== 'pass')) { g.turn = s; return; }
  }
  // Nobody opened: the hand is bunched and the next dealer deals
  g.phase = 'bunched'; g.turn = null;
}

function startMeld(g) {
  g.melds = g.hands.map((h) => meldOf(h, g.trump));
  g.ready = [0, 1, 2, 3].map((s) => g.seats[s].bot);
  g.phase = 'meld'; g.turn = null;
}

function startPlay(g) {
  g.phase = 'play'; g.leader = g.bidder; g.turn = g.bidder; g.trick = [];
}

// Points for 9s of trump. These can never be lost.
export const teamNines = (g, t) => [t, t + 2].reduce((a, s) => a + g.melds[s].items.filter((i) => i.nine).reduce((x, i) => x + i.points, 0), 0);
export const teamMeld = (g, t) => g.melds[t].points + g.melds[t + 2].points;

// With 200 or more of the 250 trick points still needed, the bidder may give up the hand at the meld
export const CONCEDE_AT = 200;
// House rule: a player dealt 5 or more nines may have the cards thrown in, before making any call
export const REDEAL_NINES = 5;
export const nines = (h) => h.filter((c) => rank(c) === '9').length;
export const canRedeal = (g, s) => g.phase === 'bid' && g.calls[s] === null && nines(g.hands[s]) >= REDEAL_NINES;
export const canConcede = (g, s) => g.phase === 'meld' && s === g.bidder && g.high - teamMeld(g, teamOf(s)) >= CONCEDE_AT;

function scoreHand(g) {
  const bt = teamOf(g.bidder);
  const meld = [teamMeld(g, 0), teamMeld(g, 1)];
  const nines = [teamNines(g, 0), teamNines(g, 1)];
  const counted = meld.map((m, t) => (g.opts.needTrick && !g.counters[t] && !g.conceded ? nines[t] : m));
  const total = counted.map((m, t) => m + g.points[t]);
  const made = !g.conceded && total[bt] >= g.high;
  const delta = [...total];
  if (!made) delta[bt] = nines[bt] - g.high; // set: loses the bid and the hand, keeps 9s of trump
  g.scores = g.scores.map((s, t) => s + delta[t]);
  g.result = { bid: g.high, bidder: g.bidder, trump: g.trump, meld: counted, rawMeld: meld, nines, points: [...g.points], made, delta, scores: [...g.scores], conceded: !!g.conceded };
  g.history.push(g.result);
  const over = g.scores.map((s) => s >= g.opts.target);
  if (over[0] || over[1]) {
    // If both teams cross the line on the same hand, the bidding team wins
    g.winner = over[0] && over[1] ? bt : over[0] ? 0 : 1;
    g.phase = 'gameEnd';
  } else g.phase = 'handEnd';
  g.ready = [0, 1, 2, 3].map((s) => g.seats[s].bot);
  g.turn = null;
}

function finishTrick(g) {
  const w = (g.leader + winningIndex(g.trick, g.trump)) % 4;
  const t = teamOf(w);
  const won = g.trick.filter(isPoint).length;
  g.points[t] += won * COUNTER;
  g.counters[t] += won;
  g.tricks[t]++;
  g.lastTrick = { cards: g.trick, leader: g.leader, winner: w };
  g.trick = [];
  if (g.hands.every((h) => !h.length)) { g.points[t] += COUNTER; scoreHand(g); return; }
  g.leader = w; g.turn = w; g.phase = 'play';
}

const allReady = (g) => [0, 1, 2, 3].every((s) => g.ready[s] || auto(g, s));

export function apply(g, s, a) {
  const mine = g.turn === s;
  switch (a.t) {
    case 'confidence': { // the host may change how far bots bid; once a call is made it waits for the next deal, so one hand has one level
      if (s !== hostOf(g)) fail('Only the host can change the bots.');
      if (!Object.hasOwn(CONFIDENCE, a.n)) fail('Unknown bot confidence.');
      delete g.opts.nextConfidence;
      if (g.phase === 'bid' && g.calls.every((c) => c === null)) g.opts.confidence = Number(a.n);
      else if (Number(a.n) !== (g.opts.confidence ?? 100)) g.opts.nextConfidence = Number(a.n);
      return;
    }
    case 'bid': {
      if (g.phase !== 'bid' || !mine) fail('It is not your turn to bid.');
      const min = g.high ? g.high + BID_STEP : g.opts.minBid;
      if (!Number.isInteger(a.n) || a.n < min || a.n > MAX_BID) fail(`The bid must be at least ${min}.`);
      if (a.n % BID_STEP) fail(`Bids go up in steps of ${BID_STEP}.`);
      g.calls[s] = a.n; if (g.top) g.top[s] = a.n; g.high = a.n; g.bidder = s;
      return advanceBid(g);
    }
    case 'pass':
      if (g.phase !== 'bid' || !mine) fail('It is not your turn to bid.');
      g.calls[s] = 'pass'; if (g.top) g.top[s] ??= 'pass';
      return advanceBid(g);
    case 'redeal':
      if (!canRedeal(g, s)) fail(`You can call a redeal only with ${REDEAL_NINES} or more nines, before your first bid.`);
      g.phase = 'redeal'; g.turn = null; g.redealBy = s;
      return;
    case 'bunch':
      if (g.phase !== 'bid' || !mine) fail('It is not your turn to bid.');
      if (g.bidder !== null) fail('Someone has opened, so you can only bid or pass.');
      g.calls[s] = 'bunch'; if (g.top) g.top[s] = 'bunch';
      return advanceBid(g);
    case 'trump':
      if (g.phase !== 'trump' || !mine) fail('Only the winning bidder names trump.');
      if (!SUITS.includes(a.suit)) fail('Pick a suit.');
      g.trump = a.suit;
      if (g.opts.pass) { g.phase = 'passTo'; g.turn = (g.bidder + 2) % 4; g.passed = {}; } else startMeld(g);
      return;
    case 'give': {
      if (!['passTo', 'passBack'].includes(g.phase) || !mine) fail('It is not your turn to pass cards.');
      const cs = Array.isArray(a.cards) ? [...new Set(a.cards)] : [];
      if (cs.length !== 4 || !cs.every((c) => g.hands[s].includes(c))) fail('Choose exactly 4 of your cards.');
      const p = (s + 2) % 4;
      g.hands[s] = g.hands[s].filter((c) => !cs.includes(c));
      g.hands[p].push(...cs);
      g.passed[p] = cs;
      if (g.phase === 'passTo') { g.phase = 'passBack'; g.turn = g.bidder; } else startMeld(g);
      return;
    }
    case 'ready':
      if (!['meld', 'handEnd', 'gameEnd'].includes(g.phase)) fail('Nothing to confirm right now.');
      g.ready[s] = true;
      return settle(g);
    case 'play':
      if (g.phase !== 'play' || !mine) fail('It is not your turn.');
      if (!g.hands[s].includes(a.card)) fail('You do not hold that card.');
      if (!legalCards(g.hands[s], g.trick, g.trump).includes(a.card)) fail('That card is not allowed on this trick.');
      g.hands[s] = g.hands[s].filter((c) => c !== a.card);
      g.trick.push(a.card);
      g.plays?.push(a.card); // every card in the order played, for the hand record
      if (g.trick.length === 4) { g.phase = 'trickEnd'; g.turn = null; } else g.turn = next(s);
      return;
    case 'concede':
      if (!canConcede(g, s)) fail('You can only end the hand when you need 200 or more from tricks.');
      g.conceded = true;
      return scoreHand(g);
    case 'claim': {
      if (!canClaim(g, s)) fail('You can\'t be sure of every trick yet.');
      const t = teamOf(s), n = g.hands[s].length, won = g.hands.flat().filter(isPoint).length;
      g.points[t] += (won + 1) * COUNTER; // the last trick is included
      g.counters[t] += won; g.tricks[t] += n;
      g.hands = [[], [], [], []];
      scoreHand(g);
      g.result.claim = { by: s, tricks: n };
      return;
    }
    default: fail('Unknown move.');
  }
}

// Moves on once everyone has confirmed the meld or the score
export function settle(g) {
  if (!['meld', 'handEnd', 'gameEnd'].includes(g.phase) || !allReady(g)) return;
  if (!g.seats.some((x) => !x.bot && !x.away)) return;
  if (g.phase === 'meld') {
    // A bot that can't make its bid even by taking every trick ends the hand instead of playing it out
    if (auto(g, g.bidder) && g.high - teamMeld(g, teamOf(g.bidder)) > TRICK_TOTAL) { say(g, g.bidder, `Its team needs ${g.high - teamMeld(g, teamOf(g.bidder))} from tricks to make ${g.high}, but only ${TRICK_TOTAL} are possible, so it ends the hand at the meld.`); g.conceded = true; return scoreHand(g); }
    startPlay(g);
  }
  else if (g.phase === 'handEnd') { g.dealer = next(g.dealer); deal(g); } else {
    delete g.winner;
    startGame(g);
  }
}

// True when the table should move on by itself (a bot's turn, or a pause ending)
export function needsTick(g) {
  if (g.phase === 'trickEnd' || g.phase === 'bunched' || g.phase === 'redeal') return true;
  return g.turn !== null && g.turn !== undefined && g.phase !== 'lobby' && auto(g, g.turn);
}

export function tick(g) {
  if (!needsTick(g)) return false;
  if (g.phase === 'trickEnd') finishTrick(g);
  else if (g.phase === 'bunched') { g.dealer = next(g.dealer); deal(g); } else if (g.phase === 'redeal') { g.handNo--; deal(g); } /* the same dealer deals again */ else apply(g, g.turn, botMove(g, g.turn));
  return true;
}

/* ---------- what one player is allowed to see ---------- */

export function view(g, seat) {
  const v = {
    phase: g.phase, opts: g.opts, you: seat, dealer: g.dealer, turn: g.turn, handNo: g.handNo,
    seats: g.seats.map((s) => s && { name: s.name, bot: !!s.bot, away: !!s.away, keep: !!s.keep }),
    scores: g.scores, history: g.history, needsTick: needsTick(g),
  };
  if (g.phase === 'lobby') return v;
  const hand = g.hands[seat];
  Object.assign(v, {
    hand, counts: g.hands.map((h) => h.length), calls: g.calls, high: g.high, bidder: g.bidder, trump: g.trump,
    trick: g.trick, leader: g.leader, lastTrick: g.lastTrick, points: g.points, tricks: g.tricks,
    ready: g.ready, result: g.result, winner: g.winner, received: (g.passed && g.passed[seat]) || null,
  });
  if (g.melds) v.melds = g.phase === 'meld' ? g.melds : g.melds.map((m) => ({ points: m.points, items: m.items }));
  if (canConcede(g, seat)) v.concede = true;
  if (canRedeal(g, seat)) v.redeal = true;
  if (g.phase === 'redeal') Object.assign(v, { redealBy: g.redealBy, redealNines: g.hands[g.redealBy].filter((c) => rank(c) === '9') });
  if (['bid', 'trump', 'passTo', 'passBack'].includes(g.phase)) {
    v.meldBySuit = Object.fromEntries(SUITS.map((s) => [s, meldOf(hand, s).points]));
  }
  if (g.phase === 'play' && g.turn === seat) { v.legal = legalCards(hand, g.trick, g.trump); v.claim = canClaim(g, seat); }
  return v;
}

/* ---------- bots: they only use what their own seat could see ---------- */

// Expected meld plus trick points for the bidder's team, judged only from the bidder's 12 dealt cards.
// The weights were fitted to 140,000 simulated bot hands (see dev/simulate.mjs); re-fit them as real hands build up.
const WORTH = {
  base: 122, meld: 0.7, trump: { A: 46, T: 32, K: 30, Q: 27, J: 25, 9: 15 }, sideAce: 21,
  aces3: 26, aces4: 4, family4: 20, family5: -12, void: 2, queenS: 11, jackD: 13, kings3: 4, queens3: 7,
  noPass: -109, // without the 4-card pass a hand is worth this much less
};
export function handValue(hand, t, passing = true) {
  const has = (r, s) => hand.some((c) => rank(c) === r && suit(c) === s);
  const suitsWith = (r) => SUITS.filter((s) => has(r, s)).length;
  let v = WORTH.base + WORTH.meld * meldOf(hand, t).points + (passing ? 0 : WORTH.noPass);
  for (const c of hand) v += suit(c) === t ? WORTH.trump[rank(c)] : rank(c) === 'A' ? WORTH.sideAce : 0;
  const family = [...'ATKQJ'].filter((r) => has(r, t)).length, aces = suitsWith('A');
  v += aces === 4 ? WORTH.aces4 : aces === 3 ? WORTH.aces3 : 0;
  v += family === 5 ? WORTH.family5 : family === 4 ? WORTH.family4 : 0;
  v += WORTH.void * SUITS.filter((s) => !hand.some((c) => suit(c) === s)).length;
  v += (has('Q', 'S') ? WORTH.queenS : 0) + (has('J', 'D') ? WORTH.jackD : 0);
  return v + (suitsWith('K') === 3 ? WORTH.kings3 : 0) + (suitsWith('Q') === 3 ? WORTH.queens3 : 0);
}

/* ---------- explaining the bots (only when a page asks, as in the bot-thinking mode) ---------- */
let explainer = null;
export function onWhy(fn) { explainer = fn; }
const say = (g, s, text) => { if (explainer) explainer(s, text, g); };
const SYM = { S: '\u2660\uFE0E', H: '\u2665\uFE0E', C: '\u2663\uFE0E', D: '\u2666\uFE0E' };
export const label = (c) => (rank(c) === 'T' ? '10' : rank(c)) + SYM[suit(c)];
const estimates = (hand, passing) => SUITS.map((t) => [t, Math.round(handValue(hand, t, passing))]).sort((a, b) => b[1] - a[1]);
const estText = (est) => est.map(([t, v]) => `${SYM[t]} ${v}`).join(', ');

function bestTrump(hand, passing) {
  return SUITS.map((s) => [s, handValue(hand, s, passing)]).sort((a, b) => b[1] - a[1])[0];
}

function botBid(g, s) {
  const partner = (s + 2) % 4;
  const est = estimates(g.hands[s], g.opts.pass);
  const pct = g.opts.confidence ?? 100;
  let limit = bestTrump(g.hands[s], g.opts.pass)[1] * pct / 100;
  const partnerIn = typeof g.calls[partner] === 'number';
  if (partnerIn) limit -= 30; // partner is already bidding, so there is less reason to push
  const min = g.high ? g.high + BID_STEP : g.opts.minBid;
  const othersOut = [next(s), (s + 3) % 4].every((o) => g.calls[o] === 'pass');
  const go = (m, what, why) => { say(g, s, `${what} Estimates: ${estText(est)}. Limit ${Math.round(limit)}${pct === 100 ? '' : `, ${pct}% of its best`}${partnerIn ? ', after 30 off because its partner is bidding' : ''}. ${why}`); return m; };
  if (g.bidder === partner && (othersOut || limit < g.high + 80)) return go({ t: 'pass' }, 'Passes.', othersOut ? 'Its partner holds the bid and both opponents are out.' : `Its partner holds the bid at ${g.high}, and its limit is less than 80 above that.`);
  if (limit >= min) return go({ t: 'bid', n: min }, `Bids ${min}.`, 'That is within its limit.');
  if (g.bidder === null && limit >= min - 60) return go({ t: 'bunch' }, 'Bid or bunch.', `Its limit is within 60 of ${min} and nobody has opened.`);
  return go({ t: 'pass' }, 'Passes.', `The next bid, ${min}, is over its limit.`);
}

function giveToBidder(hand, t) {
  const val = (c) => {
    const r = rank(c);
    const dup = hand.filter((x) => x[0] === c[0] && x[1] === c[1] && x < c).length;
    if (suit(c) === t) return ({ A: 14, T: 12, K: 11, Q: 11, J: 10, 9: 3 })[r] - dup * 4;
    if (r === 'A') return 8 - dup;
    if ((r === 'Q' && suit(c) === 'S') || (r === 'J' && suit(c) === 'D')) return 5 - dup;
    return pow(c) / 10;
  };
  return [...hand].sort((a, b) => val(b) - val(a)).slice(0, 4);
}
// The partner pictures hands the bidder could be holding (built from cards it can't see, strong enough for the bid
// and best in the trump named), then sends the 4 cards that help most across all of them.
const PASS_LOOKS = 40;
function bidderHands(g, s) {
  const hand = g.hands[s], t = g.trump, pool = newDeck().filter((c) => !hand.includes(c)), found = [];
  for (let i = 0; i < 4000 && found.length < PASS_LOOKS; i++) {
    for (let a = 0; a < 12; a++) { const j = a + Math.floor(Math.random() * (pool.length - a)); [pool[a], pool[j]] = [pool[j], pool[a]]; }
    const h = pool.slice(0, 12), v = handValue(h, t);
    if (v >= g.high - 20 && SUITS.every((q) => q === t || handValue(h, q) <= v)) found.push(h);
  }
  return found;
}
function passToBidder(g, s) {
  const hand = g.hands[s], t = g.trump, looks = bidderHands(g, s), n = hand.length, seen = new Set();
  if (!looks.length) { const c = giveToBidder(hand, t); say(g, s, `Passes ${c.map(label).join(' ')}. Trump first, then aces, then pinochle cards.`); return c; }
  let best = null, bestV = -1e9, bestMeld = 0;
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) for (let d = c + 1; d < n; d++) {
    const give = [hand[a], hand[b], hand[c], hand[d]], key = give.map((x) => x.slice(0, 2)).sort().join('');
    if (seen.has(key)) continue;
    seen.add(key);
    const meld = looks.reduce((v, h) => v + meldOf([...h, ...give], t).points, 0) / looks.length;
    let v = meld + 0.8 * meldOf(hand.filter((x) => !give.includes(x)), t).points;
    for (const x of give) v += (suit(x) === t ? 25 : 0) + (rank(x) === 'A' ? 20 : 0);
    if (v > bestV) { bestV = v; best = give; bestMeld = meld; }
  }
  say(g, s, `Passes ${best.map(label).join(' ')}. It pictured ${looks.length} hands its partner could be bidding on and tried every 4 cards. These gave its partner about ${Math.round(bestMeld)} meld on average, and it also counts 25 for each trump, 20 for each ace and most of the meld it keeps.`);
  return best;
}

function giveBack(hand, t) {
  // Try every 4-card discard and keep the best 12
  let best = null, bestV = -1e9;
  const n = hand.length;
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) for (let d = c + 1; d < n; d++) {
    const keep = hand.filter((_, i) => i !== a && i !== b && i !== c && i !== d);
    let v = meldOf(keep, t).points;
    for (const x of keep) v += (suit(x) === t ? 15 : 0) + (rank(x) === 'A' ? 15 : 0);
    if (v > bestV) { bestV = v; best = [hand[a], hand[b], hand[c], hand[d]]; }
  }
  return best;
}
const giveBackSay = (g, s, cards) => { const keep = g.hands[s].filter((c) => !cards.includes(c)); say(g, s, `Passes back ${cards.map(label).join(' ')}, keeping ${meldOf(keep, g.trump).points} meld. It tried every 4 cards and kept the 12 worth most, counting meld plus 15 for each trump and each ace.`); };

function botPlay(g, s) {
  const { trick, trump } = g;
  const legal = legalCards(g.hands[s], trick, trump);
  if (legal.length === 1) return legal[0];
  const cheap = (c) => pow(c) + (isPoint(c) ? 6 : 0) + (suit(c) === trump ? 12 : 0);
  const low = [...legal].sort((a, b) => cheap(a) - cheap(b));
  if (!trick.length) {
    const aces = legal.filter((c) => rank(c) === 'A');
    const trumps = legal.filter((c) => suit(c) === trump);
    if (teamOf(s) === teamOf(g.bidder) && trumps.length > 3 && trumps.some((c) => rank(c) === 'A')) return trumps.find((c) => rank(c) === 'A');
    const side = aces.filter((c) => suit(c) !== trump);
    if (side.length) return side[0];
    return low[0];
  }
  const w = winningIndex(trick, trump);
  const best = trick[w];
  const partnerWinning = (g.leader + w) % 4 === (s + 2) % 4;
  const last = trick.length === 3;
  const beats = (c) => winningIndex([...trick, c], trump) === trick.length;
  const losers = low.filter((c) => !beats(c));
  const winners = low.filter(beats);
  if (partnerWinning && losers.length && (last || rank(best) === 'A')) {
    const give = losers.filter((c) => 'TK'.includes(rank(c)) && suit(c) !== trump);
    return give.length ? give[0] : losers[0];
  }
  if (winners.length) {
    if (last) { // win it with a 10 or King if possible, saving the Ace
      const pts = winners.filter((c) => 'TK'.includes(rank(c)));
      return pts[0] || winners[0];
    }
    const ace = winners.find((c) => rank(c) === 'A' && suit(c) !== trump);
    return ace || winners[0];
  }
  return low[0];
}

/* ---------- bots look ahead: imagine where the hidden cards are, then play each choice out ---------- */

// What seat s has seen: who has shown which cards (meld and the pass), and who is out of which suit.
// Built only from things that seat saw at the table, never from the other hands.
function knowledge(g, s) {
  if (!g.plays || !g.melds) return null;
  const known = [[], [], [], []], out = [0, 1, 2, 3].map(() => new Set());
  for (let p = 0; p < 4; p++) if (p !== s) known[p].push(...g.melds[p].cards);
  const partner = (s + 2) % 4;
  if (g.passed && (s === g.bidder || partner === g.bidder) && g.passed[s]) known[partner].push(...g.passed[s]);
  let leader = g.bidder, trick = [];
  g.plays.forEach((c, i) => {
    const p = (leader + trick.length) % 4;
    if (trick.length && suit(c) !== suit(trick[0])) { out[p].add(suit(trick[0])); if (suit(c) !== g.trump) out[p].add(g.trump); }
    for (const k of known) { const j = k.indexOf(c); if (j >= 0) k.splice(j, 1); }
    trick.push(c);
    if (trick.length === 4) { leader = (leader + winningIndex(trick, g.trump)) % 4; trick = []; }
  });
  const played = new Set(g.plays), mine = new Set(g.hands[s]);
  const unseen = newDeck().filter((c) => !played.has(c) && !mine.has(c));
  for (let p = 0; p < 4; p++) known[p] = [...new Set(known[p])].filter((c) => unseen.includes(c));
  return { known, out, unseen };
}

// One possible layout of the hidden cards that fits everything seat s knows
function imagine(g, s, k) {
  const taken = new Set(k.known.flat());
  for (let tries = 0; tries < 30; tries++) {
    const pool = k.unseen.filter((c) => !taken.has(c)).sort(() => Math.random() - 0.5);
    const hands = g.hands.map((h, p) => (p === s ? [...h] : [...k.known[p]]));
    const order = [0, 1, 2, 3].filter((p) => p !== s).sort((a, b) => k.out[b].size - k.out[a].size);
    let ok = true;
    for (const p of order) {
      const need = g.hands[p].length - hands[p].length;
      for (let n = 0; n < need; n++) {
        const i = pool.findIndex((c) => tries > 25 || !k.out[p].has(suit(c)));
        if (i < 0) { ok = false; break; }
        hands[p].push(pool.splice(i, 1)[0]);
      }
      if (!ok) break;
    }
    if (ok) return hands;
  }
  return null;
}

// Plays a layout to the end with the ordinary bot rules and returns how much better it went for seat s's team
function playOut(g, s, hands, first) {
  const x = { hands, trick: [...g.trick], trump: g.trump, leader: g.leader, bidder: g.bidder };
  const pts = [...g.points], counters = [...g.counters];
  let turn = (g.leader + g.trick.length) % 4, card = first;
  for (;;) {
    x.hands[turn] = x.hands[turn].filter((c) => c !== card);
    x.trick.push(card);
    if (x.trick.length === 4) {
      const w = (x.leader + winningIndex(x.trick, x.trump)) % 4, won = x.trick.filter(isPoint).length;
      pts[teamOf(w)] += won * COUNTER; counters[teamOf(w)] += won;
      x.trick = []; x.leader = turn = w;
      if (!x.hands[w].length) { pts[teamOf(w)] += COUNTER; break; }
    } else turn = next(turn);
    card = botPlay(x, turn);
  }
  const bt = teamOf(g.bidder), d = [0, 1].map((t) => (g.opts.needTrick && !counters[t] ? teamNines(g, t) : teamMeld(g, t)) + pts[t]);
  if (d[bt] < g.high) d[bt] = teamNines(g, bt) - g.high;
  return d[teamOf(s)] - d[1 - teamOf(s)];
}

export const LOOKS = 24; // layouts imagined for each card a bot plays
function lookAhead(g, s) {
  const legal = legalCards(g.hands[s], g.trick, g.trump);
  const choices = [...new Map(legal.map((c) => [c.slice(0, 2), c])).values()];
  if (choices.length === 1) { say(g, s, legal.length === 1 ? `Plays ${label(choices[0])}, the only card the rules allow.` : `Plays ${label(choices[0])}. Its only choices are two of the same card.`); return choices[0]; }
  const k = knowledge(g, s);
  if (!k) { const c = botPlay(g, s); say(g, s, `Follows the simple rules: ${label(c)}.`); return c; }
  const score = choices.map(() => 0), plain = botPlay(g, s);
  let n = 0;
  for (let i = 0; i < LOOKS; i++) {
    const hands = imagine(g, s, k);
    if (!hands) continue;
    n++;
    choices.forEach((c, j) => { score[j] += playOut(g, s, hands.map((h) => [...h]), c); });
  }
  if (!n) { say(g, s, `Could not imagine any layout that fits, so it follows the simple rules: ${label(plain)}.`); return plain; }
  let best = choices.findIndex((c) => c.slice(0, 2) === plain.slice(0, 2));
  choices.forEach((c, j) => { if (score[j] > score[best]) best = j; });
  if (explainer) {
    const avg = choices.map((c, j) => [c, Math.round(score[j] / n)]).sort((a, b) => b[1] - a[1]);
    say(g, s, `Plays ${label(choices[best])}. Average over ${n} imagined deals: ${avg.map(([c, v]) => `${label(c)} ${v > 0 ? '+' : v < 0 ? '\u2212' : ''}${Math.abs(v)}`).join(', ')}. ${choices[best].slice(0, 2) === plain.slice(0, 2) ? 'The simple rules agree' : `The simple rules alone would have played ${label(plain)}`}.`);
  }
  return choices[best];
}

export function botMove(g, s) {
  const hand = g.hands[s];
  switch (g.phase) {
    case 'bid': {
      if (canRedeal(g, s)) {
        const best = bestTrump(hand, g.opts.pass)[1];
        if (best < g.opts.minBid + 40) { say(g, s, `Has ${nines(hand)} nines and its best estimate is only ${Math.round(best)}, under ${g.opts.minBid + 40}, so it calls a redeal.`); return { t: 'redeal' }; }
      }
      return botBid(g, s);
    }
    case 'trump': { const est = estimates(hand); say(g, s, `Names ${SYM[est[0][0]]} trump, its highest estimate: ${estText(est)}.`); return { t: 'trump', suit: est[0][0] }; }
    case 'passTo': return { t: 'give', cards: passToBidder(g, s) };
    case 'passBack': { const c = giveBack(hand, g.trump); giveBackSay(g, s, c); return { t: 'give', cards: c }; }
    default:
      if (canClaim(g, s)) { say(g, s, 'No card left in play can beat its hand, so it takes the rest of the tricks.'); return { t: 'claim' }; }
      return { t: 'play', card: lookAhead(g, s) };
  }
}
