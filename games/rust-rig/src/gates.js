// Two gates side by side on the old motorway: a wall of sheet metal stands on the barrier, whoever drives in stays on that side.
// A board over each gate says who waits there and what you get. The road number decides which side is which.
import {V, G, sin, cos, hypot, min, max, PI, rng, smooth} from './core.js';
import {ground, roadX, roadYaw, root, addBreakable, collide, keepCirc} from './world.js';
import {spawn} from './monsters.js';
import {ownBunch} from './bunch.js';
import {CH} from './chase.js';
import {RA, spawnRaider, dropRaider} from './raiders.js';
import {TR} from './truck.js';
import {addItem} from './players.js';
import {S} from './sound.js';
/** left: who waits on the left side. here[0/1]: is the left/right side awake, n: how many of its people are still there */
export const GT = {on: false, left: 'raiders', here: [false, false], n: [0, 0], crew: [[], []], told: 0, in: 0};
const S0 = 16, // where the wall starts and ends
 S1 = 111,
 BOARD = 20;
const kind = e => (e < 0 === (GT.left === 'raiders') ? 'raiders' : 'infected');
/** a place on the motorway: s, and q metres right of its middle */
const spot = (s, q) => {
 const y = roadYaw(s);
 return {x: roadX(s) + q * cos(y), z: -s - q * sin(y)};
};
/** is the wall between a and b */
G.walled = (a, b) => {
 const s = -a.z,
  t = -b.z;
 return s > S0 - 2 && s < S1 && t > S0 - 2 && t < S1 && a.x - roadX(s) > 0 !== b.x - roadX(t) > 0;
};
/** the way round it: the nearest end, first on this side, then past it */
G.wallWay = (a, b) => {
 const s = -a.z,
  end = s - S0 < S1 - s ? S0 - 3 : S1 + 3,
  e = a.x > roadX(s) ? 1 : -1;
 return spot(end, Math.abs(s - end) > 2.5 ? e * 1.6 : 0);
};
G.atGates = () => GT.on && -TR.p.z > -140 && -TR.p.z < S1;
// ---- the boards ----
const W = 1024,
 H = 512;
