// Shared drawing helpers for the card decks. A face is drawn in a 100 x 140 box; a court figure fills the
// top half (x 17-83, y 9-70, clear of the corner at the top left) and is repeated upside down below.

const R = '#b22f28', B = '#28507c', Y = '#e6b144', K = '#1d1b25', W = '#fcf8ee', S = '#f2d3ae', N = '#3d6f54', A = '#9aa6ad', O = '#c9622b';
const inkOf = (s) => (s === 'H' || s === 'D' ? R : K);
const p = (d, f = 'none', x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
const line = (d, w = 1, c = K) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const dot = (x, y, r, f, o = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o}/>`;
const bare = 'stroke="none"';

/* ---------- suits, drawn in a 20 x 20 box ---------- */
const SUIT = {
  H: 'M10 18.6C5.4 14.3.9 10.8.9 6.4.9 3.5 3 1.5 5.5 1.5c1.9 0 3.6 1.1 4.5 3 .9-1.9 2.6-3 4.5-3 2.5 0 4.6 2 4.6 4.9 0 4.4-4.500 7.900-9.100 12.200z',
  D: 'M10 .6C12.200 4.300 14.800 7.300 17.600 10 14.800 12.700 12.200 15.700 10 19.400 7.800 15.700 5.200 12.700 2.400 10 5.200 7.300 7.800 4.300 10 .6z',
  S: 'M10 .9C13.200 5.200 18.800 8 18.800 12.200c0 2.500-1.900 4.200-4.100 4.200-1.500 0-2.800-.8-3.600-2 .2 2.200 1 3.800 2.700 4.900H6.200c1.700-1.100 2.500-2.700 2.700-4.900-.8 1.200-2.100 2-3.600 2-2.200 0-4.100-1.700-4.100-4.200C1.200 8 6.800 5.200 10 .9z',
  C: 'M10 .9a4.300 4.300 0 0 1 3.500 6.800 4.300 4.300 0 1 1-2.400 6.500c.2 2.300 1 4 2.700 5.100H6.200c1.700-1.100 2.500-2.800 2.700-5.100A4.300 4.300 0 1 1 6.500 7.700 4.300 4.300 0 0 1 10 .9z',
};
const pip = (s, x, y, w, turn) => `<use href="#su${s}" x="${x - w / 2}" y="${y - w / 2}" width="${w}" height="${w}"${turn ? ` transform="rotate(180 ${x} ${y})"` : ''}/>`;

/* ---------- court figures; the head is centred on x = 55 ---------- */
const head = (skin = S, o = {}) => p('M46 28v10q0 9.500 9 12.500 9-3 9-12.500V28z', skin)
  + (o.eyes ?? `${dot(51, 36.500, 1.100, K, bare)}${dot(59, 36.500, 1.100, K, bare)}`)
  + line('M48.500 33.600q2.500-1.500 4.500-.2M57 33.400q2.500-1.300 4.500.2', 0.9) + line('M55 36v4.500h-1.800', 0.8)
  + (o.mouth ?? line('M52.300 44.600q2.700 1.600 5.400 0', 1, R));
const robe = (main, trim, pattern = '') => p('M12 76Q15 56 45 50.500L55 57 65 50.500Q88 55 90 76z', main) + pattern
  + p('M45 50.500 55 64 65 50.500 69.500 52 56.500 72h-3L40.500 52z', trim);
const beard = (c, long = 60) => p(`M46 37q0 4 4.500 4.300 2.500-1.800 4.500-1.800t4.500 1.800q4.500-.3 4.500-4.300l1.500 9Q64 ${long - 5} 55 ${long} 46 ${long - 5} 44.500 46z`, c)
  + line(`M50 47q.5 ${long - 56} 3 ${long - 51}M60 47q-.5 ${long - 56}-3 ${long - 51}M55 48v${long - 52}`, 0.7) + line('M52.600 43.400q2.400 1.200 4.800 0', 1.100, R);
const crown = (c = Y) => p('M44.500 29 43 17l5.500 5L55 13l6.500 9 5.500-5-1.500 12q-10.500-3-21 0z', c) + dot(55, 24, 1.700, R) + dot(49, 25.300, 1, B, bare) + dot(61, 25.300, 1, B, bare);
const circlet = (c = Y, gem = R) => p('M45 30.500q10-5 20 0v-3.600q-10-5-20 0z', c) + dot(55, 25.600, 1.900, gem);
const longHair = (c) => p('M55 18.500Q41 18.500 42 34q.5 10-5 20l9-2 1.500-21h15L64 52l9 2q-5.500-10-5-20 1-15.500-13-15.500z', c) + line('M43.500 36q0 8-3 14M66.500 36q0 8 3 14', 0.8);
const hairTop = (c) => p('M45.500 33Q47 26 55 26t9.500 7Q66 19.500 55 19.500T45.500 33z', c);
const braids = (c) => [42.500, 67.500].map((x) => [0, 1, 2, 3].map((i) => `<ellipse cx="${x}" cy="${43 + i * 6}" rx="3" ry="3.700" fill="${c}"/>`).join('')).join('');
const scales = (c, c2) => [0, 1, 2, 3].map((r) => [...Array(13)].map((_, i) => p(`M${15 + i * 6 - (r % 2) * 3} ${55 + r * 5}v3a3 3 0 0 0 6 0v-3`, r % 2 ? c : c2, 'stroke-width=".6"')).join('')).join('');
const wheat = (x, y) => line(`M${x} ${y + 34}V${y}`, 1.300) + [0, 5, 10, 15].map((i) => p(`M${x} ${y + i + 3}q-5-1-4.500-6 4.500 1 4.500 6z`, Y, 'stroke-width=".7"') + p(`M${x} ${y + i + 3}q5-1 4.500-6-4.500 1-4.500 6z`, Y, 'stroke-width=".7"')).join('') + p(`M${x} ${y - 1}q-2.500-3.500 0-7 2.500 3.500 0 7z`, Y, 'stroke-width=".7"');
const hand = (x, y) => p(`M${x - 4} ${y}q4-3 8 0l.5 4.500q-4.500 2.500-9 0z`, S);

/* ---------- scenery, for the landscape decks ---------- */
const sky = (c, c2) => p('M10 0h90v80H10z', c, bare) + (c2 ? p('M10 40q45-9 90 0v30H10z', c2, bare) : '');
const cloud = (x, y, s = 1, c = W) => `<g transform="translate(${x} ${y}) scale(${s})">${p('M0 0q-4 0-4-3t4-3q1-4 5.500-4t5.500 4q5-1 5 3t-4 3z', c, bare)}</g>`;
const ground = (d, c) => p(`${d}V80H10z`, c, 'stroke-width=".7"');
// A mountain: the sunlit shape, then shadows and snow laid inside it, then the outline again on top
const peak = (d, lit, inside) => p(d, lit, bare) + inside + p(d, 'none', 'stroke-width="1.100"');
const fill = (d, c) => p(d, c, bare);
const fir = (x, top, base, w, c = '#2f5d45') => [0, 1, 2].map((k) => { const i = 2 - k, h = (base - top) / 3, b = (top + h * (i + 1)).toFixed(1), q = (w * (0.5 + i * 0.25)).toFixed(1); return p(`M${x} ${(top + h * i - (i ? h * 0.5 : 0)).toFixed(1)}L${+x + +q} ${b}q-${q} 1.500-${2 * q} 0z`, c, 'stroke-width=".7"'); }).join('');

export { R, B, Y, K, W, S, N, A, O, inkOf, p, line, dot, bare, SUIT, pip, head, robe, beard, crown, circlet, longHair, hairTop, braids, scales, wheat, hand, sky, cloud, ground, peak, fill, fir };
