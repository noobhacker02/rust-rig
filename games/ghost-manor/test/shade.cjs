// How well does one see the shadow of a hider who cannot be seen? 8 spots in each room, 4 views of each, picture with the shadow against picture without.
// "clear": at least 0.4 % of the picture gets at least 18 % darker. ROOM=hall: only that one. Prints for each room how many spots are clear, how dark, how large.
const {open, ok} = require('./lib.cjs'), only = process.env.ROOM;
(async () => {
 const {p, end} = await open(240, 135);
 const r = await p.evaluate(env => {
  const {G, W, V} = GM, gl = GM.ren().getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, A = new Uint8Array(w * h * 4), B = new Uint8Array(w * h * 4);
  GM.begin('test', 'Hunter'); const a = G.all[1]; for (const b of G.all) if (b !== a) { GM.put(b, 0, -60, 0); b.rig.shade.visible = b.rig.robot.visible = false; }
  const ROOMS = {hall: [-20, -10, 20, 40], library: [-57, -39, -25, -4], dining: [-57, 4, -25, 39], study: [25, -39, 57, -8], lounge: [25, 0, 54, 39]}, out = {};
  for (const l of W.lights) l.flick = 0;
  const sc = W.lights[0].light.parent; sc.traverse(o => { if (o.isPointLight) o.intensity *= env[0]; if (o.isHemisphereLight) o.intensity *= env[1]; if (o.isSpotLight) o.intensity *= env[2]; });
  // nobody can stand in a table: the nearest place with nothing above the floor
  const clear = (x, z) => [[0, 0], [1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3]].every(([i, j]) => { const c = W.cast(V(x + i, 6, z + j), V(0, -1, 0), 8); return c && 6 - c.timeOfImpact < 0.3; });
  const free = (x, z) => { for (let r = 0; r < 12; r += 0.75) for (let q = 0; q < 8; q++) { const X = x + Math.sin(q * 0.785) * r, Z = z + Math.cos(q * 0.785) * r; if (clear(X, Z)) return [X, Z]; } return [x, z]; };
  const all = () => W.lights.forEach(l => (l.light.shadow.needsUpdate = true));
  for (const [n, [x0, z0, x1, z1]] of Object.entries(ROOMS)) { if (env[3] && env[3] !== n) continue;
   const spots = []; for (let i = 0; i < 8; i++) { const x = x0 + (x1 - x0) * (0.12 + 0.76 * ((i * 0.618) % 1)), z = z0 + (z1 - z0) * (0.08 + 0.84 * (i / 7)); spots.push(free(x, z)); }
   const res = spots.map(([x, z]) => {
    GM.put(a, x, 0.05, z); a.yaw = x + z; for (let i = 0; i < 2; i++) { a.inp = {}; a.brain && (a.brain.wait = 99); GM.tick(); }
    GM.drawAll(1, null, false); const v = [];
    for (let c = 0; c < 4; c++) {
     const t = c * 1.571 + 0.5; let k = 15, cx, cz; for (; k > 6; k--) { cx = x + Math.sin(t) * k; cz = z + Math.cos(t) * k; if (cx > x0 && cx < x1 && cz > z0 && cz < z1) break; }
     if (k <= 6) continue; GM.camTo([cx, 5.4, cz], [x, 2.4, z]);
     const shot = (on, buf) => { a.rig.shade.visible = on; all(); GM.raw(); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, buf); }; shot(true, A); shot(false, B);
     let m = 0, s = 0; for (let i = 0; i < A.length; i += 4) { const q = B[i] * 0.3 + B[i + 1] * 0.59 + B[i + 2] * 0.11, d = q - (A[i] * 0.3 + A[i + 1] * 0.59 + A[i + 2] * 0.11); if (d > 4 && d > q * 0.18) { m++; s += d / q; } }
     v.push([(100 * m) / (w * h), m ? s / m : 0]);
    }
    v.sort((a, b) => b[0] - a[0]); const good = v.filter(q => q[0] >= 0.4).length; return {at: [Math.round(x), Math.round(z)], good, of: v.length, big: v[0]?.[0] || 0, dark: v[0]?.[1] || 0};
   });
   out[n] = {clear: res.filter(q => q.good >= q.of / 2).length + '/8', big: +(res.reduce((s, q) => s + q.big, 0) / 8).toFixed(2), dark: Math.round(100 * res.reduce((s, q) => s + q.dark, 0) / 8), bad: res.filter(q => q.good < q.of / 2).map(q => q.at.join()).join(' ')};
  }
  return out;
 }, (process.env.TRY || '1,1,1').split(',').map(Number).concat(only || '')); // TRY=0.3,0.5,1.2: fill, sky, lamps times this, to try out light
 for (const [n, q] of Object.entries(r)) { console.log(n.padEnd(8), JSON.stringify(q)); ok(parseInt(q.clear) >= 6, n + ': a shadow is clear in at least 6 of 8 places, the rest are dark corners to hide in'); }
 await end();
})();
