// Original card artwork: a Norse court drawn in the style of a traditional double-ended deck.
// Everything is inline SVG. Each face is defined once and reused, so a full hand stays light.

export const COURT = {
  KS: ['Odin', 'the one-eyed wanderer, with his spear and raven'],
  QS: ['Hel', 'ruler of the dead, half living and half shadow'],
  JS: ['Loki', 'the trickster, father of the world serpent'],
  KH: ['Freyr', 'lord of harvests, armed with an antler'],
  QH: ['Freyja', 'in her falcon cloak and the necklace Brisingamen'],
  JH: ['Baldr', 'the shining god, beside the mistletoe'],
  KC: ['Thor', 'red-bearded thunderer, with his hammer'],
  QC: ['Sif', 'whose golden hair is like ripe grain'],
  JC: ['Ullr', 'the winter hunter, with his yew bow'],
  KD: ['Njord', 'god of the sea and its riches'],
  QD: ['Idunn', 'keeper of the golden apples'],
  JD: ['Heimdall', 'the watchman, with the horn Gjallarhorn'],
};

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

/* ---------- faces of the gods; the head is centred on x = 55 ---------- */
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

const ART = {
  KS: () => line('M76.500 70V16', 2.400) + line('M76.500 70V16', 1, O) + p('M76.500 8.500 80.500 18l-4 4.500-4-4.500z', A)
    + robe(B, Y, line('M22 62l8 10M30 57l10 15M72 56l-8 14M82 62l-6 10', 1, Y)) + head(S, { eyes: dot(59, 36.500, 1.200, K, bare) + line('M46 31.500l18 3.500', 1) + p('M47.500 33.500q3.500-1.500 6.500 1-.5 5-3.500 5-3-.5-3-6z', K) }) + beard(A, 67)
    + p('M44.500 27Q46 12 60 11q-2 6 5 16z', B) + p('M36 30q19-13 39 0-19.500 5-39 0z', B) + line('M45 25.800q10-3 19.500 0', 2, Y) + hand(76, 55)
    + `<g transform="translate(5 -1.500)">` + p('M17.500 55q1.500-3.500 5.500-3 3.500.5 4 4l6 9.500q-7 1-10-1-4-2.500-3.500-7.500l-3.500-.8z', K) + dot(21.800, 54.600, 0.8, W, bare) + '</g>',
  QS: () => longHair(K) + robe(K, A, dot(25, 62, 1.300, A, bare) + dot(34, 58, 1.300, A, bare) + dot(34, 66, 1.300, A, bare) + dot(76, 59, 1.300, A, bare) + dot(70, 65, 1.300, A, bare))
    + head('#f3e6d6') + p('M55 28h9v10q0 9.500-9 12.500z', '#2f4a63') + dot(59, 36.500, 1.300, '#bfe3ee', bare) + line('M57 33.400q2.500-1.300 4.500.2', 0.9, '#bfe3ee') + line('M55 44.800q1.500.6 2.700-.2', 1, '#bfe3ee') + hairTop(K)
    + p('M45 28.500 43 15l4.500 7 2.500-10 5 9 5-9 2.500 10 4.500-7-2 13.500q-10-3.500-20 0z', A) + dot(55, 24.500, 1.700, B)
    + p('M73.500 44h6v13h-6z', W) + p('M76.500 42.500q-5-4.500 0-13.500 5 9 0 13.500z', '#5fa8c9') + hand(76.500, 55),
  JS: () => robe(N, Y, [20, 30, 72, 82].map((x) => p(`M${x} 57l4 6-4 6-4-6z`, K, bare)).join('')) + head(S, { mouth: line('M51.500 44.200q4 2.600 7.500-.9', 1.100, R) })
    + p('M45.500 41Q39 31 44 22q1.500 2 1.500 2Q46 14 54 10q-1 5 1 6.500Q59 13 63.500 13q-1 4 .5 6 4-.5 6 2-3 1-3 4 1.500 8-2.500 16 .5-8-2.500-12-9 1.500-15-2.500Q46 31 45.500 41z', O) + p('M54.200 46.500h1.600l-.8 3.500z', O, 'stroke-width=".6"')
    + line('M77 70Q84 63 77 57T77 44 78 31', 6) + line('M77 70Q84 63 77 57T77 44 78 31', 4, N) + line('M77 70Q84 63 77 57T77 44 78 31', 1.600, Y) + p('M74.500 33q-1-8 4-10 5 2.500 3.500 10-3.500 3-7.500 0z', N) + dot(77, 27.500, 0.8, K, bare) + dot(80.300, 27.500, 0.8, K, bare) + line('M78.500 23v-4l-1.500-2M78.500 19l1.500-2', 0.9, R),
  KH: () => line('M46 22Q36 22 33.500 12M40.500 20.500 39 11M64 22q10 0 12.500-10M69.500 20.500 71 11', 3.600) + line('M46 22Q36 22 33.500 12M40.500 20.500 39 11M64 22q10 0 12.500-10M69.500 20.500 71 11', 2, '#d8b98a')
    + robe(R, Y, [22, 31, 73, 82].map((x) => line(`M${x} 56v16`, 1.300, Y)).join('')) + head() + p('M44.500 27q-2 9 .5 18l3-8V27zM65.500 27q2 9-.5 18l-3-8V27z', Y) + beard(Y, 62) + crown()
    + line('M77 70Q80 56 76 44M78 58l5-7M77.500 51l-6-6M76 44l4-6M76 44l-3-7', 4) + line('M77 70Q80 56 76 44M78 58l5-7M77.500 51l-6-6M76 44l4-6M76 44l-3-7', 2.200, '#d8b98a') + hand(78, 61),
  QH: () => longHair(Y) + robe(B, W, scales(O, '#e9c79a')) + p('M45 50.500 55 60 65 50.500 60 47.500H50z', S) + head() + hairTop(Y) + circlet()
    + line('M46.500 51.500Q55 64 63.500 51.500', 2.800) + line('M46.500 51.500Q55 64 63.500 51.500', 1.500, Y) + dot(55, 58.500, 2.600, R) + dot(50, 56, 1.500, N) + dot(60, 56, 1.500, N)
    + p('M77 60Q70 42 79 26 84 42 77 60z', '#e9c79a') + line('M77 64Q75 45 79 28M76 50l4-4M75.800 44l4-4M76 38l3.500-3', 0.9) + hand(77, 59),
  JH: () => [...Array(13)].map((_, i) => { const a = Math.PI + (i * Math.PI) / 12, c = Math.cos(a), s = Math.sin(a); return p(`M${55 + 15 * c - 1.800 * s} ${33 + 15 * s + 1.800 * c}L${55 + 23 * c} ${33 + 22 * s}L${55 + 15 * c + 1.800 * s} ${33 + 15 * s - 1.800 * c}z`, Y, 'stroke-width=".7"'); }).join('') + dot(55, 33, 16, '#f6d98c')
    + robe(W, R, line('M18 66q10-9 22-13M24 70q8-8 18-12M90 64q-9-7-19-10M84 70q-6-7-15-11', 1, R)) + p('M45 44q-5-11 0-19 10-9 20 0 5 8 0 19l-2.500-10h-15z', Y) + head() + p('M45.500 33Q46 26 52 25.500q5 3.500 12.500 7.500Q66 20 55 20T45.500 33z', Y)
    + line('M76 70Q81 58 76 46', 1.500, N) + [[76, 46, -35], [78, 52, 40], [78.500, 59, -50], [77.500, 64, 45]].map(([x, y, r]) => `<g transform="rotate(${r} ${x} ${y})">${p(`M${x} ${y}q-3.500-5 0-11 3.500 6 0 11z`, N, 'stroke-width=".8"')}</g>`).join('') + dot(79.500, 48.500, 1.700, W) + dot(75, 56, 1.700, W) + dot(80.500, 64, 1.700, W),
  KC: () => robe(B, R, p('M16 60q9-9 22-9l-3 8 3 3-6 3 2 5H12zM71 52q12 2 17 9v9H76l1-5-6-2 3-4z', '#8a5a36')) + p('M43.500 27q-3 12 1 22l4-11V27zM66.500 27q3 12-1 22l-4-11V27z', O) + head() + beard(O, 68)
    + p('M44 30Q44 15 55 14.500T66 30q-11-3.500-22 0z', A) + line('M55 14.500v13', 1.200) + p('M43.500 30.500q11.500-4 23 0V26q-11.500-4-23 0z', Y) + [48, 55, 62].map((x) => dot(x, x === 55 ? 25.500 : 26.200, 1.100, R, bare)).join('') + p('M52 15q3-5 6 0z', Y)
    + line('M77 72V38', 4.400) + line('M77 72V38', 2.600, '#8a5a36') + p('M68.500 27h15.500l1.500 4-1.500 8.500H68.500L67 35.500 68.500 31z', A) + line('M72 30.500h8M72 33.500l4 2.500 4-2.500', 1) + hand(77, 57),
  QC: () => longHair(Y) + line('M41 40q-1 8-4 13M45 40v10M69 40q1 8 4 13M65 40v10', 0.8) + robe(N, Y, [20, 29, 38, 72, 81].map((x, i) => line(`M${x} ${59 + (i % 2) * 4}l2.500 3 2.500-3`, 1.200, Y) + line(`M${x} ${64 + (i % 2) * 4}l2.500 3 2.500-3`, 1.200, Y)).join('')) + head() + hairTop(Y) + circlet(W, N) + wheat(76.500, 27) + hand(76.500, 57),
  JC: () => robe('#8a5a36', W, line('M20 62l4 4-4 4M29 58l4 4-4 4M80 58l-4 4 4 4', 1.200, Y)) + p('M55 13Q39 14 41 33q.5 9 4 15l5-4V28h10v16l5 4q3.500-6 4-15 2-19-14-20z', W) + [...Array(11)].map((_, i) => { const a = Math.PI * 0.86 + (i * Math.PI * 1.280) / 10; return line(`M${55 + 11 * Math.cos(a)} ${31 + 12 * Math.sin(a)}L${55 + 14.500 * Math.cos(a)} ${31 + 17 * Math.sin(a)}`, 0.9, A); }).join('') + head() + p('M46 33q1-6 9-6t9 6q-1-9-9-9t-9 9z', '#8a5a36')
    + line('M73 12Q88 38 74 70', 4) + line('M73 12Q88 38 74 70', 2.200, O) + line('M73 12 74 70', 0.8) + hand(80, 45) + p('M19 66l12-12M31 54l-1 5-4-4z', K),
  KD: () => robe(B, A, [56, 61, 66].map((y) => line(`M14 ${y}q4-4 8 0t8 0 8 0M72 ${y}q4-4 8 0t8 0`, 1.200, W)).join('')) + p('M44.500 27q-3 10 1 20l3-9V27zM65.500 27q3 10-1 20l-3-9V27z', '#cfd9d6') + head() + beard('#cfd9d6', 66)
    + p('M44 29.500q-2-6-1-12 3 1 5 5 2-7 7-10 5 3 7 10 2-4 5-5 1 6-1 12-11-3.500-22 0z', Y) + line('M50 27q0-6 5-9 5 3 5 9M55 18v9', 0.8)
    + line('M77 72V40', 3.600) + line('M77 72V40', 2, '#8a5a36') + p('M77 12q5.500 6 4.500 17-1 9-4.500 13-3.500-4-4.500-13-1-11 4.500-17z', '#b98655') + line('M77 18v20', 0.8) + hand(77, 57)
    + p('M17.500 59q6-6 12-1l4-3.500v8l-4-3q-6 4.500-12-.5z', Y) + dot(21, 58.500, 0.8, K, bare),
  QD: () => robe(R, W, [[22, 63], [32, 58], [36, 67], [74, 58], [82, 64]].map(([x, y]) => dot(x, y, 2, Y, 'stroke-width=".7"')).join('')) + p('M45 44q-5-10 0-19 10-8 20 0 5 9 0 19l-2.500-12h-15z', '#8c3b22') + braids('#8c3b22') + head() + hairTop('#8c3b22')
    + line('M44.500 28q10.500-6 21 0', 1.200, N) + [44, 49, 55, 61, 66].map((x, i) => p(`M${x} ${[28, 25.500, 24.800, 25.500, 28][i]}q-3-4 0-8 3 4 0 8z`, N, 'stroke-width=".7"')).join('')
    + dot(76, 48, 6.500, Y) + p('M72.500 46q.5-2.500 3-3', 'none', `stroke="${W}" stroke-width="1.400"`) + line('M76 42q0-3 1.500-5', 1.200) + p('M77 39.500q3.500-4 6.500-2.500-2 4-6.500 2.500z', N, 'stroke-width=".7"') + hand(76, 54) + dot(24, 60, 5, Y) + line('M24 55.500q0-2 1-3.500', 1.100),
  JD: () => robe(W, B, line('M18 64l8-6 8 6 8-6M70 58l8 6 8-6M20 71l8-6 8 6', 1.500, B)) + p('M45 44q-4-8-1-18h22q3 10-1 18l-2.500-11h-15z', Y) + head(S, { mouth: p('M51.500 43.500h7q-1 3-3.500 3t-3.500-3z', Y, 'stroke-width=".7"') })
    + p('M44 31Q43 14 55 13.500T66 31l-3.500-1.500h-15z', Y) + p('M53.500 13q1.500-5 3 0v17h-3z', R) + p('M53.600 28h2.800l-.6 10h-1.600z', Y) + line('M47 26q3-2 6 0M57 26q3-2 6 0', 0.9)
    + p('M62 47.500Q74 47 73 30L70 15.500l11.500-2.500q2 16 0 25-4 14-18.500 14.500z', '#e9dcc0') + line('M70.300 17.500l11.300-2.500M73 29l9-1M70.500 41l8.500 3.500', 2, Y) + hand(73, 50),
};

