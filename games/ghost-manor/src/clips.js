// Movements recorded or drawn by others (CC0, see CREDITS.md): running, dancing, cheering, getting up. Turned onto our bones beforehand.
// Feet are not taken as they are: their way is kept as a path, straightened while the foot stands, so it can be stretched to any speed and never slides.
import {T} from './world.js';
import DATA from './clips.json';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), qa = new T.Quaternion(), qb = new T.Quaternion(), va = V();
const wrap = (i, n) => ((i % n) + n) % n;
/** the turn of one bone at u (0 to 1). loop: the end joins the start */
export const turn = (c, bone, u, loop, out) => { const a = c.q[bone], n = c.n; if (!a) return out.identity(); const f = loop ? wrap(u, 1) * (n - 1) : Math.min(1, Math.max(0, u)) * (n - 1), i = Math.min(n - 1, f | 0), j = Math.min(n - 1, i + 1); return out.fromArray(a, i * 4).slerp(qb.fromArray(a, j * 4), f - i); };
export const hipsAt = (c, u, loop, out) => { const n = c.n, f = loop ? wrap(u, 1) * (n - 1) : Math.min(1, Math.max(0, u)) * (n - 1), i = Math.min(n - 1, f | 0), j = Math.min(n - 1, i + 1), k = f - i, h = c.hips; return out.set(h[i * 3] + (h[j * 3] - h[i * 3]) * k, h[i * 3 + 1] + (h[j * 3 + 1] - h[i * 3 + 1]) * k, h[i * 3 + 2] + (h[j * 3 + 2] - h[i * 3 + 2]) * k); };
export const CLIPS = DATA;
const N = 48, GROUND = 0.17;
/** the way of both feet in a run, once at the start. BONES: where the joints are */
export const prepare = BONES => {
 for (const name of ['jog', 'sprint']) {
  const c = DATA[name], P = {}, chain = s => { const q = new T.Quaternion(), p = V(), l = []; for (let i = 0; i < N; i++) { const u = i / N; hipsAt(c, u, true, p); turn(c, 'hips', u, true, q); for (const b of ['leg', 'shin', 'foot']) { const [, x, y, z] = BONES[b + s]; p.add(va.set(x, y, z).applyQuaternion(q)); q.multiply(turn(c, b + s, u, true, qa)); } const f = va.set(0, 0, -1).applyQuaternion(q); l.push([p.x, p.y, p.z, Math.asin(Math.max(-1, Math.min(1, f.y)))]); } return l; };
  for (const s of ['R', 'L']) P[s] = chain(s);
  const low = Math.min(...P.R.map(p => p[1]), ...P.L.map(p => p[1])), slopes = []; c.down = GROUND - low;
  for (const s of ['R', 'L']) {
   const l = P[s], z = i => l[wrap(i, N)][2], on = l.map((p, i) => p[1] - low < 0.3 && z(i + 1) - z(i - 1) > 0);
   // the longest stretch in which it stands
   let best = [0, 0]; for (let i = 0; i < N; i++) { let k = 0; while (k < N && on[wrap(i + k, N)]) k++; if (k > best[1]) best = [i, k]; } const [a, k] = best; slopes.push((z(a + k - 1) - z(a)) / (k - 1) * N); c['at' + s] = [a, k];
  }
  c.way = (slopes[0] + slopes[1]) / 2; c.off = c.atR[0] / N; c.stand = Math.min(c.atR[1], c.atL[1]) / N;
  for (const s of ['R', 'L']) { const l = P[s], [a, k] = c['at' + s], mid = a + (k - 1) / 2, zm = l[wrap(Math.round(mid), N)][2]; c['foot' + s] = l.map((p, i) => { let d = wrap(i - mid + N / 2, N) - N / 2; const h = (k - 1) / 2, w = Math.max(0, Math.min(1, 1 - (Math.abs(d) - h) / 5)); const e = w * w * (3 - 2 * w), g = Math.abs(d) <= h ? 1 : e; return [p[0], p[1] + c.down + (GROUND - p[1] - c.down) * (Math.abs(d) <= h ? 1 : e * 0.5), p[2] + (zm + (d / N) * c.way - p[2]) * g, p[3]]; }); }
 }
};
/** where a foot is at this phase: [x, y, z, how it is tipped] */
export const foot = (c, s, phase, o) => { const f = wrap(phase + c.off, 1) * N, i = f | 0, k = f - i, a = c['foot' + s][i % N], b = c['foot' + s][(i + 1) % N]; for (let j = 0; j < 4; j++) o[j] = a[j] + (b[j] - a[j]) * k; return o; };
