// Pace of a trip with the bot: seconds with nothing to do or to react to, fights and scares per ten minutes, what the enemies do.
// node pace.cjs '[[players,stage,seconds],...]'
const {run, page, GAME} = require('./h.cjs'),
 fs = require('fs');
const A = JSON.parse(process.argv[2] || '[[1,0,240],[1,1,240],[1,2,240],[1,3,240],[4,0,180],[4,1,180],[4,2,180],[4,3,180]]'),
 PAR = +process.env.PAR || 2,
 res = [];
run(async b => {
 const todo = [...A];
 await Promise.all(
  Array.from({length: PAR}, async () => {
   while (todo.length) {
    const [n, st, lim] = todo.shift(),
     p = await page(b, 120, 80, (+process.env.SEED || 11) + st);
    await p.evaluate(fs.readFileSync(GAME + '/test/bot.js', 'utf8'));
    const r = await p
     .evaluate(
      ([n, st, lim, team]) => {
       const {P, G, M, TR, RA} = rig,
        D = Math.hypot,
        a = [],
        atS = [],
        tk = rig.tick;
       // where an enemy comes from: there from the start, or sent by one of the clocks
       const src = new Map(),
        from = {},
        pre = new Set(M),
        preR = new Set(RA);
       const who = m => {
        let k = src.get(m);
        if (!k) {
         k =
          m.by_ ||
          (m.ch ? 'road' : m.hu ? 'hunt' : m.blk ? 'big' : pre.has(m) ? 'placed' : G.stand ? 'last stand' : G.power && G.gateK < 1 ? 'power' : 'ambient');
         src.set(m, k);
        }
        return k;
       };
       const whoR = r => {
        let k = src.get(r);
        if (!k) {
         k = r.car ? 'raid' : r.cs ? 'camp' : preR.has(r) ? 'placed raider' : 'raider on foot';
         src.set(r, k);
        }
        return k;
       };
       let top20 = 0,
        hp0 = 0,
        inTr = 0,
        scTr = 0;
       const phs = {},
        whoS = [];
       let f = 0,
        sc = 0,
        lastHp = {},
        lastMsg = '',
        msgT = -9,
        scT = -9,
        hitT = -9,
        hits = 0,
        idle = 0,
        seen = 0,
        near3 = 0,
        most3 = 0,
        fightS = 0;
       for (const k of ['jump', 'sting', 'omen', 'scream', 'under', 'erupt', 'swell', 'whisper', 'gurgle'])
        if (rig.S[k]) {
         const o = rig.S[k];
         rig.S[k] = (...q) => {
          sc = k === 'gurgle' ? sc : 1;
          return o.apply(rig.S, q);
         };
        }
       // TEAM=1: the bots hardly shoot. So everybody who has their hands free takes one infected every 3.5 s and a raider every 5 s,
       // when they can see them: about what a good team does. Without it, how long a fight lasts says nothing about four real players
       const wait = [2, 2.7, 3.4, 4.1];
       const help = () =>
        P.forEach((p, i) => {
         if (!p.on || p.mode === 'dead' || p.mode === 'down' || p.carry || (p.mode === 'seat' && p.seat === 0)) return;
         if ((wait[i] -= 0.1) > 0) return;
         let b = null,
          e = 22;
         for (const m of M) {
          if (!m.b || !['hunt', 'grab', 'drag', 'door'].includes(m.s) || m.blk || m.dg?.under > 0.5) continue;
          const d = D(p.x - m.x, p.z - m.z);
          if (d < e && rig.los(p.x, p.z, m.x, m.z)) ((e = d), (b = m));
         }
         if (b) {
          rig.hurtM(b, 110, (b.x - p.x) / (e || 1), (b.z - p.z) / (e || 1), false);
          wait[i] = 3.5;
          return;
         }
         e = 40;
         for (const x of RA) {
          if (!x.b || x.dead || x.hp <= 0 || x.s === 'surrender' || (x.cs && x.cs.st !== 'fight')) continue;
          const d = D(p.x - x.x, p.z - x.z);
          if (d < e && rig.los(p.x, p.z, x.x, x.z)) ((e = d), (b = x));
         }
         if (b) {
          rig.hurtRaider(b, 110, (b.x - p.x) / e, (b.z - p.z) / e);
          wait[i] = 5;
         }
        });
       rig.tick = (...q) => {
        const r = tk(...q);
        if (f++ % 6) return r;
        if (team) help();
        const t = f / 60,
         on = P.filter(p => p.on && p.mode !== 'dead');
        let foe = false,
         c3 = 0,
         c20 = 0,
         now = null;
        for (const m of M) {
         // (a digger always hunts, also deep in the ground where nobody can see it)
         if (!m.b || !['hunt', 'grab', 'drag', 'door'].includes(m.s) || m.dg?.under > 0.5) continue;
         const d = Math.min(99, ...on.map(p => D(p.x - m.x, p.z - m.z)));
         if (d < 25) (now ??= new Set()).add(who(m));
         if (d < 20) c20++;
         if (d < 25) {
          foe = true;
          seen++;
          if ((m.spd || 0) < 0.3 && !(m.wait > 0) && m.at <= 0 && m.s === 'hunt') idle++;
          if (d < 3) c3++;
         }
        }
        for (const x of RA)
         if (
          x.b &&
          !x.dead &&
          x.hp > 0 &&
          x.s !== 'surrender' &&
          (!x.cs || x.cs.st === 'fight' || x.cs.st === 'deal') &&
          Math.min(...on.map(p => D(p.x - x.x, p.z - x.z))) < 45
         ) {
          foe = true;
          (now ??= new Set()).add(whoR(x));
         }
        if (now) for (const k of now) from[k] = (from[k] || 0) + 1;
        // who it is, a letter for each second: a around, r on the road, h hunt, c camp that fights, d camp that waits for an answer, f raider on foot, C car
        if (f % 60 === 1) {
         const w = new Set();
         for (const k of now || [])
          w.add(
           {ambient: 'a', road: 'r', hunt: 'h', raid: 'C', 'raider on foot': 'f', big: 'b', 'last stand': 's', power: 'p', placed: 'a'}[k] ||
            (k === 'camp' ? '' : '?')
          );
         for (const x of RA)
          if (x.cs && x.b && !x.dead && x.hp > 0 && x.s !== 'surrender' && Math.min(...on.map(p => D(p.x - x.x, p.z - x.z))) < 45)
           w.add(x.cs.st === 'fight' ? 'c' : x.cs.st === 'deal' ? 'd' : '');
         whoS.push([...w].sort().join('') || '.');
        }
        if (G.beat?.ph) phs[G.beat.ph] = (phs[G.beat.ph] || 0) + 1;
        top20 = Math.max(top20, c20);
        if (on.some(p => p.mode === 'seat')) inTr++;
        if (foe) {
         fightS++;
         near3 += c3;
         most3 = Math.max(most3, c3);
        }
        for (const p of on) {
         const h = lastHp[p.i ?? P.indexOf(p)];
         if (h !== undefined && p.hp < h - 0.5) {
          hitT = t;
          hits++;
          hp0 += h - p.hp;
         }
         lastHp[p.i ?? P.indexOf(p)] = p.hp;
        }
        const msg = document.getElementById('obj').textContent.replace(/\d+/g, '');
        if (msg !== lastMsg) {
         lastMsg = msg;
         msgT = t;
        }
        if (sc) {
         if (t - scT > 8 && !foe && on.some(p => p.mode === 'seat' && !p.bite)) scTr++;
         scT = t;
         sc = 0;
        }
        const drv = P.find(p => p.on && p.mode === 'seat' && p.seat === 0),
         moving = Math.abs(TR.spd) > 2;
        const job = on.some(p => p.mode === 'foot') || on.some(p => p.gr || p.mode === 'down'),
         road = moving && (drv?.clear ?? 99) < 26;
        a.push(foe || t - hitT < 1 ? 'F' : t - scT < 3 ? 'S' : job ? 'J' : road ? 'R' : t - msgT < 4 ? 'T' : '.');
        atS.push(Math.round(-TR.p.z));
        return r;
       };
       const o = bot(n, st, lim),
        s = a.join(''),
        part = c => Math.round((100 * [...s].filter(x => x === c).length) / s.length);
       const long = re => {
        let m,
         best = [0, 0];
        const g = new RegExp(re, 'g');
        while ((m = g.exec(s))) if (m[0].length > best[0]) best = [m[0].length, m.index];
        return `${(best[0] / 10).toFixed(0)} s (from ${(best[1] / 10).toFixed(0)} s, road metre ${atS[best[1]]})`;
       };
       // fights: apart when 5 s without. Scares: apart when 8 s without
       const ep = (c, gap) => (s.replace(new RegExp(`(${c})[^${c}]{0,${gap}}(?=${c})`, 'g'), '$1').match(new RegExp(c + '+', 'g')) || []).length,
        len = [...s.matchAll(/F(?:[^F]{0,49}F)*/g)].map(m => m[0].length / 10);
       const min = s.length / 600;
       return {
        who: n + ' players, area ' + st,
        sec: Math.round(s.length / 10),
        end: o.mode,
        to: o.s,
        'fight %': part('F'),
        'scare %': part('S'),
        'job on foot %': part('J'),
        'obstacle %': part('R'),
        'new text %': part('T'),
        'NOTHING %': part('.'),
        'longest nothing': long('\\.+'),
        'longest without enemy or scare': long('[^FS]+'),
        'fights/10min': +((len.length / min) * 10).toFixed(1),
        'fight lengths s': len.map(x => Math.round(x)).join(' '),
        'scares/10min': +((ep('S', 79) / min) * 10).toFixed(1),
        'first enemy at s': s.indexOf('F') < 0 ? 'never' : Math.round(s.indexOf('F') / 10),
        'quiet of 20 s or more (how long)': [...s.matchAll(/[^F]{200,}/g)].map(m => Math.round(m[0].length / 10)).join(' ') || 'none',
        'quiet of 20 s or more, per 3 min': +(([...s.matchAll(/[^F]{200,}/g)].length / min) * 3).toFixed(1),
        'who is near, % of the time': Object.entries(from)
         .sort((a, b) => b[1] - a[1])
         .map(([k, v]) => k + ' ' + Math.round((100 * v) / s.length))
         .join(', '),
        'most hunters within 20 m': top20,
        'scares in the truck, nobody near, per 10 min of sitting': inTr ? +((scTr / (inTr / 600)) * 10).toFixed(1) : '-',
        'phases %': Object.entries(phs)
         .map(([k, v]) => k + ' ' + Math.round((100 * v) / s.length))
         .join(', '),
        'health lost': Math.round(hp0),
        'hits taken': hits,
        kills: o.kills,
        shots: o.shots,
        'enemy stands still, no reason %': seen ? Math.round((100 * idle) / seen) : '-',
        'within 3 m: mean/most': fightS ? (near3 / fightS).toFixed(2) + ' / ' + most3 : '-',
        'who, each second': whoS.join(' '),
        line: s.replace(/(.{10})/g, q => (q.includes('F') ? 'F' : q.includes('S') ? 'S' : q[5])).slice(0, 260)
       };
      },
      [n, st, lim]
     )
     .catch(e => ({who: n + ' players, area ' + st, error: String(e.message).slice(0, 300)}));
    res.push(r);
    console.log('== ' + r.who);
    for (const k in r) if (k !== 'who') console.log('  ' + k.padEnd(34) + r[k]);
    await p.close();
   }
  })
 );
 fs.writeFileSync(__dirname + '/out/pace.json', JSON.stringify(res, null, 1));
});
