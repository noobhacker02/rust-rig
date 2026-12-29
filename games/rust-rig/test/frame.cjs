// Does the game run as an artifact? That is a page inside a page of somebody else: other origin, strict rules for what may load,
// no memory of its own, no controllers, no full screen. It has to start all the same, and nothing may ask for anything from outside.
//   node test/frame.cjs            pictures in test/out/frame-*.png
const L = require('./lib.cjs'),
 http = require('http'),
 fs = require('fs');
const serve = (host, f) =>
 new Promise(r => {
  const s = http.createServer(f).listen(0, host, () => r([s, s.address().port]));
 });
L.run(async b => {
 const html = fs.readFileSync(L.build()),
  // what the page of an artifact may do (guide of the server, 29 Dec 2026)
  CSP =
   "default-src 'none'; script-src 'unsafe-inline' https://cdnjs.cloudflare.com; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; connect-src 'self'; worker-src 'self' blob:";
 let asked = 0;
 const [s1, inner] = await serve('127.0.0.1', (q, r) => {
   if (q.url !== '/') {
    if (!q.url.startsWith('/favicon')) asked++;
    r.writeHead(404).end();
    return;
   }
   r.writeHead(200, {'content-type': 'text/html; charset=utf-8', 'content-security-policy': CSP}).end(html);
  }),
  [s2, outer] = await serve('127.0.0.1', (q, r) =>
   r
    .writeHead(200, {'content-type': 'text/html'})
    .end(
     `<body style="margin:0"><iframe style="border:0;width:100vw;height:100vh" sandbox="allow-scripts allow-pointer-lock allow-forms allow-popups" src="http://localhost:${inner}/"></iframe>`
    )
  );
 // the page inside is reached under another name, so that it really is a stranger to the one around it
 const s3 = http
  .createServer((q, r) => s1.emit('request', q, r))
  .listen(inner, 'localhost')
  .on('error', () => {});
 const p = L.watch(await b.newPage({viewport: {width: 800, height: 450}})),
  t0 = Date.now(),
  out = [];
 p.on('request', q => {
  const u = q.url();
  if (!/^(data|blob):/.test(u) && !u.includes(':' + inner) && !u.includes(':' + outer)) out.push(u.slice(0, 120));
 });
 const say = s => console.log(s, ((Date.now() - t0) / 1000).toFixed(1) + 's');
 await p.goto(`http://127.0.0.1:${outer}/`, {waitUntil: 'commit', timeout: 60000});
 // (the same patience as below: on a full machine the page needs more than 30 seconds to draw its first picture)
 const f = await (await p.waitForSelector('iframe', {timeout: 150000})).contentFrame(),
  ready = () => f.waitForFunction(() => document.getElementById('wait')?.hidden && !document.getElementById('go').disabled, null, {timeout: 150000});
 await ready();
 say('menu ready');
 console.log(
  'inside:',
  JSON.stringify(
   await f.evaluate(() => {
    const can = f => {
     try {
      return f() ?? 'yes';
     } catch (e) {
      return e.name;
     }
    };
    return {
     origin: origin,
     memory: can(() => (localStorage.setItem('a', '1'), 'yes')),
     pads: can(() => navigator.getGamepads().length + ' places'),
     full: document.fullscreenEnabled
    };
   })
  )
 );
 await p.screenshot({path: L.OUT + 'frame-menu.png', timeout: 60000});
 // like a player: click on the start, then a key ends the film
 await f.click('#go', {timeout: 60000});
 await f.waitForFunction(() => document.getElementById('menu').hidden, null, {timeout: 150000});
 say('started');
 for (let i = 0; i < 3; i++) {
  await p.waitForTimeout(1500);
  await p.keyboard.press('Space');
 }
 await f.waitForFunction(() => document.getElementById('film').hidden && !document.getElementById('hud').hidden, null, {timeout: 60000});
 await p.keyboard.down('KeyW');
 await p.waitForTimeout(2500);
 await p.keyboard.up('KeyW');
 await p.screenshot({path: L.OUT + 'frame-play.png', timeout: 60000});
 say('in the game');
 if (out.length || asked) L.fail('it asks for things from outside: ' + asked + ' ' + out.slice(0, 3).join(' '));
 for (const s of [s1, s2, s3]) s.close();
});
