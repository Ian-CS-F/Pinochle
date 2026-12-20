import { R, B, Y, K, W, S, N, A, O, p, line, dot, bare, head, robe, beard, hand } from './art.js?v=15';

export const about = 'Each face card is a North American tree, with its own leaves, bark, and cone or fruit.';
export const court = {
  KS: ['Douglas-fir', 'its cones have papery, three-pointed bracts'],
  QS: ['Engelmann spruce', 'blue-green keeper of the high mountain forests'],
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

const D = '#5f3d27', T = '#a9794f', G = '#2f5d45', GB = '#4e7f86', skin = '#e2b98c', P = '#cf6d93';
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
// A wreath of leaves around the head, from one side of the face over the top to the other
const wreath = (type, cs, n = 9, size = 0.95, r = 11, from = -125, to = 125) => [...Array(n)].map((_, i) => { const a = from + ((to - from) * i) / (n - 1), t = (a * Math.PI) / 180; return leaf(type, 55 + r * Math.sin(t), 33 - r * Math.cos(t), a, size, cs[i % cs.length]); }).join('');
// A burst of needles
const tuft = (x, y, len, from, to, n, c, w = 1.300) => { const d = [...Array(n)].map((_, i) => { const t = ((from + ((to - from) * i) / (n - 1)) * Math.PI) / 180; return `M${x} ${y}L${(x + len * Math.sin(t)).toFixed(1)} ${(y - len * Math.cos(t)).toFixed(1)}`; }).join(''); return line(d, w + 1.300) + line(d, w, c); };
const needles = (c, len = 11, w) => [-110, -75, -40, -5, 30, 65, 100].map((a) => { const t = (a * Math.PI) / 180; return tuft(55 + 9 * Math.sin(t), 33 - 9 * Math.cos(t), len, a - 34, a + 34, 7, c, w); }).join('');
const cone = (x, y, w, h, c, rows = 4) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}"/>` + [...Array(rows)].map((_, i) => { const yy = y - h + ((i + 1) * 2 * h) / (rows + 1), half = w * Math.sqrt(1 - ((yy - y) / h) ** 2); return line(`M${x - half} ${yy}q${half / 2} ${h / rows} ${half} 0q${half / 2} ${h / rows} ${half} 0`, 0.9); }).join('');
const bark = (c, l, ds) => robe(c, l, line(ds ?? 'M18 72q2-8 0-13M24 72q-2-9 1-15M31 72q2-9 0-16M38 72q-2-8 1-18M70 72q2-9-1-17M77 72q-2-8 1-15M84 72q2-6-1-11', 1.100, l));

