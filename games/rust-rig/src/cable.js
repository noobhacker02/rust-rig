// A cable or a hose, for everybody who needs one (fitting.js, panels.js, filling.js, the can in players.js). It knows nobody.
import {V, sin, cos, abs, PI} from './core.js';
const v3 = () => new V.Vector3(),
 a = v3(),
 b = v3(),
 c = v3(),
 e = v3(),
 f = v3();
/** a cable that goes along when one of its ends is moved: a tube along a curve from a (leaving it along da) to b (arriving from b + db) */
export class Cable {
 constructor(mat, r, n = 14, k = 7) {
  const g = new V.BufferGeometry(),
   I = [];
  this.r = r;
  this.n = n;
  this.k = k;
  for (const w of ['position', 'normal']) g.setAttribute(w, new V.BufferAttribute(new Float32Array((n + 1) * k * 3), 3));
  g.setAttribute(
   'uv',
   new V.BufferAttribute(
    Float32Array.from({length: (n + 1) * k * 2}, (_, i) => (i % 2 ? (i >> 1) % k : Math.floor((i >> 1) / k)) / 7),
    2
   )
  );
  for (let i = 0; i < n; i++)
   for (let j = 0; j < k; j++) {
    const p = i * k + j,
     q = i * k + ((j + 1) % k);
    I.push(p, q, p + k, q, q + k, p + k);
   }
  g.setIndex(I);
  this.m = new V.Mesh(g, mat);
  this.m.frustumCulled = false;
  this.m.receiveShadow = true;
 }
 set(p, dp, q, dq) {
  const s = [...p, ...dp, ...q, ...dq].reduce((x, y) => x * 1.7 + y, 0);
  if (s === this.s) return;
  this.s = s;
  const {n, k, r} = this,
   A = this.m.geometry.attributes,
   P = A.position.array,
   N = A.normal.array;
  b.set(0, 0, 0);
  for (let i = 0, o = 0; i <= n; i++) {
   const u = i / n,
    w = 1 - u;
   for (let j = 0; j < 3; j++) {
    const x = [p[j], p[j] + dp[j], q[j] + dq[j], q[j]],
     ax = 'xyz'[j];
    a[ax] = w * w * w * x[0] + 3 * w * w * u * x[1] + 3 * w * u * u * x[2] + u * u * u * x[3];
    c[ax] = w * w * (x[1] - x[0]) + 2 * w * u * (x[2] - x[1]) + u * u * (x[3] - x[2]);
   }
   c.normalize();
   if (!i) b.set(abs(c.x) < 0.7 ? 1 : 0, 0, abs(c.x) < 0.7 ? 0 : 1);
   b.addScaledVector(c, -b.dot(c)).normalize();
   e.crossVectors(c, b);
   for (let j = 0; j < k; j++, o += 3) {
    const h = (j / k) * PI * 2;
    f.copy(b).multiplyScalar(cos(h)).addScaledVector(e, sin(h));
    N[o] = f.x;
    N[o + 1] = f.y;
    N[o + 2] = f.z;
    P[o] = a.x + f.x * r;
    P[o + 1] = a.y + f.y * r;
    P[o + 2] = a.z + f.z * r;
   }
  }
  A.position.needsUpdate = A.normal.needsUpdate = true;
 }
}
