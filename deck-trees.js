import { R, Y, K, W, A, O, p, line, dot, bare } from './art.js?v=26';

export const about = 'Each face card is a North American tree in its natural shape, with a close-up of its leaf, cone or fruit.';
export const court = {
  KS: ['Douglas-fir', 'its cones have papery, three-pointed bracts'],
  QS: ['Engelmann spruce', 'narrow spires of the high mountain forests'],
  JS: ['Ponderosa pine', 'orange bark that can smell of vanilla'],
  KH: ['American basswood', 'heart-shaped leaves and flowers bees love'],
  QH: ['Quaking aspen', 'a whole grove can share one root system'],
  JH: ['Eastern redbud', 'blooms pink on bare branches in spring'],
  KC: ['Bur oak', 'its acorns wear a fringed cap'],
  QC: ['Sugar maple', 'the source of syrup and of red autumns'],
  JC: ['Shagbark hickory', 'its bark peels away in long strips'],
  KD: ['Bristlecone pine', 'some have lived more than 4,800 years'],
  QD: ['Coast redwood', 'the tallest trees on Earth'],
  JD: ['Western larch', 'a conifer that turns gold and drops its needles'],
};

const D = '#5f3d27', T = '#a9794f', G = '#2f5d45', GB = '#4e7f86', P = '#cf6d93';
const thin = 'stroke-width=".7"';
// Leaves are drawn pointing up from their stem at 0,0
const LEAF = {
  heart: 'M0 0C-3 2.500-8.500 1.500-8.500-4.500-8.500-9-3-11.500 0-16 3-11.500 8.500-9 8.500-4.500 8.500 1.500 3 2.500 0 0z',
  round: 'M0 0C-7 1-8-8-3.500-11L0-13.500 3.500-11C8-8 7 1 0 0z',
  oak: 'M0 0q-3-1.500-1.500-4-5.500.5-4.500-3 .5-2 3-1.500-4.500-2-3-5 1.500-2 4-.5-1-4.500 2-5.500 3 1 2 5.500 2.500-1.500 4 .5 1.500 3-3 5 2.500-.5 3 1.500 1 3.500-4.500 3Q3-1.500 0 0z',
  maple: 'M0 0l-.6-3.500-5.400 1 .8-2.500-4.300-3.500 2.200-1-1.200-3.500 3.500.7.700-1.500 2.300 2.300-1-5 1.800.8L0-18.500l1.200 2.800 1.800-.8-1 5 2.300-2.300.7 1.500 3.500-.7-1.200 3.500 2.200 1-4.300 3.500.8 2.500-5.400-1z',
  long: 'M0 0q-4-5 0-14 4 9 0 14z',
};
const leaf = (type, x, y, turn, size, c) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})">${p(LEAF[type], c, thin)}<path d="M0 0V-9" fill="none" stroke="${K}" stroke-width=".5"/></g>`;
// A burst of needles
const tuft = (x, y, len, from, to, n, c, w = 1.300) => { const d = [...Array(n)].map((_, i) => { const t = ((from + ((to - from) * i) / (n - 1)) * Math.PI) / 180; return `M${x} ${y}L${(x + len * Math.sin(t)).toFixed(1)} ${(y - len * Math.cos(t)).toFixed(1)}`; }).join(''); return line(d, w + 1.300) + line(d, w, c); };
const cone = (x, y, w, h, c, rows = 4) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}"/>` + [...Array(rows)].map((_, i) => { const yy = y - h + ((i + 1) * 2 * h) / (rows + 1), half = w * Math.sqrt(1 - ((yy - y) / h) ** 2); return line(`M${x - half} ${yy}q${half / 2} ${h / rows} ${half} 0q${half / 2} ${h / rows} ${half} 0`, 0.9); }).join('');

