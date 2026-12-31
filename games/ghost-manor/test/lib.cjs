// Opens the game in a browser without a screen and stops the clock: GM.tick() is one step of 1/60 s.
const {chromium} = require('playwright'), path = require('path'), fs = require('fs'), {execFileSync} = require('child_process');
const OUT = (exports.OUT = path.join(__dirname, 'out') + path.sep); fs.mkdirSync(OUT, {recursive: true});
let bad = 0; exports.fail = t => (bad++, console.log('FAIL ' + t)); exports.ok = (c, t) => (c ? console.log('ok   ' + t) : exports.fail(t));
exports.open = async (w = 640, h = 360) => {
 execFileSync('node', ['build.mjs', OUT + (process.env.PAGE || 'game.html')], {cwd: path.join(__dirname, '..'), stdio: ['ignore', 'ignore', 'inherit']});
 const b = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']}), p = await b.newPage({viewport: {width: w, height: h}});
 p.on('pageerror', e => exports.fail(String(e.stack).slice(0, 600))); p.on('console', m => m.type() === 'error' && exports.fail(m.text().slice(0, 900)));
 await p.goto('file://' + OUT + (process.env.PAGE || 'game.html')); await p.waitForFunction(() => window.GM?.S.open === 'menu', null, {timeout: 120000}); await p.evaluate(() => ((GM.S.manual = true), (GM.G.fast = true), GM.S.back.hide(GM.cam())));
 return {b, p, end: async () => { await b.close(); console.log(bad ? bad + ' wrong' : 'all right'); process.exit(bad ? 1 : 0); }};
};
