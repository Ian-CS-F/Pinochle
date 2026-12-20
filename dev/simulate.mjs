// Test runs for the bots.
//   node dev/simulate.mjs match OTHER_ENGINE.js 1000   play 1000 games against another version of engine.js
//   node dev/simulate.mjs hands 10000 > hands.txt      random hands for re-fitting WORTH in engine.js
// Each hands line: counts of the bidder's 12 cards (S H C D, each 9 J Q K T A), trump, dealt meld, team meld, trick points.
import path from 'node:path'; import { pathToFileURL } from 'node:url';
import * as E from '../engine.js';
const [mode, a, b] = process.argv.slice(2);
const bots = () => [0, 1, 2, 3].map(() => ({ name: 'x', bot: true }));
const go = (g) => { g.phase = 'play'; g.leader = g.turn = g.bidder; g.trick = []; };
if (mode === 'match') {
  const O = await import(pathToFileURL(path.resolve(a))), N = Number(b) || 500;
  let wins = 0, margin = 0; const bids = [0, 0], made = [0, 0];
  for (let i = 0; i < N; i++) {
    const me = i % 2, g = E.newGame(); g.seats = bots(); E.startGame(g);
    while (g.phase !== 'gameEnd') {
      if (g.phase === 'meld') go(g);
      else if (g.phase === 'handEnd') { const k = g.result.bidder % 2 === me ? 0 : 1; bids[k]++; made[k] += g.result.made; g.dealer = (g.dealer + 1) % 4; E.deal(g); } else if (g.turn === null) E.tick(g);
      else E.apply(g, g.turn, (g.turn % 2 === me ? E : O).botMove(g, g.turn));
    }
    wins += g.winner === me; margin += g.scores[me] - g.scores[1 - me];
  }
  console.log(`This engine won ${(100 * wins / N).toFixed(1)}% of ${N} games (give or take ${(196 * Math.sqrt(0.25 / N)).toFixed(1)}), average margin ${(margin / N).toFixed(0)}. Won the bid ${bids.join(' to ')}, made ${made.map((m, k) => (100 * m / bids[k]).toFixed(0) + '%').join(' against ')}`);
} else {
  for (let i = 0; i < Number(a); i++) {
    const g = E.newGame(); g.seats = bots(); g.dealer = 3; E.deal(g);
    const h = g.hands[0], t = E.SUITS.map((s) => [s, E.handValue(h, s) + Math.random() * 20]).sort((x, y) => y[1] - x[1])[Math.random() < 0.8 ? 0 : 1][0];
    const line = [E.SUITS.flatMap((s) => E.RANKS.map((r) => h.filter((c) => c[0] === r && c[1] === s).length)).join(''), t, E.meldOf(h, t).points];
    Object.assign(g, { bidder: 0, high: 250, trump: t, phase: 'passTo', turn: 2, passed: {} });
    E.apply(g, 2, E.botMove(g, 2)); E.apply(g, 0, E.botMove(g, 0));
    const meld = E.teamMeld(g, 0); go(g);
    while (g.phase === 'play' || g.phase === 'trickEnd') E.tick(g);
    console.log(...line, meld, g.points[0]);
  }
}
