// What time it is out there. One whole round is 36 minutes: night 18, morning 3, day 12, evening 3.
// It runs while somebody plays. In the yard, in the menu and in a pause it stands still.
// Everything here is only read by the rest of the game: look.js makes the light of it, beat.js and story.js who is out.
import {G, sin, cos, PI, max, min, smooth, lerp} from './core.js';
export const NIGHT = 18,
 MORNING = 3,
 DAY = 12,
 EVENING = 3,
 ROUND = NIGHT + MORNING + DAY + EVENING;
/** what one can choose for the start: minutes since the night began */
export const TIMES = [
 ['Night', 9],
 ['Before sunrise', 17],
 ['Day', 22],
 ['Evening', 32.4]
];
const RAD = PI / 180,
 // where the moon stands, always
 MOON = [35, 42, -52],
 LONG = Math.hypot(...MOON);
/**
 * t: minutes since the night began; light: 0 at night, 1 by day; sun: how strong the sun is, moon: how strong the moon is (never both);
 * low: 1 while the sun is at the edge of the land, 0 high up; dir: where the light comes from; morning: 1 while the raiders set out;
 * dead and men: how many infected and how many raiders come, 1 is what it was when there was only night
 */
export const CLOCK = (G.clock = {t: 9, light: 0, sun: 0, moon: 1, low: 0, morning: 0, dead: 1, men: 1, dir: [...MOON], part: 'night', n: 0});
const RISE = NIGHT + 1,
 SET = ROUND - 1;
export function setClock(t) {
 CLOCK.t = ((t % ROUND) + ROUND) % ROUND;
 read();
}
export function stepClock(d) {
 const was = CLOCK.t;
 CLOCK.t = (CLOCK.t + d / 60) % ROUND;
 if (CLOCK.t < was) CLOCK.n++;
 read();
}
function read() {
 const t = CLOCK.t;
 CLOCK.part = t < NIGHT ? 'night' : t < NIGHT + MORNING ? 'morning' : t < ROUND - EVENING ? 'day' : 'evening';
 CLOCK.light = smooth(NIGHT, NIGHT + MORNING, t) - smooth(ROUND - EVENING, ROUND, t);
 CLOCK.morning = smooth(NIGHT + 0.5, NIGHT + 2, t) * (1 - smooth(NIGHT + MORNING + 3, NIGHT + MORNING + 5, t));
 // the infected own the night, the raiders set out with the sun
 CLOCK.dead = lerp(1.15, 0.4, CLOCK.light);
 CLOCK.men = lerp(0.8, 1.3, CLOCK.light) + 1.2 * CLOCK.morning;
 // the moon goes before the sun comes: one light does both, and it changes its place while it is out
 CLOCK.moon = 1 - smooth(NIGHT, RISE, t) + smooth(SET, ROUND, t);
 CLOCK.sun = smooth(RISE, RISE + 2, t) * (1 - smooth(SET - 2, SET, t));
 if (t < RISE || t > SET) {
  CLOCK.low = 0;
  for (let i = 0; i < 3; i++) CLOCK.dir[i] = MOON[i];
  return;
 }
 // a step every second, or the shadows crawl
 const u = (Math.floor(t * 60) / 60 - RISE) / (SET - RISE),
  up = sin(PI * max(0, min(1, u))) * 52,
  // from the north-east over the south to the north-west
  a = (68 + 224 * u) * RAD,
  e = max(up, 4.5) * RAD;
 CLOCK.low = 1 - smooth(6, 30, up);
 CLOCK.dir[0] = sin(a) * cos(e) * LONG;
 CLOCK.dir[1] = sin(e) * LONG;
 CLOCK.dir[2] = -cos(a) * cos(e) * LONG;
}
read();
