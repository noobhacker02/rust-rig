// "Test this computer": draws the heaviest place with two players at each level and keeps the best one that stays fast.
// It counts the milliseconds one picture really takes. Pictures per second would say 60 on every good and every very good computer.
import {ren} from './look.js';
/** a picture has 16.7 ms at 60 per second. The rest is for thinking: people, cars, sound */
export const LIMIT = 12.5;
const WARM = 6, // the first pictures of a level build things and do not count
 MOST = 24,
 px = new Uint8Array(4);
let run = null;
/** set(q): switch to level q. say(q): it is being tested. done(result): {best, sharp, ms: {level: ms}} */
export function startBench(set, say, done) {
 run = {set, say, done, q: 0, ms: {}, n: 0, a: [], t: 0};
 set(0);
 say(0);
}
export const stopBench = () => (run = null);
/** once per screen frame. draw() draws one whole picture */
export function stepBench(draw) {
 if (!run) return;
 const r = run,
  gl = ren.getContext(),
  t0 = performance.now();
 let t = t0;
 // several pictures in one go: the screen only takes 60 per second, the graphics card may do a lot more
 do {
  draw();
  // reading one point back makes the graphics card finish first
  ren.setRenderTarget(null);
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  const n = performance.now();
  if (++r.n > WARM || (r.n > 2 && r.t > 2500)) r.a.push(n - t);
  r.t += n - t;
  t = n;
 } while (t - t0 < 50 && r.a.length < MOST);
 if (r.a.length < MOST && !(r.t > 3500 && r.a.length > 2)) return;
 const a = r.a.sort((x, y) => x - y),
  ms = a[Math.floor(a.length * 0.75)];
 r.ms[r.q] = ms;
 const ok = ms <= LIMIT;
 if (ok && r.q < 2) {
  Object.assign(r, {q: r.q + 1, n: 0, a: [], t: 0});
  r.set(r.q);
  r.say(r.q);
  return;
 }
 run = null;
 const best = ok ? r.q : Math.max(0, r.q - 1);
 // too slow even at the lowest level: fewer points too
 r.done({best, sharp: ok || r.q > 0 ? 100 : Math.max(50, Math.round((Math.sqrt(LIMIT / ms) * 100) / 5) * 5), ms: r.ms});
}
