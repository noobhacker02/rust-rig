// Measures how much a movement jerks. A hand, foot, hip or head has a speed; when that speed changes by more than a body can do
// from one picture to the next, it jumped. window.jumps.look(d) after every step, .worst() at the end.
{
 const R = rig,
  {P, M, RA} = R,
  PART = {hip: [0], head: [2], hand: [5, 8], foot: [11, 14], elbow: [4, 7], knee: [10, 13]},
  last = new WeakMap(),
  out = {};
 let looks = 0;
 const root = (b, j, y, o) => {
  // seen from the hips and turned with the body, so that driving and turning do not count
  const x = b.p[j].x - b.p[0].x,
   z = b.p[j].z - b.p[0].z,
   c = Math.cos(y),
   s = Math.sin(y);
  o[0] = x * c - z * s;
  o[1] = b.p[j].y - (j ? b.p[0].y : 0);
  o[2] = x * s + z * c;
  return o;
 };
 const who = () => [
  ...P.filter(p => p.on && p.mode !== 'dead').map(p => [
   p,
   p.body,
   'player',
   p.mode + (p.gr ? ' grabbed' : '') + (p.carry ? ' carrying' : '') + (p.mv ? ' ' + p.mv.k : '') + (p.up > 0 ? ' getting up' : ''),
   p.yaw
  ]),
  ...M.filter(m => m.b && m.s !== 'off').map(m => [m, m.b, m.t, m.s, m.yaw]),
  ...RA.filter(r => r.b).map(r => [r, r.b, 'raider', r.s, r.yaw])
 ];
 const look = d => {
  looks++;
  for (const [q, b, t, st, yaw] of who()) {
   if (!b?.p || !isFinite(b.p[0].x)) continue;
   // further away than this they only move every second picture, to save work
   if (!P.some(p => p.on && Math.hypot(p.x - q.x, p.z - q.z) < 24)) continue;
   let L = last.get(q);
   if (!L || L.b !== b || L.at !== looks - 1) {
    last.set(q, (L = {b, yaw, at: looks, st, n: 0, pos: [], vel: []}));
    for (let j = 0; j < 15; j++) ((L.pos[j] = root(b, j, yaw, [])), (L.vel[j] = [0, 0, 0]));
    continue;
   }
   // a body that is turned round at once (out of a seat) is compared as it stands in the world
   const turn = Math.abs(Math.atan2(Math.sin(yaw - L.yaw), Math.cos(yaw - L.yaw))) > 0.25 ? L.yaw : yaw;
   L.yaw = turn;
   const change = L.st === st ? st : L.st + ' > ' + st;
   if (L.st !== st) L.ch = {c: change, t: 0.35};
   if (L.ch && (L.ch.t -= d) < 0) L.ch = null;
   for (const [k, js] of Object.entries(PART))
    for (const j of js) {
     const p = root(b, j, turn, []),
      o = L.pos[j],
      v = L.vel[j],
      nv = [(p[0] - o[0]) / d, (p[1] - o[1]) / d, (p[2] - o[2]) / d],
      dv = Math.hypot(nv[0] - v[0], nv[1] - v[1], nv[2] - v[2]);
     // j 0 is only its height
     const jump = (j ? dv : Math.abs(nv[1] - v[1])) * d * 100;
     L.pos[j] = p;
     L.vel[j] = nv;
     if (L.n < 2) continue;
     const key = t + ' | ' + (L.ch ? L.ch.c : st) + ' | ' + k,
      e = (out[key] ??= {n: 0, max: 0, sum: 0, bad: 0});
     e.n++;
     e.sum += jump;
     if (jump > 4) e.bad++;
     if (jump > e.max) e.max = jump;
    }
   L.n++;
   L.st = st;
   L.at = looks;
  }
 };
 const worst = () =>
  Object.entries(out)
   .map(([k, o]) => ({k, cm: +o.max.toFixed(1), mean: +(o.sum / o.n).toFixed(2), bad: o.bad, n: o.n}))
   .sort((a, b) => b.cm - a.cm);
 window.jumps = {look, worst, out};
}
