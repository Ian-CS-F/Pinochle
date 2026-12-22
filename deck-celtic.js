import { R, B, Y, K, W, S, N, A, O, p, line, dot, bare, head, beard, hairTop, longHair, circlet } from './art.js?v=28';

export const about = 'The Celts never had one fixed pantheon, so the suits follow the places. Spades are Irish gods of battle and skill, hearts are Irish gods of the home and the heart, clubs come from Gaul and diamonds from Welsh legend.';
export const court = {
  KS: ['Nuada', 'the Irish king who was given a hand of silver'],
  QS: ['The Morrígan', 'goddess of battle, who takes the form of a crow'],
  JS: ['Lugh', 'master of every craft, with his unbeatable spear'],
  KH: ['The Dagda', 'his cauldron never leaves anyone hungry'],
  QH: ['Brigid', 'goddess of poetry, healing and the forge'],
  JH: ['Aengus', 'god of love, with birds circling his head'],
  KC: ['Cernunnos', 'the antlered god, with a torc and a horned serpent'],
  QC: ['Epona', 'protector of horses, honored even by Roman cavalry'],
  JC: ['Taranis', 'the thunderer, who carries a wheel'],
  KD: ['Arawn', 'king of the otherworld, with his red-eared hounds'],
  QD: ['Arianrhod', 'her name is often read as "silver wheel"'],
  JD: ['Lleu', 'the skillful one, who became an eagle when wounded'],
};

const D = '#4a2f20', T = '#a8703f', G = '#e2a24f', M = '#5f8f7a', S2 = '#e0ab7f', thin = 'stroke-width=".7"';
const fist = (x, y, c = S) => p(`M${x - 4} ${y}q4-3 8 0l.5 4.500q-4.500 2.500-9 0z`, c);
// A curl that winds in on itself: centre, radius, turns, starting angle, direction
const curl = (x, y, r, turns = 1.500, a = 0, d = 1) => 'M' + [...Array(Math.round(turns * 24) + 1)].map((_, i, all) => { const t = i / (all.length - 1), g = ((a + d * t * turns * 360) * Math.PI) / 180, q = r * (1 - t * 0.88); return `${(x + q * Math.cos(g)).toFixed(1)} ${(y + q * Math.sin(g)).toFixed(1)}`; }).join('L');
// A tunic under a checked wool cloak, fastened with a ring brooch
const cloak = (tunic, wool, check, pin = G) => p('M30 76L44 51l11 6 11-6 14 25z', tunic) + p('M12 76Q15 56 44 50.500L52 57Q38 62 35 76zM90 76Q88 56 66 50.500L58 57Q72 62 75 76z', wool)
  + line('M20 62q11-7 25-8M16 69q9-6 21-6M24 57q3 8 2 17M32 54q2 6 0 14M90 62q-11-7-25-8M94 69q-9-6-21-6M86 57q-3 8-2 17M78 54q-2 6 0 14', 1.100, check)
  + dot(66, 55.500, 3.200, 'none', `stroke="${K}" stroke-width="3"`) + dot(66, 55.500, 3.200, 'none', `stroke="${pin}" stroke-width="1.700"`) + line('M62 59l8-7', 1.100);
