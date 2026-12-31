// Houses made by chance: builds many, checks each one. node test/maps.cjs [first] [how many] [rounds in each] ; node test/maps.cjs look 3 7 12 -> pictures
const {open, ok, fail, OUT} = require('./lib.cjs'), a = process.argv.slice(2);
(async () => {
 if (a[0] === 'look') {
  const {p, end} = await open(960, 540); for (const n of a.slice(1)) { const names = await p.evaluate(n => { GM.house(+n); GM.begin2 ??= 0; GM.startRound('test', 'Hider', true); GM.S.open = 'play'; document.getElementById('menu').hidden = true; document.getElementById('hud').hidden = true; GM.G.all.forEach(a => GM.put(a, 0, 60, 0)); return Object.keys(GM.ROOMS); }, n);
   for (const r of names) { await p.evaluate(r => { const [x0, z0, x1, z1] = GM.ROOMS[r]; for (let i = 0; i < 30; i++) GM.W.step(() => {}); GM.camTo([x0 + 2.5, 9, z1 - 2.5], [(x0 + x1) / 2 + 3, 2, (z0 + z1) / 2 - 3]); for (let i = 0; i < 4; i++) GM.raw(); }, r); await p.screenshot({path: `${OUT}map-${n}-${r}.png`}); } console.log(n, names.join(' ')); }
  return end();
 }
 const from = +a[0] || 1, count = +a[1] || 40, rounds = +a[2] || 0, {p, end} = await open(160, 90), t = Date.now();
 const res = await p.evaluate(({from, count, rounds}) => { const o = []; for (let s = from; s < from + count; s++) {
  GM.startRound('test', 'Hider', true); GM.G.all.forEach(a => GM.put(a, 0, 90, 0)); GM.S.bad = []; // nobody of the last round may lie about
  const t0 = performance.now(), got = GM.house(s), ms = performance.now() - t0, e = {s, got, ms, bad: GM.S.bad[0] || '', name: GM.HOUSE.name, things: GM.W.props.length}; if (got !== s) { o.push(e); continue; }
  // everything lies still, also after it was woken
  const P = GM.W.props, p0 = P.map(q => q.p1.clone()), names = P.map(q => q.name); P.forEach(q => q.body.wakeUp()); let noise = 0; for (let i = 0; i < 150; i++) GM.W.step(q => { if (q.kind.parts && q.name !== 'door') noise++; });
  e.moved = P.map((q, i) => [q.name, q.p1.distanceTo(p0[i])]).filter(q => q[1] > 0.6 && q[0] !== 'ball').map(q => q[0]); e.noise = noise; e.broke = names.length - P.length;
  if (rounds) { const G = GM.G; e.rounds = []; for (let r = 0; r < rounds; r++) { GM.startRound(r % 2 ? 'full' : 'quick', 'Hider', true); let i = 0, out = 0; while (G.phase !== 'over' && i++ < 60 * 330) { GM.step(); GM.W.step(GM.noiseOf); for (const a of G.all) if (!isFinite(a.p1.x) || a.p1.y < -2 || Math.abs(a.p1.x) > 60 || Math.abs(a.p1.z) > 42) out++; } e.rounds.push([G.phase === 'over' ? G.result.who : 'open', Math.round(i / 60), G.pulled, out]); } }
  o.push(e); } return o; }, {from, count, rounds});
 const good = res.filter(r => !r.bad && !r.moved?.length && !r.broke); for (const r of res) if (r.bad || r.moved?.length || r.broke || r.noise > 2) console.log(r.s, r.bad || '', 'moved:', String(r.moved), 'noise', r.noise, 'broke', r.broke);
 if (rounds) { const l = res.flatMap(r => r.rounds || []); console.log('hiders win', l.filter(q => q[0] === 'Hider').length, 'of', l.length, 'length', Math.round(l.reduce((x, q) => x + q[1], 0) / l.length), 's'); ok(!l.some(q => q[0] === 'open' || q[3]), 'every round comes to an end, nobody leaves the house'); }
 console.log('good:', good.length, 'of', res.length, '| ms for a house', Math.round(res.reduce((x, r) => x + r.ms, 0) / res.length), '| things', Math.min(...res.map(r => r.things)), 'to', Math.max(...res.map(r => r.things)), '|', Math.round((Date.now() - t) / 1000), 's'); console.log('LIST', JSON.stringify(good.map(r => r.s)));
 ok(good.length > res.length * 0.7, 'most houses are good at the first try'); await end();
})();
