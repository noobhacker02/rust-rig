// The folded paper road map: four strips, one for each part of the trip.
import {min, max, clamp} from './core.js';
import {roadX, placeAt} from './world.js';
import {TR} from './truck.js';
import {live} from './players.js';
import {G} from './core.js';
import {NOTES} from './notes.js';
const ROWS = [
 ['Desert', -420, 345],
 ['Forest', 345, 668],
 ['Snow', 668, 1010],
 ['City', 1010, 1660]
];
// g garage, r raiders, p petrol, l landmark
export const MARKS = [
 [-300, "Dusty's garage", 'g'],
 [-120, 'Raiders', 'r'],
 [60, 'Motorway', 'l'],
 [150, 'Petrol', 'p'],
 [250, 'Redfield', 'l'],
 [425, 'Ranger', 'l'],
 [478, 'Cabin', 'l'],
 [530, 'Loggers', 'r'],
 [610, 'Sawmill', 'g'],
 [760, 'Ice hill', 'l'],
 [835, 'Rescue post', 'g'],
 [905, 'Border gate', 'l'],
 [962, 'Inn', 'l'],
 [1130, 'Raiders', 'r'],
 [1235, 'Car park', 'g'],
 [1345, 'Flyover', 'l'],
 [1546, 'Raider fort', 'r'],
 [1590, 'Bridge', 'l']
];
const COL = {g: '#2f6b3a', r: '#a3261c', p: '#8a4f00', l: '#3b332a', n: '#2b4f8a'};
const line = ROWS.map(([, a, b]) => {
 const n = 60,
  xs = [];
 for (let i = 0; i <= n; i++) xs.push(roadX(a + ((b - a) * i) / n));
 const m = (min(...xs) + max(...xs)) / 2,
  h = max(6, (max(...xs) - min(...xs)) / 2);
 return {m, h, d: xs.map((x, i) => (i ? 'L' : 'M') + (12 + (376 * i) / n).toFixed(1) + ' ' + (((x - m) / h) * 7).toFixed(1)).join('')};
});
const at = (r, s) => {
 const [, a, b] = ROWS[r],
  l = line[r];
 return [12 + 376 * clamp((s - a) / (b - a), 0, 1), clamp((roadX(s) - l.m) / l.h, -1.2, 1.2) * 7];
};
/** for a quarter of the screen: only the next stretch, in big letters */
function near() {
 const s = -TR.p.z,
  a = max(-440, min(s - 60, 1660 - 400)),
  b = a + 400,
  X = q => 16 + (368 * (q - a)) / (b - a),
  xs = [];
 for (let i = 0; i <= 50; i++) xs.push(roadX(a + ((b - a) * i) / 50));
 const m = (min(...xs) + max(...xs)) / 2,
  h = max(6, (max(...xs) - min(...xs)) / 2),
  Y = q => 118 + ((roadX(q) - m) / h) * 14;
 let o = '<svg class="map" viewBox="0 0 400 236" role="img" aria-label="Road map">';
 o += `<text x="14" y="28" style="font-size:22px" class="t">${ROWS.find(r => s < r[2])?.[0] || 'City'}: the next ${Math.round((b - s) / 10) * 10} m</text>`;
 o += `<path d="${xs.map((x, i) => (i ? 'L' : 'M') + X(a + ((b - a) * i) / 50).toFixed(1) + ' ' + (118 + ((x - m) / h) * 14).toFixed(1)).join('')}" class="r" style="stroke-width:6"/>`;
 // four heights for the names, so that long ones beside each other stay readable
 let k = 0;
 for (const [q, t, c] of [...MARKS, ...NOTES.filter(n => n.m && G.read?.[n.i]).map(n => [...n.m, 'n'])].sort((p, q) => p[0] - q[0])) {
  if (q < a || q > b) continue;
  const x = X(q),
   y = [-26, 42, -54, 70][k++ % 4],
   w = t.length * 5.6;
  o += `<path d="M${x.toFixed(1)} ${Y(q).toFixed(1)}V${(118 + (y > 0 ? y - 20 : y + 6)).toFixed(1)}" stroke="#4a3b28" stroke-width="1.5"/><circle cx="${x.toFixed(1)}" cy="${Y(q).toFixed(1)}" r="8" fill="${COL[c]}"/><text x="${clamp(x, 8 + w, 392 - w).toFixed(1)}" y="${118 + y}" text-anchor="middle" style="font-size:21px" fill="${COL[c]}">${t}</text>`;
 }
 const x = X(s),
  y = Y(s);
 o += `<path d="M${(x - 11).toFixed(1)} ${(y - 13).toFixed(1)}l24 13l-24 13l7-13z" class="you"/>`;
 return o + '</svg>';
}
export function mapSvg() {
 if (live().length > 2) return near();
 const s = -TR.p.z,
  row = max(
   0,
   ROWS.findIndex(r => s < r[2])
  );
 let o = '<svg class="map" viewBox="0 0 400 236" role="img" aria-label="Road map">';
 ROWS.forEach(([n, a, b], r) => {
  const y = 34 + r * 56;
  o += `<g transform="translate(0 ${y})"><text x="12" y="-18" class="t">${n}</text><path d="${line[r].d}" class="r${r < row ? ' done' : ''}"/>`;
  let k = 0;
  for (const [m, t, c] of [...MARKS, ...NOTES.filter(n => n.m && G.read?.[n.i]).map(n => [...n.m, 'n'])].sort((p, q) => p[0] - q[0])) {
   if (m < a || m >= b) continue;
   const [x, yy] = at(r, m),
    up = k++ % 2;
   o += `<circle cx="${x.toFixed(1)}" cy="${yy.toFixed(1)}" r="4.5" fill="${COL[c]}"/><text x="${clamp(x, 34, 362).toFixed(1)}" y="${(yy + (up ? -9 : 17)).toFixed(1)}" text-anchor="middle" fill="${COL[c]}">${t}</text>`;
  }
  if (r === row) {
   const [x, yy] = at(r, s);
   o += `<path d="M${(x - 6).toFixed(1)} ${(yy - 7).toFixed(1)}l13 7l-13 7l4-7z" class="you"/>`;
  }
  o += '</g>';
 });
 return o + '</svg>';
}
export const mapText = () => {
 const s = -TR.p.z,
  d = max(0, 1660 - s),
  off = Math.round(Math.abs(TR.p.x - roadX(s)) / 10) * 10,
  far = live().length && live().every(p => Math.hypot(p.x - TR.p.x, p.z - TR.p.z) > 60);
 return `The arrow is the truck, ${off > 60 ? off + ' m out in the desert' : 'near ' + placeAt(s)}. ${d >= 1000 ? (d / 1000).toFixed(1) + ' km' : Math.round(d / 10) * 10 + ' m'} to the bridge.${far ? ' You are far from it.' : ''}`;
};
