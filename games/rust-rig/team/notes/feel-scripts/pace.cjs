// Pace of a trip with the bot: seconds with nothing to do or to react to, fights and scares per ten minutes, what the enemies do.
// node pace.cjs '[[players,stage,seconds],...]'
const {run, page, GAME} = require('./h.cjs'), fs = require('fs');
const A = JSON.parse(process.argv[2] || '[[1,0,240],[1,1,240],[1,2,240],[1,3,240],[4,0,180],[4,1,180],[4,2,180],[4,3,180]]'), PAR = 4, res = [];
run(async b => {
 const todo = [...A];
 await Promise.all(Array.from({length: PAR}, async () => {
  while (todo.length) {
   const [n, st, lim] = todo.shift(), p = await page(b, 120, 80, 11 + st);
   await p.evaluate(fs.readFileSync(GAME + '/test/bot.js', 'utf8'));
   const r = await p.evaluate(([n, st, lim]) => {
    const {P, G, M, TR, RA} = rig, D = Math.hypot, a = [], atS = [], tk = rig.tick;
    let f = 0, sc = 0, lastHp = {}, lastMsg = '', msgT = -9, scT = -9, hitT = -9, hits = 0, idle = 0, seen = 0, near3 = 0, most3 = 0, fightS = 0;
    for (const k of ['jump', 'sting', 'omen', 'scream', 'under', 'erupt', 'swell', 'whisper', 'gurgle']) if (rig.S[k]) { const o = rig.S[k]; rig.S[k] = (...q) => { sc = k === 'gurgle' ? sc : 1; return o.apply(rig.S, q); }; }
    rig.tick = (...q) => {
     const r = tk(...q);
     if (f++ % 6) return r;
     const t = f / 60, on = P.filter(p => p.on && p.mode !== 'dead');
     let foe = false, c3 = 0;
     for (const m of M) {
      if (!m.b || !['hunt', 'grab', 'drag', 'door'].includes(m.s)) continue;
      const d = Math.min(99, ...on.map(p => D(p.x - m.x, p.z - m.z)));
      if (d < 25) { foe = true; seen++; if ((m.spd || 0) < 0.3 && !(m.wait > 0) && m.at <= 0 && m.s === 'hunt') idle++; if (d < 3) c3++; }
     }
     for (const x of RA) if (x.b && !x.dead && x.hp > 0 && x.s !== 'surrender' && (!x.cs || x.cs.st === 'fight' || x.cs.st === 'deal') && Math.min(...on.map(p => D(p.x - x.x, p.z - x.z))) < 45) foe = true;
     if (foe) { fightS++; near3 += c3; most3 = Math.max(most3, c3); }
     for (const p of on) { const h = lastHp[p.i ?? P.indexOf(p)]; if (h !== undefined && p.hp < h - 0.5) { hitT = t; hits++; } lastHp[p.i ?? P.indexOf(p)] = p.hp; }
     const msg = document.getElementById('obj').textContent.replace(/\d+/g, ''); if (msg !== lastMsg) { lastMsg = msg; msgT = t; }
     if (sc) { scT = t; sc = 0; }
     const drv = P.find(p => p.on && p.mode === 'seat' && p.seat === 0), moving = Math.abs(TR.spd) > 2;
     const job = on.some(p => p.mode === 'foot') || on.some(p => p.gr || p.mode === 'down'), road = moving && (drv?.clear ?? 99) < 26;
     a.push(foe || t - hitT < 1 ? 'F' : t - scT < 3 ? 'S' : job ? 'J' : road ? 'R' : t - msgT < 4 ? 'T' : '.');
     atS.push(Math.round(-TR.p.z));
     return r;
    };
    const o = bot(n, st, lim), s = a.join(''), part = c => Math.round((100 * [...s].filter(x => x === c).length) / s.length);
    const long = re => { let m, best = [0, 0]; const g = new RegExp(re, 'g'); while ((m = g.exec(s))) if (m[0].length > best[0]) best = [m[0].length, m.index]; return `${(best[0] / 10).toFixed(0)} s (from ${(best[1] / 10).toFixed(0)} s, road metre ${atS[best[1]]})`; };
    // fights: apart when 5 s without. Scares: apart when 8 s without
    const ep = (c, gap) => (s.replace(new RegExp(`(${c})[^${c}]{0,${gap}}(?=${c})`, 'g'), '$1').match(new RegExp(c + '+', 'g')) || []).length, len = [...s.matchAll(/F(?:[^F]{0,49}F)*/g)].map(m => m[0].length / 10);
    const min = s.length / 600;
    return {who: n + ' players, area ' + st, sec: Math.round(s.length / 10), end: o.mode, to: o.s, 'fight %': part('F'), 'scare %': part('S'), 'job on foot %': part('J'), 'obstacle %': part('R'), 'new text %': part('T'), 'NOTHING %': part('.'), 'longest nothing': long('\\.+'), 'longest without enemy or scare': long('[^FS]+'), 'fights/10min': +((len.length / min) * 10).toFixed(1), 'fight lengths s': len.map(x => Math.round(x)).join(' '), 'scares/10min': +((ep('S', 79) / min) * 10).toFixed(1), 'first enemy at s': s.indexOf('F') < 0 ? 'never' : Math.round(s.indexOf('F') / 10), 'hits taken': hits, kills: o.kills, shots: o.shots, 'enemy stands still, no reason %': seen ? Math.round((100 * idle) / seen) : '-', 'within 3 m: mean/most': fightS ? (near3 / fightS).toFixed(2) + ' / ' + most3 : '-', line: s.replace(/(.)\1{9}/g, '$1').slice(0, 260)};
   }, [n, st, lim]).catch(e => ({who: n + ' players, area ' + st, error: String(e.message).slice(0, 300)}));
   res.push(r); console.log('== ' + r.who); for (const k in r) if (k !== 'who') console.log('  ' + k.padEnd(34) + r[k]);
   await p.close();
  }
 }));
 fs.writeFileSync(__dirname + '/out/pace.json', JSON.stringify(res, null, 1));
});
