// Do the own arms look like arms? Measured on the shape and on the finished picture, not on what the code wants: leather, skin and cloth are
// drawn on every part of them and nowhere pulled out of shape, a glove is not a black hole, a sleeve is not a sausage, and it costs what was agreed.
//   node test/arms.cjs
const L = require('./lib.cjs');
L.run(async b => {
 L.build();
 const p = await L.page(b, 640, 360, 5);
 const r = await p.evaluate(() => {
  const {P, G, M} = rig,
   {Vector3, MeshBasicMaterial} = rig.V,
   out = {};
  let T = 1000;
  rig.OPT.intro = 0;
  rig.GPU.soft = false;
  document.getElementById('menu').hidden = true;
  rig.join(['km']);
  rig.start(0);
  rig.level(2, 1);
  const q = P[0],
   S = 300,
   step = (n, f) => {
    for (let i = 0; i < n; i++) {
     G.spawnT = G.raidT = 9999;
     if (G.hunt) G.hunt.t = 9999;
     for (const m of M) m.s = 'off';
     rig.clearRaiders();
     q.hp = 100;
     rig.tick(1 / 60, [{...rig.none(), ...f}]);
     rig.pose((T += 1000 / 60), 1 / 60);
    }
   };
  rig.resetTruck(S - 60, {keep: true});
  G.t = 40;
  const x = rig.roadX(S) + 3;
  Object.assign(q, {
   mode: 'foot',
   seat: -1,
   x,
   z: -S,
   y: rig.ground(x, -S),
   yaw: 0.4,
   wyaw: 0.4,
   pitch: -0.03,
   carry: null,
   scan: false,
   sw: 0,
   guns: [{id: 'pistol', n: 6, lv: 0}],
   gi: 0
  });
  step(70, {aim: true});
  // ---- the shape
  const mesh = o => {
    let m = null;
    o.traverse(k => (m ||= k.isMesh ? k : null));
    return m;
   },
   hand = mesh(q.hr).geometry,
   arm = mesh(q.ua[0]).geometry,
   A = new Vector3(),
   B = new Vector3(),
   C = new Vector3(),
   N = new Vector3();
  let all = 0,
   good = 0,
   none = 0;
  for (const g of [hand, arm]) {
   const at = g.attributes,
    I = g.index;
   for (let t = 0; t < I.count; t += 3) {
    const [a, b, c] = [0, 1, 2].map(k => I.getX(t + k));
    A.fromBufferAttribute(at.position, a);
    B.fromBufferAttribute(at.position, b).sub(A);
    C.fromBufferAttribute(at.position, c).sub(A);
    const s = N.crossVectors(B, C).length();
    if (s < 1e-10) continue;
    all += s;
    // how the picture lies on this triangle: two lengths, the longest and the shortest a millimetre becomes
    const l = B.length(),
     cx = C.dot(B) / l,
     cy = s / l,
     u = k => [at.uv.getX(k) - at.uv.getX(a), at.uv.getY(k) - at.uv.getY(a)],
     U = u(b),
     W = u(c),
     e = [U[0] / l, U[1] / l],
     f = [(W[0] - e[0] * cx) / cy, (W[1] - e[1] * cx) / cy],
     p = e[0] ** 2 + e[1] ** 2 + f[0] ** 2 + f[1] ** 2,
     d = Math.abs(e[0] * f[1] - e[1] * f[0]);
    if (d < 1e-6) {
     none += s;
     continue;
    }
    const big = Math.sqrt((p + Math.sqrt(Math.max(0, p * p - 4 * d * d))) / 2);
    if ((big * big) / d < 2.5) good += s;
   }
  }
  out.drawn = {nothing: +((none / all) * 100).toFixed(1), 'not pulled': +((good / all) * 100).toFixed(1)};
  // how thick the sleeve is at the widest, across
  let w = 0;
  const P_ = hand.attributes.position;
  for (let z = 0.16; z < 0.42; z += 0.02) {
   let a = 9,
    b = -9;
   for (let i = 0; i < P_.count; i++)
    if (Math.abs(P_.getZ(i) - z) < 0.01) {
     a = Math.min(a, P_.getX(i));
     b = Math.max(b, P_.getX(i));
    }
   w = Math.max(w, b - a);
  }
  out['sleeve, mm wide'] = Math.round(w * 1000);
  const me = q.body.mesh.geometry;
  out.triangles = {'own arm': hand.index.count / 3, 'upper arm': arm.index.count / 3, body: me.index.count / 3};
  // every mesh is one more thing to draw, and one more for every lamp that throws shadows
  const count = l => {
   let n = 0;
   for (const o of l) o?.traverse(k => (n += k.isMesh ? 1 : 0));
   return n;
  };
  out.meshes = {'own arms': count([q.hr, q.lh, ...q.dh, ...q.ua].filter(Boolean)), body: count([q.body.mesh])};
  // ---- the picture: the same moment twice, the second time with arms in a colour that nothing else has
  rig.settle();
  const cv = rig.ren.domElement,
   c2 = Object.assign(document.createElement('canvas'), {width: 640, height: 360}).getContext('2d', {willReadFrequently: true}),
   shot = () => {
    rig.render((T += 1), 0.001);
    c2.drawImage(cv, 0, 0, 640, 360);
    return c2.getImageData(0, 0, 640, 360).data;
   };
  shot();
  const a = shot().slice(),
   mark = new MeshBasicMaterial({color: '#ff00ff', fog: false, toneMapped: false}),
   own = [];
  for (const o of [q.hr, q.hl_, ...q.dh, ...q.ua]) o?.traverse(k => k.isMesh && k.isSkinnedMesh && own.push([k, k.material]));
  for (const o of own) o[0].material = mark;
  const m = shot();
  for (const o of own) o[0].material = o[1];
  // how many pictures the material of people reads: 16 is all that Windows allows
  {
   const gl = rig.ren.getContext(),
    pr = rig.ren.properties.get(own[0][1]).currentProgram.program;
   let n = 0;
   for (let i = 0; i < gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); i++) {
    const u = gl.getActiveUniform(pr, i);
    if ([gl.SAMPLER_2D, gl.SAMPLER_CUBE, gl.SAMPLER_2D_ARRAY, gl.SAMPLER_2D_SHADOW, gl.SAMPLER_3D].includes(u.type)) n += u.size;
   }
   out['pictures the shader reads'] = n;
  }
  const W = 640,
   Y = new Float32Array(W * 360),
   on = new Uint8Array(W * 360),
   lum = [];
  for (let i = 0; i < W * 360; i++) {
   const j = i * 4;
   Y[i] = a[j] * 0.3 + a[j + 1] * 0.59 + a[j + 2] * 0.11;
   on[i] = m[j] > 90 && m[j + 2] > 90 && m[j + 1] < m[j] * 0.45 ? 1 : 0;
   if (on[i]) lum.push(Y[i]);
  }
  lum.sort((x, y) => x - y);
  // streaks: in how much of the hands do all the little edges run the same way? Round grains and folds: few. Feathers: nearly everywhere
  let all_ = 0,
   run = 0,
   sum = 0;
  for (let y = 8; y < 352; y += 3)
   for (let x = 8; x < W - 8; x += 3) {
    let xx = 0,
     yy = 0,
     xy = 0,
     ok = true;
    for (let v = -5; v <= 5 && ok; v++)
     for (let u = -5; u <= 5; u++) {
      const i = (y + v) * W + x + u;
      if (!on[i]) {
       ok = false;
       break;
      }
      const gx = Y[i + 1] - Y[i - 1],
       gy = Y[i + W] - Y[i - W];
      xx += gx * gx;
      yy += gy * gy;
      xy += gx * gy;
     }
    if (!ok) continue;
    all_++;
    const c = Math.sqrt((xx - yy) ** 2 + 4 * xy * xy) / (xx + yy + 1e-6);
    sum += c;
    if (c > 0.45) run++;
   }
  out.streaks = {places: all_, 'all one way, %': Math.round((run / all_) * 100), mean: +(sum / all_).toFixed(2)};
  const at = k => Math.round(lum[Math.floor(lum.length * k)] ?? 0);
  out.light = {points: lum.length, 'darkest tenth': at(0.1), 'a third': at(0.33), middle: at(0.5), 'lightest tenth': at(0.9)};
  return out;
 });
 console.log(JSON.stringify(r, null, 1));
 if (r.drawn.nothing > 6) L.fail(`on ${r.drawn.nothing} % of the own arms no picture lies`);
 if (r.drawn['not pulled'] < 75) L.fail(`only on ${r.drawn['not pulled']} % of the own arms the picture has its right shape`);
 if (r.streaks.mean > 0.5) L.fail(`feathers: ${r.streaks.mean} of all little edges on the hands run one way`);
 if (r['sleeve, mm wide'] > 118) L.fail(`a sleeve ${r['sleeve, mm wide']} mm wide`);
 if (r.light.points < 4000) L.fail('no hands in the picture');
 if (r.light.middle < 38) L.fail(`black hands: the middle one of all their points has ${r.light.middle} of 255`);
 if (r.triangles['own arm'] > 13500 || r.triangles['upper arm'] > 3300) L.fail('too many triangles in the own arm');
 if (r.triangles.body > 50200) L.fail('too many triangles in a body');
 if (r.meshes['own arms'] > 12 || r.meshes.body > 7) L.fail('more things to draw than before');
 if (r['pictures the shader reads'] > 12) L.fail('the shader of people reads too many pictures');
});
