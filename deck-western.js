import { R, B, Y, K, W, S, N, A, O, p, line, dot, bare, head, robe, beard, circlet, longHair, hairTop, braids, wheat, hand } from './art.js?v=23';

export const about = 'The face cards are people of an Old West town.';
export const court = {
  KS: ['The Prospector', 'still sure the next hill has gold'],
  QS: ['The Outlaw', 'the face on the wanted poster'],
  JS: ['The Drifter', 'a guitar and no forwarding address'],
  KH: ['The Rancher', 'ten thousand head and one good hat'],
  QH: ['The Trail Boss', 'who gets the herd there on time'],
  JH: ['The Cowhand', 'best rope in the county'],
  KC: ['The Marshal', 'keeper of the star and the peace'],
  QC: ['The Homesteader', 'who made a farm out of wind and grass'],
  JC: ['The Mail Rider', 'through by sundown, whatever the weather'],
  KD: ['The Railroad Baron', 'with the golden spike'],
  QD: ['The Songbird', 'star of the Saturday show'],
  JD: ['The Gambler', 'who never shows his hand'],
};

const T = '#b98655', D = '#6b4128';
const hat = (c, band = K) => p('M32 27.500Q41 31.500 55 30q14 1.500 23-2.500-2-5.500-11-3.500Q67 10.500 60.500 11.500 55 15 49.500 11.500 43 10.500 43 24q-9-2-11 3.500z', c) + p('M43.200 24.500q11.800 3.500 23.600 0v-3.400q-11.800 3.400-23.600 0z', band);
const moustache = (c) => p('M55 40.500q-4.500-.8-9 4.500 5 1.500 9-1.200 4 2.700 9 1.200-4.500-5.300-9-4.500z', c);
const neckerchief = (c) => p('M44.500 48.500q10.500 6 21 0l-3 6.500L55 65l-7.500-10z', c) + dot(51, 54, 0.8, W, bare) + dot(58.500, 54, 0.8, W, bare) + dot(55, 58.500, 0.8, W, bare);
const vest = (shirt, v) => robe(shirt, W) + p('M12 76Q15 56 41 51.500L50 76z', v) + p('M90 76Q88 56 69 51.500L60 76z', v);
const stubble = [[49, 43], [51, 46], [54, 47.500], [58, 47], [61, 44], [49.500, 46]].map(([x, y]) => dot(x, y, 0.5, K, bare)).join('');
const rope = (d, w = 3.600) => line(d, w) + line(d, w - 1.600, '#e0c08a') + `<path d="${d}" fill="none" stroke="${D}" stroke-width="${w - 1.600}" stroke-dasharray=".8 2.200" stroke-linecap="butt"/>`;