export const art = {
  KS: () => bark(D, T) + p('M55 8l8 9h-4l8 8h-5l5 8H43l5-8h-5l8-8h-4z', G) + line('M55 12v18M50 25l5 3 5-3', 0.8, '#8fb59b') + head(skin) + beard('#7f9c82', 68) + p('M45 31q10-5 20 0l1-3.500q-11-5-22 0z', G)
    + line('M76 34V24', 1.500) + tuft(76, 26, 9, 50, 310, 9, G) + cone(76, 45, 6.200, 11, T) + [[70, 41], [82, 41], [70, 49], [82, 49], [76, 57]].map(([x, y]) => line(`M${x} ${y}v4M${x} ${y}l-1.800 3M${x} ${y}l1.800 3`, 0.9, D)).join('') + hand(76, 62),
  QS: () => bark('#6f6460', A) + p('M55 19Q40 19 41 35q0 10-5 19l10-1 1-21h16l1 21 10 1q-5-9-5-19 1-16-14-16z', GB) + line('M42 34l-5 2M41 40l-5 3M40 46l-5 3M68 34l5 2M69 40l5 3M70 46l5 3', 1.200, GB) + head(skin) + needles(GB, 8, 1.200) + dot(55, 26.500, 2, W)
    + line('M77 33V22', 1.500) + tuft(77, 25, 8, 60, 300, 9, GB) + cone(77, 45, 4.600, 12, '#c79a6a', 6) + hand(77, 61),
  JS: () => robe('#c9743c', K, [[19, 59, 8, 6], [28, 56, 9, 8], [20, 66, 9, 6], [30, 65, 10, 7], [72, 56, 7, 8], [80, 59, 6, 7], [71, 65, 9, 7]].map(([x, y, w, h]) => p(`M${x} ${y}h${w}v${h}h-${w}z`, '#e09a5b', 'stroke-width=".9"')).join('')) + needles('#4d7d4f', 14, 1.100) + head(skin) + p('M46 33q2-7 9-7t9 7q-4-4-9-4t-9 4z', '#4d7d4f')
    + tuft(76, 33, 14, -55, 55, 9, '#4d7d4f', 1.100) + cone(76, 44, 8, 8.500, T, 4) + hand(76, 57),
  KH: () => bark('#8d7761', D) + wreath('heart', ['#5f9150', '#7fae5d'], 9, 0.95) + head(skin) + beard('#d9c27a', 62)
    + p('M72 20q10 2 9 22-8-6-9-22z', '#c9d98f') + line('M76 34v10M76 40l-5 6M76 40l5 6M76 44v5', 1) + dot(71, 47.500, 2.600, '#f5e9a6') + dot(76, 51, 2.600, '#f5e9a6') + dot(81, 47.500, 2.600, '#f5e9a6') + `<ellipse cx="25" cy="58" rx="4.500" ry="3" fill="${Y}"/>` + line('M24 55.200v5.600M26.500 55.300v5.400', 1.300) + `<ellipse cx="25" cy="53.500" rx="2.500" ry="3" fill="${W}"/>` + hand(76, 59),
  QH: () => robe('#f1ecdf', K, [[22, 62], [33, 58], [30, 68], [74, 60], [82, 66]].map(([x, y]) => p(`M${x - 4} ${y}q4-3.500 8 0-4 3.500-8 0z`, K, bare)).join('') + line('M18 57h5M36 64h5M70 67h5M78 56h4', 1.300)) + wreath('round', [Y, '#f0cb62', '#d99a2e'], 13, 0.85, 12, -150, 150) + head(skin) + p('M45.500 33Q47 25 55 25t9.500 8Q61 28 55 28t-9.500 5z', Y)
    + line('M76 58Q79 46 75 36', 1.400) + leaf('round', 75, 38, -6, 1.250, Y) + hand(76, 58),
  JH: () => bark('#6d4a3c', P) + line('M45 30Q36 22 37 12M65 30q9-8 8-18M55 24V10M40 22l-6-4M70 22l6-4', 2.200, D) + [[37, 12], [34, 18], [40, 22], [43, 27], [49, 21], [55, 18], [55, 10], [61, 21], [67, 27], [70, 22], [73, 12], [76, 18], [46, 14], [64, 14], [52, 25], [59, 25]].map(([x, y], i) => dot(x, y, 2.900, i % 3 ? P : '#e79ab5', thin)).join('') + head(skin) + p('M46 33q1-6 9-6t9 6q-4-3-9-3t-9 3z', D)
    + line('M77 60Q80 48 76 40', 1.400) + leaf('heart', 76, 42, 0, 1.050, '#7fae5d') + hand(77, 60),
  KC: () => bark(D, '#8a6a4c') + wreath('oak', ['#4f7a3d', '#6b9448'], 9, 0.95, 11) + head(skin) + beard('#8a6a4c', 67)
    + p('M69.500 42h13.500q.5 13-6.750 17-7.250-4-6.750-17z', '#b98b4e') + p('M68 43q0-10 8.250-10T84.500 43q-8.250 3-16.500 0z', D) + line('M68 43l-1 3M71 44l-.6 3M74 44.600v3M78 44.600v3M81 44l.6 3M76.200 33v-5', 1.300, T) + hand(76, 61),
  QC: () => bark('#85786c', K) + wreath('maple', [R, O, '#d9902f'], 11, 0.85, 12, -140, 140) + head(skin) + p('M45.500 33Q47 25 55 25t9.500 8Q61 28 55 28t-9.500 5z', R)
    + line('M69.500 44q6.500-11 13 0', 1.200) + p('M69 44h14.500l-2 14H71z', A) + line('M69.700 48.500h13M70.500 54h11.500', 0.9) + p('M76.200 33q-3.500 5.500 0 7 3.500-1.500 0-7z', Y) + hand(76, 60),
  JC: () => robe('#8b7f74', D, [[19, 57, -8], [26, 55, 6], [33, 54, -5], [39, 56, 5], [71, 55, 6], [77, 57, -7], [83, 60, 8]].map(([x, y, r]) => `<g transform="rotate(${r} ${x} ${y})">${p(`M${x - 2.500} ${y}h5l1.500 16h-8z`, '#b3a596', 'stroke-width=".9"')}</g>`).join('')) + wreath('long', ['#7f9a3e', '#b7a63c'], 11, 1, 11, -120, 120) + head(skin) + p('M46 33q1-6 9-6t9 6q-4-3-9-3t-9 3z', D)
    + line('M76 60V34', 1.300) + leaf('long', 76, 38, 0, 1.250, '#b7a63c') + leaf('long', 76, 42, -62, 0.8, '#7f9a3e') + leaf('long', 76, 42, 62, 0.65, '#7f9a3e') + leaf('long', 76, 50, -68, 0.75, '#7f9a3e') + leaf('long', 76, 50, 68, 0.6, '#7f9a3e') + hand(76, 60),
  KD: () => bark('#b98f63', D, 'M14 70Q26 52 42 56M18 74Q30 58 46 64M88 70Q78 54 68 56M84 74Q74 60 64 66') + line('M47 28Q38 24 40 12M44 21l-8-5M55 25Q51 18 56 9M63 28q10-5 7-17M68 20l8-3M55 17l5-4', 4) + line('M47 28Q38 24 40 12M44 21l-8-5M55 25Q51 18 56 9M63 28q10-5 7-17M68 20l8-3M55 17l5-4', 2.200, '#d9b98c') + head(skin) + beard('#eee6d6', 69) + p('M45 31q10-5 20 0l.5-3q-10.500-5-21 0z', '#d9b98c') + tuft(38, 16, 6, -90, 40, 6, N) + tuft(72, 14, 6, -40, 90, 6, N)
    + cone(76.500, 44, 6, 10.500, '#7a3f2c', 5) + line('M70.500 40l-3-1.500M70.500 46l-3 1M82.500 40l1.500-1M76.500 33.500v-4M72 35.500l-2-3M81 35.500l2-3M73 53.500l-2 2.500M80 53.500l2 2.500', 1) + hand(76, 60),
  QD: () => bark('#9c4128', '#d77b4f') + p('M55 18Q40 18 41.500 35q.5 10-5.500 19l10-1 1.500-21h15L64 53l10 1q-6-9-5.500-19Q70 18 55 18z', '#7c2f1e') + line('M43 36q0 8-3.500 15M67 36q0 8 3.500 15', 0.9, '#d77b4f') + head(skin) + p('M45.500 33Q47 25 55 25t9.500 8Q61 28 55 28t-9.500 5z', '#7c2f1e') + [[47, -28], [51, -12], [55, 0], [59, 12], [63, 28]].map(([x, r]) => leaf('long', x, 27, r, 1.150, '#5c8f52')).join('')
    + line('M76 62Q80 42 73 24', 1.600, G) + [26, 31, 36, 41, 46, 51].map((y, i) => line(`M${74 + i * 0.6} ${y}l-6.500-3.500M${74 + i * 0.6} ${y}l6.500-3`, 2.200, G)).join('') + hand(76, 59),
  JD: () => bark('#a4664a', K) + needles('#e2a92f', 12, 1.300) + head(skin) + p('M46 33q2-7 9-7t9 7q-4-4-9-4t-9 4z', '#e2a92f')
    + line('M77 62Q80 44 75 24', 2.200, D) + [[75, 25], [78, 34], [78.500, 44], [77.500, 53]].map(([x, y], i) => tuft(x, y, 6.500, i % 2 ? -130 : -40, i % 2 ? 10 : 100, 6, '#e2a92f', 1.100) + tuft(x, y, 5, i % 2 ? 40 : -120, i % 2 ? 130 : -50, 4, '#e2a92f', 1.100)).join('') + hand(77, 61),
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