const torc = (c = G) => line('M46.500 48.500Q47 55.500 55 56 63 55.500 63.500 48.500', 4.200) + line('M46.500 48.500Q47 55.500 55 56 63 55.500 63.500 48.500', 2.600, c) + line('M48.500 52.500l1.500-1.500M51 54.500l1-2M59 54.500l-1-2M61.500 52.500l-1.500-1.500', 0.6) + dot(46.500, 48, 2, c, thin) + dot(63.500, 48, 2, c, thin);
const moustache = (c) => p('M55 41.800q-3-1.500-5 .5-2 2.500-4 2 .5 4 3 4.500 1.500-3.500 6-4.500 4.500 1 6 4.500 2.500-.5 3-4.500-2 .5-4-2-2-2-5-.5z', c);
const shield = (x, y, r, c, c2) => dot(x, y, r, c) + dot(x, y, r - 2.300, 'none', `stroke="${c2}" stroke-width="1.200"`) + [0, 120, 240].map((a) => { const g = ((a - 90) * Math.PI) / 180; return line(curl(x + r * 0.42 * Math.cos(g), y + r * 0.42 * Math.sin(g), r * 0.34, 1.400, a, 1), 1.200, c2); }).join('') + dot(x, y, 1.500, c2, thin);
const wheel = (x, y, r, c, n = 8) => dot(x, y, r, 'none', `stroke="${K}" stroke-width="4.600"`) + dot(x, y, r, 'none', `stroke="${c}" stroke-width="2.800"`) + [...Array(n / 2)].map((_, i) => { const g = (i * 2 * Math.PI) / n, a = (r - 1.500) * Math.cos(g), b = (r - 1.500) * Math.sin(g), d = `M${(x - a).toFixed(1)} ${(y - b).toFixed(1)}L${(x + a).toFixed(1)} ${(y + b).toFixed(1)}`; return [d, g]; }).map(([d]) => line(d, 2.600)).join('') + [...Array(n / 2)].map((_, i) => { const g = (i * 2 * Math.PI) / n, a = (r - 1) * Math.cos(g), b = (r - 1) * Math.sin(g); return line(`M${(x - a).toFixed(1)} ${(y - b).toFixed(1)}L${(x + a).toFixed(1)} ${(y + b).toFixed(1)}`, 1.300, c); }).join('') + dot(x, y, 2.600, c);
const star = (x, y, r, c = W) => p(`M${x} ${y - r}l${r * 0.25} ${r * 0.75} ${r * 0.75} ${r * 0.25}-${r * 0.75} ${r * 0.25}-${r * 0.25} ${r * 0.75}-${r * 0.25}-${r * 0.75}-${r * 0.75}-${r * 0.25} ${r * 0.75}-${r * 0.25}z`, c, 'stroke-width=".6"');
const bird = (x, y, s, c, flip = 1) => `<g transform="translate(${x} ${y}) scale(${s * flip} ${s})">${p('M-7 1Q-3-4 2-3q1-3 4-2.500 1.500.5 1.500 2l2.500 1-2.500.8Q7 3 1 3.500L-8 5z', c, 'stroke-width="1.100"')}${p('M-2-1Q-6-8-1-10 3-6 3-1z', c, 'stroke-width="1.100"')}${dot(5.800, -3.600, 0.7, K, bare)}</g>`;