/* ---------- card faces, drawn at 100 x 140 ---------- */
const FRAME = 'M31 8.500H83.500V91.500H69V131.500H16.500V48.500H31z';
const corner = (r, s) => `<g fill="${inkOf(s)}"><text x="${r === 'T' ? 16.500 : 16}" y="28" class="cx${r === 'T' ? ' ten' : ''}">${r === 'T' ? '10' : r}</text>${pip(s, 16, 39, 15)}</g>`;
const EMBLEM = {
  S: 'M50 88V58M50 74q-8-2-11-10M50 74q8-2 11-10M50 66q-5-2-6-9M50 66q5-2 6-9M50 58v-8M50 88q-6 0-10 4M50 88q6 0 10 4',
  H: 'M50 58v-8M50 82v8M38 70h-8M62 70h8M41.500 61.500l-5-5M58.500 61.500l5-5M41.500 78.500l-4-4M58.500 78.500l4-4M58 70a8 8 0 1 1-16 0 8 8 0 0 1 16 0z',
  C: 'M50 50v24M50 56l-5-4M50 56l5-4M36 76h28M41 76l-4-4M41 76l-4 4M59 76l4-4M59 76l4 4M50 66l-5-4M50 66l5-4',
  D: 'M35 74q15 9 30 0-2 9-9 10H44q-7-1-9-10zM50 76V54M41 57h18q2 7 0 13H41q-2-6 0-13M47 57v13M53 57v13',
};
function face(r, s) {
  const ink = inkOf(s);
  let mid;
  if (r === 'A') mid = `<g fill="${ink}">${pip(s, 50, 70, 60)}</g><path d="${EMBLEM[s]}" fill="none" stroke="${W}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
  else if (r === '9' || r === 'T') {
    const at = [];
    for (const x of [40, 60]) for (const y of [24, 54.500, 85.500, 116]) at.push([x, y]);
    if (r === '9') at.push([50, 70]); else at.push([50, 39.500], [50, 100.500]);
    mid = `<g fill="${ink}">${at.map(([x, y]) => pip(s, x, y, 14.500, y > 70)).join('')}</g>`;
  } else {
    const half = `<g clip-path="url(#top)" stroke="${K}" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"><path d="${FRAME}" fill="${W}" stroke="none"/>${ART[r + s]()}</g>`;
    const knot = [...Array(6)].map((_, i) => `M${16.500 + i * 11.170} 70q2.800-5 5.580 0t5.590 0`).join('');
    const knot2 = [...Array(6)].map((_, i) => `M${16.500 + i * 11.170} 70q2.800 5 5.580 0t5.590 0`).join('');
    mid = `${half}<g transform="rotate(180 50 70)">${half}</g><path d="M16.500 65.500h67v9h-67z" fill="${ink}" stroke="${K}"/><path d="${knot}${knot2}" fill="none" stroke="${Y}" stroke-width="1.300"/><path d="${FRAME}" fill="none" stroke="${B}" stroke-width="1.100"/>`;
  }
  return `<symbol id="c${r}${s}" viewBox="0 0 100 140">${mid}${corner(r, s)}<g transform="rotate(180 50 70)">${corner(r, s)}</g></symbol>`;
}

