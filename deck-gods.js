import { R, B, Y, K, W, S, N, A, O, p, line, dot, bare, head, robe, beard, hairTop, longHair, scales, hand } from './art.js?v=27';

export const about = 'The face cards are the twelve Olympians, each with a Greek name and a Roman one. The king and queen of a suit belong together: two pairs are married, two once wanted the same city, and two gave people wine and grain.';
export const court = {
  KS: ['Poseidon / Neptune', 'god of the sea, with his trident'],
  QS: ['Athena / Minerva', 'goddess of wisdom, with her owl'],
  JS: ['Ares / Mars', 'god of war, always armed'],
  KH: ['Hephaestus / Vulcan', 'smith of the gods, at his forge'],
  QH: ['Aphrodite / Venus', 'goddess of love, born from the sea'],
  JH: ['Apollo', 'god of music and light, the same name in Rome'],
  KC: ['Dionysus / Bacchus', 'god of wine, crowned with ivy'],
  QC: ['Demeter / Ceres', 'goddess of the harvest; "cereal" comes from Ceres'],
  JC: ['Artemis / Diana', 'goddess of the hunt and the wild'],
  KD: ['Zeus / Jupiter', 'king of the gods, with his thunderbolt'],
  QD: ['Hera / Juno', 'queen of the gods, whose bird is the peacock'],
  JD: ['Hermes / Mercury', 'messenger of the gods, in winged hat'],
};

const D = '#4a2f20', T = '#b98655', P = '#6b4a86', S2 = '#d9a679', S3 = '#e6bd94', thin = 'stroke-width=".7"';
const at = (x, y, r, a) => [x + r * Math.cos((a * Math.PI) / 180), y + r * Math.sin((a * Math.PI) / 180)].map((v) => +v.toFixed(1));
// A pleated tunic with a cloak pinned at one shoulder
const drape = (tunic, cloak, trim = Y) => p('M12 76Q15 56 45 50.500L55 56 65 50.500Q88 55 90 76z', tunic) + line('M36 55q2 10 1 18M42 53q4 10 4 20M50 56q2 8 2 17M57 57q0 8 1 16M64 54q-1 10 0 19M72 56q-2 8-1 17', 0.7, '#00000066')
  + p('M66 50.500Q88 55 90 76H44Q62 70 66 50.500z', cloak) + line('M66 52Q63 69 46 75.500', 2, trim) + line('M72 55q0 12-9 20M79 59q0 10-5 16', 0.8, '#00000066') + dot(66, 53, 2.600, trim);
