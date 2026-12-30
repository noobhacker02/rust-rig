// Opens the game in a browser without a screen. First once: bash test/setup.sh
const {chromium} = require('playwright'),
 path = require('path'),
 fs = require('fs'),
 {execFileSync} = require('child_process');
const ROOT = path.join(__dirname, '..'),
 OUT = (exports.OUT = path.join(__dirname, 'out') + path.sep),
 WAIT = 120000;
fs.mkdirSync(OUT, {recursive: true});
/** builds the game into test/out/game.html, never into index.html */
exports.build = () => {
 const f = OUT + 'game.html',
  half = OUT + 'game.' + process.pid + '.tmp';
 // NB=1: use the one that is there
 if (process.env.NB && fs.existsSync(f)) return f;
 // whole or not at all: another test may be loading it at this moment
 execFileSync('node', ['build.mjs', half], {cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit']});
 fs.renameSync(half, f);
 return f;
};
const args = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
exports.open = () =>
 chromium.launch({args}).catch(e => {
  const f = ['/opt/pw-browsers/chromium', '/usr/bin/chromium', '/usr/bin/google-chrome'].find(f => fs.existsSync(f));
  if (!f) throw e;
  return chromium.launch({args, executablePath: f});
 });
let bad = 0;
/** something is wrong: say it once, and the test ends with a red cross */
const fail = (exports.fail = t => {
 bad++;
 console.log('FAIL ' + t);
});
/** every error of the page counts */
const watch = (exports.watch = p => {
 const seen = new Set();
 const once = (t, f) => {
  t = t.slice(0, 500);
  if (seen.has(t) || /GPU stall|KHR_parallel/.test(t)) return;
  seen.add(t);
  f(t);
 };
 p.on('pageerror', e => once(String(e.stack), fail));
 p.on('console', m => {
  // the sound device of the machine dropped out (GitHub, 30 Dec): not the game's doing, and `sounds.cjs` tests that the game gets its sound back
  if (/^The AudioContext encountered an error from the audio device/.test(m.text())) once('the sound device of this machine dropped out', t => console.log(t));
  else if (m.type() === 'error') once(m.text(), fail);
  else if (m.type() === 'warning') once('warning: ' + m.text(), t => console.log(t));
 });
 return p;
});
/** the debug page: window.rig holds the whole game. rig.tick(1/60,[input,...]) steps it, rig.pose(ms,1/60) moves cameras and bodies, rig.render(ms,1/60) draws */
exports.page = async (b, w = 800, h = 450, seed = 0) => {
 const p = watch(await b.newPage({viewport: {width: w, height: h}}));
 // the same seed gives the same luck. It has to be there before the game is loaded, the game keeps Math.random from the start
 if (seed)
  await p.addInitScript(s => {
   const s0 = s;
   window.luck = () => (s = s0);
   Math.random = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
   };
  }, seed);
 p.setDefaultTimeout(WAIT);
 await p.goto('file://' + OUT + (process.env.GAME || 'game.html') + '#debug-still'); // GAME: another build that lies there, to compare
 await p.waitForFunction(() => window.rig, null, {timeout: WAIT});
 // and it begins with the game, not with the page: how many pictures the yard has drawn until then is a matter of the machine
 if (seed)
  await p.evaluate(() => {
   for (const k of ['join', 'start', 'trip']) {
    const f = rig[k];
    rig[k] = (...a) => {
     window.luck?.();
     window.luck = null;
     return f(...a);
    };
   }
  });
 return p;
};
/** runs a test: closes the browser, says how it went */
exports.run = async f => {
 let b;
 try {
  b = await exports.open();
  await f(b);
 } catch (e) {
  fail(e.message.slice(0, 600));
 }
 await b?.close();
 console.log(bad ? `RED: ${bad} wrong` : 'GREEN');
 process.exit(bad ? 1 : 0);
};
