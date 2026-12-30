// Jobs in steps: what a player does at a thing, one visible step after the other, for as long as the button is down.
// The thing itself is the store. It knows how far it is (TR.fit, its health, its nuts), so letting go, being hit, or a friend who goes on with
// it need nothing of their own. Who may, where one stands and when the next step begins is here, for all jobs in one place. What a step changes
// is in the job (fitting.js, the wheel in players.js), how the hands do it too, drawn by hands.js.
import {V, G, hypot, min, abs, wrap, atan2, ease} from './core.js';
import {TR} from './truck.js';

/** Every job by its name. How to write one: team/notes/actions.md
 *  name            what a friend reads: "Player 2 is at the battery"
 *  steps(part)     the list: [{k: its name, T: seconds, did(p, J): what changes on the thing at its end, and the sound of it, mid: [[when, 0 to 1, what is
 *                  heard then]]}]
 *  can(p, part)    is there something to do for this one: the right thing in the hands, or free hands when it is already begun
 *  at(part)        its middle [x, y, z], stand(part, J) where one stands for it [x, z], all in the axes of the truck
 *  near(l, part)   may it be begun from there (l: the player in the axes of the truck)
 *  k, t(part)      the short name of the rules, and what is written
 *  eye, carry, pose  the picture: hands.js
 *  Instead of steps: next(J, p) and fits(J, p), for a thing that keeps its own count (the nuts of a wheel, the petrol in a tank), and tick(p, J, d) for what
 *  runs all through a step
 *  body(part)      whose axes all of this is in, when it is not the truck: a car. key(part): a name for the part, when it is a thing and not a word
 *  begin(p, J)     the first moment of it. also: the job that is done at the same thing, only one of the two at a time */
export const JOBS = {};
export const job = (name, o) => (JOBS[name] = o);
const v = new V.Vector3(),
 l = new V.Vector3();

let P = [];
/** players.js lends who there is */
export const lendPeople = a => (P = a);
const count = part => TR.fit[part] || 0;
/** what it belongs to: the truck, or the car whose tank it is */
const own = (D, part) => D.body?.(part) || TR;
/** what comes next there */
function next(D, J, p) {
 if (D.next) return D.next(J, p);
 const L = D.steps(J.part),
  n = count(J.part),
  s = L[n];
 return Object.assign(J, {n, k: s.k, T: s.T, did: s.did, mid: s.mid, last: n === L.length - 1});
}
const fits = (D, J, p) => (D.fits ? D.fits(J, p) : J.n === count(J.part));
/** seconds from here to the end */
const left = (D, part) =>
 D.steps(part)
  .slice(count(part))
  .reduce((a, s) => a + s.T, 0);

/** every step of the rules while the button is down */
export function goOn(p, c, d) {
 const D = JOBS[c.job],
  B = own(D, c.part),
  old = p.wj;
 // the same step goes on only when nothing came between: knocked over, grabbed, let go, a new trip, or somebody else did it meanwhile
 const J =
  old?.job === c.job && old.part === c.part && G.t - old.now < 0.2 && G.t >= old.now && fits(D, old, p)
   ? old
   : (p.wj = next(D, {job: c.job, part: c.part, t: 0, first: true}, p));
 if (J !== old) D.begin?.(p, J);
 J.now = G.t;
 // whoever does it stands where one gets at it
 const [x, z] = D.stand(c.part, J),
  [ax, , az] = D.at(c.part, J);
 B.toWorld(v.set(x, 0, z), v);
 const dx = v.x - p.x,
  dz = v.z - p.z,
  far = hypot(dx, dz) || 1,
  k = min(far, (far > 0.6 ? 2.6 : 1.9) * d) / far;
 p.x += dx * k;
 p.z += dz * k;
 if (p.hold < 0.45 || far > 0.6) {
  B.toWorld(v.set(ax, 0, az), v);
  p.yaw += wrap(atan2(p.x - v.x, p.z - v.z) - p.yaw) * ease(11, d);
 }
 p.show = 0;
 // nobody does it with arms two metres long: first they get there
 if (far > (D.reach || 0.6) && far < (J.off ?? 99) - 1e-3) {
  J.off = far;
  return;
 }
 // what is heard in the middle of a step, in that very moment
 for (const [u, f] of J.mid || []) if (J.t < u * J.T && J.t + d >= u * J.T) f(p, J);
 J.t += d;
 // what goes on all through it: petrol runs
 D.tick?.(p, J, d);
 while (J.t >= J.T - 1e-9) {
  J.t -= J.T;
  const end = D.did ? D.did(p, J) : (J.did(p, J), J.last);
  if (!D.did) {
   J.first = false;
   if (J.last) delete TR.fit[J.part];
   else TR.fit[J.part] = J.n + 1;
  }
  if (end) {
   p.wj = null;
   p.hold = 0;
   p.lock = true;
   return;
  }
  next(D, J, p);
 }
}
/** the same questions for every job. Gives what the list of things to do wants, or nothing */
export function offer(p, name, part, run) {
 const D = JOBS[name],
  B = own(D, part);
 // not at a truck that rolls: somebody may drive off in the middle of it
 if ((B === TR && TR.ghost) || abs(B.spd) > 0.6 || !D.can(p, part)) return null;
 // nor at one that lies on its side or its roof
 if ((B.mat || B.g.matrixWorld).elements[5] < 0.7) return null;
 B.toLocal(l.set(p.x, B.p.y, p.z), l);
 if (!D.near(l, part, run)) return null;
 // (also: another job at the very same thing. Nobody pours into a tank somebody else siphons)
 const o = P.find(o => o !== p && o.on && (o.wj?.job === name || (D.also && o.wj?.job === D.also)) && o.wj.part === part && G.t - o.wj.now < 0.2);
 if (o) return {k: 'nn', t: `Player ${o.i + 1} is at ${D.name}`, soft: 1};
 D.ready?.(part, p);
 const [x, y, z] = D.at(part);
 return {
  k: typeof D.k === 'function' ? D.k(part) : D.k,
  // the same job to the end, or it would start again when the thing is out of the hands
  key: name + (D.key ? D.key(part) : part),
  job: name,
  part,
  at: B.toWorld(new V.Vector3(x, y, z), new V.Vector3()),
  t: 'Hold {use}: ' + D.t(part, p),
  h: D.h ? D.h(part, p) : left(D, part),
  go: goOn
 };
}
/** what somebody is at goes before everything else that lies about there */
export const running = p => (p.wj && p.q?.use ? offer(p, p.wj.job, p.wj.part, true) : null);
/** what was carried here is on the truck now */
export function usedUp(p) {
 const c = p.carry;
 if (!c) return;
 p.carry = c.by = null;
 c.gone = true;
 c.g.visible = false;
}
