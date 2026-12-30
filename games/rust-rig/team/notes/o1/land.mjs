// The land of the open desert as a function, so that the map in the plan is drawn from what will be built.
// node land.mjs  -> land.json (heights every 4 m, roads, places) and the checks: slopes on the ways, who can be reached, which lights one sees
import {writeFileSync} from 'node:fs';
globalThis.matchMedia = () => ({matches: false});
const {fbm, vn, smooth, lerp, clamp} = await import('/tmp/claude-0/s/931595994763/scratchpad/o1/games/rust-rig/src/core.js');
const {hypot, max, min, abs, sin, exp, PI} = Math;
// ---- as it is today
const rx0 = s => s < 0 ? smooth(95, 170, -s) * (1 - smooth(330, 380, -s)) * (13 * sin(s * 0.0165) + 5 * sin(s * 0.037)) : smooth(20, 90, s) * (16 * sin(s * 0.0125) + 7 * sin(s * 0.031));
export const roadX = rx0,
 roadY = s => s < 0 ? smooth(95, 170, -s) * (1 - smooth(330, 380, -s)) * 1.3 * sin(s * 0.021) : smooth(20, 90, s) * (1.6 * sin(s * 0.02) + 0.7 * sin(s * 0.047));
// ---- new: how far the land goes to each side
export const edge = s => 74 + 236 * smooth(-424, -352, s) * (1 - smooth(262, 330, s));
// ---- ways: [name, half width, kind, points x,s]
export const WAYS = [
 {n: 'motorway south', w: 9, k: 'tar', p: [[284, -330], [262, -262], [226, -196], [172, -136], [112, -84], [58, -36], [22, -4], [6, 16]]},
 {n: 'motorway north', w: 9, k: 'tar', p: [[14, 108], [-10, 136], [-54, 164], [-112, 186], [-176, 204], [-238, 226], [-272, 240]]},
 {n: 'mine track', w: 3, k: 'track', p: [[2, -384], [-40, -352], [-96, -318], [-150, -276], [-190, -226], [-212, -168], [-214, -112], [-206, -52], [-198, 8], [-186, 62], [-160, 112], [-124, 150], [-92, 182], [-66, 232], [-34, 276], [-8, 300]]},
 {n: 'east track', w: 3, k: 'track', p: [[-14, -262], [40, -268], [92, -286], [140, -262], [176, -214], [206, -172], [210, -104], [214, -40], [206, 26], [214, 84], [196, 140], [150, 168], [96, 158], [44, 150], [20, 150]]},
 {n: 'mast track', w: 3, k: 'track', p: [[196, 140], [222, 178], [204, 214], [230, 236]]}
];
export const RIVER = [[-300, -20], [-236, -36], [-170, -24], [-110, -42], [-60, -50], [0, -46], [60, -44], [112, -36], [160, -8], [214, -14], [300, 8]];
// table mountains: x, s, radius, height
export const MESA = [[-146, -196, 28, 24], [-250, -146, 20, 18], [-258, -262, 40, 28], [118, -226, 26, 20], [-104, 60, 30, 22], [128, 60, 36, 26], [268, 120, 34, 26], [-262, 132, 36, 24], [96, 246, 30, 22], [-150, 262, 34, 24], [262, -92, 28, 22], [-282, 40, 26, 20], [40, -330, 18, 14]];
const seg = (P, x, s) => { let b = 1e9; for (let i = 1; i < P.length; i++) { const [a, c] = P[i - 1], [e, f] = P[i], u = e - a, v = f - c, t = clamp(((x - a) * u + (s - c) * v) / (u * u + v * v), 0, 1); b = min(b, hypot(x - a - u * t, s - c - v * t)); } return b; };
export const wayD = (x, s) => { let b = 1e9; for (const w of WAYS) b = min(b, seg(w.p, x, s) - w.w); return b; };
export const riverD = (x, s) => seg(RIVER, x, s);
export const PLACES = [
 ['yard', 'Last safe yard', 0, -474, 'safe'], ['dusty', "Dusty's garage", 24, -300, 'garage'], ['caravan', 'Caravan', -26, -212, 'house'], ['block', 'Raider roadblock', 0, -120, 'raid'],
 ['petrol', 'Petrol station', 30, 150, 'fuel'], ['town', 'Redfield', 8, 262, 'house'], ['gate', 'North gate', -20, 338, 'gate'], ['motor', 'Old motorway, two gates', 4, 62, 'road'],
 ['ship', 'The ship', -196, 34, 'land'], ['mine', 'The mine', -214, -140, 'danger'], ['camp', 'Raider camp', 208, 60, 'raid'], ['mast', 'Radio mast', 230, 236, 'light'],
 ['bones', 'The bones', 112, -160, 'danger'], ['plane', 'The plane', 176, -240, 'land'], ['farm', 'The farm', -86, 196, 'house'], ['jam', 'The long jam', 150, -110, 'danger'], ['pump', 'Oil pumps', -120, -330, 'fuel']
];
export function height(x, s) {
 const d = abs(x - roadX(s)), ry = roadY(s), E = edge(s), ed = E - d,
  k = smooth(5, 27, d), far = smooth(40, 120, d);
 let n = (fbm(x * 0.022 + 50, s * 0.022 + 3, 4) - 0.34) * 10 + 0.5 * sin(x * 0.35 + s * 0.12 + 3 * vn(x * 0.05, s * 0.05));
 // off the road the land falls away and rolls in long waves
 let y = ry + k * n - 6.5 * smooth(26, 110, d) * smooth(74, 140, E) + far * (fbm(x * 0.0085 + 9, s * 0.0085 + 40, 3) - 0.45) * 17;
 const q = 1 - abs(sin(x * 0.034 + s * 0.021 + 2.6 * vn(x * 0.02 + 7, s * 0.02)));
 y += smooth(17, 42, d) * q * q * 5;
 // the dry river
 const r = riverD(x, s);
 y -= 3.6 * exp(-((r / 9) ** 2)) * smooth(6, 14, d);
 // table mountains
 for (const [mx, ms, mr, mh] of MESA) { const e = hypot(x - mx, s - ms) + (fbm(x * 0.05 + mx, s * 0.05, 2) - 0.5) * 16; if (e < mr + 14) y += mh * (1 - smooth(mr - 5, mr + 8, e)) + 2.5 * (1 - smooth(mr, mr + 14, e)); }
 // a round hill for the mast: from up there one sees all the lights
 y += 11 * exp(-((hypot(x - 230, s - 236) / 40) ** 2));
 // the ways are level
 let b = null, bd = 1e9;
 for (const w of WAYS) { const e = seg(w.p, x, s) - w.w; if (e < bd) ((bd = e), (b = w)); }
 // the wall at the end
 y += 30 * smooth(16, -26, ed);
 return {y, bd};
}
const X0 = -340, X1 = 340, S0 = -440, S1 = 380, C = 4, NX = (X1 - X0) / C + 1, NS = (S1 - S0) / C + 1, H = new Float32Array(NX * NS), W = new Float32Array(NX * NS);
for (let j = 0; j < NS; j++) for (let i = 0; i < NX; i++) { const o = height(X0 + i * C, S0 + j * C); H[j * NX + i] = o.y; W[j * NX + i] = o.bd; }
// a way takes the mean height of the land around it, smoothed along the way: three rounds of blur only near the ways
for (let n = 0; n < 40; n++) { const G = H.slice(); for (let j = 1; j < NS - 1; j++) for (let i = 1; i < NX - 1; i++) { const o = j * NX + i, m = 1 - smooth(2, 16, W[o]); if (m > 0) H[o] = lerp(G[o], (G[o - 1] + G[o + 1] + G[o - NX] + G[o + NX] + G[o]) / 5, m); } }
const at = (x, s) => { const u = clamp((x - X0) / C, 0, NX - 1.001), v = clamp((s - S0) / C, 0, NS - 1.001), i = u | 0, j = v | 0, f = u - i, g = v - j, o = j * NX + i; return lerp(lerp(H[o], H[o + 1], f), lerp(H[o + NX], H[o + NX + 1], f), g); };
// ---- checks
let area = 0, steep = 0;
for (let j = 1; j < NS - 1; j++) for (let i = 1; i < NX - 1; i++) { const x = X0 + i * C, s = S0 + j * C; if (abs(x - roadX(s)) > edge(s) || s < -420 || s > 345) continue; area++; const o = j * NX + i, g = hypot(H[o + 1] - H[o - 1], H[o + NX] - H[o - NX]) / (2 * C); if (g > 0.55) steep++; }
console.log('land one can walk on', (area * C * C / 1e4).toFixed(1), 'ha, too steep to drive', ((steep / area) * 100).toFixed(1), '%; today 11.3 ha');
for (const w of WAYS) { let L = 0, m = 0; for (let i = 1; i < w.p.length; i++) { const [a, b] = w.p[i - 1], [c, e] = w.p[i], l = hypot(c - a, e - b), n = Math.ceil(l / 4); L += l; for (let k = 0; k < n; k++) { const x = lerp(a, c, k / n), s = lerp(b, e, k / n), x2 = lerp(a, c, (k + 1) / n), s2 = lerp(b, e, (k + 1) / n); m = max(m, abs(at(x2, s2) - at(x, s)) / hypot(x2 - x, s2 - s)); } } console.log(w.n, L.toFixed(0), 'm, steepest', m.toFixed(2)); }
// what can be reached with a truck (slope under 0.55) from the road
const seen = new Uint8Array(NX * NS), Q = []; { const i = ((roadX(-200) - X0) / C) | 0, j = ((-200 - S0) / C) | 0; Q.push(j * NX + i); seen[Q[0]] = 1; }
while (Q.length) { const o = Q.pop(), i = o % NX, j = (o / NX) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= NX || y >= NS) continue; const q = y * NX + x; if (seen[q] || abs(H[q] - H[o]) / C > 0.55) continue; const X = X0 + x * C, S = S0 + y * C; if (abs(X - roadX(S)) > edge(S) || S > 345) continue; seen[q] = 1; Q.push(q); } }
// lights: which place's lamp (10 m up, mast 40 m, ship 20 m) is seen from the road, eye 2.6 m over it
const LAMP = {mast: 44, ship: 21, gate: 12, town: 17, camp: 9, petrol: 7, dusty: 6, mine: 15, farm: 7, plane: 4};
const see = (x, s, ey, k) => { const p = PLACES.find(q => q[0] === k), ty = at(p[2], p[3]) + LAMP[k], L = hypot(p[2] - x, p[3] - s); for (let t = 6; t < L - 6; t += 4) { const f = t / L; if (at(lerp(x, p[2], f), lerp(s, p[3], f)) > lerp(ey, ty, f)) return false; } return L; };
for (const s of [-400, -360, -300, -200, -100, 0, 100, 200, 300]) { const x = roadX(s), ey = at(x, s) + 2.6; console.log('road at', s, 'sees', Object.keys(LAMP).map(k => { const L = see(x, s, ey, k); return L ? k + ' ' + L.toFixed(0) : ''; }).filter(Boolean).join(', ')); }
{ const ey = at(230, 236) + 1.7; console.log('from the mast hill sees', Object.keys(LAMP).filter(k => k !== 'mast').map(k => { const L = see(230, 236, ey, k); return L ? k + ' ' + L.toFixed(0) : 0; }).filter(Boolean).join(', ')); }
for (const p of PLACES) { const o = (((p[3] - S0) / C) | 0) * NX + (((p[2] - X0) / C) | 0); console.log(p[1].padEnd(26), 'road', abs(p[2] - roadX(p[3])).toFixed(0).padStart(4), 'm', 'reached', p[3] < -440 ? '-' : seen[o] ? 'yes' : 'NO', 'height', (at(p[2], p[3]) - roadY(p[3])).toFixed(1)); }
writeFileSync('/tmp/claude-0/s/931595994763/scratchpad/o1-work/land.json', JSON.stringify({X0, S0, C, NX, NS, H: [...H].map(v => +v.toFixed(2)), WAYS, RIVER, MESA, PLACES, road: Array.from({length: 201}, (_, i) => { const s = -440 + i * 4.1; return [+roadX(s).toFixed(1), +s.toFixed(1)]; }), edge: Array.from({length: 206}, (_, i) => { const s = -440 + i * 4; return [+s.toFixed(0), +edge(s).toFixed(1), +roadX(s).toFixed(1)]; })}));
