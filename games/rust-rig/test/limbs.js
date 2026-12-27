// Measures how deep hands, arms, legs and heads sit in things they can not be in. window.limbs.look() after every step, .worst() at the end.
{
 const R = rig,
  {G, P, TR, M, RA} = R,
  // joints: 0 hips 1 chest 2 head, 3 4 5 left shoulder elbow wrist, 6 7 8 right, 9 10 11 left hip knee ankle, 12 13 14 right, 15 16 toes
  SEG = {
   'left forearm': [4, 5, 0.035],
   'right forearm': [7, 8, 0.035],
   'left shin': [10, 11, 0.045],
   'right shin': [13, 14, 0.045],
   'left thigh': [9, 10, 0.06],
   'right thigh': [12, 13, 0.06],
   belly: [0, 1, 0.1],
   head: [2, 2, 0.08]
  },
  PAIRS = [
   ['left forearm', 'belly'],
   ['right forearm', 'belly'],
   ['left forearm', 'right forearm'],
   ['left forearm', 'head'],
   ['right forearm', 'head'],
   ['left shin', 'right shin'],
   ['left thigh', 'right thigh'],
   ['left forearm', 'left thigh'],
   ['right forearm', 'right thigh'],
   ['left forearm', 'right thigh'],
   ['right forearm', 'left thigh']
  ],
  out = {};
 const cl = x => Math.max(0, Math.min(1, x));
 // the distance between two pieces of line
 const dist = (a, b, c, d) => {
  const ux = b.x - a.x,
   uy = b.y - a.y,
   uz = b.z - a.z,
   vx = d.x - c.x,
   vy = d.y - c.y,
   vz = d.z - c.z,
   wx = a.x - c.x,
   wy = a.y - c.y,
   wz = a.z - c.z,
   A = ux * ux + uy * uy + uz * uz,
   E = vx * vx + vy * vy + vz * vz,
   F = vx * wx + vy * wy + vz * wz,
   C = ux * wx + uy * wy + uz * wz,
   B = ux * vx + uy * vy + uz * vz;
  let s = 0,
   t = 0;
  if (A < 1e-9) t = E < 1e-9 ? 0 : cl(F / E);
  else if (E < 1e-9) s = cl(-C / A);
  else {
   const D = A * E - B * B;
   s = D > 1e-9 ? cl((B * F - C * E) / D) : 0;
   t = (B * s + F) / E;
   if (t < 0) ((t = 0), (s = cl(-C / A)));
   else if (t > 1) ((t = 1), (s = cl((B - C) / A)));
  }
  return Math.hypot(wx + ux * s - vx * t, wy + uy * s - vy * t, wz + uz * s - vz * t);
 };
 const note = (what, who, deep, q) => {
  const k = what + ' | ' + who,
   o = (out[k] ??= {n: 0, max: 0, sum: 0});
  o.n++;
  o.sum += deep;
  if (deep > o.max) Object.assign(o, {max: deep, at: {t: +G.t.toFixed(1), s: Math.round(-q.x) && Math.round(-q.z), x: +q.x.toFixed(1), z: +q.z.toFixed(1)}});
 };
 let looks = 0;
 const all = () => [
  ...P.filter(p => p.on && p.mode !== 'dead').map(p => [p, p.body, 'player ' + p.mode + (p.mode === 'seat' ? p.seat : '') + (p.carry ? ' carrying' : '')]),
  // the digger lives under the ground
  ...M.filter(m => m.b && m.s !== 'off' && m.s !== 'dead' && m.t !== 'digger').map(m => [m, m.b, m.t + ' ' + m.s]),
  ...RA.filter(r => r.b && !r.dead).map(r => [r, r.b, 'raider ' + r.s])
 ];
 const look = () => {
  looks++;
  const L = all().filter(([q]) => P.some(p => p.on && Math.hypot(p.x - q.x, p.z - q.z) < 40));
  for (const [q, b, who0] of L) {
   // getting up is a blend from lying to standing, neither a posture nor a ragdoll
   const who = who0 + (b.rise > 0 ? ' getting up' : '');
   const p = b.p;
   if (!p || !isFinite(p[0].x)) continue;
   for (const [a, c] of PAIRS) {
    const A = SEG[a],
     C = SEG[c],
     d = A[2] + C[2] - dist(p[A[0]], p[A[1]], p[C[0]], p[C[1]]);
    if (d > 0.02) note(a + ' in ' + c, who, d, q);
   }
   // in the ground
   if (!/seat|car|ride|board/.test(who))
    for (const j of [2, 5, 8, 10, 13, 11, 14]) {
     const g = R.ground(p[j].x, p[j].z) - p[j].y;
     if (g > 0.04 && g < 2) note(['', '', 'head', '', '', 'hand', '', '', 'hand', '', 'knee', 'foot', '', 'knee', 'foot'][j] + ' in the ground', who, g, q);
    }
   // in walls
   if (!/seat|car|ride|board|rag|down/.test(who))
    R.World.near(q.z - 1.2, q.z + 1.2, c => {
     if (!c.box || c.x1 < q.x - 1.2 || c.x0 > q.x + 1.2) return;
     for (const j of [1, 2, 4, 5, 7, 8, 10, 11, 13, 14]) {
      if (p[j].y > (c.top ?? 9) - 0.03 || p[j].y < R.ground(p[j].x, p[j].z) - 0.1) continue;
      const e = Math.min(p[j].x - c.x0, c.x1 - p[j].x, p[j].z - c.z0, c.z1 - p[j].z);
      if (e > 0.02) note((j < 3 ? 'head or chest' : j < 9 ? 'arm' : 'leg') + ' in a wall', who, e, q);
     }
    });
  }
  // in each other
  for (let i = 0; i < L.length; i++)
   for (let j = i + 1; j < L.length; j++) {
    const [q, b, w] = L[i],
     [q2, b2, w2] = L[j];
    if (Math.abs(q.x - q2.x) > 1.5 || Math.abs(q.z - q2.z) > 1.5 || /grab|drag/.test(w + w2)) continue;
    const d = 0.2 - dist(b.p[0], b.p[1], b2.p[0], b2.p[1]);
    if (d > 0.02) note('body in body', w + ' + ' + w2, d, q);
   }
 };
 const worst = () =>
  Object.entries(out)
   .map(([k, o]) => ({k, cm: Math.round(o.max * 100), often: +((o.n / looks) * 100).toFixed(1), mean: Math.round((o.sum / o.n) * 100), at: o.at}))
   .sort((a, b) => b.cm * Math.min(b.often, 5) - a.cm * Math.min(a.often, 5));
 window.limbs = {look, worst, out};
}
