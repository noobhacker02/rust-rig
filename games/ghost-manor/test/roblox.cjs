// Reads roblox/GhostManor.rbxlx back, as Studio would, and draws its parts from the same places as the game: test/out/rbx-*.png
const {open, OUT, ok} = require('./lib.cjs'), fs = require('fs'), path = require('path');
(async () => {
 const xml = fs.readFileSync(path.join(__dirname, '../roblox/GhostManor.rbxlx'), 'utf8'), {p, end} = await open(800, 450);
 const n = await p.evaluate(xml => {
  const {T} = GM, d = new DOMParser().parseFromString(xml, 'text/xml'), s = new T.Scene(), g = [new T.SphereGeometry(0.5, 16, 12), new T.BoxGeometry(1, 1, 1), new T.CylinderGeometry(0.5, 0.5, 1, 14).rotateZ(Math.PI / 2)]; let n = 0;
  s.add(new T.HemisphereLight(0xffffff, 0x886655, 2.2)); const sun = new T.DirectionalLight(0xffffff, 1.5); sun.position.set(1, 2, 1.5); s.add(sun);
  for (const it of d.querySelectorAll('Item[class=Part]')) {
   const pr = it.children[0], q = (k, e) => pr.querySelector(`[name="${k}"]`)?.querySelector(e)?.textContent * 1, t = k => pr.querySelector(`[name="${k}"]`).textContent * 1; if (t('Transparency') > 0.9) continue;
   const c = e => q('CFrame', e), m = new T.Matrix4().set(c('R00'), c('R01'), c('R02'), c('X'), c('R10'), c('R11'), c('R12'), c('Y'), c('R20'), c('R21'), c('R22'), c('Z'), 0, 0, 0, 1).multiply(new T.Matrix4().makeScale(q('size', 'X'), q('size', 'Y'), q('size', 'Z')));
   const o = new T.Mesh(it.querySelector('Item[class=SpecialMesh]') ? g[0] : g[t('shape')], new T.MeshStandardMaterial({color: t('Color3uint8') & 0xffffff})); o.matrixAutoUpdate = false; o.matrix.copy(m); s.add(o); n++;
  }
  window.rbx = s; return n;
 }, xml);
 ok(n > 1500, n + ' parts read back');
 for (const [k, a, b] of [['hall', [0, 7, 38], [0, 5, -20]], ['library', [-26, 7, -5], [-50, 4, -30]], ['dining', [-26, 7, 38], [-46, 3, 16]], ['lounge', [26, 6.5, 36], [50, 4, 12]]]) {
  await p.evaluate(([a, b]) => { document.getElementById('menu').hidden = document.getElementById('hud').hidden = true; GM.camTo(a, b); const r = GM.ren(); r.clear(); r.render(window.rbx, GM.cam()); }, [a, b]); await p.screenshot({path: OUT + 'rbx-' + k + '.png'});
 }
 await end();
})();
