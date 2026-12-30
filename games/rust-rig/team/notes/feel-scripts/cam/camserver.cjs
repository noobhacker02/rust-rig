// One browser that stays open, for whoever wants to look at the game: much cheaper than a new browser for every picture.
//   from games/rust-rig:  OUT=/somewhere/pictures PORT=8931 NB=1 node team/notes/feel-scripts/cam/camserver.cjs &      then  . team/notes/feel-scripts/cam/c.sh
//   E "H.go(1, 0); return 1"   runs JS in the page (`rig` is the game, `H` the helpers in helpers.js)     S name.jpg   saves a picture     curl -s $C/quit   ends it
// It needs a debug build in test/out/game.html (GAME=other.html takes another one from test/out).
const L = require('../../../../test/lib.cjs'),
 http = require('http'),
 fs = require('fs'),
 path = require('path');
const DST = (process.env.OUT || path.join(__dirname, '../../../../test/out')) + '/';
const PORT = +process.env.PORT || 8931;
(async () => {
 L.build();
 const b = await L.open();
 let p = await L.page(b, +(process.env.W || 1280), +(process.env.H || 720), +(process.env.SEED || 7));
 const inject = async () => {
  for (const f of ['../../../../test/bot.js', 'helpers.js']) await p.evaluate(fs.readFileSync(path.join(__dirname, f), 'utf8'));
 };
 await inject();
 console.log('ready');
 http
  .createServer((q, r) => {
   let s = '';
   q.on('data', d => (s += d));
   q.on('end', async () => {
    const u = new URL(q.url, 'http://x');
    const t0 = Date.now();
    try {
     let out;
     if (u.pathname === '/eval') out = await p.evaluate(/\breturn\b/.test(s) ? `(() => {${s}\n})()` : s);
     else if (u.pathname === '/helpers') {
      await inject();
      out = 'ok';
     } else if (u.pathname === '/size') {
      await p.setViewportSize({width: +u.searchParams.get('w'), height: +u.searchParams.get('h')});
      await p.waitForTimeout(200);
      out = 'ok';
     } else if (u.pathname === '/shot') {
      const f = u.searchParams.get('f');
      const o = {path: DST + f, timeout: 600000};
      if (/\.jpg$/.test(f)) Object.assign(o, {type: 'jpeg', quality: 90});
      await p.screenshot(o);
      out = DST + f;
     } else if (u.pathname === '/quit') {
      r.end('bye');
      await b.close();
      process.exit(0);
     }
     r.end(JSON.stringify({ms: Date.now() - t0, out}) + '\n');
    } catch (e) {
     r.statusCode = 500;
     r.end('ERR ' + String(e.message).slice(0, 1500) + '\n');
    }
   });
  })
  .listen(PORT, '127.0.0.1');
})();
