// The compass over your head: which way you look, where the truck stands and where the others are.
// It never says where to go: that is what the map, the radio and your own eyes are for.
const PX = 2.3, // how wide one degree is
 W = 330,
 HALF = W / 2 - 13, // marks stop here, with a small arrow: turn that way
 LETTERS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
/** one whole turn as a picture that repeats: N lies on the seam and is drawn at both ends */
function tape() {
 let s = '';
 for (let a = 0; a <= 360; a += 15) {
  const x = (a * PX).toFixed(1),
   l = LETTERS[(a / 45) % 8];
  if (l) {
   const big = l.length === 1;
   s += `<text x='${x}' y='${big ? 19 : 18}' font-size='${big ? 18 : 13}' fill='${l === 'N' ? '#f0b64a' : big ? '#efe8d9' : '#c9c1b1'}'>${l}</text>`;
  } else s += `<path d='M${x} 8v8' stroke='#000' stroke-opacity='.55' stroke-width='4'/><path d='M${x} 8v8' stroke='#c9c1b1' stroke-width='1.6'/>`;
 }
 const w = 360 * PX;
 return (
  'url("data:image/svg+xml,' +
  encodeURIComponent(
   `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='26' viewBox='0 0 ${w} 26'><g font-family='system-ui,sans-serif' font-weight='700' text-anchor='middle' stroke='#000' stroke-opacity='.6' stroke-width='3.5' paint-order='stroke' stroke-linejoin='round'>${s}</g></svg>`
  ) +
  '")'
 );
}
const TRUCK =
 '<svg viewBox="0 0 22 13"><path d="M1 2.5h11.5v7H1zM13.5 4h4l3 3v2.500h-7z" fill="#efe8d9" stroke="#000" stroke-opacity=".6" stroke-width="1.6" paint-order="stroke"/><circle cx="5" cy="10" r="2.300" fill="#efe8d9" stroke="#000" stroke-width="1"/><circle cx="16.500" cy="10" r="2.300" fill="#efe8d9" stroke="#000" stroke-width="1"/></svg>';
let TAPE = '';
/** where a camera looks, in degrees: 0 is north (the road starts that way), 90 is east */
export const heading = cam => {
 const e = cam.matrixWorld.elements;
 return (Math.atan2(-e[8], e[10]) * 180) / Math.PI;
};
/** which way it is from the camera to a place */
export const bearing = (cam, x, z) => (Math.atan2(x - cam.position.x, cam.position.z - z) * 180) / Math.PI;
const turn = a => ((((a + 180) % 360) + 360) % 360) - 180;
/**
 * el: the strip in one picture; cam: the camera of that picture;
 * marks: [{k: 'truck' | 'one', x, z, c}], at most five
 */
export function drawCompass(el, cam, marks) {
 if (!el.firstChild) {
  // only the tape fades at its ends. A friend behind you stands there and has to be seen
  el.innerHTML = '<u></u><i></i>' + '<b hidden></b>'.repeat(5);
  el.firstChild.style.backgroundImage = TAPE ||= tape();
 }
 const h = heading(cam),
  at = Math.round((W / 2 - turn(h) * PX) * 2) / 2;
 if (el.at !== at) el.firstChild.style.backgroundPositionX = (el.at = at) + 'px';
 for (let i = 0; i < 5; i++) {
  const b = el.children[i + 2],
   m = marks[i];
  if (b.hidden !== !m) b.hidden = !m;
  if (!m) continue;
  const k = m.k + (m.c || '');
  if (b.k !== k) {
   b.k = k;
   b.far = undefined;
   b.innerHTML = m.k === 'truck' ? TRUCK : '';
   b.style.setProperty('--pc', m.c || '');
  }
  const d = turn(bearing(cam, m.x, m.z) - h) * PX,
   x = Math.round(Math.max(-HALF, Math.min(HALF, d)) * 2) / 2,
   far = d < -HALF ? 'far l' : d > HALF ? 'far r' : '';
  if (b.x !== x) b.style.transform = `translateX(${(b.x = x)}px)`;
  if (b.far !== far) b.className = m.k + ' ' + (b.far = far);
 }
}
