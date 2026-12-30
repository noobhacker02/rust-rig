// every gun in the own view: at the hip, aimed, the picture right after a shot, half way through loading.   node gunsheet.cjs [game]
process.env.NB = '1';
if (process.argv[2]) process.env.GAME = process.argv[2];
const L = require('/home/user/rust-rig/games/rust-rig/test/lib.cjs');
const ids = ['pistol', 'revolver', 'sawn', 'shotgun', 'smg', 'rifle', 'sniper', 'crossbow', 'lmg', 'nailer', 'turner', 'flaregun', 'flamer', 'launcher'];
L.run(async b => {
 const p = await L.page(b, 480, 270, 5);
 const ok = await p.evaluate(() => {
  const {P, G, M, TR} = rig; rig.OPT.intro = 0; rig.OPT.hud = 0; rig.join(['p0']); rig.start(0);
  const s = -404, x = rig.roadX(s), q = P[0];
  window.T = performance.now();
  window.pos = () => { Object.assign(q, {mode: 'foot', seat: -1, car: null, x, z: -s, y: rig.ground(x, -s), hp: 100, safe: 99, vx: 0, vz: 0, menu: null, carry: null, yaw: 0, wyaw: 0, pitch: 0, lamp: true}); G.spawnT = G.raidT = 9999; for (const m of M) m.s = 'off'; };
  window.go = (n, inp) => { for (let i = 0; i < n; i++) { pos(); rig.tick(1 / 60, [{...rig.none(), ...inp}]); } };
  window.pic = () => { for (let i = 0; i < 2; i++) rig.render((T += 16.7), 1 / 60); };
  document.getElementById('hud').style.display = 'none';
  return Object.keys(rig.none()).join(',') + ' | ' + Object.keys(rig).filter(k => /gun/i.test(k)).join(',');
 });
 console.log(ok);
 for (const id of ids) {
  const r = await p.evaluate(id => { try { const g = rig.giveGun(P0 = rig.P[0], id, 99); go(70, {}); pic(); return 'ok ' + Object.keys(g || {}).slice(0, 12).join(','); } catch (e) { return 'ERR ' + e.message; } }, id);
  if (r.startsWith('ERR')) { console.log(id, r); continue; }
  await p.screenshot({path: '/tmp/claude-0/s/931595994763/scratchpad/gs/' + id + '-0.png'});
  await p.evaluate(() => { go(40, {aim: true}); pic(); });
  await p.screenshot({path: '/tmp/claude-0/s/931595994763/scratchpad/gs/' + id + '-1.png'});
  await p.evaluate(() => { go(3, {aim: false, fire: true}); pic(); });
  await p.screenshot({path: '/tmp/claude-0/s/931595994763/scratchpad/gs/' + id + '-2.png'});
 }
});