// Card back: the world serpent around a compass of knots
const ring = [...Array(24)].map((_, i) => `<path d="M50 43l3.200 4-3.200 4-3.200-4z" transform="rotate(${i * 15} 50 70)"/>`).join('');
const BACK = `<symbol id="back" viewBox="0 0 100 140"><rect width="100" height="140" fill="${W}"/><rect x="6" y="6" width="88" height="128" rx="5" fill="#7c2a26"/><g fill="none" stroke="${Y}" stroke-width="1.600"><rect x="11" y="11" width="78" height="118" rx="3"/><circle cx="50" cy="70" r="28.500"/><circle cx="50" cy="70" r="17.500"/><path d="M50 52.500c9 8 9 27 0 35-9-8-9-27 0-35zM32.500 70c8-9 27-9 35 0-8 9-27 9-35 0z"/><path d="M11 37Q36 36 37 11M89 37Q64 36 63 11M11 103q25 1 26 26M89 103q-25 1-26 26"/><circle cx="22" cy="22" r="5"/><circle cx="78" cy="22" r="5"/><circle cx="22" cy="118" r="5"/><circle cx="78" cy="118" r="5"/></g><g fill="${Y}">${ring}</g></symbol>`;

// The world serpent biting its tail, with the world tree inside it: the trick is played here
const at = (deg, r) => `${(100 + r * Math.cos((deg * Math.PI) / 180)).toFixed(1)} ${(100 + r * Math.sin((deg * Math.PI) / 180)).toFixed(1)}`;
const arc = `M${at(-72, 90)}A90 90 0 1 1 ${at(-97, 90)}`;
export const WORLD = `<svg class="world" viewBox="0 0 200 200" aria-hidden="true" fill="none" stroke-linecap="round">
<g stroke="var(--carve)" stroke-width="3"><path stroke-width="7" d="M100 138V92"/><path d="M100 100q-4-20-26-27M100 100q4-20 26-27M100 92q-2-22-14-36M100 92q2-22 14-36M100 92V44M84 80q-14-2-24 6M116 80q14-2 24 6M91 66q-10-8-22-7M109 66q10-8 22-7M100 60q-6-4-7-12M100 60q6-4 7-12M100 136q-4 14-24 16M100 136q4 14 24 16M100 138v22M88 148q-4 8-14 12M112 148q4 8 14 12"/></g>
<path d="${arc}" stroke="var(--field)" stroke-width="15"/><path d="${arc}" stroke="var(--carve)" stroke-width="11"/><path d="${arc}" stroke="var(--field)" stroke-width="6" stroke-linecap="butt" stroke-dasharray="1.500 5.500"/>
<g transform="translate(${at(-92, 90)}) rotate(0)"><path d="M-9-6.500Q2-11 13-5.500 18-3 20 0q-5 1-9 .5 4 1.500 7 3.500-6 5-14 4.500-8 0-13-2.500z" fill="var(--carve)" stroke="var(--field)" stroke-width="2"/><circle cx="6" cy="-3.500" r="1.700" fill="var(--gold)"/></g></svg>`;

export const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><clipPath id="top"><path d="M31 8.500H83.500V70H16.500V48.500H31z"/></clipPath>${Object.entries(SUIT).map(([k, d]) => `<symbol id="su${k}" viewBox="0 0 20 20"><path d="${d}"/></symbol>`).join('')}${['S', 'H', 'C', 'D'].flatMap((s) => ['9', 'J', 'Q', 'K', 'T', 'A'].map((r) => face(r, s))).join('')}${BACK}</defs></svg>`;
export const faceSvg = (c) => `<svg viewBox="0 0 100 140" aria-hidden="true"><use href="#c${c[0]}${c[1]}"/></svg>`;
export const backSvg = '<svg viewBox="0 0 100 140" aria-hidden="true"><use href="#back"/></svg>';
