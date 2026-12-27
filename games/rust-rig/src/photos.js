// Photos of the best moments. Taken from the picture that is drawn anyway, looked at only on the end screen.
import * as V from 'three';
import {G, hypot, abs, max, min} from './core.js';
import {ren} from './stage.js';
import {cutView} from './look.js';
import {los} from './world.js';
import {TR} from './truck.js';
import {P} from './players.js';
import {M} from './monsters.js';
const W = 512,
 H = 288,
 N = 9,
 v = new V.Vector3();
let shots = [],
 wants = [],
 free = [],
 was = [],
 last = {};
export function resetPhotos() {
 free.push(...shots.map(s => s.rt));
 shots = [];
 wants = [];
 was = [];
 last = {};
}
const many = () => P.filter(p => p.on).length > 1,
 name = p => (many() ? 'player ' + (p.i + 1) : 'you');
/** k: what kind of moment, p: who sees it, w: how good, line: what stands under it, o.at: this has to be in the picture, o.in: seconds to wait first */
function want(k, p, w, line, o = {}) {
 if (G.t - (last[k + p.i] ?? -99) < 8) return;
 last[k + p.i] = G.t;
 wants.push({k, p, w, line, at: o.at, near: o.near || 40, big: o.big, from: G.t + (o.in || 0), to: G.t + (o.in || 0) + (o.for || 0.6)});
}
/** the truck hit something at v metres a second */
export function crashed(v) {
 if (v < 6.5 || G.mode !== 'play') return;
 const p = P.find(p => p.on && p.mode === 'seat' && p.seat === 0) || P.find(p => p.on && p.mode === 'seat');
 if (p) want('crash', p, 3 + min(3, v / 6), `${Math.round(v * 3.6)} km/h, then this`, {in: 0.12});
}
/** looks for moments worth a photo, once per step */
export function stepPhotos() {
 if (G.t < 1) return;
 for (const p of P) {
  if (!p.on) continue;
  const o = (was[p.i] ??= {sc: 1}),
   friends = P.filter(q => q.on && q !== p && q.mode !== 'dead'),
   raider = !!p.gr?.m?.rank;
  if (p.gr && !o.gr)
   want('grab', p, 5, raider ? 'Somebody wanted ' + (many() ? name(p) + ' out' : 'you out') : 'Too close for ' + name(p), {in: 0.45, for: 0.5});
  if (p.mode === 'down' && o.mode !== 'down') {
   // a friend who sees it takes the better photo
   const at = () => (p.body.p?.[1] ? v.copy(p.body.p[1]) : v.set(p.x, p.y + 0.4, p.z));
   // not through the windscreen, the bonnet hides them
   for (const q of friends.filter(q => q.mode === 'foot' || q.seat > 1))
    want('down', q, 6, 'Player ' + (p.i + 1) + ' lies down for a moment', {at, near: 18, in: 0.6, for: 4, big: 3});
  }
  // things only one of them saw
  if ((p.pg > 0 && !(o.pg > 0)) || (p.wf > 0 && !(o.wf > 0)))
   want('lie', p, 7, many() ? 'Only player ' + (p.i + 1) + ' saw this' : 'This was never there', {in: 0.3, for: 0.4});
  else if (p.sc > 0.95 && o.sc < 0.6 && !p.gr) want('scare', p, 4, 'The moment ' + (many() ? name(p) : 'you') + ' screamed', {in: 0.05, for: 0.3});
  if (!G.yard && p.mode === 'foot' && abs(TR.spd) > 4 && friends.some(q => q.mode === 'seat' && q.seat === 0) && hypot(TR.p.x - p.x, TR.p.z - p.z) > 14)
   want('left', p, 6, 'They forgot player ' + (p.i + 1), {at: () => v.copy(TR.p).setY(TR.p.y + 0.8), near: 60, for: 3});
  if (TR.fire > 0 && !(o.fire > 0)) want('fire', p, 3, 'The truck, a little warm', {at: () => v.copy(TR.p).setY(TR.p.y + 0.8), near: 25, for: 5});
  if (G.yard && p.mode === 'foot' && G.t > 6 && !TR.gone.engine && abs(TR.p.x - p.x) + abs(TR.p.z - p.z) < 14)
   want('new', p, 1, 'The truck when it was still whole', {at: () => v.copy(TR.p).setY(TR.p.y + 0.8), near: 12, for: 5});
  Object.assign(o, {gr: !!p.gr, mode: p.mode, pg: p.pg, wf: p.wf, sc: p.sc, fire: TR.fire});
 }
 for (const m of M)
  if (m.b && !m.ph0 && (m.t === 'brute' || m.t === 'hauler') && m.s !== 'dead')
   for (const p of P)
    if (p.on && hypot(m.x - p.x, m.z - p.z) < 13) {
     m.ph0 = 1;
     want('big', p, 4, 'It was bigger than the truck looked', {at: () => v.set(m.x, 1.6, m.z), near: 14, for: 4});
    }
}
/** a place in the album for a photo this good, or nothing */
function place(q) {
 const same = shots.filter(s => s.k === q.k),
  out = same.length > 1 ? same.reduce((a, b) => (b.w < a.w ? b : a)) : shots.length < N ? null : shots.reduce((a, b) => (b.w < a.w ? b : a));
 if (!out) return free.pop() || new V.WebGLRenderTarget(W, H, {type: V.UnsignedByteType, depthBuffer: false});
 if (out.w > q.w) return null;
 shots.splice(shots.indexOf(out), 1);
 return out.rt;
}
/** right after the picture was drawn. L[i]: who looks at view i */
export function shoot(L, views) {
 if (!wants.length || G.mode !== 'play') return;
 wants = wants.filter(q => G.t <= q.to);
 // one a frame is enough
 for (const q of wants) {
  if (G.t < q.from) continue;
  let cut = [];
  const i = L.findIndex(ps => ps.includes(q.p));
  if (i < 0) continue;
  // while the screen is being split anew the pictures lie on top of each other
  const a = views[i];
  if (views.some(b => b !== a && b.x < a.x + a.cw - 4 && a.x < b.x + b.cw - 4 && b.y < a.y + a.ch - 4 && a.y < b.y + b.ch - 4)) continue;
  if (q.at) {
   const a = q.at(),
    c = views[i].cam,
    d = hypot(a.x - q.p.x, a.z - q.p.z);
   if (d > q.near || !los(q.p.x, q.p.z, a.x, a.z)) continue;
   a.project(c);
   if (a.z > 1 || abs(a.x) > 0.6 || abs(a.y) > 0.7) continue;
   // go nearer when it is far away
   cut = [a.x / 2 + 0.5, a.y / 2 + 0.5, max(0.34, min(1, (q.big || 4.5) / d))];
  }
  wants.splice(wants.indexOf(q), 1);
  const rt = place(q);
  if (rt) {
   cutView(i, rt, ...cut);
   shots.push({rt, k: q.k, w: q.w, line: q.line, t: G.t, p: q.p.i});
  }
  return;
 }
}
/** reads a photo back and makes it as bright as a photo. Nothing when there is only darkness on it */
function develop(s) {
 const b = new Uint8Array(W * H * 4),
  c = document.createElement('canvas'),
  h = new Uint32Array(256);
 ren.readRenderTargetPixels(s.rt, 0, 0, W, H, b);
 let sum = 0,
  sq = 0;
 for (let i = 0; i < b.length; i += 16) {
  const l = (b[i] * 77 + b[i + 1] * 150 + b[i + 2] * 29) >> 8;
  h[l]++;
  sum += l;
  sq += l * l;
 }
 const n = b.length / 16,
  mean = sum / n,
  dev = Math.sqrt(max(0, sq / n - mean * mean));
 if (mean < 7 || dev < 7) return null;
 let top = 255;
 for (let k = n * 0.02; top > 60 && (k -= h[top]) > 0;) top--;
 const f = min(1.9, 235 / top);
 c.width = W;
 c.height = H;
 const x = c.getContext('2d'),
  I = x.createImageData(W, H);
 for (let y = 0; y < H; y++)
  for (let i = 0; i < W; i++) {
   const a = ((H - 1 - y) * W + i) * 4,
    o = (y * W + i) * 4;
   I.data[o] = b[a] * f;
   I.data[o + 1] = b[a + 1] * f;
   I.data[o + 2] = b[a + 2] * f;
   I.data[o + 3] = 255;
  }
 x.putImageData(I, 0, 0);
 return c;
}
/** hangs the three best ones up, in the order they happened */
export function hang(el) {
 el.innerHTML = '';
 const all = [...shots],
  L = [];
 while (all.length && L.length < 3) {
  const val = s => s.w - 3 * L.filter(q => q.k === s.k).length - L.filter(q => q.p === s.p).length;
  const s = all.reduce((a, b) => (val(b) > val(a) ? b : a));
  all.splice(all.indexOf(s), 1);
  if ((s.c = develop(s))) L.push(s);
 }
 L.sort((a, b) => a.t - b.t);
 for (const s of L) {
  const f = document.createElement('figure'),
   t = document.createElement('figcaption');
  t.textContent = s.line;
  f.append(s.c, t);
  el.append(f);
 }
 el.hidden = !L.length;
 return L;
}
export const album = () => ({shots, wants});