const skull = (c, x, y, k) => {
 c.save();
 c.translate(x, y);
 c.scale(k, k);
 // two spanners crossed behind it
 c.lineWidth = 17;
 c.lineCap = 'round';
 for (const e of [-1, 1]) {
  c.beginPath();
  c.moveTo(-105 * e, 95);
  c.lineTo(105 * e, -80);
  c.stroke();
  c.beginPath();
  c.arc(116 * e, -90, 20, 0.9, 5.4);
  c.stroke();
 }
 c.beginPath();
 c.ellipse(0, -22, 76, 72, 0, 0, 7);
 c.fill();
 c.fillRect(-42, 30, 84, 56);
 c.globalCompositeOperation = 'destination-out';
 for (const e of [-1, 1]) {
  c.beginPath();
  c.ellipse(30 * e, -14, 21, 24, e * 0.3, 0, 7);
  c.fill();
  c.fillRect(e * 15 - 3, 54, 6, 40);
 }
 c.beginPath();
 c.moveTo(0, 14);
 c.lineTo(-11, 36);
 c.lineTo(11, 36);
 c.fill();
 c.restore();
};
const claw = (c, x, y, k) => {
 c.save();
 c.translate(x, y);
 c.scale(k, k);
 c.lineCap = c.lineJoin = 'round';
 c.beginPath();
 c.ellipse(0, 48, 47, 50, 0, 0, 7);
 c.fill();
 c.fillRect(-26, 80, 52, 50);
 // crooked fingers
 for (const [a, b, d, e, f, g] of [
  [-36, 30, -74, -34, -52, -86],
  [-14, 14, -28, -66, -6, -122],
  [12, 14, 24, -66, 42, -118],
  [34, 28, 66, -34, 86, -80],
  [-40, 62, -92, 40, -112, -4]
 ]) {
  c.lineWidth = 25;
  c.beginPath();
  c.moveTo(a, b);
  c.lineTo(d, e);
  c.lineTo(f, g);
  c.stroke();
 }
 c.restore();
};
const can = (c, x, y, k) => {
 c.save();
 c.translate(x, y);
 c.scale(k, k);
 c.beginPath();
 c.moveTo(-78, 110);
 c.lineTo(-78, -40);
 c.lineTo(-30, -84);
 c.lineTo(78, -84);
 c.lineTo(78, 110);
 c.fill();
 c.save();
 c.translate(-64, -76);
 c.rotate(-0.74);
 c.fillRect(-20, -34, 40, 46);
 c.restore();
 c.globalCompositeOperation = 'destination-out';
 c.fillRect(-4, -64, 60, 20);
 c.lineWidth = 13;
 for (const e of [-1, 1]) {
  c.beginPath();
  c.moveTo(-46 * e, -10);
  c.lineTo(46 * e, 80);
  c.stroke();
 }
 c.restore();
};
const gun = (c, x, y, k) => {
 c.save();
 c.translate(x, y);
 c.scale(k, k);
 c.rotate(-0.12);
 c.fillRect(-40, -34, 178, 17);
 c.fillRect(-40, -13, 150, 13);
 c.fillRect(-62, -36, 70, 42);
 c.fillRect(38, -4, 62, 20);
 c.beginPath();
 c.moveTo(-58, -34);
 c.lineTo(-58, 8);
 c.lineTo(-138, 54);
 c.lineTo(-142, 0);
 c.fill();
 c.lineWidth = 9;
 c.beginPath();
 c.arc(-22, 14, 17, 0, 3.3);
 c.stroke();
 c.restore();
};
/** painted by hand on sheet metal */
function paint(k) {
 const e = document.createElement('canvas'),
  r = rng(k === 'raiders' ? 41 : 42);
 e.width = W;
 e.height = H;
 const c = e.getContext('2d'),
  ink = document.createElement('canvas');
 c.fillStyle = k === 'raiders' ? '#c4501a' : '#5f8f2c';
 c.fillRect(0, 0, W, H);
 for (let i = 0; i < 260; i++) {
  c.fillStyle = r() < 0.5 ? 'rgba(30,15,8,.10)' : 'rgba(255,240,200,.05)';
  c.fillRect(r() * W, 0, 2 + r() * 14, H);
 }
 ink.width = W;
 ink.height = H;
 const q = ink.getContext('2d');
 q.fillStyle = q.strokeStyle = '#14100d';
 (k === 'raiders' ? skull : claw)(q, 205, k === 'raiders' ? 178 : 184, 1.32);
 q.globalCompositeOperation = 'source-over';
 q.fillStyle = q.strokeStyle = '#f3ead2';
 // what you get, in white behind an arrow
 q.beginPath();
 q.moveTo(410, 130);
 q.lineTo(490, 130);
 q.lineTo(490, 84);
 q.lineTo(580, 172);
 q.lineTo(490, 260);
 q.lineTo(490, 214);
 q.lineTo(410, 214);
 q.fill();
 (k === 'raiders' ? can : gun)(q, 800, k === 'raiders' ? 172 : 190, k === 'raiders' ? 1.32 : 1.36);
 q.globalCompositeOperation = 'source-over';
 q.font = '900 104px Impact, "Arial Narrow", sans-serif';
 q.textAlign = 'center';
 q.fillStyle = '#14100d';
 q.fillText(k === 'raiders' ? 'RAIDERS' : 'INFECTED', 235, 462, 410);
 q.fillStyle = '#f3ead2';
 q.fillText(k === 'raiders' ? 'PETROL' : 'GUNS', 790, 462, 400);
 // paint runs down
 for (let i = 0; i < 26; i++) {
  const x = 40 + r() * (W - 80),
   y = 250 + r() * 210,
   a = q.getImageData(x | 0, y | 0, 1, 1).data;
  if (a[3] < 200) continue;
  q.fillStyle = `rgb(${a[0]},${a[1]},${a[2]})`;
  q.fillRect(x, y, 5, 20 + r() * 50);
 }
 c.drawImage(ink, 0, 0);
 // rust from the edges and the bolts
 for (let i = 0; i < 90; i++) {
  const x = r() < 0.5 ? (r() < 0.5 ? r() * 40 : W - r() * 40) : r() * W,
   y = r() < 0.5 ? r() * 22 : H - r() * 22;
  c.fillStyle = 'rgba(52,26,14,.35)';
  c.beginPath();
  c.ellipse(x, y, 6 + r() * 26, 5 + r() * 16, r() * 3, 0, 7);
  c.fill();
 }
 const t = new V.CanvasTexture(e);
 t.colorSpace = V.SRGBColorSpace;
 t.anisotropy = 8;
 return t;
}
const SZ = [8.4, 4.2],
 boards = {},
 lit = [];