const curls = (c, from = 165, to = 375, r = 12) => { const n = 10; return [...Array(n)].map((_, i) => { const [x, y] = at(55, 31.500, r, from + ((to - from) * i) / (n - 1)); return dot(x, y, 3.700, c, 'stroke-width=".9"'); }).join('') + p('M45.500 34Q44 20 55 20t9.500 14Q63 26.500 55 26.500T45.500 34z', c, bare) + line('M47 31Q48 26.500 55 26.500T63 31', 0.9); };
const curlyBeard = (c, long = 62) => beard(c, long) + [[47, 46], [51, 49], [59, 49], [63, 46], [49, 52], [55, 53], [61, 52], [53, 57], [57, 57]].map(([x, y]) => `<path d="M${x - 1.500} ${y}q0-2 1.600-2t1.400 1.600-1.400 1.200" fill="none" stroke="${K}" stroke-width=".7"/>`).join('');
const leaf = (x, y, r, c, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${p('M0 0q-3-3.500 0-8 3 4.500 0 8z', c, thin)}</g>`;
const wreath = (c, s = 0.85) => [-168, -150, -132, -114].flatMap((a) => { const [x, y] = at(55, 33, 12, a), [u, v] = at(55, 33, 12, -180 - a); return [leaf(x, y, a + 130, c, s), leaf(x, y, a + 195, c, s * 0.8), leaf(u, v, -(a + 130), c, s), leaf(u, v, -(a + 195), c, s * 0.8)]; }).join('') + dot(55, 21.300, 1.500, c, thin);
const staff = (x, top, c = T) => line(`M${x} 72V${top}`, 3.600) + line(`M${x} 72V${top}`, 2, c);
const bun = (c) => dot(66, 25, 5, c) + p('M45.500 41Q41 24 49 20 56 16 63 20 69 25 64.500 41l-2-11h-15z', c);
const crest = (c) => p('M41 38Q32 12 52 10.500 70 9 72 28l-5 2Q66 17.500 54 17.500 43 19 46 37z', c) + line('M40 30l5-1M39.500 24l6 .5M42 18l5 2.500M47 13l2.500 5M54 10.600v6.800M61 12l-2 6M67 16.500l-4 4M71 23l-5 2', 0.8);
const grape = (x, y, c = P) => [[-3.400, 0], [0, 0], [3.400, 0], [-1.700, 3], [1.700, 3], [0, 6]].map(([i, j]) => dot(x + i, y + j, 2.100, c, thin) + dot(x + i - 0.600, y + j - 0.600, 0.5, W, bare)).join('');

export const art = {
  KS: () => drape('#5c9aa0', B, '#cfe4e2') + curls('#54727a') + head(S2) + curlyBeard('#54727a', 67) + p('M44.500 28q10.500-5 21 0v-3.500L61 22l-2-6-4 4-4-4-2 6-4.500 2.500z', Y) + dot(55, 24, 1.400, '#4aa39b')
    + staff(76.500, 26, Y) + line('M70 14v6q0 6 6.500 6t6.500-6v-6M76.500 27V12', 4) + line('M70 14v6q0 6 6.500 6t6.500-6v-6M76.500 27V12', 2.200, Y) + [70, 76.500, 83].map((x, i) => p(`M${x} ${i === 1 ? 8.800 : 10.500}l2.200 5h-4.400z`, Y, thin)).join('') + hand(76.500, 55)
    + p('M18 64Q20 54 29 53.500q2-3 4-3 0 2-1 4 5 2 6 6-3-1-5-.5-7-1-10 6l-1 3-2-2-3 0z', '#8fb0c0') + dot(33, 57.200, 0.7, K, bare) + line('M24 62q4-4 9-3', 0.7, W),
  QS: () => p('M44 46q-4-8 0-16h22q4 8 0 16l3 8-8-3h-12l-8 3z', D) + robe(W, Y, scales(Y, '#d09a3c')) + dot(55, 61, 4, A) + [0, 60, 120, 180, 240, 300].map((a) => line(`M${at(55, 61, 2.300, a).join(' ')}L${at(55, 61, 3.600, a).join(' ')}`, 0.8)).join('') + head(S3) + crest(B)
    + p('M45 33Q42 19 55 18.500 68 19 65 33l-4-2.500-6 1.500-6-1.500z', '#c99a3f') + p('M49 26.500q2.500-2.500 5 0-2.500 1.500-5 0zM56 26.500q2.500-2.500 5 0-2.500 1.500-5 0z', K, bare) + line('M55 20v9', 1.100)
    + staff(77, 22) + p('M77 8.800l3.600 8-3.600 6-3.600-6z', A) + hand(77, 56)
    + p('M20.500 65q-2-12 6.500-13 8.500 1 6.500 13z', '#a98560') + p('M20.500 53.500l1-5 4 2h3l4-2 1 5q-1 5-6.500 5t-6.500-5z', '#a98560') + dot(24.200, 53.300, 2.100, Y) + dot(29.800, 53.300, 2.100, Y) + dot(24.200, 53.300, 0.9, K, bare) + dot(29.800, 53.300, 0.9, K, bare) + p('M26 55h2l-1 2z', K, bare) + line('M24 61l1 1.500 1-1.500M28 61l1 1.500 1-1.500', 0.8, D),
  JS: () => robe('#c08a45', R, line('M36 60q8 5 18 3M74 60q-8 5-18 3M55 60v12M42 68l26 0', 1, D)) + p('M12 76Q14 56 43 51L34 76zM90 76Q88 56 67 51L76 76z', R) + head(S2, { eyes: dot(51, 36.500, 1.200, K, bare) + dot(59, 36.500, 1.200, K, bare) + line('M47.500 32.500l6 1.800M62.500 32.500l-6 1.800', 1.300) }) + p('M47 42q8 6 16 0l-1 6-7 4-7-4z', D, thin) + line('M52.500 44.800q2.500-1 5 0', 1, R) + crest(R)
    + p('M44 46Q40 18 55 17.500 70 18 66 46l-4.500 3-1.500-9 2-7-5.500-1L55 41l-1.500-9-5.500 1 2 7-1.500 9z', '#c99a3f') + line('M46 29q9-5 18 0', 1.100, D) + [[46.500, 38], [47, 43], [63.500, 38], [63, 43]].map(([x, y]) => dot(x, y, 0.6, D, bare)).join('')
    + p('M74.500 44V17l2.500-6 2.500 6v27z', A) + line('M77 14v28', 0.8) + p('M69.500 44h15v3.500h-15z', Y) + p('M75.200 47.500h3.600V58h-3.600z', D) + dot(77, 59, 2.200, Y) + hand(77, 52)
    + dot(25, 64, 12, '#8f2a24') + dot(25, 64, 9, Y, 'stroke-width=".9"') + p('M20 69q-1-8 3-12l1 3 2-4q6 2 6 8l-4-1 1 6z', K, bare),
  KH: () => drape(T, D, A) + p('M45 33q-3 8 0 13l4-6zM65 33q3 8 0 13l-4-6z', D) + head(S2, { eyes: dot(51, 36.500, 1.100, K, bare) + dot(59, 36.500, 1.100, K, bare) }) + curlyBeard(D, 64) + p('M43.500 30Q45 12 57 11q8 6 9.500 19-11.500-4-23 0z', O) + p('M42.500 31.500q12.500-5 25 0v-3.600q-12.500-5-25 0z', '#8f3f24') + line('M50 24q2-6 6-9', 0.9, '#f2b184')
    + staff(77, 34) + p('M68 22h14l2 3v7l-2 3H68z', A) + line('M71 25h8M71 28h6', 0.9, W) + hand(77, 56)
    + p('M17 66q0-5 4-9 0 3 2 4 0-8 6-12 0 5 3 7 1-2 1-4 5 6 2 14z', R) + p('M22 66q0-4 3-6l1.500 2q1-4 3-5 3 4 2 9z', Y, thin) + [[38, 50], [34, 46], [19, 51]].map(([x, y]) => dot(x, y, 0.8, O, bare)).join(''),
  QH: () => longHair('#d59a3c') + line('M41 40q-2 7-5 13M44.500 40q0 5-1 10M69 40q2 7 5 13M65.500 40q0 5 1 10', 0.8, D) + drape('#f6dfd6', '#e08fa0') + p('M46 50.500Q55 60 64 50.500L60 47.500H50z', S3) + head(S3) + p('M45.500 34Q46 25 55 25t9.500 9Q66 18.500 55 18.500T45.500 34z', '#d59a3c')
    + [[44.500, 28, '#e58ca6'], [48, 22.500, W], [55, 20, R], [62, 22.500, W], [65.500, 28, '#e58ca6']].map(([x, y, c]) => leaf(x - 2, y, -60, N, 0.6) + leaf(x + 2, y, 60, N, 0.6) + dot(x, y, 2.900, c) + line(`M${x - 1.200} ${y + 0.400}q.2-1.800 1.600-1.600t1 1.700-1.400.8`, 0.7, K)).join('') + line('M48.500 53q6.500 6 13 0', 1.300, Y)
    + p('M76 60Q66 54 66.500 44 68 35 76 34.500 84 35 85 44 85.500 54 76 60z', '#f4c2a8') + line('M76 58V36M74.500 57L70.500 37.500M77.500 57L81.500 37.500M73.500 56L67.500 43M78.500 56L84 43', 0.9, '#b2604f') + p('M71.500 59.500h9v4h-9z', '#f4c2a8') + hand(76, 63)
    + p('M17.500 58q4-1 6 1.500 1-7 8-8 4 0 4.500 3l3 1-3 1.500Q36 65 27 65.500 20 65 17.500 58z', W) + p('M24 60q4-4 9-1-2 5-9 1z', '#e3e6ea', thin) + dot(33.500, 54.300, 0.8, K, bare) + line('M39 56.500l2 3M40 58l2-.5', 0.9, N),
  JH: () => [...Array(11)].map((_, i) => { const a = -200 + i * 22; return p(`M${at(55, 32, 15, a - 9).join(' ')}L${at(55, 32, i % 2 ? 20.500 : 23, a).join(' ')}L${at(55, 32, 15, a + 9).join(' ')}z`, i % 2 ? O : Y, thin); }).join('') + dot(55, 32, 15.500, '#f8dd92') + drape(W, '#e0a33a', R)
    + curls('#c98a2e', 160, 380, 11.500) + p('M44 38q-2 6-1 11l4-3zM66 38q2 6 1 11l-4-3z', '#c98a2e') + head(S3) + wreath(N)
    + `<g transform="translate(7.500 9) scale(.86)">${p('M68 56Q64 42 68.500 34q-1-5-4-7 5-2 7 3 1 4-1 9-1 7 2 12h8q3-5 2-12-2-5-1-9 2-5 4-3-1 2-1 7 4.500 8 0 22-4 4-8 4t-8.500-4z', Y) + p('M67 37h18v2.600H67z', D, thin) + line('M72 39.600v14M74.700 39.600v14M77.400 39.600v14M80 39.600v13', 0.7)}</g>` + hand(67, 58),
  KC: () => drape('#e9dcc0', P, Y) + longHair(D) + head(S2, { mouth: line('M51.500 43.800q3.500 3 7 0', 1.100, R) }) + curlyBeard(D, 59) + curls(D, 185, 355, 11.500)
    + [[-165, 1], [-140, 0], [-115, 1], [-90, 0], [-65, 1], [-40, 0], [-15, 1]].map(([a]) => { const [x, y] = at(55, 33, 13, a); return `<g transform="translate(${x} ${y}) rotate(${a + 90}) scale(.75)">${p('M0 4L-5 1.500-3.500-1.500-5-5-1.500-4 0-8 1.500-4 5-5 3.500-1.500 5 1.500z', N, 'stroke-width=".9"')}</g>`; }).join('') + grape(43.500, 36) + grape(66.500, 36)
    + staff(77, 30) + line('M77 60q-4-3 0-6t0-6q4-3 0-6t0-6', 1.300, N) + p('M77 11Q84 17 82.500 25 81 31 77 31T71.500 25Q70 17 77 11z', '#a5713f') + line('M73 16.500l8 6M72 21l9 7M81 16.500l-8 6M82 21l-9 7', 0.8) + hand(77, 56)
    + p('M18.500 50h15q0 9-5.500 10.500V64h4v2.500H20V64h4v-3.500Q18.500 59 18.500 50z', Y) + p('M19.500 50q6.500 3 13 0-6.500-2.500-13 0z', '#7c1f3a', thin) + line('M18.500 52q-4 0-1 5M33.500 52q4.500 0 1 5', 1.300),
  QC: () => p('M55 16.500Q36 16.500 38 38q0 10-5 17h44q-5-7-5-17 2-21.500-17-21.500z', N) + longHair('#a5672e') + drape('#e6c36e', N, W) + head(S2) + hairTop('#a5672e')
    + [-70, -48, -25, 0, 25, 48, 70].map((r) => `<g transform="rotate(${r * 0.8} 55 33)">${line('M55 22v-6', 1, D)}${[0, 3, 6].map((k) => p(`M55 ${18 - k}q-3-1-2.500-4 2.500 1 2.500 4z`, Y, thin) + p(`M55 ${18 - k}q3-1 2.500-4-2.500 1-2.500 4z`, Y, thin)).join('')}</g>`).join('') + line('M45.500 29Q55 21.500 64.500 29', 2.600) + line('M45.500 29Q55 21.500 64.500 29', 1.300, Y)
    + p('M74.500 72L73 33h8l-1.500 39z', T) + line('M74 40h6M74.500 47h5', 1.300, D) + p('M71.500 30h11v4h-11z', A) + p('M71.500 30q-3-7 2-12 0 3 2 4-1-8 4-12.500 0 6 3 9 3 5 0 11.500z', O) + p('M75 30q-1-5 2-8 4 4 2.500 8z', Y, thin) + hand(77, 57)
    + [[22, -14], [27, 0], [32, 14]].map(([x, r]) => `<g transform="rotate(${r} 27 70)">${line(`M${x} 70V54`, 0.9, N)}${dot(x, 53, 3, R, 'stroke-width=".8"')}${dot(x, 53.200, 1, K, bare)}</g>`).join(''),
  JC: () => p('M28 60L37 36l6 2-6 24z', '#8f5a35') + [[37, 36, -3], [39.500, 35, 1], [42, 37, 3]].map(([x, y, d]) => line(`M${x} ${y}l${2 + d * 0.3}-6`, 1.200, D) + p(`M${x + 1.500 + d * 0.3} ${y - 4}l-1.500-5 3-1 1.500 5z`, W, thin)).join('') + drape('#dfe7e6', '#6f8f6a', A) + line('M40 52L64 72', 2.600, '#8f5a35') + bun('#7a3b22') + head(S3) + p('M45.500 34Q46 25.500 55 25.500t9.500 8.500Q66 20 55 20T45.500 34z', '#7a3b22')
    + line('M45.500 28q9.500-5 19 0', 1.800) + line('M45.500 28q9.500-5 19 0', 0.9, A) + p('M47.500 12.500Q48 21.500 55 22 62 21.500 62.500 12.500 60 17.500 55 17.700 50 17.500 47.500 12.500z', '#eef1f4')
    + line('M71 14Q75 18 79 26 84 38 80 50 76 60 71 66', 4) + line('M71 14Q75 18 79 26 84 38 80 50 76 60 71 66', 2.200, Y) + line('M71 14V66', 0.8) + line('M66 40h18', 1.300, D) + p('M84 37.500l4 2.500-4 2.500z', A, thin) + hand(80.500, 42) + hand(69, 42.500),
  KD: () => drape(W, '#8a2f5c') + curls('#f1efe8', 150, 390, 12.500) + head(S2) + curlyBeard('#f1efe8', 69) + wreath(Y, 0.95)
    + p('M80 9.500L68 34h7l-5 14 14-20h-7.500L84 9.500z', Y) + line('M78.500 13L71 31.500h7L74 41', 0.9, '#fff3c4') + hand(74, 41) + line('M66.500 24l-3-2M67 40l-3 1M84 34l2 1', 1.300, Y)
    + p('M17 66q1-10 9-13 9-1 10 6l0 7z', '#5b3b27') + p('M22 57q0-7 7-7.500 6 0 7 5l-3 4-5 1q-2 3-6 1z', W) + p('M34 52.500q5 0 5.500 5-2-1.500-5-1.500z', Y) + dot(31.500, 53.600, 1, K, bare) + line('M29.500 51.800l3.500.8', 0.9) + line('M21 62l2 2 2-2M27 62l2 2 2-2', 0.8, T),
  QD: () => p('M55 15Q36 16 38 38q0 10-6 18h46q-6-8-6-18 2-22-17-23z', '#f1ead9') + p('M45.500 44q-4-9-1-17h21q3 8-1 17l-2.500-12h-14z', K) + drape('#3f74a8', '#f1ead9') + head(S3) + hairTop(K) + p('M44.500 28.500l-1.500-13q12-5 24 0l-1.500 13q-10.500-4-21 0z', Y) + [49, 55, 61].map((x, i) => dot(x, i === 1 ? 19.500 : 20.300, 1.800, i === 1 ? R : B, thin)).join('') + line('M44.500 25.500q10.500-4 21 0', 0.9) + line('M48.500 52.500q6.500 6 13 0', 1.300, Y)
    + [[-13, 0.92], [13, 0.92], [0, 1]].map(([r, s]) => `<g transform="translate(76 60) rotate(${r}) scale(${s})">${line('M0 6V-30', 1.200, D)}${p('M0-8Q-8-20-6.500-34-4-45 0-48 4-45 6.500-34 8-20 0-8z', '#3f8f5f')}${line('M0-12l-5-9M0-12l5-9M0-18l-5.500-9M0-18l5.500-9', 0.7, '#1f5a3a')}<ellipse cx="0" cy="-35" rx="4.600" ry="5.600" fill="${Y}" stroke-width=".7"/><ellipse cx="0" cy="-34.300" rx="3" ry="3.800" fill="#3aa0b5" stroke="none"/>${dot(0, -33.500, 1.700, '#1d2a63', bare)}</g>`).join('') + hand(76, 59)
    + dot(26, 59, 6.500, '#b8322e') + p('M23 53.500l-1-4 2.500 1.500 1.500-2.500 1.500 2.500 2.500-1.500-1 4z', '#b8322e', thin) + p('M26 55.500q5 2 4 7-3 2-6-1-1-4 2-6z', '#f3c9b5', thin) + [[26.500, 58], [28.500, 59.500], [26, 60.500], [28, 62]].map(([x, y]) => dot(x, y, 0.9, R, bare)).join(''),
  JD: () => drape(W, '#4f8a8f', O) + curls('#8a5a36', 165, 375, 10.500) + head(S3, { mouth: line('M51.500 44q4 2.400 7.500-.8', 1.100, R) }) + p('M45.500 25.500Q46 13 55 13t9.500 12.500z', '#c98f45') + p('M37 28.500Q55 21 73 28.500 55 32.500 37 28.500z', '#c98f45') + line('M45.500 25.300q9.500-3 19 0', 1.300, R)
    + [1, -1].map((d) => `<g transform="translate(55 0) scale(${d} 1)">${p('M9 23Q10 14 20 10.500 21 13 19 15 21 15.500 18.500 18 20 19 16.500 20.500 14 24 9 23z', W)}${line('M11 20q4-4 8-5M12 22q3-2 6-4', 0.7)}</g>`).join('')
    + staff(77, 24, Y) + dot(77, 21, 2.600, Y) + line('M77 56q-7-3 0-8t0-8q-7-3-4.500-8 1-2 3-1.500M77 56q7-3 0-8t0-8q7-3 4.500-8-1-2-3-1.500', 2.600) + line('M77 56q-7-3 0-8t0-8q-7-3-4.500-8 1-2 3-1.500M77 56q7-3 0-8t0-8q7-3 4.500-8-1-2-3-1.500', 1.300, '#7fae5d') + [1, -1].map((d) => `<g transform="translate(77 0) scale(${d} 1)">${p('M1.500 27Q3 22 9 20.500 8.500 23 7.500 24 8.500 25 5.500 27 4 28.500 1.500 27z', W, thin)}</g>`).join('') + hand(77, 61)
    + p('M19 64q-2-7 5-10l-2-3h9l-2 3q7 3 5 10-8 3-15 0z', '#a5713f') + line('M23 54.200h7', 1.200, Y) + dot(26.500, 60, 2, Y, thin),
};
export const aces = {
  S: 'M50 88V50M41 57v5q0 7 9 7t9-7v-5M41 57l-2 2.500M41 57l2 2.500M59 57l-2 2.500M59 57l2 2.500M50 50l-2 2.500M50 50l2 2.500M46 78h8',
  H: 'M44 80Q34 72 40 62 41 57 37 55M56 80Q66 72 60 62 59 57 63 55M44 80q6 3 12 0M39 62h22M46 62v17M50 62v18M54 62v17',
  C: [[42, 68], [50, 68], [58, 68], [46, 75], [54, 75], [50, 82]].map(([x, y]) => `M${x + 3.300} ${y}a3.300 3.300 0 1 1-6.600 0 3.300 3.300 0 0 1 6.600 0z`).join('') + 'M50 63V54M50 58q4-6 9-3-3 5-9 3',
  D: 'M54 50L40 71h9l-4 19 15-24h-9z',
};
// A Greek key around a laurel wreath, with a temple front inside it
const pol = (r, a) => at(100, 100, r, a - 90).join(' ');
const key = [...Array(22)].map((_, i) => { const u = (f) => (i + f) * (360 / 22); return `M${pol(80, u(0))}L${pol(94, u(0))}L${pol(94.400, u(0.36))}L${pol(94, u(0.72))}L${pol(84.500, u(0.72))}L${pol(84.500, u(0.36))}L${pol(89.500, u(0.36))}M${pol(80, u(0))}L${pol(80.400, u(0.5))}L${pol(80, u(1))}`; }).join('');
const laurel = [...Array(11)].flatMap((_, i) => [1, -1].map((d) => { const a = 180 - d * (12 + i * 14), [x, y] = at(100, 100, 62, a - 90); return [-34, 34].map((t) => `<path d="M0 0Q-5.500-7 0-17 5.500-7 0 0z" transform="translate(${x} ${y}) rotate(${a - d * 90 + t})"/>`).join(''); })).join('');
export const table = (c, bg, hi) => `<circle cx="100" cy="100" r="97.500" stroke="${c}" stroke-width="2.500"/><circle cx="100" cy="100" r="76" stroke="${c}" stroke-width="2"/><path d="${key}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/><g fill="${c}">${laurel}</g><path d="M94 166l12-8M106 166l-12-8" stroke="${hi}" stroke-width="3"/><g stroke="${c}" stroke-width="3" stroke-linejoin="round"><path d="M66 84L100 66l34 18zM68 90h64M66 130h68M62 136h76"/><path d="M75 94v32M91.500 94v32M108.500 94v32M125 94v32" stroke-width="6"/></g><circle cx="100" cy="77.500" r="3" fill="${hi}"/>`;
export const back = ['#4b2a5c', '#eecb74'];
export const band = (y) => [...Array(7)].map((_, i) => `M${17.200 + i * 9.400} ${y + 3.300}v-6.600h6.600v4.600h-3.300v-2M${17.200 + i * 9.400} ${y + 3.300}h9.400`).join('');
