// Original card artwork. Every deck shares the same corners and pips, so the cards read the same;
// the face cards, aces, card back and table centre change. A deck's drawings are only added to the
// page when that deck is used, and each face is defined once, so a full hand stays light.
import { R, B, Y, K, W, inkOf, SUIT, pip } from './art.js?v=30';
import * as norse from './deck-norse.js?v=30';
import * as western from './deck-western.js?v=30';
import * as trees from './deck-trees.js?v=30';
import * as ocean from './deck-ocean.js?v=30';
import * as wildlife from './deck-wildlife.js?v=30';
import * as birds from './deck-birds.js?v=30';
import * as mountains from './deck-mountains.js?v=30';
import * as parks from './deck-parks.js?v=30';
import * as gods from './deck-gods.js?v=30';
import * as celtic from './deck-celtic.js?v=30';
import * as wonders from './deck-wonders.js?v=30';
import * as churches from './deck-churches.js?v=30';

export const DECKS = {
  norse: { ...norse, name: 'Norse' },
  western: { ...western, name: 'Western' },
  trees: { ...trees, name: 'Trees' },
  ocean: { ...ocean, name: 'Ocean' },
  wildlife: { ...wildlife, name: 'Wildlife' },
  birds: { ...birds, name: 'Birds' },
  mountains: { ...mountains, name: 'Mountains' },
  parks: { ...parks, name: 'National Parks' },
  gods: { ...gods, name: 'Olympians' },
  celtic: { ...celtic, name: 'Celtic' },
  wonders: { ...wonders, name: 'Wonders' },
  churches: { ...churches, name: 'Churches' },
};
let deck = 'norse';
export const deckName = () => deck;

/* ---------- card faces, drawn at 100 x 140 ---------- */
const FRAME = 'M31 8.500H83.500V91.500H69V131.500H16.500V48.500H31z';
const corner = (r, s) => `<g fill="${inkOf(s)}"><text x="${r === 'T' ? 16.500 : 16}" y="28" class="cx${r === 'T' ? ' ten' : ''}">${r === 'T' ? '10' : r}</text>${pip(s, 16, 39, 15)}</g>`;
function face(id, d, r, s) {
  const ink = inkOf(s);
  let mid;
  if (r === 'A') mid = `<g fill="${ink}">${pip(s, 50, 70, 60)}</g><path d="${d.aces[s]}" fill="none" stroke="${W}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
  else if (r === '9' || r === 'T') {
    const at = [];
    for (const x of [40, 60]) for (const y of [24, 54.500, 85.500, 116]) at.push([x, y]);
    if (r === '9') at.push([50, 70]); else at.push([50, 39.500], [50, 100.500]);
    mid = `<g fill="${ink}">${at.map(([x, y]) => pip(s, x, y, 14.500, y > 70)).join('')}</g>`;
  } else {
    const half = `<g clip-path="url(#top)" stroke="${K}" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"><path d="${FRAME}" fill="${W}" stroke="none"/>${d.art[r + s]()}</g>`;
    mid = `${half}<g transform="rotate(180 50 70)">${half}</g><path d="M16.500 65.500h67v9h-67z" fill="${ink}" stroke="${K}"/><path d="${d.band(70)}" fill="none" stroke="${Y}" stroke-width="1.300" stroke-linecap="round"/><path d="${FRAME}" fill="none" stroke="${B}" stroke-width="1.100"/>`;
  }
  return `<symbol id="${id}-${r}${s}" viewBox="0 0 100 140">${mid}${corner(r, s)}<g transform="rotate(180 50 70)">${corner(r, s)}</g></symbol>`;
}
function backOf(d) {
  if (d.backArt) return d.backArt;
  const [ground, ink] = d.back;
  return `<rect width="100" height="140" fill="${W}"/><rect x="6" y="6" width="88" height="128" rx="5" fill="${ground}"/><g fill="none" stroke="${ink}" stroke-width="1.600"><rect x="11" y="11" width="78" height="118" rx="3"/><rect x="15" y="15" width="70" height="110" rx="2" stroke-width=".8"/>${[[25, 25], [75, 25], [25, 115], [75, 115]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.500"/><circle cx="${x}" cy="${y}" r="2"/>`).join('')}<path d="M36 25h28M36 115h28"/><g transform="translate(17 37) scale(.33)" stroke-linecap="round">${d.table(ink, ground, ink)}</g></g>`;
}

const addSvg = (id, defs) => document.body.insertAdjacentHTML('afterbegin', `<svg id="${id}" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${defs}</defs></svg>`);
export const sprite = (id) => ['S', 'H', 'C', 'D'].flatMap((s) => ['9', 'J', 'Q', 'K', 'T', 'A'].map((r) => face(id, DECKS[id], r, s))).join('') + `<symbol id="${id}-back" viewBox="0 0 100 140">${backOf(DECKS[id])}</symbol>`;
export const SHARED = `<clipPath id="top"><path d="M31 8.500H83.500V70H16.500V48.500H31z"/></clipPath>${Object.entries(SUIT).map(([k, d]) => `<symbol id="su${k}" viewBox="0 0 20 20"><path d="${d}"/></symbol>`).join('')}`;
export function loadDeck(id) {
  if (!document.getElementById('deck-shared')) addSvg('deck-shared', SHARED);
  if (!document.getElementById(`deck-${id}`)) addSvg(`deck-${id}`, sprite(id));
}
export function useDeck(id) {
  deck = DECKS[id] ? id : 'norse';
  loadDeck(deck);
  document.documentElement.dataset.deck = deck;
}
export const faceSvg = (c, id = deck) => `<svg viewBox="0 0 100 140" aria-hidden="true"><use href="#${id}-${c[0]}${c[1]}"/></svg>`;
export const backSvg = (id = deck) => `<svg viewBox="0 0 100 140" aria-hidden="true"><use href="#${id}-back"/></svg>`;
export const worldSvg = () => `<svg class="world" viewBox="0 0 200 200" aria-hidden="true" fill="none" stroke-linecap="round">${DECKS[deck].table('var(--carve)', 'var(--field)', 'var(--gold)')}</svg>`;