function build() {
 const steel = new V.MeshStandardMaterial({color: '#35322d', roughness: 0.8, metalness: 0.4});
 for (const k of ['raiders', 'infected']) {
  const t = paint(k),
   g = new V.Group(),
   // two lamps on arms light it from above, so it is bright without costing one of the four real lights
   m = new V.Mesh(
    new V.PlaneGeometry(...SZ),
    new V.MeshStandardMaterial({map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: 0.62, roughness: 0.75})
   );
  lit.push(m.material);
  m.position.z = 0.04;
  g.add(m, new V.Mesh(new V.BoxGeometry(SZ[0] + 0.16, SZ[1] + 0.16, 0.06), steel));
  for (const e of [-1, 1]) {
   const a = new V.Mesh(new V.BoxGeometry(0.06, 0.06, 1.1), steel),
    b = new V.Mesh(new V.CylinderGeometry(0.1, 0.2, 0.22, 12), steel),
    l = new V.Mesh(new V.CylinderGeometry(0.13, 0.13, 0.03, 12), new V.MeshBasicMaterial({color: new V.Color(2.2, 1.9, 1.4)}));
   a.position.set(e * 1.9, SZ[1] / 2 + 0.12, 0.5);
   b.position.set(e * 1.9, SZ[1] / 2 + 0.05, 1.02);
   l.position.set(e * 1.9, SZ[1] / 2 - 0.07, 1.02);
   g.add(a, b, l);
  }
  root.add(g);
  boards[k] = g;
 }
}
build();
// ---- the barricade: crates and drums across the raiders' side. It breaks when you ram it ----
export const walls = [-1, 1].map(e => {
 const L = [];
 for (let i = 0; i < 10; i++) {
  const p = spot(45.5 + ((i * 7) % 3) * 0.2, e * (1.25 + i * 1.02));
  L.push(addBreakable(i % 4 === 1 ? 'barrel' : 'crate', p.x, p.z, {r: i * 1.7}));
  if (i === 2 || i === 5 || i === 8) L.push(addBreakable('crate', p.x, p.z, {r: i * 0.6, y: ground(p.x, p.z) + 0.72}));
 }
 return L;
});
const POSTS = [
  [49.5, 5.2],
  [50.5, 8.8],
  [57, 4.9],
  [48.6, 2.4]
 ],
 // beside the free lane, close enough to see them breathe, never in the way
 BEDS = [
  [
   [44, 8.8],
   [52, 9.8],
   [65, 9.7],
   [75, 8.6],
   [79.5, 7.9]
  ],
  [
   [37, 9.4],
   [49.5, 9.7],
   [61, 10.1],
   [73, 8.4],
   [83, 9]
  ]
 ];