export const art = {
  KS: () => cloak('#dfe3e2', B, '#8fb3cf', A) + longHair('#c8b27a') + head() + beard('#c8b27a', 60) + torc(A) + p('M44.500 30 44 20.500l5 3.500 2-6 4 4.500 4-4.500 2 6 5-3.500-.5 9.500q-10.500-4-21 0z', A) + line('M46 27.500q9-3.500 18 0', 0.9, W) + dot(55, 24.800, 1.500, B)
    + p('M75 46V15l2.500-6.500L80 15v31z', '#dfe5e8') + line('M77.500 14v31', 0.9) + p('M70 46q7.500-3 15 0l-.5 3.500q-7-2.500-14 0z', G) + p('M76 49h3v13h-3z', D) + dot(77.500, 63.500, 2.200, G)
    + p('M72 52.500l10-1.500 1 2-1 6q-5 2.500-10 0l-1-4z', '#d5dde1') + line('M72.500 54.300l9.500-1M72.300 56.300l10-.8M75 60v5M80 60v5', 0.7) + line('M73.500 52.500q2-1 4-.5', 0.9, W)
    + shield(25.500, 60, 9.500, '#7d99ad', W),
  QS: () => longHair(K) + p('M12 76Q14 55 44 50.500L55 58l11-7.500Q88 55 90 76z', '#8f2430') + [[20, 60], [28, 56], [36, 54], [16, 67], [24, 64], [32, 62], [40, 60], [74, 54], [82, 57], [70, 61], [78, 64], [87, 63]].map(([x, y]) => p(`M${x - 4} ${y}q0 8 4 10 4-2 4-10-4-2.500-8 0z`, '#2b2a38', 'stroke="#6d6b85" stroke-width=".7"')).join('')
    + head('#f0d9c4', { mouth: line('M52.300 44.800q2.700.8 5.400 0', 1.300, R) }) + line('M48 40l2.500 3M50.500 39.500l1.500 2.500', 0.9, R) + hairTop(K) + torc() + circlet(A, R)
    + line('M55 19v-3', 1) + p('M55 9.500q-2 3.500 0 7 2-3.500 0-7z', R, thin)
    + p('M66 51Q64 40 70 34 70 28 75 27q4 0 5 3.500l5.500 2.500-5.500 1.500Q82 42 77 48l3 12-6-4z', K) + p('M69.500 38q6 2 6 11l-7 2z', '#3d3b52', 'stroke="#77759a" stroke-width=".7"') + dot(76.500, 30.500, 1.100, R, bare) + line('M71 51v4M74 51v4', 1.200, G)
    + line('M21 65V50', 2.600) + line('M21 65V50', 1.200, T),
  JS: () => cloak('#f3e6c4', '#3f7a58', '#a9cfa0') + p('M44 42Q38 32 43 23 49 14 57 16 68 17 67.500 29q1 8-2 13l-3-10q-8 1-13-3-2 6-2.500 12z', '#dba33c') + head() + p('M45.500 34Q43 22 53 19.500 67 18 65 34q-3-6-8-7-5 4-11.500 7z', '#dba33c') + line('M49 24q4-3 8-2M59 23q3 1 4 4', 0.8, D) + torc()
    + line('M77 72V26', 3.600) + line('M77 72V26', 2, T) + p('M77 11l4.500 9.500L77 29l-4.500-8.500z', '#e4eaec') + line('M77 14v13', 0.8) + p('M71 21q-4-4-1-9 0 3 2.500 4-1-4 1.500-7 0 3 3 4 3-1 3-4 2.500 3 1.500 7 2.500-1 2.500-4 3 5-1 9l-2-6-4-6-4 6z', O, thin) + line('M73.500 30h7M74 32h6', 1.300, G) + fist(77, 56)
    + shield(25, 59.500, 10.500, '#b2402f', Y),
  KH: () => cloak('#b9793f', '#7a4a2e', '#d9a667') + p('M43 40Q38 24 47 17.500 55 12 63 17.500 72 24 67 40l3 11q-15-7-30 0z', '#8a5a36') + line('M44 28Q46 19 55 18t11 10', 0.9, D) + head(S2, { mouth: line('M51.500 43.800q3.500 2.800 7 0', 1.100, R) }) + beard('#b7ada0', 68) + p('M46 33q1-7 9-7t9 7q-9-4-18 0z', '#b7ada0') + torc()
    + p('M75 70L73 42Q69 34 70 22q1-9 7-10.500 7 1 7.500 10.500 1 12-3.500 20l-1 28z', '#9b6a3e') + line('M73.500 21q3 2 7 0M72.500 30q4 2 9 0M75 46v16M78 47v18', 0.8, D) + [[74, 16], [80, 25.500], [75, 26], [79, 36]].map(([x, y]) => dot(x, y, 1.300, A, thin)).join('') + fist(77.500, 54, S2)
    + `<g transform="translate(3 6.500) scale(.9)">${p('M16.500 53.500h20q2 9-3 12.500H20q-5.500-3.500-3.500-12.500z', '#4a4d55')}` + p('M15 51.500h23v3H15z', '#6d717a') + line('M19 58q7.500 3 15 0', 1, G) + dot(22, 51, 2, T, thin) + dot(27, 50.500, 2.300, '#c9862e', thin) + dot(31.500, 51, 1.800, T, thin) + '</g>',
  QH: () => longHair('#b8502a') + line('M41 40q-1 8-4 13M69 40q1 8 4 13', 0.8, D) + cloak('#f5ead2', '#2f7d5b', '#9fd0a5') + head() + hairTop('#b8502a') + torc() + p('M46 29.500q9-5 18 0l-1-4q-8-4-16 0z', G) + p('M50 25q-2-5 1-8 0 2 1.500 2.500-.5-5 3-9 .5 4 2.500 6 1 1 .5 3 1.500-.5 1.500-2 2.500 4-.5 7.500-4.500-2-9.500 0z', O) + p('M53 24.300q-.5-3.500 2-6 2.500 2.500 2 6-2-.6-4 0z', Y, thin)
    + p('M76 55q-9-3-8-12.500 1-5 4-8 0 4 2 5.500-1-8 4-15 0 6 3 9.500 4 4 3 11.500Q83 53 76 55z', O) + p('M76 54q-4.500-2.500-3.500-8 1-3 3-4.500 0 2.500 1.500 3 0-3 1.500-5 3 5 2 9.500-1 3.500-4.500 5z', Y, thin) + p('M68.500 55.500q7.500-3.500 15 0 0 5-7.500 6-7.500-1-7.500-6z', S)
    + `<g transform="rotate(8 25.500 58)">${[0, 90, 180, 270].map((a) => `<g transform="rotate(${a} 25.500 58)">${p('M22 55V46.500h7V55z', '#d6bd6a')}${line('M23.700 47v8M25.500 47v8M27.300 47v8', 0.6, D)}${line('M21.500 48.500h8', 1.400, T)}</g>`).join('')}${p('M21.500 54h8v8h-8z', '#e6d28a')}${line('M23.500 56l4 4M27.500 56l-4 4', 0.8, D)}</g>`,
  JH: () => cloak('#f7e3df', '#b2405a', '#f0b4b8') + p('M45 41Q41 29 46 22 55 15 64 22 69 29 65 41l-2-10h-16z', '#7a4a2a') + head(S, { mouth: line('M51.800 44.200q3.200 2.300 6.400 0', 1.100, R) }) + p('M45.500 33Q46 25 53 24q3 5 11.500 9Q66 19.500 55 19.500T45.500 33z', '#7a4a2a') + torc()
    + bird(38, 24, 0.75, '#f6f1e6', 1) + bird(47, 13.500, 0.75, '#e8b64f', 1) + bird(64, 13.500, 0.75, '#7fb5cf', -1) + bird(73.500, 23, 0.75, '#f6f1e6', -1)
    + p('M70 64Q64 48 68.500 34l3.500-1Q74 40 83.500 38l1 3Q80 54 73.500 65z', G) + p('M71.500 58Q68.500 47 70.800 37.500 75 43 81 42 77.500 51 72.500 59z', W, thin) + line('M72 38.500v18M74 40.500v14M76 42v10M78 42.500v6', 0.6) + line(curl(68.500, 33, 2.600, 1.200, 90, 1), 1.200) + fist(70.500, 59)
    + p('M26 66Q13 58 17.500 51.500 22 48 26 54 30 48 34.500 51.500 39 58 26 66z', R) + line(curl(22, 55, 2.500, 1.300, 0, -1) + curl(30, 55, 2.500, 1.300, 180, 1), 0.9, W),
  KC: () => [1, -1].map((d) => `<g transform="translate(55 0) scale(${d} 1)">${line('M6 24Q10 19 15 18 21 16 21.500 9.500M13 18.500Q14 14 12 10M18 16.500q4 1 6-2', 4)}${line('M6 24Q10 19 15 18 21 16 21.500 9.500M13 18.500Q14 14 12 10M18 16.500q4 1 6-2', 2.200, '#c9a677')}</g>`).join('')
    + cloak('#8a6a3f', '#3f5f3a', '#93b277') + longHair('#5b3a24') + head(S2) + beard('#5b3a24', 63) + hairTop('#5b3a24') + torc() + [[47, 25, -40], [51, 22.500, -15], [59, 22.500, 15], [63, 25, 40]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">${p('M0 2q-3.500-3 0-7.500 3.500 4.500 0 7.500z', N, thin)}</g>`).join('')
    + dot(76.500, 40, 7, 'none', `stroke="${K}" stroke-width="4.800"`) + dot(76.500, 40, 7, 'none', `stroke="${G}" stroke-width="3"`) + p('M73.500 30h6v5h-6z', W, bare) + dot(72.800, 34, 2.300, G, thin) + dot(80.200, 34, 2.300, G, thin) + line('M70.500 43l2-1M73 46l1-2M80 46l-1-2M82.500 43l-2-1', 0.7) + fist(76.500, 48, S2)
    + line('M34 66q5-6-1-8t-10 1-6 7', 6.500) + line('M34 66q5-6-1-8t-10 1-6 7', 4.500, M) + p('M31 60Q29 52.500 34.500 51 41 50.500 42.500 55q-1.500 3.500-6 3.500z', M) + dot(37.500, 54, 1, K, bare) + line(curl(32.500, 54.500, 3.200, 1.300, 270, -1), 2.600) + line(curl(32.500, 54.500, 3.200, 1.300, 270, -1), 1.300, '#efdcb4') + line('M42 56l3 .5', 1, R),
  QC: () => longHair('#c98a45') + cloak('#f1e4c6', '#a8562f', '#e8b98a') + head() + hairTop('#c98a45') + torc() + p('M44.500 28.500Q55 21 65.500 28.500l-1-4.500q-9.500-6.500-19 0z', '#8fae5a') + [[47, 25], [51, 22.800], [55, 22], [59, 22.800], [63, 25]].map(([x, y], i) => dot(x, y, 1.700, i % 2 ? R : W, thin)).join('')
    + p('M66 70Q64 50 70 38l-1-9 4 3 2-5 3 6Q84 40 85 52q0 5-4 5-3 0-4.500-4-1 9 2.500 17z', '#efe6d8') + p('M70 38Q65 45 65.500 58L62 55q-.5-11 5-19zM72 31q-2 2-4 7l5 1z', '#8a5a36') + dot(77, 41.500, 1.300, K, bare) + dot(82.500, 53, 0.8, K, bare) + line('M75 48q4-3 8-1.500M76.500 53L74 39', 1.200, R)
    + p('M16.500 57h20l-3 9.500H20z', '#b98a4a') + line('M18 60.500h17M19 63.500h15M22 57.500l1 8M27 57.500v8M31.500 57.500l-1 8', 0.7, D) + [[20, 54.500, R], [25, 53, Y], [30, 53, R], [34, 55, '#8fae5a'], [27.500, 50, '#8fae5a'], [22.500, 50.500, R]].map(([x, y, c]) => dot(x, y, 3, c, 'stroke-width=".8"')).join(''),
  JC: () => cloak('#c9d2d4', '#4b4a7a', '#a9a7d6') + p('M45 40L39 31l4-1-4-8 6 1-2-8 7 4 2-8 5 6 5-6 1 8 7-3-2 8 5 1-4 6 3 3-6 6-2-10h-14z', '#efe6cf') + head() + p('M45.500 33l2-8 3 3 3-6 3.500 5 4-4 1.500 5 2 5q-9-5-19 0z', '#efe6cf') + moustache('#d9c79a') + torc()
    + line('M76 48V70', 3.600) + line('M76 48V70', 2, T) + wheel(74.500, 35, 9.500, G, 8) + fist(76, 54)
    + p('M30 47L18 58h7l-5 8 15-11h-7.500l6-8z', Y) + line('M28.500 49.500l-6 6.500h6l-3 4', 0.9, W),
  KD: () => cloak('#3b3f4f', '#6b7280', '#aeb6c2', A) + p('M42 44Q37 24 46 17.500 55 11.500 64 17.500 73 24 68 44l3 8q-16-8-32 0z', '#4b5160') + head('#e8d9cc') + beard('#33333f', 62) + p('M46 33q1-7 9-7t9 7q-9-4-18 0z', '#33333f') + p('M44.500 27.500L43 18l5 4 2-7 5 5.500 5-5.500 2 7 5-4-1.500 9.500q-10.500-4-21 0z', A) + dot(55, 23.500, 1.600, R)
    + p('M68.500 22q-2 14 5 21 5 4.500 10.500 3l1 4.500q-8 3-14.500-3-8.500-8.500-6-25.500z', '#efe2c4') + p('M64 22q3.500-3 5 0l-.3 2.500q-2.500 1-4.800-.3z', G) + line('M65.500 31l3.800-.8M69 40l3.500-2.200M76.500 47.500l1.500-3.500', 2, G) + p('M83 45.500l3-1.500 1.500 8-3.500-.5z', G, thin) + fist(75.500, 50, '#e8d9cc')
    + p('M16 70Q14 60 20 57L31 56l3 14z', W) + p('M18.500 57Q18 50.500 24 49.800q5-.8 8 1.700l6.500 2.500q1.500 3-1.500 4l-6 .7q-5 3-10 1z', W) + p('M22 50.500q-6.500-.5-6 7.500l2.500 3q4.500-3 5-9z', R) + dot(29, 53.300, 1.200, K, bare) + dot(38, 55, 1.300, K, bare) + line('M32 57.300q3 .3 5-1', 0.8) + line('M19.500 62q5 3 11.500 0', 2.200, G),
  QD: () => wheel(55, 32, 21.500, '#d3dbe2', 12) + dot(55, 32, 15, '#33466e', bare) + longHair('#dfe5ea') + line('M41 40q-1 8-4 13M69 40q1 8 4 13', 0.8, A) + cloak('#e9eef2', '#2f4a86', '#9fb8e6', A) + head('#f3dcc6') + hairTop('#dfe5ea') + torc(A) + line('M46 28.500q9-4.500 18 0', 2.600) + line('M46 28.500q9-4.500 18 0', 1.300, A) + star(55, 23.500, 5.500, '#fff3c0') + star(47.500, 25.800, 2.800) + star(62.500, 25.800, 2.800)
    + star(77, 45, 7.500, '#fff3c0') + p('M69.500 55q7.500-4 15 0 0 4.500-7.500 5.500-7.500-1-7.500-5.500z', '#f3dcc6')
    + dot(26, 58, 8.500, '#eef2f5') + dot(29.500, 56, 7.300, '#2f4a86', bare) + star(30.500, 55.500, 3.200) + star(35, 62, 2.200) + star(24.500, 48.500, 2),
  JD: () => cloak('#f3e3b8', '#b5762c', '#f1cf8a') + p('M45 41Q41 29 46 22 55 15 64 22 69 29 65 41l-2-10h-16z', '#e3b656') + head() + p('M45.500 34Q44 23 52 20.500 66 18 65 34q-5-3-7-8-5 5-12.500 8z', '#e3b656') + torc() + p('M45 28q10-5 20 0v-2.800q-10-5-20 0z', '#8f3f24')
    + p('M66 66Q63 48 68.500 38 68 28 76 27q5 .5 6 5.500l4.500 3-3 3.500-3-1Q84 48 81 58l1 12-7-6z', '#7a5230') + p('M68.500 37Q68 28 76 27q5 .5 6 5.500l-1.500 5q-3 4-7 3.500-3 2-5-4z', W) + p('M81.500 32.500l5.500 3-1.500 4.500q-1-2.500-5-2.500z', G) + dot(78, 32.800, 1.200, K, bare) + line('M75.500 30.800l4 .8', 0.9) + line('M68 46q3 3 5 0M74 46q3 3 5 0M67 52q3 3 5 0M73.500 52q3 3 5 0M68 58q3 3 5 0', 1, '#c79a63') + fist(74.500, 61)
    + line('M18 66Q24 58 34 53', 1.500, D) + [[21, 58, -30], [28, 53, -10], [26, 63, 70], [34, 58, 80]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">${p('M0 5q-3-.5-2.500-2.500-2.500-.5-1.500-3-2-1.500 0-3.500 0-3 2.500-3.500Q0-9 1.500-7.500 4-7 4-4q2 2 0 3.500 1 2.500-1.500 3Q3 4.500 0 5z', N, thin)}${line('M0 4V-6', 0.6)}</g>`).join('') + p('M35.500 50q3-1.500 4 1.500l-1.500 4q-3 0-3.500-3z', '#c9a24a', thin) + p('M34.500 50.500q2.500-3.500 5.500-.5l-.3 2q-2.500-1.500-5 .3z', T, thin),
};

/* ---------- aces, table and back ---------- */
const threeCurls = (x, y, d, r, turns, a0 = -90) => [0, 1, 2].map((i) => { const a = a0 + i * 120, g = (a * Math.PI) / 180; return curl(x + d * Math.cos(g), y + d * Math.sin(g), r, turns, a + 180, 1); }).join('');
export const aces = {
  S: threeCurls(50, 70, 8, 8, 1.600),
  H: curl(42.500, 63, 7.500, 1.600, 40, -1) + curl(57.500, 63, 7.500, 1.600, 140, 1) + 'M48.200 67.800L50 82 51.800 67.800',
  C: 'M50 51Q66 66 50 81 34 66 50 51zM36.500 75.500Q41.500 54.200 62.500 60.500 57.500 81.800 36.500 75.500zM63.500 75.500Q42.500 81.800 37.500 60.500 58.500 54.200 63.500 75.500z',
  D: 'M63 70a13 13 0 1 1-26 0 13 13 0 0 1 26 0zM53.500 70a3.500 3.500 0 1 1-7 0 3.500 3.500 0 0 1 7 0zM50 57v9.500M50 73.500V83M37 70h9.500M53.500 70H63M40.800 60.800l6.700 6.700M52.500 72.500l6.700 6.700M40.800 79.200l6.700-6.700M52.500 67.500l6.700-6.700',
};
// Three spirals inside a ring of two strands that pass over and under each other
const N2 = 15, strand = (sign, from, to) => 'M' + [...Array(Math.max(2, Math.round((to - from) * N2 * 12)) + 1)].map((_, i, all) => { const t = from + ((to - from) * i) / (all.length - 1), g = t * 2 * Math.PI, r = 86 + sign * 8 * Math.sin(N2 * g); return `${(100 + r * Math.cos(g)).toFixed(1)} ${(100 + r * Math.sin(g)).toFixed(1)}`; }).join('L');
const [one, two] = [strand(1, 0, 1), strand(-1, 0, 1)];
const over = [...Array(N2)].map((_, i) => { const t = (2 * i) / (2 * N2); return strand(1, t - 0.011, t + 0.011); }).join('');
const spirals = threeCurls(100, 100, 32, 32, 2.600);
export const table = (c, bg, hi) => `<g stroke-linejoin="round"><path d="${one}" stroke="${c}" stroke-width="5"/><path d="${two}" stroke="${bg}" stroke-width="10"/><path d="${two}" stroke="${c}" stroke-width="5"/><path d="${over}" stroke="${bg}" stroke-width="10" stroke-linecap="butt"/><path d="${over}" stroke="${c}" stroke-width="5"/><path d="${spirals}" stroke="${c}" stroke-width="5"/></g><circle cx="100" cy="100" r="5" fill="${hi}"/>`;
export const back = ['#0f4a3a', '#eeb673'];
export const band = (y) => [...Array(6)].map((_, i) => `M${17 + i * 11} ${y + 3}c4 0 3.500-6 7-6s4 5 1 5-2.300-3-.5-3`).join('');