export const art = {
  KS: () => vest(R, D) + line('M76 72V30', 4) + line('M76 72V30', 2.200, T) + p('M66 37Q75 21 83.500 36 75 28 66 37z', A) + head() + beard(A, 69) + moustache(A) + hat(T, D) + hand(76, 56)
    + p('M20 56h9v10h-9z', Y) + line('M21 56q3.500-7 7 0M20 61h9', 1) + dot(24.500, 61, 1.600, O),
  QS: () => longHair(K) + robe(K, A, line('M22 60l5 5M30 57l4 5M82 60l-5 5', 1, A)) + head() + p('M45.500 38.500q9.500-3 19 0l-1.500 9-8 9-8-9z', R) + line('M50 42l3 2M57 42l3-2M55 47v3', 0.8, W) + hat(K, Y)
    + p('M69.500 36h13.500v22H69.500z', '#ecd9ae') + line('M72 40h9M73 54h7M72 51h9', 1.200) + dot(76.200, 45.500, 2.800, S) + line('M72.500 43.500h7.500', 1.800) + hand(75, 60),
  JS: () => robe(T, D, [[56, R], [61, W], [66, B]].map(([y, c]) => line(`M14 ${y + 5}Q30 ${y - 3} 46 ${y + 4}M64 ${y + 4}Q80 ${y - 3} 90 ${y + 5}`, 2.400, c)).join('')) + head() + stubble + hat(D, T)
    + line('M76 50V16', 4.600) + line('M76 50V16', 2.800, D) + p('M73 11h6v7h-6z', D) + p('M76 46q-7 0-7 6 0 3 1.500 4.500Q67 59 67 64q0 8 9 8t9-8q0-5-3.500-7.500Q83 55 83 52q0-6-7-6z', O) + dot(76, 56.500, 2.600, K) + line('M75 18v49M77 18v49', 0.5, W),
  KH: () => vest(W, R) + head() + p('M45 33q-1 8 1 11l2-9zM65 33q1 8-1 11l-2-9z', O) + moustache(O) + hat(W, Y) + p('M53 52h4l1.500 14-3.500 5-3.500-5z', K)
    + '<g transform="translate(0 5)">' + p('M66.500 38Q64 31 68.500 28q-1 6 5 7.500h5q6-1.500 5-7.500 4 4 0 10.500l-5.500 1.500-1.500 12q-2 3-4 0L71 40z', '#e6d8b8') + dot(73.500, 42, 1.200, K) + dot(77.500, 42, 1.200, K) + line('M75 50v2.500M76.500 50v2.500', 0.7) + '</g>' + hand(75.500, 62),
  QH: () => vest(Y, B) + p('M45 44q-4-10 0-19h20q4 9 0 19l-2.500-12h-15z', '#8c3b22') + braids('#8c3b22') + head() + hairTop('#8c3b22') + hat(D, R) + neckerchief(R)
    + line('M70.500 49Q66 36 76 34.500T81.500 49', 6.400) + line('M70.500 49Q66 36 76 34.500T81.500 49', 4.400, A) + [[70.200, 45], [71, 39], [76, 34.600], [81, 39], [81.800, 45]].map(([x, y]) => dot(x, y, 0.8, K, bare)).join('') + hand(76, 56),
  JH: () => rope('M55 24Q30 24 33 14T60 9.500 83 17 60 26q-4 0-5-1') + vest(B, T) + head() + p('M46 33q-2-9 3-12 8-4 14 1 3 3 1 11-2-6-5-7-8-1-13 7z', Y) + neckerchief(R) + rope('M76 70Q82 52 79 40T70 23') + hand(79.500, 47),
  KC: () => vest(A, K) + head() + p('M45 33q-1 9 1 12l2-9zM65 33q1 9-1 12l-2-9z', A) + moustache(A) + hat(K, A)
    + p('M32 55l2.400 5 5.600.6-4.200 3.700 1.200 5.500-5-2.800-5 2.800 1.200-5.500-4.200-3.700 5.600-.6z', Y) + dot(32, 62.500, 1.600, O)
    + line('M76 30v-5', 1.400) + line('M71 34q5-9 10 0', 1.400) + p('M70.500 34h11v3h-11zM70.500 51h11v3.500h-11z', A) + p('M71.500 37h9v14h-9z', '#f7e3a1') + p('M76 48.500q-4-3 0-9 4 6 0 9z', O) + hand(76, 58),
  QC: () => robe(B, W, [[20, 64], [28, 58], [36, 64], [74, 58], [82, 64], [30, 67]].map(([x, y]) => dot(x, y, 1.200, W, bare)).join('')) + p('M45 46q-5-11 0-19h20q5 8 0 19l-2.500-11h-15z', O) + head() + p('M45.500 34Q46 25.500 55 25.500t9.500 8.500q-4-5-9.500-5t-9.500 5z', O) + p('M42 40Q37 14 55 13.500T68 40l-2.500 2Q68 24 55 23.500T44.500 42z', '#7fa3c7') + p('M42 40q-3.500-1.500-2.500-4.500-3.500-2-1.500-5-3-3 0-5.500-1.500-3.500 2-5 .5-4 4-4.500 2-3.500 5.500-2.500 2.500-2.500 5.500-1 3-1.500 5.500 1 3.500-1 5.500 2.500 3.500.5 4 4.500 3.500 1.500 2 5 3 2.500 0 5.500 2 3-1.500 5 1 3-2.500 4.500l-2-1.500Q68.500 20 55 19.500T44 38.500z', W)
    + line('M46 48q4 5 9 5t9-5', 1.800, B) + p('M55 53l-5 5h10z', B) + wheat(76.500, 27) + hand(76.500, 57),
  JC: () => vest(R, T) + head() + p('M45.500 32Q46 25 55 25t9.500 7q1 4-1 7l-1.500-7h-14L46.500 39q-2-3-1-7z', D) + p('M43.500 28Q44 14 55 14t11.500 14q-11.500-4-23 0z', B) + p('M42 30.500q13-7 26 0l2-3q-15-8-30 0z', K) + dot(55, 20.500, 2, Y)
    + line('M40 51 22 70', 3.600, D) + p('M67.500 38h15.500v12H67.500z', W) + line('M67.500 38l7.750 6.500L83 38', 1) + dot(75.300, 46, 1.800, R) + hand(75, 53),
  KD: () => robe(K, W, line('M30 58q10 12 22 7', 1.600, Y)) + dot(30, 58, 2.600, Y) + p('M50 51l5 3 5-3v6l-5-2.500L50 57z', R) + head() + p('M45.500 33q-3 9 1 14l3.500-2-1-10zM64.500 33q3 9-1 14l-3.500-2 1-10z', A) + moustache(A) + `<circle cx="59" cy="36.500" r="3.300" fill="none" stroke="${Y}" stroke-width="1.200"/>` + line('M62 38q3 8 1 14', 0.7, Y)
    + p('M45.500 27V9.500h19V27z', K) + p('M45.500 25h19v-4h-19z', R) + p('M37.500 28.500Q55 33 72.500 28.500l-1.500-3.500q-16 4-32 0z', K) + p('M72 27h8.500v4H78.500L77 56l-1.500-2.500L74 31h-2z', Y) + hand(76, 55),
  QD: () => p('M62 20Q62 10 74 9.500q8 4 8 14-5-6-9-5-6 1-9 7z', B) + line('M64 23Q68 14 78 14', 0.8, W) + p('M45 45q-6-10-1-20 4-9 13-8 12 0 11 14 0 8-3 14l-2.500-13h-15z', O) + dot(48, 19, 4.500, O) + robe(R, K, line('M20 64q5-5 10 0t10 0M70 60q5-5 10 0t8 0', 1.300, Y)) + p('M44 51Q55 66 66 51l-5-3.500H49z', S) + head(S, { mouth: p('M52 44q3-2 6 0-3 3-6 0z', R, 'stroke-width=".7"') }) + p('M45.500 34Q46 24 57 24.500q8 1 7.500 8.500-6-6-11-5-5 1-8 6.500z', O) + line('M48.500 52q6.500 8 13 0', 1.400, Y) + dot(55, 56.500, 1.800, B)
    + [-38, -19, 0, 19, 38].map((r, i) => `<g transform="rotate(${r * 0.8} 75 62)">${p('M75 62l-4.500-21q4.500-4 9 0z', i % 2 ? W : R)}</g>`).join('') + hand(75, 61),
  JD: () => vest(W, B) + p('M51 52l4 3 4-3-1 4 2 11-5-8-5 8 2-11z', K) + head() + p('M46 33q0-6 4-7h10q4 1 4 7l-2.500-4h-13z', K) + line('M49.500 42q3.500-1.800 5.500 0 2-1.800 5.500 0', 1.500) + p('M44.500 27q-1-14 10.500-14t10.500 14z', D) + p('M39.500 29Q55 33 70.500 29l-1.500-3.500q-14 4-28 0z', D) + p('M44.600 26.500q10.400 3 20.800 0v-3q-10.400 3-20.800 0z', K)
    + [-24, -8, 8, 24].map((r, i) => `<g transform="rotate(${r} 76 62)">${p('M71 36h10v16H71z', W)}${i % 2 ? dot(73.500, 39.500, 1.200, K, bare) : p('M73.500 37.500l1.400 2-1.400 2-1.400-2z', R, bare)}</g>`).join('') + hand(76, 57),
};
export const aces = {
  S: 'M50 88V52q0-4 3-4t0 0M50 88V50M50 74q-9 1-9-9v-4M50 68q9 1 9-9v-3M50 50v-2M42 89h16',
  H: 'M41 83Q35 60 50 58.500 65 60 59 83M39 83h5M56 83h5M43 66l.1 0M57 66l.1 0M41.500 74l.1 0M58.500 74l.1 0',
  C: 'M50 54l4.600 10 10.900 1.200-8.100 7.400 2.300 10.800L50 78l-9.700 5.400 2.300-10.800-8.100-7.400L45.400 64z',
  D: 'M62 70a12 12 0 1 1-24 0 12 12 0 0 1 24 0zM50 58v24M38 70h24M41.500 61.500l17 17M58.500 61.500l-17 17M52 70a2 2 0 1 1-4 0 2 2 0 0 1 4 0z',
};
// A lasso laid in a ring around a saguaro, with the sun behind it
const loop = 'M128 14A90 90 0 1 1 96 10q16 0 24 8 12 10 26 4';
export const table = (c, bg, hi) => `<circle cx="100" cy="100" r="46" stroke="${c}" stroke-width="3"/><path d="M36 138q32-12 64-8t64 8" stroke="${c}" stroke-width="3"/><path d="M100 148V66M100 118q-24 2-24-20V86M100 106q24 2 24-20V76" stroke="${bg}" stroke-width="20"/><path d="M100 148V66M100 118q-24 2-24-20V86M100 106q24 2 24-20V76" stroke="${c}" stroke-width="12"/><path d="${loop}" stroke="${bg}" stroke-width="13"/><path d="${loop}" stroke="${c}" stroke-width="9"/><path d="${loop}" stroke="${hi}" stroke-opacity=".55" stroke-width="4" stroke-linecap="butt" stroke-dasharray="2 6"/>`;
export const back = ['#1f3f52', Y];
export const band = (y) => [...Array(12)].map((_, i) => `M${17 + i * 5.600} ${y + 3}l5-6`).join('');