const alive = q => q.s !== 'dead' && q.s !== 'off';
// the infected have a number of their own (bunch.js): whoever ran after somebody and lost them is back in it
const waits = i => (kind(i ? 1 : -1) !== 'infected' ? GT.n[i] : GT.here[i] ? min(GT.n[i], GT.bed.home) : GT.bed.home);
/** put the people of one side there */
function wakeSide(i) {
 const e = i ? 1 : -1,
  k = kind(e),
  L = GT.crew[i],
  n = waits(i);
 GT.n[i] = 0;
 for (let j = 0; j < n; j++) {
  const [s, q] = (k === 'raiders' ? POSTS : BEDS[i])[j],
   p = spot(s, e * q);
  collide(p, 0.45);
  L.push(
   k === 'raiders'
    ? spawnRaider(p.x, p.z, {yaw: PI + roadYaw(s), gun: ['shotgun', 'pistol', 'rifle', 'smg'][j], rank: 'normal', out: 'the gate remembers its own'})
    : spawn('runner', p.x, p.z, j * 2.4, 'idle', {nap: 2, bunch: GT.bed})
  );
 }
 GT.here[i] = true;
}
/** nobody is on this side any more. Whoever could still be seen, or is after somebody, stays: they go when they are far away */
function sleepSide(i, party) {
 const L = GT.crew[i];
 for (let j = L.length; j--;) {
  const q = L[j];
  if (alive(q)) {
   if (!party.every(p => G.walled(p, q) || hypot(p.x - q.x, p.z - q.z) > 95)) continue;
   GT.n[i]++;
   if (q.t !== 'raider') q.s = 'off';
   else {
    dropRaider(q);
    const k = RA.indexOf(q);
    if (k >= 0) RA.splice(k, 1);
   }
  }
  L.splice(j, 1);
 }
 GT.here[i] = L.length > 0;
}
/** k: the area the trip starts in */
export function resetGates(k) {
 const no = G.road || 0,
  r = rng(no * 7577 + 9),
  n = G.P.filter(p => p.on).length;
 // the first throws of neighbouring numbers are too much alike
 for (let i = 0; i < 5; i++) r();
 GT.left = no && r() < 0.5 ? 'infected' : 'raiders';
 GT.on = k === 0;
 GT.told = GT.in = 0;
 GT.here = [false, false];
 GT.crew = [[], []];
 GT.n = [-1, 1].map(e => (kind(e) === 'raiders' ? min(4, 2 + (n > 1) + (n > 3)) : 5));
 GT.bed = ownBunch('behind the gate', roadX(62) + (kind(1) === 'infected' ? 9 : -9), 62, GT.on ? 5 : 0);
 for (const e of [-1, 1]) {
  const g = boards[kind(e)],
   y = roadYaw(BOARD),
   p = spot(BOARD, e * 5.35);
  g.position.set(p.x + sin(y) * 1.25, ground(roadX(BOARD), -BOARD) + 7.7, p.z + cos(y) * 1.25);
  g.rotation.set(0.06, y, 0, 'YXZ');
  for (const b of walls[e < 0 ? 0 : 1]) {
   const on = kind(e) === 'raiders';
   b.hp = b.hp0;
   // they were made before the plants were cleared off the motorway, and went with them
   keepCirc(b.c);
   b.c.top ??= (b.y ?? ground(b.c.x, b.c.z)) + (b.kind === 'barrel' ? 0.9 : 0.72);
   b.g.visible = on;
   b.c.off = !on;
  }
  if (!GT.on) continue;
  // what the board promises, on two pallets below a lamp
  const at = (a, b) => (e < 0 ? spot(97.4 + a, -7.6 + b) : spot(92.2 + a, 8.4 + b));
  if (kind(e) === 'raiders')
   for (const [a, b, L] of [
    [0.2, -0.25, 20],
    [-0.25, 0.3, 20],
    [0.1, 1.3, 20]
   ]) {
    const q = at(a, b);
    addItem('can', q.x, q.z, {temp: true, L, h: 0.35});
   }
  else {
   [
    ['shotgun', 0.25, -0.1],
    ['smg', -0.2, 0.1],
    ['rifle', 0.2, 1.3]
   ]
    .slice(0, n > 2 ? 3 : 2)
    .forEach(([gid, a, b]) => {
     const q = at(a, b);
     addItem('gun', q.x, q.z, {temp: true, gid, h: 0.17});
    });
   for (const [a, b] of [
    [-0.3, 1.1],
    [-0.1, 1.55]
   ]) {
    const q = at(a, b);
    addItem('ammo', q.x, q.z, {temp: true, h: 0.21});
   }
  }
 }
}
const side = (x, z) => {
 const s = -z;
 // two hundred metres beside them, at the ship, one is not in the gates
 return s > S0 + 2 && s < S1 && Math.abs(x - roadX(s)) < 26 ? (x > roadX(s) ? 1 : 0) : -1;
};
export function stepGates(P, d) {
 if (!GT.on) return;
 const s = -TR.p.z,
  // everybody counts, in whatever they sit: a friend in a car of their own meets them too
  party = [TR.p];
 for (const p of P) if (p.on && p.mode !== 'dead' && p.mode !== 'seat' && p.mode !== 'move') party.push(p.car?.p || p);
 if (party.every(p => -p.z < -130 || -p.z > S1 + 160) && !GT.crew[0].length && !GT.crew[1].length) return;
 // from far off the haze eats the paint, so the lamps are turned up there
 for (const m of lit) m.emissiveIntensity = 0.6 + 3.4 * smooth(-12, -85, s);
 // nothing else comes meanwhile, only what the boards say
 // (whoever is far out in the desert at this metre of road is not at the gates: they get no rest there)
 const here = Math.abs(TR.p.x - roadX(s)) < 60;
 if (here && s > -80 && s < S1) {
  G.spawnT = max(G.spawnT, 5);
  G.raidT = max(G.raidT, 6);
  CH.t = max(CH.t, 4);
  if (G.hunt?.ph === 'calm') G.hunt.t = max(G.hunt.t, 6);
 }
 if (!GT.told && here && s > -95 && s < 0) {
  GT.told = 1;
  S.radio?.();
  const w = k => (k === 'raiders' ? 'raiders and petrol' : 'infected and guns');
  G.say?.('Radio: "Two gates ahead. Left ' + w(kind(-1)) + '. Right ' + w(kind(1)) + '"', 7);
 }
 // who is in which side. In front of the gates both are there, behind them only the side somebody went into
 const inS = [false, false],
  t = side(TR.p.x, TR.p.z);
 let ahead = false;
 for (const p of party) {
  const i = side(p.x, p.z);
  if (i >= 0) inS[i] = true;
  if (-p.z > -75 && -p.z < S0 + 2 && Math.abs(p.x - roadX(-p.z)) < 60) ahead = true;
 }
 for (const i of [0, 1]) {
  if (inS[i] || ahead) {
   if (waits(i) > 0) wakeSide(i);
  } else if (GT.here[i]) sleepSide(i, party);
  if (inS[i]) for (const m of GT.crew[i]) if (m.nap > 1) m.nap = 1;
 }
 if (t >= 0 && !GT.in) {
  GT.in = 1;
  G.say?.(kind(t ? 1 : -1) === 'raiders' ? 'Raiders behind the crates. Ram them!' : 'They are asleep. Roll slowly, no horn, no shots', 5);
 }
}