/* ---------- whole trees ---------- */
const sky = (c, ground, d = 'M10 62Q34 57 58 60T100 58V80H10z') => p('M10 0h90v80H10z', c, bare) + p(d, ground, thin);
// The round close-up at the lower left
const closeUp = (inner) => `<circle cx="26" cy="56.800" r="8.300" fill="${W}"/>${inner}`;
// A conifer built from overlapping rows of drooping branches
const conifer = (x, top, base, w, rows, c, droop = 2, teeth = 8) => [...Array(rows)].map((_, k) => {
  const i = rows - 1 - k, h = (base - top) / rows, half = w * ((i + 1) / rows) ** 0.85, yb = top + h * (i + 1), m = Math.max(4, Math.round((teeth * half) / w / 2) * 2);
  const edge = [...Array(m + 1)].map((__, j) => { const px = x + half - (2 * half * j) / m; return `${px.toFixed(1)} ${(yb - (j % 2 ? 2.200 : 0) + droop * ((px - x) / half) ** 2).toFixed(1)}`; }).join('L');
  return p(`M${x} ${(top + h * i - (i ? h * 0.55 : 0)).toFixed(1)}L${edge}z`, c, 'stroke-width=".8"');
}).join('');
// A leafy crown: circles merged into one outline, flecked with leaves
const crownOf = (cs, c, light, dark) => cs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke-width="2"/>`).join('') + cs.map(([x, y, r]) => dot(x, y, r, c, bare)).join('')
  + cs.map(([x, y, r], i) => [0, 1, 2, 3, 4].map((k) => { const a = i * 1.700 + k * 1.257, q = r * (k % 2 ? 0.72 : 0.38), px = x + q * Math.cos(a), py = y + q * Math.sin(a); return `<path d="M${(px - 1.300).toFixed(1)} ${py.toFixed(1)}q1.300-1.900 2.600 0" fill="none" stroke="${k % 2 ? dark : light}" stroke-width="1"/>`; }).join('')).join('');
const grass = (c, y = 64) => line([38, 44, 66, 73, 80].map((x, i) => `M${x} ${y + (i % 2)}l-1-3M${x} ${y + (i % 2)}l1.200-2.500`).join(''), 0.8, c);

export const art = {
  KS: () => sky('#d5e3e2', '#7d9a78') + conifer(38, 34, 62, 6, 5, '#7c9c8d', 1) + conifer(79, 30, 62, 7, 5, '#7c9c8d', 1) + p('M55 58h6l1 12h-8z', D) + conifer(58, 10, 62, 18, 9, G, 3, 12) + grass(G)
    + closeUp(cone(26, 57, 4, 6.700, T, 4) + [[22, 54.500], [26, 56], [30, 54.500], [23, 59.500], [29, 59.500]].map(([x, y]) => line(`M${x} ${y}v3M${x} ${y}l-1.300 2.200M${x} ${y}l1.300 2.200`, 0.7, D)).join('')),
  QS: () => p('M10 0h90v80H10z', '#c9dce4', bare) + p('M14 62L40 26l9 11 13-19 26 44z', '#93a5b0') + p('M40 26l9 11 13-19 8 13-4 4-4-4-4 6-5-5-5 6-3-5-4 3-4-3-3 2z', W, thin) + p('M10 61q45-6 90 0v19H10z', '#8aa38c', thin) + conifer(39, 32, 63, 5, 7, GB, 1, 6) + conifer(78, 27, 63, 6, 8, GB, 1, 6) + p('M57 60h4v8h-4z', D) + conifer(59, 10, 63, 9.500, 12, '#3c6b74', 1.800, 8)
    + closeUp(cone(26, 57, 2.800, 6.900, '#c79a6a', 6)),
  JS: () => sky('#f3e4c3', '#c9b26f') + conifer(80, 38, 61, 5, 5, '#9aa77a', 1) + p('M54.500 70l1-42h5l1.500 42z', '#c9743c') + line('M56.500 64v-6h3M57 54v-6l2.500-1M60.500 60v-5M57.500 42v-5h2M59.500 48v-4', 0.8, D) + line('M57.500 38l-10-5M59 34l11-5M58 44l9-4', 1.800, D)
    + crownOf([[45, 31, 6], [52, 24, 7.500], [60, 18, 7.500], [69, 25, 7.500], [73, 31, 4.500], [58, 28, 7], [68, 39, 4.500]], '#4d7d4f', '#8fb877', '#2d5436') + grass('#8a7433')
    + closeUp(tuft(26, 58, 7, -60, 60, 9, '#4d7d4f', 0.9) + cone(26, 59.500, 4, 4.300, T, 3)),
  KH: () => sky('#e3eed2', '#9dbb72') + p('M54 70q2-10 1.500-22h6q-.5 12 2 22z', '#8d7761') + line('M58 52l-7-8M59 50l8-8', 2, D)
    + crownOf([[45, 45, 7.500], [43, 35, 8.500], [48, 25, 8.500], [58, 18, 9], [68, 25, 8.500], [73, 35, 8.500], [71, 45, 7.500], [58, 47, 8], [58, 33, 13]], '#6b9c50', '#a9cb7c', '#446f35') + grass('#5d8043')
    + closeUp(leaf('heart', 26, 63, 0, 0.760, '#7fae5d')),
  QH: () => p('M10 0h90v80H10z', '#cfe2ea', bare) + p('M14 62l20-17 14 9 18-18 22 26z', '#a9bcc4', thin) + p('M10 61q45-5 90 0v19H10z', '#b9b36a', thin)
    + [[38, 36, 2.200], [80, 34, 2.400], [49, 30, 2.800], [69, 28, 3], [59, 26, 3.600]].map(([x, y, w]) => p(`M${x - w / 2} 69V${y}h${w}V69z`, '#f4efe2', 'stroke-width=".9"') + line([44, 50, 56, 62].map((q, i) => (i % 2 ? `M${x - w / 2} ${q + (x % 3)}h${w * 0.6}` : `M${x + w / 2} ${q + (x % 4)}h-${w * 0.6}`)).join(''), 1.200)).join('')
    + crownOf([[37, 30, 5.500], [39, 38, 4], [81, 28, 5], [80, 36, 4.500], [48, 22, 6.500], [49, 31, 5], [70, 20, 6.500], [69, 30, 5], [59, 16, 6.500], [59, 26, 6.500]], '#eebc3f', '#fbe39a', '#b97f1e')
    + closeUp(leaf('round', 26, 63.500, 0, 0.880, Y)),
  JH: () => sky('#e9ebdc', '#a9bd80') + line('M58 69Q57 56 46 45 40 38 37 30M58 69Q60 54 70 44 77 37 79 28M58 62Q57 44 58 22M50 49Q48 38 49 26M66 48Q66 36 68 24M44 43l-7-1M73 41l7 0', 3.400) + line('M58 69Q57 56 46 45 40 38 37 30M58 69Q60 54 70 44 77 37 79 28M58 62Q57 44 58 22M50 49Q48 38 49 26M66 48Q66 36 68 24M44 43l-7-1M73 41l7 0', 1.900, '#6d4a3c')
    + [[37, 30], [36, 36], [40, 33], [37, 42], [42, 39], [45, 34], [44, 27], [49, 26], [47, 43], [50, 35], [52, 21], [53, 29], [58, 22], [57, 16], [57, 36], [61, 28], [63, 20], [68, 24], [65, 33], [67, 40], [70, 31], [74, 25], [75, 35], [79, 28], [80, 41], [72, 42], [79, 35], [54, 43], [62, 43]].map(([x, y], i) => dot(x, y, 2.700, i % 3 ? P : '#eba9c1', 'stroke-width=".6"')).join('') + grass('#7b9557')
    + closeUp(leaf('heart', 26, 62.800, 0, 0.740, '#7fae5d')),
  KC: () => sky('#efe6cb', '#b3ad62') + p('M50 70q4-6 3-18h11q-1 12 4 18z', D) + line('M56 54Q48 48 38 46M60 54Q70 47 80 45M58 52Q54 42 48 36M60 52Q64 42 70 35', 3, D) + line('M56 64v-8M60 66v-9M63 64v-6', 0.8, T)
    + crownOf([[37, 43, 6], [40, 34, 7.500], [48, 27, 8], [58, 23, 8.500], [68, 27, 8], [76, 34, 7.500], [80, 43, 5.500], [49, 40, 6.500], [58, 36, 9], [68, 40, 6.500]], '#587f3f', '#93b465', '#36562a') + grass('#837d35')
    + closeUp(p('M21 56.500h10q.5 7-5 8.500-5.500-1.500-5-8.500z', '#b98b4e') + p('M20 57q0-6.500 6-6.500t6 6.500q-6 2-12 0z', D) + line('M20 57l-.8 1.800M22 57.700l-.4 1.800M24.500 58v1.800M27.500 58v1.800M30 57.700l.4 1.800M32 57l.8 1.800M26 50.500v-1.500', 1, T)),
  QC: () => sky('#f2e6d3', '#c3a860') + p('M54.500 70q2-9 1.500-22h6q-.5 13 2 22z', '#85786c') + line('M58 52l-8-9M59.500 50l8-9', 2, '#6b5f55')
    + crownOf([[46, 46, 7], [43, 37, 7.500], [47, 27, 8], [54, 19, 7.500], [63, 18, 7.500], [70, 27, 8], [74, 37, 7.500], [70, 46, 7], [58, 47, 7.500], [58, 33, 13]], '#d2602a', '#f3a93f', '#a32a22') + [[46, 61], [67, 63], [74, 60], [40, 63]].map(([x, y]) => dot(x, y, 0.9, R, bare)).join('')
    + closeUp(leaf('maple', 26, 64, 0, 0.760, R)),
  JC: () => sky('#e6ead3', '#a9b26c') + p('M53.500 70l1.500-40h7l1.500 40z', '#8b7f74') + [[54, 38], [58, 42], [61, 36], [54, 49], [61, 50], [57, 54], [53.500, 59], [61.500, 60]].map(([x, y], i) => p(`M${x} ${y}h3l${i % 2 ? 1.500 : -1.500} 9.500-2.500-1z`, '#b9ab9c', 'stroke-width=".8"')).join('') + line('M57 34l-9-7M60 33l9-7', 2, D)
    + crownOf([[46, 33, 6], [47, 24, 7], [54, 17, 7], [63, 17, 7], [70, 24, 7], [71, 33, 6], [58, 28, 10]], '#a9a13a', '#dccf6a', '#6f7a2a') + grass('#7c8440')
    + closeUp(leaf('long', 26, 60, 0, 0.700, '#b7a63c') + leaf('long', 26, 60.500, -60, 0.520, '#8f9a3a') + leaf('long', 26, 60.500, 60, 0.520, '#8f9a3a') + leaf('long', 26, 63, -80, 0.400, '#8f9a3a') + leaf('long', 26, 63, 80, 0.400, '#8f9a3a') + line('M26 60v5', 0.9)),
  KD: () => p('M10 0h90v80H10z', '#bfd5e3', bare) + p('M30 62l24-20 12 8 22-14v30z', '#b3a58f', thin) + p('M10 63q10-5 22-3l14-3 14 3 16-3 24 3v20H10z', '#cdbb9b', thin)
    + p('M50 69Q55 60 50 50 46 41 51 33 55 25 50 15l3.500 1.500Q60 25 57.500 34 64 27 72 25l1 2.500Q65 32 62 40 60 48 65 55 68 62 72 69z', '#c69d70') + line('M53 67Q58 58 53.500 49 50 41 54 34M58 67Q61 58 57 49 55 43 58 38M64 67Q62 59 60 53M52 24l2-5M62 35l7-6', 0.9, D) + line('M51 30l-9-9M47 26l-6 1M57 22l6-9M60 18l5 0', 2.600) + line('M51 30l-9-9M47 26l-6 1M57 22l6-9M60 18l5 0', 1.300, '#e2c9a3')
    + crownOf([[73, 24, 5], [79, 29, 4], [68, 32, 3.500], [44, 41, 4.500], [39, 46, 3.500], [49, 46, 3]], '#3f6b4a', '#86a878', '#274a34') + line('M48 44l3-3', 2, D)
    + closeUp(cone(26, 57, 3.900, 6.300, '#7a3f2c', 4) + line('M22 54l-2-1M22 58l-2 .6M30 54l2-1M30 58l2 .6M24 51.500l-1.200-1.800M28 51.500l1.200-1.800', 0.8)),
  QD: () => p('M10 0h90v80H10z', '#cbd9cd', bare) + [[37, 3.500], [47, 4.500], [78, 5]].map(([x, w]) => p(`M${x - w / 2} 70l.5-70h${w - 1}l.5 70z`, '#a98572', 'stroke-width=".6"')).join('') + p('M10 62q45-5 90 0v18H10z', '#6f8f5e', thin)
    + p('M50 70q4-6 4.500-18L56 0h9l1.500 52q.5 12 5 18z', '#9c4128') + line('M57 66q2-20 2-60M60.500 68V4M64 66q-1.500-20-1.500-60M54.500 66q1.500-5 1.800-12', 0.9, '#d77b4f')
    + [[54.500, 12, -1], [65.500, 17, 1], [54, 24, -1], [66, 30, 1], [54, 37, -1], [66.500, 43, 1]].map(([x, y, d]) => `<g transform="translate(${x} ${y}) scale(${d} 1)">${line('M0 0Q7-1 14 4', 1.200, D)}${p('M3-2.500Q9-3 16 4.500l-3.500-.3.5 3-3.500-2-.5 3-3-2.800-1.500 2.500-2-3.200z', '#3f6b45', 'stroke-width=".8"')}</g>`).join('')
    + [42, 75, 82].map((x) => [-60, -30, 0, 30, 60].map((r) => leaf('long', x, 69, r, 0.600, '#5c8f52')).join('')).join('') + p('M46 66.500v-3.500l1-1.500 1 1.500v3.500z', K, 'stroke-width=".4"') + dot(47, 60.700, 0.9, K, bare)
    + closeUp(line('M26 64V50', 1.200, '#3f6b45') + [52, 54.500, 57, 59.500].map((y) => line(`M26 ${y + 1.500}l-5-2.500M26 ${y + 1.500}l5-2.500`, 1.700, '#3f6b45')).join('') + cone(26, 62, 2.500, 2.800, T, 2)),
  JD: () => p('M10 0h90v80H10z', '#d3e0e6', bare) + p('M14 62l22-22 12 9 20-21 22 34z', '#9fb0ad', thin) + p('M10 61q45-5 90 0v19H10z', '#8d9a5f', thin) + conifer(38, 33, 63, 5.500, 6, '#4f7561', 1, 6) + conifer(79, 30, 63, 6.500, 6, '#d39a2c', 1, 6) + p('M56.500 58h4.500l.5 12h-5.500z', '#a4664a') + conifer(58.500, 10, 62, 12.500, 10, '#e6ae33', 2, 8) + line('M58.500 16v44', 0.8, '#a4664a') + [[48, 66], [67, 65], [72, 67]].map(([x, y]) => line(`M${x} ${y}l2-1`, 0.9, '#e6ae33')).join('')
    + closeUp(line('M20.500 62L31 51.500', 1.800, D) + tuft(24, 58.500, 5, -110, 20, 8, '#e2a92f', 0.8) + tuft(28.500, 54, 5, -100, 60, 8, '#e2a92f', 0.8)),
};
export const aces = {
  S: 'M50 90V48M50 54l-5 6M50 54l5 6M50 62l-8 8M50 62l8 8M50 70l-11 10M50 70l11 10',
  H: 'M50 88V56M50 82l-12-11M50 82l12-11M50 73l-11-10M50 73l11-10M50 64l-5-5M50 64l5-5',
  C: 'M41 64h18M41 64q0 17 9 22 9-5 9-22M40 64q0-9 10-9t10 9M50 55v-5M45 60l.1 0M50 59l.1 0M55 60l.1 0',
  D: 'M51 70a1.500 1.500 0 1 1-3 0 1.500 1.500 0 0 1 3 0zM56 70.500a6.500 6.500 0 1 1-13-.5 6.500 6.500 0 0 1 13 .5zM61 70a11.500 11.500 0 1 1-23 0 11.500 11.500 0 0 1 23 0zM66 70.500a16 16 0 1 1-32-.5 16 16 0 0 1 32 .5',
};
// A slice of trunk: bark outside, growth rings inside, two drying cracks
const blob = (r, k) => { const n = 12, pt = [...Array(n)].map((_, i) => { const a = (i * 2 * Math.PI) / n, q = r * (1 + 0.028 * Math.sin(i * 2.300 + k) + 0.015 * Math.cos(i * 4.100 - k)); return [100 + q * Math.cos(a), 100 + q * Math.sin(a)]; }); const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = m(pt[n - 1], pt[0]); return `M${s.map((x) => x.toFixed(1)).join(' ')}` + pt.map((q, i) => `Q${q.map((x) => x.toFixed(1)).join(' ')} ${m(q, pt[(i + 1) % n]).map((x) => x.toFixed(1)).join(' ')}`).join('') + 'z'; };
export const table = (c, bg, hi) => `<path d="${blob(91, 1)}" stroke="${c}" stroke-width="11"/><path d="${blob(91, 1)}" stroke="${bg}" stroke-width="5" stroke-linecap="butt" stroke-dasharray="7 3 12 4"/>${[80, 71, 64, 54, 47, 37, 30, 21, 14, 7].map((r, i) => `<path d="${blob(r, 1 + i * 0.15)}" stroke="${c}" stroke-width="${i % 3 === 1 ? 3.200 : 1.800}"/>`).join('')}<path d="M100 100l58 40M100 100 58 44" stroke="${bg}" stroke-width="3"/><circle cx="100" cy="100" r="2.500" fill="${hi}"/>`;
export const back = ['#24452f', '#e0bd7a'];
export const band = (y) => `M17 ${y}h66` + [...Array(8)].map((_, i) => `M${21 + i * 8} ${y}q2-3.500 5-3-1 3-5 3M${21 + i * 8} ${y}q2 3.500 5 3-1-3-5-3`).join('');
