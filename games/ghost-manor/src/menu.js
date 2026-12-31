// The menu: the logo, the buttons, the panels, and the group that poses in the hall behind them.
import * as W from './world.js';
import {SPAWN, HOUSE, ROOMS} from './mapdata.js';
import {MODES} from './config.js';
import {KINDS} from './props.js';
import {makeRig, setLook, pose, handsOn, gasp, ACTS, strideOf} from './rig.js';
import * as gun from './guns.js';
import {play, ear, start as soundOn} from './sound.js';
const {T, R} = W, $ = i => document.getElementById(i), V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), {sin, cos, PI, min, max, abs} = Math;
// ---- our own letters: [width, outline], 100 high. A bit crooked, as if somebody had cut them out in the dark
const ABC = {
 G: [78, 'M73 27C66 8 48-2 31 4C9 12-1 34 2 59C5 87 26 103 49 99C61 97 71 90 77 80L75 46L42 48L43 66L53 65L53 74C46 80 34 78 30 66C25 50 27 31 38 27C45 24 51 29 53 38Z'],
 H: [77, 'M2 4L28 0L27 38L50 36L49 2L76 5L72 98L47 100L49 60L27 62L30 97L6 100Z'],
 S: [64, 'M61 25C56 6 36-3 20 4C3 11-1 30 7 44C14 55 28 57 36 63C42 68 40 77 32 78C25 79 22 73 21 66L0 72C2 90 16 102 34 99C54 97 66 82 62 64C59 50 46 46 34 40C26 36 25 27 32 25C37 23 40 27 42 32Z'],
 T: [71, 'M0 4L71 0L69 26L48 25L46 98L21 100L24 27L1 30Z'],
 M: [94, 'M4 100L8 2L32 0L47 42L62 1L86 3L92 97L67 100L65 50L53 82L41 82L29 50L28 98Z'],
 A: [80, 'M0 99L24 1L54 0L80 97L54 100L50 82L29 83L25 100ZM33 62L47 61L39 28Z'],
 N: [77, 'M4 100L3 3L27 0L51 50L50 2L74 0L75 98L51 100L27 52L28 98Z'],
 R: [76, 'M4 99L3 3C30-3 66-4 68 28C69 44 62 52 54 56L77 96L50 101L33 64L28 64L29 98ZM28 24L29 43C38 43 43 40 43 33C43 25 36 23 28 24Z'],
 P: [68, 'M4 99L3 3C34-4 68-2 68 32C68 60 48 68 29 67L30 98ZM28 25L29 46C38 46 43 43 43 35C43 26 36 24 28 25Z'],
 L: [58, 'M3 2L29 0L28 73L58 71L57 98L4 100Z'],
 Y: [77, 'M0 3L27 0L39 32L51 1L77 3L51 60L50 99L25 100L26 60Z'],
 O: [76, 'M38 0C62 0 76 22 75 50C74 80 60 100 37 100C13 100 0 78 1 49C2 20 16 0 38 0ZM38 26C29 26 26 37 26 50C26 64 30 74 38 74C46 74 50 64 50 50C50 36 47 26 38 26Z']
};
const TURN = [-4, 2, 0, 3, -2, 4, -3, 2, -1], LIFT = [3, -3, 0, 2, -4, 1, -2, 3, 0];
/** a word made of our letters, as pieces of SVG: [all outlines, width] */
const word = (w, gap = 6, wild = 1) => { let x = 0; const o = [...w].map((c, i) => { if (c === ' ') { x += 30; return ''; } const [b, d] = ABC[c], s = `<path class="c${i}" transform="translate(${x} ${LIFT[i % 9] * wild}) rotate(${TURN[i % 9] * wild} ${b / 2} 50)" fill-rule="evenodd" d="${d}"/>`; x += b + gap; return s; }); return [o, x - gap]; };
/** a label for a button, all in our letters */
const label = (w, cls = '') => { const [l, b] = word(w, 7, 0.6); return `<svg class="lbl ${cls}" viewBox="-4 -8 ${b + 8} 116" aria-hidden="true"><g>${l.join('')}</g></svg>`; };
const hiderHead = (x = 0, y = 0, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path fill="#36c852" d="M38 2C62 1 75 22 75 50C75 80 61 99 38 99C14 99 1 80 1 50C1 22 14 2 38 2Z"/><path fill="#1d8f39" d="M75 50C75 80 61 99 38 99C20 99 8 88 4 71C16 88 58 92 75 50Z"/><ellipse cx="23" cy="45" rx="13" ry="17" fill="#fff"/><ellipse cx="53" cy="45" rx="13" ry="17" fill="#fff"/><g class="look"><ellipse cx="25" cy="48" rx="6" ry="9"/><ellipse cx="51" cy="48" rx="6" ry="9"/><circle cx="27" cy="44" r="2.4" fill="#fff"/><circle cx="53" cy="44" r="2.4" fill="#fff"/></g><path d="M24 70Q38 84 53 69" fill="none" stroke="#0a2a10" stroke-width="5" stroke-linecap="round"/></g>`;
const robotHead = (x = 0, y = 0, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><circle cx="38" cy="50" r="37" fill="#eaa92c"/><path fill="#a86b14" d="M75 50A37 37 0 0 1 3 62C18 84 60 82 75 50Z"/><circle cx="38" cy="45" r="25" fill="#1a0d08"/><circle cx="38" cy="45" r="25" fill="none" stroke="#fff0b8" stroke-width="3" opacity=".55"/><g class="look"><circle cx="38" cy="45" r="14" fill="#ff2a12"/><circle cx="38" cy="45" r="7" fill="#ffd0a0"/></g><path fill="#24140c" d="M38 74C30 66 20 68 14 75C9 80 3 78 1 71C2 88 16 92 26 89C32 88 36 84 38 81C40 84 44 88 50 89C60 92 74 88 75 71C73 78 67 80 62 75C56 68 46 66 38 74Z"/></g>`;
const logo = (id = 'lg') => {
 const [a, wa] = word('GHOST', 5), [b, wb] = word('MANOR', 5), k = wa / wb, hole = (l, i) => l.filter((_, j) => j !== i).join('');
 // the O of GHOST is a hider with a hat, the S has gone see-through, the O of MANOR is the eye of the robot
 const oa = 78 + 77 + 10, ob = 94 + 80 + 77 + 15, up = `${hole(a, 3)}<circle cx="${oa + 38}" cy="50" r="42"/>`, down = `${b.filter((_, i) => i !== 3).join('')}<circle cx="${ob + 38}" cy="50" r="40"/>`;
 const line = (y, s, f, extra) => `<g transform="translate(0 ${y}) scale(${s})"><g class="ex" transform="translate(0 9)">${f}</g><g class="ol">${f}</g>${extra}</g>`;
 const letters = (l, not) => l.filter((_, i) => !not.includes(i)).join('');
 return `<svg class="logo" viewBox="-14 -40 ${wa + 28} ${108 * (1 + k) + 60}" role="img" aria-label="Ghost Manor"><defs><linearGradient id="${id}1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe9"/><stop offset=".52" stop-color="#ffe6ad"/><stop offset=".53" stop-color="#f3bf5b"/><stop offset="1" stop-color="#e08d2a"/></linearGradient><linearGradient id="${id}2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6a4a"/><stop offset=".52" stop-color="#e2321f"/><stop offset=".53" stop-color="#b91d14"/><stop offset="1" stop-color="#8c100d"/></linearGradient></defs>
 ${line(116, k, down, `<g fill="url(#${id}2)">${letters(b, [3])}</g>${robotHead(ob, 0)}`)}
 ${line(0, 1, up, `<g fill="url(#${id}1)">${letters(a, [2, 3])}</g><g class="ghosty">${a[3]}</g>${hiderHead(oa, 0)}<g transform="translate(${oa + 34} -2) rotate(-13)"><path fill="#160807" stroke="#160807" stroke-width="9" stroke-linejoin="round" d="M-38 8C-20 14 22 14 40 6L22 2L24-32L-24-30L-20 4Z"/><path fill="#3b2f49" d="M-38 8C-20 14 22 14 40 6L22 2L24-32L-24-30L-20 4Z"/><path fill="#e2321f" d="M-21-6L23-8L22 2L-20 4Z"/></g>`)}
 </svg>`;
};
// ---- pictures on the doors
const heads = (h, r) => { const n = h + r, w = n > 4 ? 4 : n, k = n > 4 ? 0.42 : 0.58, g = n > 4 ? 34 : 46, rows = Math.ceil(n / w), l = []; for (let i = 0; i < n; i++) { const x = (i % w) * g, y = ((i / w) | 0) * 42; l.push(i < h ? hiderHead(x, y, k) : robotHead(x, y, k)); } return `<svg class="pic" viewBox="-2 -2 ${(w - 1) * g + 76 * k + 4} ${(rows - 1) * 42 + 100 * k + 4}" aria-hidden="true">${l.join('')}</svg>`; };
const TOYS = '<svg class="pic toys" viewBox="0 0 150 92" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"><path d="M70 14l-9-10M62 27L48 22M64 42l-13 5"/></g><g transform="rotate(24 108 44)" fill="#7c3a1c" stroke="#2a0f06" stroke-width="3.5" stroke-linejoin="round"><path d="M88 2h9v80h-9zM122 46h9v36h-9zM86 42h47v10H86z"/><path fill="#c9352a" d="M92 34h36v9H92z"/><path d="M88 8h9v7h-9z"/></g><g stroke="#2a0f06" stroke-width="3.5" stroke-linejoin="round"><path fill="#7c3a1c" d="M2 84L8 66L24 58L30 68L18 74L14 90Z"/><path fill="#aab3bb" d="M22 57L56 42L60 51L28 68Z"/><path fill="#e0a63a" d="M56 40l5-2 5 13-5 2z"/></g></svg>';
const KEYS = [['W A S D', 'Walk'], ['Shift', 'Run (loud!)'], ['C', 'Sneak (silent)'], ['Space', 'Jump'], ['Mouse', 'Look around'], ['Click', 'Shoot'], ['Right click', 'Aim'], ['R', 'Reload'], ['1 2 3 4', 'Change gun, or the wheel'], ['F', 'Push (robots only from behind)'], ['E at a switch', 'Light on or off'], ['E', 'Hold: do a job'], ['M', 'Map with all jobs'], ['L', 'Light: High, Medium, Low'], ['P', 'Physics sliders'], ['V', 'See hiders (physics room)'], ['O', 'Show speed'], ['Esc', 'Pause']];
const DOORS = {quick: ['Quick round', '2 minutes', () => heads(MODES.quick.players - MODES.quick.hunters, MODES.quick.hunters)], full: ['Full round', '4 minutes', () => heads(MODES.full.players - MODES.full.hunters, MODES.full.hunters)], test: ['Physics room', 'No clock', () => TOYS]};
const clock = m => (MODES[m].time ? `${MODES[m].time / 60} minutes` : 'No clock'), who = m => (m === 'test' ? 'Just try things' : `${MODES[m].players} players, ${MODES[m].hunters} robot${MODES[m].hunters > 1 ? 's' : ''}`);
/** builds the whole menu. S: the state of the game. go: starts a round, back: goes on, leave: out of the round */
export const makeMenu = (S, {go, back, leave}) => {
 S.pick ||= 'quick'; S.role ||= ''; S.house ||= 'old';
 try { const k = JSON.parse(localStorage.getItem('ghost-manor') || '{}'); if (k.vol >= 0) ear.vol = min(1, k.vol); if (k.sens > 0) S.sens = min(3, k.sens); if (k.fov >= 60) S.fov = min(110, k.fov); if ('ears' in k) S.ears = !!k.ears; } catch { /* private window */ }
 const keep = () => { try { localStorage.setItem('ghost-manor', JSON.stringify({vol: ear.vol, sens: S.sens, ears: S.ears, fov: S.fov})); } catch { /* same */ } };
 const el = $('menu'), choice = (id, name, l, key) => `<div class="pick" id="${id}" role="group" aria-label="${name}"><span>${name}</span><div>${l.map(([k, n]) => `<button data-${key}="${k}">${n}</button>`).join('')}</div></div>`;
 el.innerHTML = `<div class="m-top">${logo()}</div>
 <div class="m-tools"><button data-p="keys"><svg viewBox="0 0 24 18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" d="M2 2h20v14H2z"/><path stroke="currentColor" stroke-width="2.4" d="M5 6h2M9 6h2M13 6h2M17 6h2M7 12h10"/></svg>Controls</button><button data-p="set"><svg viewBox="0 0 24 18" aria-hidden="true"><path stroke="currentColor" stroke-width="2" d="M1 5h22M1 13h22"/><circle cx="8" cy="5" r="3.6" fill="currentColor"/><circle cx="16" cy="13" r="3.6" fill="currentColor"/></svg>Settings</button></div>
 <div class="m-main"><div id="modes" role="group" aria-label="Which game">${Object.entries(DOORS).map(([k, [n, , pic]]) => `<button data-m="${k}">${pic()}<b>${n}</b><span>${who(k)}</span><i>${clock(k)}</i></button>`).join('')}</div>
 <div class="picks">${choice('roles', 'Play as', [['', 'Surprise me'], ['Hider', 'Hider'], ['Hunter', 'Robot']], 'r')}${choice('house', 'House', [['old', 'Old mansion'], ['new', 'New every round'], ['nr', 'By number']], 'h').replace('</div></div>', '<label id="nrl"><input id="nr" type="number" inputmode="numeric" min="1" max="999999" aria-label="House number"></label></div></div>')}</div>
 <button id="play" class="big" aria-label="Play">${label('PLAY')}</button></div>
 <div class="m-pause"><p>Paused</p><button class="big" data-m="back" aria-label="Go on">${label('GO ON')}</button><button id="leave" class="plank">Leave round</button></div>
 <div class="m-panel" id="p-keys" role="dialog" aria-label="Controls" hidden><div class="paper"><h2>Controls</h2><dl>${KEYS.map(([a, b]) => `<div><dt>${(/^(W A S D|1 2 3 4)$/.test(a) ? a.split(' ') : [a]).map(k => `<kbd>${k}</kbd>`).join('')}</dt><dd>${b}</dd></div>`).join('')}</dl><button class="plank" data-p="">Close</button></div></div>
 <div class="m-panel" id="p-set" role="dialog" aria-label="Settings" hidden><div class="paper"><h2>Settings</h2><label>Sound<output id="o-vol"></output><input id="s-vol" type="range" min="0" max="1" step="0.05"></label><label>Mouse speed<output id="o-sens"></output><input id="s-sens" type="range" min="0.2" max="3" step="0.1"></label><label>Field of view<output id="o-fov"></output><input id="s-fov" type="range" min="60" max="110" step="5"></label><button id="s-ears" class="tick"><i></i>Rings show where a sound comes from</button><p>Picture sharpness is automatic. Now: <b id="o-res"></b></p><button class="plank" data-p="">Close</button></div></div>`;
 const open = () => el.querySelector('.m-panel:not([hidden])'); let from = null, stop = 0;
 const panel = k => { const was = open(); for (const p of el.querySelectorAll('.m-panel')) p.hidden = p.id !== 'p-' + k; if (k) { from = document.activeElement; open().querySelector('.plank').focus({preventScroll: true}); } else if (was) (from?.isConnected ? from : $('play')).focus({preventScroll: true}); };
 /** writes down what is chosen */
 const refresh = () => {
  el.classList.toggle('paused', S.open === 'pause');
  const on = (q, f) => el.querySelectorAll(q).forEach(b => b.setAttribute('aria-pressed', f(b)));
  on('#modes button', b => b.dataset.m === S.pick); on('#roles button', b => b.dataset.r === S.role); on('#house button', b => b.dataset.h === S.house);
  $('nrl').hidden = S.house !== 'nr'; if (document.activeElement !== $('nr')) $('nr').value = S.nr || HOUSE.seed || 1; $('house').classList.toggle('nr', S.house === 'nr');
  $('s-vol').value = ear.vol; $('o-vol').textContent = Math.round(ear.vol * 100) + '%'; $('s-sens').value = S.sens; $('o-sens').textContent = (+S.sens).toFixed(1); $('s-fov').value = S.fov || 75; $('o-fov').textContent = (S.fov || 75) + '°'; $('s-ears').setAttribute('aria-pressed', !!S.ears); $('o-res').textContent = Math.round(S.res * 100) + '%';
 };
 /** when the menu comes up */
 const show = () => { stop = performance.now(); panel(''); refresh(); (S.open === 'pause' ? el.querySelector('[data-m=back]') : $('play')).focus({preventScroll: true}); };
 const start = () => {
  if (el.classList.contains('busy')) return; play('lever', null, 0.6);
  if (S.house === 'old' ? HOUSE.seed === 0 : S.house === 'nr' && HOUSE.seed === (S.nr || 1)) return go(S.pick);
  // a new house takes a moment: say so first
  el.classList.add('busy'); setTimeout(() => { try { go(S.pick); } finally { el.classList.remove('busy'); } }, 40);
 };
 el.addEventListener('pointerdown', () => { soundOn(); el.classList.remove('keys'); });
 el.addEventListener('click', e => {
  if (e.target.classList.contains('m-panel')) return panel(''); const b = e.target.closest('button'); if (!b) return; soundOn(); const d = b.dataset;
  if (b.id === 'play') return start(); if (d.m === 'back') { play('lever', null, 0.6); return back(); }
  play('click', null, 0.8);
  if (b.id === 'leave') return leave(); if ('p' in d) return panel(d.p);
  if (d.m) S.pick = d.m; if ('r' in d) S.role = d.r; if (d.h) S.house = d.h; if (b.id === 's-ears') { S.ears = !S.ears; keep(); }
  if (d.h === 'nr') S.nr ||= HOUSE.seed || 1; refresh(); if (d.h === 'nr') $('nr').select();
 });
 el.addEventListener('dblclick', e => { if (e.target.closest('#modes button')) start(); });
 el.addEventListener('pointerover', e => { const b = e.target.closest('button'); if (b && b !== el.over) play('tick', null, 0.35, 80, 1.3); el.over = b; });
 el.addEventListener('input', e => { const v = +e.target.value; if (e.target.id === 'nr') S.nr = max(1, min(999999, v | 0)); if (e.target.id === 's-vol') ear.vol = v; if (e.target.id === 's-sens') S.sens = v; if (e.target.id === 's-fov') S.fov = v; if (/^s-/.test(e.target.id)) { keep(); refresh(); } });
 el.addEventListener('change', e => { if (e.target.id === 's-vol') play('click', null, 0.8); if (e.target.id === 'nr') e.target.value = S.nr || 1; });
 addEventListener('keydown', e => {
  if (el.hidden || !/^(menu|pause)$/.test(S.open)) return; soundOn(); if (e.code !== 'Escape') el.classList.add('keys');
  if (e.code === 'Escape') { if (open()) panel(''); else if (S.open === 'pause' && performance.now() - stop > 300) back(); return; }
  const at = document.activeElement, box = open() || el;
  if (e.code === 'Enter' && at.id === 'nr') return start(); if (e.code === 'Enter' && !box.contains(at)) { e.preventDefault(); return S.open === 'pause' ? back() : start(); }
  if (e.code === 'Tab' && open()) { const l = [...box.querySelectorAll('button,input')], i = l.indexOf(at), n = l[(i + (e.shiftKey ? -1 : 1) + l.length) % l.length]; e.preventDefault(); return n.focus(); }
  const [dx, dy] = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[e.code] || []; if (dx === undefined || (at.type === 'range' && dx) || (at.type === 'number' && dy)) return;
  // the nearest button that way
  e.preventDefault(); const mid = q => { const r = q.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r]; }, [x, y, r0] = mid(box.contains(at) ? at : $('play')); let best = null, far = 1e9;
  for (const q of box.querySelectorAll('button,input')) { const [X, Y, r] = mid(q); if (q === at || !r.width || (!open() && q.closest('.m-panel'))) continue; const go2 = (X - x) * dx + (Y - y) * dy, off = dx ? max(0, r.top - r0.bottom, r0.top - r.bottom) * 8 + abs(Y - y) * 0.2 : max(0, r.left - r0.right, r0.left - r.right) + abs(X - x) * 0.2; if (go2 < 4 || (dx && off > 400)) continue; const f = go2 + off * 2.5; if (f < far) { far = f; best = q; } }
  if (best) { best.focus({preventScroll: true}); play('tick', null, 0.35, 80, 1.3); }
 });
 // the eyes in the logo follow the mouse
 addEventListener('pointermove', e => { if (el.hidden) return; mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; for (const g of el.querySelectorAll('.logo .look')) { const r = g.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, d = Math.hypot(x, y) || 1, k = min(1, d / 160) * 5.5; g.style.transform = `translate(${(x / d) * k}px,${(y / d) * k}px)`; } });
 S.back = scene; refresh(); return {refresh, show, scene};
};
export const logoTo = e => { e.innerHTML = logo('ll'); };
// ---- the group in the hall
const mouse = {x: 0, y: 0}, mx = {x: 0, y: 0};
let cast = null, on = false, t = 0, spot = null, built = null, lent = [];
const mat = () => new T.MeshStandardMaterial({vertexColors: true, roughness: 0.5});
const people = () => {
 const M = mat(), thing = k => { const m = W.makeMesh(KINDS[k], M); W.scene.add(m); return m; };
 const c = {robot: makeRig(0, 0), top: makeRig(0, 0), party: makeRig(0, 1), plant: makeRig(0, 3), wizard: makeRig(0, 4), sneak: makeRig(0, 2)};
 c.gun = gun.gunMesh('shotgun'); c.robot.root.add(c.gun); c.pot = thing('plant'); c.box = thing('box'); { const e = new T.Mesh(new T.SphereGeometry(0.128, 20, 14).scale(1, 1, 0.45), new T.MeshBasicMaterial({color: 0xff2a10})), i = new T.Mesh(new T.SphereGeometry(0.05, 14, 10).scale(1, 1, 0.5), new T.MeshBasicMaterial({color: 0xffd9a0})); e.position.set(0, 0.37, -0.495); i.position.z = -0.045; e.add(i); c.robot.bones.head.add(e); } // so near, the eye has to be red
 c.all = [c.pot, c.box, ...['robot', 'top', 'party', 'plant', 'wizard', 'sneak'].map(k => c[k].root)];
 setLook(c.robot, 'robot'); for (const k of ['top', 'party', 'plant', 'wizard']) setLook(c[k], 'green'); setLook(c.sneak, 'glass', 1, true, 0.3); gasp(c.wizard, true); return c;
};
/** a free place in the hall with a long view behind it: middle of the group, and the way from there to the camera */
const FAR = 14;
const find = () => {
 const h = ROOMS.hall, m = V(); for (const p of SPAWN.Hunter) m.add(V(...p)); m.multiplyScalar(1 / SPAWN.Hunter.length); let best = null;
 const free = (x, y, z, a, b, c) => !W.world.intersectionWithShape({x, y, z}, {x: 0, y: 0, z: 0, w: 1}, new R.Cuboid(a, b, c), undefined, W.Q.move);
 for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) for (let s = -26; s <= 14; s += 2) for (const o of [0, -4, 4]) {
  const c = V(m.x + dx * s + dz * o, 0, m.z + dz * s + dx * o); if (c.x < h[0] + 4 || c.x > h[2] - 4 || c.z < h[1] + 4 || c.z > h[3] - 4) continue;
  const side = dx ? [3, 5.2] : [5.2, 3]; if (!free(c.x, 3.6, c.z, side[0], 3, side[1])) continue;
  const up = c.clone().setY(3.4), room = min(FAR + 1, W.cast(up, V(dx, 0, dz), 40, W.Q.move)?.timeOfImpact ?? 40), deep = min(46, W.cast(up.setY(8), V(-dx, 0, -dz), 60, W.Q.solid)?.timeOfImpact ?? 60); if (room < 7) continue;
  const v = room * 3 + deep * 0.7 - abs(o) * 0.4 - abs(s) * 0.05; if (!best || v > best.v) best = {v, c, d: V(dx, 0, dz), far: min(FAR, room - 1)};
 }
 return best || {c: m, d: V(0, 0, 1), far: 9};
};
/** lamps of other rooms are lent for the menu: a new lamp would make every surface be made again */
const light = () => {
 const {c, d} = spot, r = V(d.z, 0, -d.x), at = (x, y, z) => c.clone().addScaledVector(r, x).addScaledVector(d, z).setY(y);
 const want = [[at(-7.5, 10.5, 9.5), at(0.4, 3, 0), 0xffd29a, 400, 0.62], [at(6.5, 9, -9), at(0, 4, 0), 0x78a8ff, 1100, 0.8], [at(9, 4.5, 9), at(0.5, 3.4, 0), 0xff8a4c, 260, 0.7], [at(-8, 7.5, -8), at(0, 4, -1), 0x86a8ff, 600, 0.8]];
 const h = ROOMS.hall, away = W.lights.filter(l => !l.on && !l.flick && !(l.p[0] > h[0] && l.p[0] < h[2] && l.p[2] > h[1] && l.p[2] < h[3]));
 want.forEach(([p, to, k, i, a], n) => { const l = away[n]?.light; if (!l) return; lent.push({l, p: l.position.clone(), to: l.target.position.clone(), k: l.color.getHex(), i: l.intensity, a: l.angle, f: l.distance, o: l.penumbra}); l.position.copy(p); l.target.position.copy(to); l.color.setHex(k); l.intensity = i; l.angle = a; l.distance = 40; l.penumbra = 0.7; l.shadow.needsUpdate = true; });
};
const hide = cam => { if (!on) return; on = false; for (const o of cast.all) o.visible = false; for (const q of lent) { q.l.position.copy(q.p); q.l.target.position.copy(q.to); q.l.color.setHex(q.k); q.l.intensity = q.i; q.l.angle = q.a; q.l.distance = q.f; q.l.penumbra = q.o; q.l.shadow.needsUpdate = true; } lent = []; if (cam) { cam.clearViewOffset(); cam.fov = 75; cam.updateProjectionMatrix(); } };
const NONE = {speed: 0, fx: 0, fz: -1, phase: 0, duck: 0, air: 0, gun: 0, pitch: 0, pull: 0, kick: 0};
/** poses everybody. t: seconds in the menu */
const act = () => {
 const {c, d} = spot, face = Math.atan2(-d.x, -d.z), put = (o, x, y, z, turn = 0) => { const cs = cos(face), sn = sin(face); /* x: to the right in the picture, z: to the camera */ o.position.set(c.x - x * cs - z * sn, y + 0.02, c.z + x * sn - z * cs); o.rotation.set(0, face + turn, 0, 'YXZ'); };
 const q = cast, b = k => q[k].bones, body = (k, x, z, turn, o = {}, y = 0) => { put(q[k].root, x, y, z, turn); pose(q[k], {...NONE, ...o}, t + x); };
 // the robot: gun across the chest, looks left and right with one red eye
 { const n = (t * 0.45) % 4, look = n < 1.2 ? 0.42 : n < 2.4 ? -0.42 : -0.12; q.turn = (q.turn || 0) + (look - (q.turn || 0)) * 0.12; body('robot', 0.4, 0.4, 0.12); const B = b('robot'); B.chest.rotation.y += q.turn * 0.18; B.head.rotation.set(0.06, q.turn - 0.1, sin(t * 0.9) * 0.05); B.legR.rotation.z = 0.14; B.legL.rotation.z = -0.14; q.gun.position.set(0.28, 3.55 + sin(t * 1.7) * 0.02, -0.92); q.gun.rotation.set(0.62, 0.95, 0, 'YXZ'); handsOn(q.robot, q.gun, gun.LOOKS.shotgun.grip, gun.LOOKS.shotgun.fore); }
 // on a box behind it: gives it rabbit ears
 { put(q.box, -1.5, 0, -1.6, 0.3); q.box.scale.setScalar(0.7); body('top', -1.45, -1.5, -0.1, {}, 1.68); const B = b('top'), w = sin(t * 6) * 0.08; B.armL.rotation.set(0.1, 0, -2.3 + w * 0.6); B.foreL.rotation.x = 0.12; B.handL.rotation.z = -0.5 + w * 2; B.armR.rotation.set(0.2, 0, 0.9); B.foreR.rotation.x = 1.7; B.head.rotation.set(-0.12, 0.1, 0.16 + w * 0.5); B.chest.rotation.z = 0.12; }
 // dances in front, nobody asked
 body('party', -3.4, -0.3, 0.25, {}); ACTS.party(b('party'), t * 0.8, {i: 1}, q.party); b('party').armR.rotation.x -= 0.6; b('party').armL.rotation.x -= 0.6;
 // sits behind a plant and thinks nobody can see it
 { const up = max(0, sin(t * 0.8)) ** 4; body('plant', 3.25, 1.1, -0.35, {duck: 1 - up * 0.16}); const B = b('plant'); B.armR.rotation.set(1.05, 0, -0.18); B.armL.rotation.set(1.05, 0, 0.18); B.foreR.rotation.x = B.foreL.rotation.x = 0.55; B.head.rotation.set(0.35, sin(t * 0.8 + 1) * 0.25, 0.1); put(q.pot, 3, 0.55 + up * 0.1, 2.5, 0.6); }
 // has seen the gun
 { body('wizard', 2.75, -1.5, 0.25); ACTS.scared(b('wizard'), t, {i: 1}); b('wizard').head.rotation.y += 0.35; }
 // see-through, on tiptoe behind everybody
 { const L = 15, s = (t * 1.5) % (2 * L), go = s < L ? 1 : -1, x = go > 0 ? s - 7 : 2 * L - s - 7, v = 3; body('sneak', x, -3.6, -go * PI / 2, {speed: v, phase: ((t * 1.5) / strideOf(v)) % 1, duck: 0.35}); const B = b('sneak'), w = sin(t * 3) * 0.15; B.armR.rotation.set(1.3 + w, 0, 0.1); B.foreR.rotation.x = 1.3; B.handR.rotation.x = -0.9; B.armL.rotation.set(1.3 - w, 0, -0.1); B.foreL.rotation.x = 1.3; B.handL.rotation.x = -0.9; B.head.rotation.y = -go * 0.9 * max(0, sin(t * 0.9)); }
 for (const k of ['top', 'party', 'plant', 'wizard', 'robot']) { const w = sin(t * 2.2 + q[k].root.id) * 0.008; q[k].root.scale.set(1 - w, 1 + w, 1 - w); }
 q.robot.root.scale.multiplyScalar(1.22);
};
/** where on the screen the group may stand: the part that the buttons leave free */
let area = {x: 0.7, y: 0.5, w: 0.6, h: 0.9}, areaT = 0;
const room = () => {
 const w = innerWidth, h = innerHeight, a = document.querySelector('#menu .m-main')?.getBoundingClientRect(), l = document.querySelector('#menu .m-top')?.getBoundingClientRect(); if (!a?.width) return;
 if (w > h) { const x0 = a.right - w * 0.01; area = {x: (x0 + w) / 2 / w, y: 0.535, w: (w - x0) / w, h: 0.9}; if ($('play').getBoundingClientRect().left > a.right) Object.assign(area, {y: 0.46, h: 0.86}); } else { const y0 = l.bottom, y1 = a.top; area = {x: 0.5, y: (y0 + y1) / 2 / h, w: 1.02, h: (y1 - y0) / h}; }
};
/** the camera of the menu */
const camera = (cam, dt) => {
 if (built !== W.lights[0]) { on && hide(); lent = []; built = W.lights[0]; spot = null; }
 if (!on) { cast ||= people(); on = true; spot = find(); light(); for (const o of cast.all) o.visible = true; areaT = 0; }
 t += dt; if ((areaT -= dt) <= 0) { areaT = 0.5; room(); } act();
 for (const k of 'xy') mx[k] += (mouse[k] - mx[k]) * min(1, dt * 3);
 const w = innerWidth, h = innerHeight, {c, d, far} = spot, a = sin(t * 0.21) * 0.1 - mx.x * 0.12, y = 3.5 + sin(t * 0.17) * 0.35 + mx.y * 0.8, s = min((area.w * w) / 9.6, (area.h * h) / 8.3), to = c.clone().setY(3.95);
 cam.position.set(c.x + (d.x * cos(a) + d.z * sin(a)) * far, y, c.z + (d.z * cos(a) - d.x * sin(a)) * far); cam.lookAt(to);
 const f = (Math.atan(h / s / 2 / far) * 360) / PI; cam.fov = max(16, min(100, f)); cam.setViewOffset(w, h, w * (0.5 - area.x), h * (0.5 - area.y), w, h);
};
const scene = {camera, hide};
