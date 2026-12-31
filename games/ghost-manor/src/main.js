// The loop, the keys, the cameras and what is written on the screen.
import * as W from './world.js';
import {CFG, PANEL, MODES, GUNS, luau} from './config.js';
import * as gun from './guns.js';
import {makeEnv} from './forms.js';
import * as pic from './picture.js';
import {film, draw as drawShow, dim, LONG, st} from './show.js';
import {G, startRound, step, drawAll, shoot, reload, hold, slots, eye, aimDir, propNoise, leverNear, switchNear, flip, JOBS, fuse, become, shove, stumble, up, hurt, put, noise, place} from './game.js';
import {CLIPS} from './clips.js';
import {makeNet, path, wrong} from './bots.js';
import {start as soundOn, listen, play, ear, has, recorded} from './sound.js';
import {makeMenu, logoTo} from './menu.js';
import {middle, push as pushLimp} from './limp.js';
import {roomAt, HOUSE, ROOMS, BLOCKS} from './mapdata.js';
const T = W.T, $ = i => document.getElementById(i), V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), keys = {}, FIX = {...CFG};
const S = {open: 'load', xray: false, slow: false, zoom: 0, role: '', mode: 'test', sayT: 0, sens: 1, ears: true, drag: false, fps: 60, res: 1};
let ren, scene, cam, vscene, vcam, vm = {}, acc = 0, last = 0, fire = false, camAt = V(), bobT = 0, sway = {x: 0, y: 0}, watch = null, shake = 0, drop = 0;
const init = async () => {
 ren = new T.WebGLRenderer({canvas: $('c'), antialias: true, stencil: true, powerPreference: 'high-performance'});
 ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFShadowMap; ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.35; ren.autoClear = false; ren.transmissionResolutionScale = 0.7;
 scene = new T.Scene(); scene.background = new T.Color(0x080304); scene.fog = new T.Fog(0x140607, 45, 150);
 cam = new T.PerspectiveCamera(75, 1, 0.12, 220); vcam = new T.PerspectiveCamera(46, 1, 0.05, 20); vscene = new T.Scene();
 vscene.add(new T.HemisphereLight(0xffc89a, 0x3a1812, 0.9)); const d = new T.DirectionalLight(0xffb878, 2.5); d.position.set(-2, 4, 1); vscene.add(d); const f = new T.PointLight(0xffc070, 0, 12, 1); f.position.set(0.4, 0.1, -4); vscene.add(f); vscene.userData.f = f;
 await W.build(scene); gun.init(); makeNet();
 makeEnv(ren); for (const k in GUNS) { vm[k] = gun.viewModel(k); vm[k].visible = false; vscene.add(vm[k]); }
 size(); addEventListener('resize', size);
 pic.init(ren, t => G.say(t)); startRound('test', 'Hunter', true); S.open = 'menu'; $('load').hidden = true; $('menu').hidden = false; menu.show();
 // everything is drawn once with each surface, so that nothing stutters later
 drawAll(1, null, false); menu.scene.camera(cam, 0); ren.setRenderTarget(pic.target()); ren.compile(scene, cam); ren.setRenderTarget(null); empty();
 last = performance.now(); requestAnimationFrame(loop);
};
const size = () => { const w = innerWidth, h = innerHeight; ren.setPixelRatio(pic.ratio(Math.min(devicePixelRatio, 1.5) * S.res)); ren.setSize(w, h, false); cam.aspect = vcam.aspect = w / h; cam.updateProjectionMatrix(); vcam.updateProjectionMatrix(); };
// ---- the menu
/** out of the round, back to the menu. Behind it stands the group of menu.js, nobody else */
const leave = () => { S.open = 'menu'; S.slow = S.xray = false; S.sayT = 0; document.exitPointerLock?.(); $('hud').hidden = $('tune').hidden = true; for (const c of st.cones) c.visible = false; startRound('test', 'Hunter', true); empty(); for (const k in vm) vm[k].visible = false; $('menu').hidden = false; menu.show(); };
const empty = () => { for (const a of G.all) a.on = 'out'; };
/** builds a house and looks whether everybody can get everywhere. If not, the next number is tried. Gives the number that stands now */
const house = seed => { for (let i = 0; i < 20; i++, seed++) { W.rebuild(seed); makeNet(); const w = wrong(); if (!w.length) return seed; S.bad = (S.bad || []).concat(seed + ': ' + w); } W.rebuild(0); makeNet(); return 0; };
const begin = (m, role = S.role) => {
 menu.scene.hide(cam); const h = S.house === 'new' ? 1 + ((Math.random() * 999998) | 0) : S.house === 'nr' ? S.nr || 1 : 0; if (S.house === 'new' || h !== HOUSE.seed) house(h);
 S.mode = m; S.slow = S.xray = false; startRound(m, role || undefined); S.sayT = 0; const me = G.me; S.lookY = me.look; if (m === 'test') G.say(role === 'Hider' ? 'You are the hider. Nobody can see you, but they can hear you' : 'Three hiders are in here. Shoot, listen, bump into things. V shows them', 6); else if (!G.fast) G.say(MODES[m].hunters > 1 ? 'Everybody is green. Soon two of you turn into robots' : 'Everybody is green. Soon one of you turns into a robot', 5); S.say2 = HOUSE.name + (HOUSE.seed ? ', house ' + HOUSE.seed : ''); $('where').textContent = S.say2; resume(); };
const resume = () => { S.open = 'play'; $('menu').hidden = true; $('hud').hidden = false; $('tune').hidden = true; lock(); last = performance.now(); };
const pause = () => { if (S.open !== 'play' && S.open !== 'tune') return; S.open = 'pause'; fire = false; for (const k in keys) keys[k] = false; $('menu').hidden = false; $('tune').hidden = true; menu.show(); };
const menu = makeMenu(S, {go: m => begin(m), back: () => resume(), leave}); logoTo($('load').firstElementChild);
const lock = () => { try { const p = $('c').requestPointerLock(); p?.catch?.(() => (S.drag = true)); } catch { S.drag = true; } };
document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement) S.drag = false; else if (S.open === 'play' && !S.drag) pause(); });
document.addEventListener('pointerlockerror', () => (S.drag = true));
// ---- the panel with the numbers
const tune = () => {
 if (S.open === 'tune') { resume(); return; }
 S.open = 'tune'; document.exitPointerLock?.(); let g = '', h = '<h2>Physics</h2>The game keeps running while you turn these.';
 for (const [k, [n, a, b, s, gr]] of Object.entries(PANEL)) { if (gr !== g) h += `<h3>${(g = gr)}</h3>`; h += `<label for="n-${k}">${n}<output id="o-${k}">${CFG[k]}</output><input id="n-${k}" type="range" min="${a}" max="${b}" step="${s}" value="${CFG[k]}"></label>`; }
 $('tune').innerHTML = h + '<button id="t-back">Back to the game</button><button id="t-zero">Normal numbers</button><button id="t-tidy">Tidy the house</button><button id="t-copy">Copy for Roblox</button><textarea id="t-lua" readonly hidden aria-label="Numbers for Roblox"></textarea>'; $('tune').hidden = false;
 for (const k in PANEL) $('n-' + k).oninput = e => { CFG[k] = +e.target.value; $('o-' + k).textContent = CFG[k]; };
 $('t-back').onclick = resume; $('t-zero').onclick = () => { for (const k in PANEL) { CFG[k] = FIX[k]; $('n-' + k).value = $('o-' + k).textContent = FIX[k]; } }; $('t-tidy').onclick = () => W.resetProps();
 $('t-copy').onclick = () => { const t = $('t-lua'); t.hidden = false; t.value = luau(); navigator.clipboard?.writeText(t.value).then(() => ($('t-copy').textContent = 'Copied'), () => t.select()); };
};
// ---- keys and mouse
addEventListener('keydown', e => {
 if (e.repeat || S.open === 'load' || S.open === 'menu') return; const c = e.code; if (/^(Space|Tab|Arrow)/.test(c) && S.open === 'play') e.preventDefault();
 if (c === 'KeyP') return tune(); if (c === 'Escape' && (S.open === 'tune' || S.drag)) return S.open === 'tune' ? resume() : pause(); if (S.open !== 'play') return;
 keys[c] = true; const me = G.me;
 if (c === 'KeyV') { if (G.mode === 'test' || G.phase === 'over') { S.xray = !S.xray; G.say(S.xray ? 'You see the invisible now' : 'Invisible again'); } else G.say('Only in the physics room'); }
 if (c === 'KeyT' && G.mode === 'test') { const h = S.house, nr = S.nr; if (h === 'new' && HOUSE.seed) { S.house = 'nr'; S.nr = HOUSE.seed; } begin('test', me.team === 'Hider' ? 'Hunter' : 'Hider'); S.house = h; S.nr = nr; } if (c === 'KeyF') { shove(me); if (me.team === 'Hunter') shake = Math.max(shake, 0.6); } if (c === 'KeyG' && G.mode === 'test') { S.slow = !S.slow; G.say(S.slow ? 'Slow motion' : 'Normal speed'); }
 if (c === 'KeyO') { S.show = !S.show; $('speed').hidden = !S.show; }
 if (c === 'KeyE' && !(me.team === 'Hider' && leverNear(me)) && flip(me)) $('hint').hidden = true;
 if (c === 'KeyR' && me.on === 'alive') reload(me); if (/^Digit[1-5]$/.test(c) && me.on === 'alive' && slots(me)[c[5] - 1]) hold(me, slots(me)[c[5] - 1]);
 if (c === 'KeyM') { $('map').hidden = !$('map').hidden; S.mapT = 0; }
 if (c === 'Enter' && G.phase === 'over') begin(G.mode);
});
addEventListener('keyup', e => (keys[e.code] = false)); addEventListener('blur', () => { for (const k in keys) keys[k] = false; fire = false; });
addEventListener('wheel', e => { const me = G.me; if (S.open !== 'play' || !me?.gun || me.on !== 'alive' || Math.abs(e.deltaY) < 4 || performance.now() < (S.wheel || 0)) return; S.wheel = performance.now() + 140; const l = slots(me), i = l.indexOf(me.gun.k); hold(me, l[(i + (e.deltaY > 0 ? 1 : l.length - 1)) % l.length]); }, {passive: true});
addEventListener('mousemove', e => { if (S.open !== 'play' || !G.me || (!document.pointerLockElement && !(S.drag && e.buttons))) return; const k = 0.0022 * S.sens * (1 - S.zoom * 0.45), mx = Math.max(-220, Math.min(220, e.movementX)), my = Math.max(-220, Math.min(220, e.movementY)); S.moved = (S.moved || 0) + Math.abs(mx) + Math.abs(my); G.me.look -= mx * k; G.me.pitch = Math.max(-1.45, Math.min(1.45, G.me.pitch - my * k)); sway.x += mx * 0.0004; sway.y += my * 0.0004; });
$('c').addEventListener('mousedown', e => { if (S.open !== 'play') return; if (!document.pointerLockElement) { S.moved = 0; S.press = S.drag && e.button === 0; lock(); if (e.button === 2) keys.zoom = true; return; } if (e.button === 0) fire = true; if (e.button === 2) keys.zoom = true; });
// without a caught mouse: dragging looks around, a click that does not move shoots
addEventListener('mouseup', e => { if (e.button === 0) { if (!document.pointerLockElement) fire = !!S.press && S.moved < 6 && S.open === 'play'; S.press = false; } if (e.button === 2) keys.zoom = false; }); addEventListener('contextmenu', e => e.preventDefault());
// ---- what is written
G.say = (t, s = 3) => { $('say').textContent = t; $('say').style.opacity = 1; S.sayT = s; };
const pings = [];
G.ping = (p, kind, k) => { if (!S.ears || pings.length > 5) return; const i = document.createElement('i'); $('ears').append(i); pings.push({i, p: p.clone(), t: 1, k}); };
// who is who, right after the change: both sides with their names, yours is the big one
const FACE = {Hider: '<svg viewBox="0 0 40 52"><path d="M8 52V24a12 13 0 0 1 24 0v28z" fill="#46c04c"/><path d="M7 14h26l-4-3V2H11v9z" fill="#2a1c24"/><path d="M11 8h18v3H11z" fill="#c93a2c"/><circle cx="15.5" cy="24" r="3.6" fill="#fff"/><circle cx="25" cy="24" r="3.6" fill="#fff"/><circle cx="16.5" cy="24.5" r="1.6"/><circle cx="26" cy="24.5" r="1.6"/><path d="M15 31q5 4 10 0" fill="none" stroke="#123" stroke-width="1.6" stroke-linecap="round"/></svg>', Hunter: '<svg viewBox="0 0 40 52"><path d="M20 2v7" stroke="#e0a63a" stroke-width="2"/><circle cx="20" cy="3" r="2.5" fill="#ff4a2a"/><rect x="7" y="8" width="26" height="24" rx="7" fill="#d9862f"/><circle cx="20" cy="18" r="6.5" fill="#2a1410"/><circle cx="20" cy="18" r="3.5" fill="#ff3a20"/><path d="M20 26q-5-3-9 1 5 3 9 0 4 3 9 0-4-4-9-1" fill="#2a1410"/><path d="M8 52V38q12-6 24 0v14z" fill="#27211f"/><path d="M20 40l-6-3v7zm0 0l6-3v7z" fill="#c93a2c"/></svg>'};
const esc = s => String(s).replace(/[<&>]/g, c => `&#${c.charCodeAt(0)};`);
const splash = () => {
 const on = G.me && !G.fast && ((G.phase === 'change' && G.t < 0.7) || (G.phase === 'hide' && G.hideT - G.t < 2.4)), e = $('who');
 if (on === (e.dataset.on === '1')) return; e.dataset.on = on ? '1' : ''; if (!on) { e.hidden = true; return; }
 const mine = G.me.team, col = (t, title, what) => { const l = G.all.filter(a => a.team === t); return `<div class="${t} ${t === mine ? 'mine' : ''}">${FACE[t]}<b>${t === mine ? 'You are ' + (t === 'Hider' ? 'a hider' : l.length > 1 ? 'a robot' : 'the robot') : title}</b><i>${what}</i><p>${l.map(a => `<span class="${a.me ? 'me' : ''}">${esc(a.me ? 'You' : a.name)}</span>`).join('')}</p></div>`; };
 e.innerHTML = col('Hider', 'Hiders', `Run and hide! Then do ${G.need} jobs (M: map)`) + '<em>VS</em>' + col('Hunter', 'Robots', 'Find every hider in time'); e.hidden = false; play('lever', null, 0.6);
};
const hud = dt => {
 const me = G.me; if (!me) return; if ((S.sayT -= dt) < 0) $('say').style.opacity = 0;
 const t = Math.max(0, Math.ceil(G.t)), test = G.phase === 'free', txt = test ? '' : `${(t / 60) | 0}:${String(t % 60).padStart(2, '0')}`; if ($('clock').textContent !== txt) $('clock').textContent = txt;
 const lv = `${G.pulled}/${G.need}`; if ($('lev').dataset.v !== lv) { $('lev').dataset.v = lv; $('lev').innerHTML = Array.from({length: G.need}, (_, i) => `<i class="${i < G.pulled ? 'on' : ''}"></i>`).join(''); }
 const early = /^(lobby|pick|change)$/.test(G.phase), n = x => G.all.filter(a => a.team === x && up(a)).length, r = `${me.team === 'Hider' ? 'You are a hider' : 'You are a hunter'}<small>${test ? 'Physics room. P: sliders, T: change sides, G: slow motion' : `${{lobby: 'Green lobby', pick: 'Who is the robot?', change: '', hide: `The ${n('Hunter') > 1 ? 'robots start' : 'robot starts'} in ${Math.ceil(G.t)}`, hunt: W.now < G.charge ? `Next job in ${Math.ceil(G.charge - W.now)}` : 'M: map with all jobs', final: 'Finale: the hiders have rifles', over: ''}[G.phase]}<br>${early ? `${G.all.length} players` : `${n('Hider')} hider${n('Hider') === 1 ? '' : 's'}, ${n('Hunter')} hunter${n('Hunter') === 1 ? '' : 's'}`}`}</small>`.replace(/^You are a \w+/, m => (early ? 'You are green' : m)); if ($('role').dataset.v !== r) { $('role').dataset.v = r; $('role').innerHTML = r; }
 const g = me.on === 'alive' && !me.act && me.gun; $('cross').hidden = !g; $('cross').className = W.now - G.hitT < 0.15 ? 'hit' : ''; const a = g ? `<b>${g.load ? (GUNS[g.k].each ? g.ammo : '...') : g.ammo}</b>${GUNS[g.k].name}<span>${slots(me).map((k, i) => `<i class="${k === g.k ? 'on' : ''}">${i + 1} ${GUNS[k].name}</i>`).join('')}</span>` : ''; if ($('ammo').dataset.v !== a) { $('ammo').dataset.v = a; $('ammo').innerHTML = a; }
 $('stam').hidden = me.on !== 'alive' || me.stam > 0.99; $('stam').querySelector('i').style.width = me.stam * 100 + '%';
 const l = me.on === 'alive' && me.team === 'Hider' && G.phase !== 'final' && leverNear(me); const sw = !l && me.on === 'alive' && !/^(lobby|pick|change|over)$/.test(G.phase) && switchNear(me); $('hint').hidden = !l && !sw; if (sw) { $('hint').firstElementChild.textContent = sw.on ? 'E: light off (no light, no shadow)' : 'E: light on'; $('hint').querySelector('i').style.width = '0%'; } if (l) { $('hint').firstElementChild.textContent = G.phase === 'hide' ? 'Jobs start after the bell' : W.now < G.charge ? `Power comes back in ${Math.ceil(G.charge - W.now)}` : l.job === 'fuse' && fuse.by !== me ? 'The fuse is missing. Find it! (M: map)' : me.pull ? `${JOBS[l.job || 'lever'].doing}... ${Math.round(me.pull * 100)}%  Everybody sees you!` : `Hold E: ${JOBS[l.job || 'lever'].say}${l.t > 0.01 ? ` (${Math.round(l.t * 100)}% done)` : ''}`; $('hint').querySelector('i').style.width = (me.pull || l.t) * 100 + '%'; }
 for (let i = pings.length; i--; ) { const p = pings[i]; if ((p.t -= dt * 1.1) < 0) { p.i.remove(); pings.splice(i, 1); continue; } const w = Math.atan2(-(p.p.x - me.p1.x), -(p.p.z - me.p1.z)) - me.look; p.i.style.transform = `rotate(${-w}rad)`; p.i.style.opacity = p.t * (0.25 + 0.75 * p.k); }
 $('flash').style.opacity = Math.max(0, 0.75 - (W.now - G.hurtT) * 1.2);
 const boot = G.phase === 'hide' && me.team === 'Hunter' && (G.fast || G.hideT - G.t > 2.4); $('boot').hidden = !boot; if (boot) { const p = Math.min(100, Math.round(100 * (1 - G.t / G.hideT))); if ($('boot').dataset.v !== `${p}`) { $('boot').dataset.v = p; $('boot').innerHTML = `<b>Robot is starting</b><div><i style="width:${p}%"></i></div><span>${['Oiling the knees', 'Tying the bow tie', 'Combing the moustache', 'Loading corks', 'Opening the eye'][Math.min(4, (p / 20) | 0)]}</span>`; } }
 $('hud').classList.toggle('boot', boot); tags();
 $('hud').classList.toggle('film', !!G.stage); splash(); if ($('count').dataset.v !== `${G.count || ''}`) { $('count').dataset.v = $('count').textContent = G.count || ''; $('count').classList.toggle('word', G.count === 'START!'); $('count').classList.remove('go'); void $('count').offsetWidth; $('count').classList.add('go'); }
 const over = G.phase === 'over' && (G.stage || !G.me); $('over').hidden = !over; if (over && $('over').dataset.v !== `${G.endT}`) {
  $('over').dataset.v = G.endT; const w = G.result.who, best = (k, t) => { const a = [...G.all].sort((x, y) => (y[k] || 0) - (x[k] || 0))[0]; return a?.[k] ? `<div><b>${a.name}</b><span>${(typeof t === 'string' ? t : t(a)).replace('#', a[k])}</span></div>` : ''; };
  $('over').className = w; $('over').innerHTML = `<h2>${me.team === w ? 'Victory' : 'Defeat'}</h2><h1>${w === 'Hider' ? 'Hiders win!' : 'Robots win!'}</h1><div class="best">${best('score', a => (a.team === 'Hunter' ? 'caught #' : `beat # robot${a.score > 1 ? 's' : ''}`))}${best('pulls', 'pulled # levers').replace('1 levers', '1 lever')}${best('bumps', 'bumped into things # times')}${best('shoves', 'pushed over #').replace(' 1 times', ' once')}</div><p class="why">${G.result.why}</p><p class="next">Enter: next round &nbsp; Esc: menu</p>`; }
};
/** names over the heads while the show runs */
const tagL = [], tv = V();
const tags = () => {
 const on = /^(lobby|pick|change)$/.test(G.phase) || G.stage; let n = 0;
 if (on) for (const a of G.all) { if (!a.rig.root.visible || (G.stage ? !a.me : a.me)) continue; tv.copy(a.p1); tv.y += 8.3 + (a.up || 0) - (a.act === 'robo' || a.team === 'Hunter' ? 0.3 : 0); tv.project(cam); if (tv.z > 1 || Math.abs(tv.x) > 1.05 || Math.abs(tv.y) > 1.05) continue;
  const e = (tagL[n] ||= $('tags').appendChild(document.createElement('b'))); n++; const t = a.me ? 'YOU' : a.name; if (e.textContent !== t) { e.textContent = t; e.className = a.me ? 'me' : ''; } e.style.transform = `translate(-50%,-100%) translate(${((tv.x + 1) / 2) * innerWidth}px,${((1 - tv.y) / 2) * innerHeight}px)`; e.hidden = false; }
 for (; n < tagL.length; n++) tagL[n].hidden = true;
};
// ---- one picture
const input = () => { const me = G.me; if (!me) return; const c = Math.cos(me.look), s = Math.sin(me.look), f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0), r = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0); me.inp = S.open === 'play' ? {x: r * c - f * s, z: -r * s - f * c, sprint: keys.ShiftLeft || keys.ShiftRight, creep: keys.KeyC, jump: keys.Space, use: keys.KeyE} : {}; };
// ---- the map: rooms from above, every job and where you are. M opens and shuts it, one can go on walking
const drawMap = () => {
 const c = $('map'), show = !c.hidden && S.open === 'play' && G.me && !G.stage; c.style.visibility = show ? '' : 'hidden'; if (!show || W.now - (S.mapT || 0) < 0.1 && W.now >= S.mapT) return; S.mapT = W.now;
 let x0 = 99, z0 = 99, x1 = -99, z1 = -99; for (const r of Object.values(ROOMS)) { x0 = Math.min(x0, r[0]); z0 = Math.min(z0, r[1]); x1 = Math.max(x1, r[2]); z1 = Math.max(z1, r[3]); }
 const g = c.getContext('2d'), w = c.width, h = c.height, k = Math.min((w - 40) / (x1 - x0), (h - 70) / (z1 - z0)), X = x => 20 + (w - 40 - (x1 - x0) * k) / 2 + (x - x0) * k, Y = z => 46 + (h - 70 - (z1 - z0) * k) / 2 + (z - z0) * k;
 g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(24,12,10,.88)'; g.beginPath(); g.roundRect(0, 0, w, h, 18); g.fill(); g.textAlign = 'center'; g.fillStyle = '#ffe9c8'; g.font = '700 22px Georgia,serif'; g.fillText(`Jobs: ${G.pulled} of ${G.need} done`, w / 2, 32);
 g.lineWidth = 3; g.font = '600 15px system-ui,sans-serif'; for (const [n, r] of Object.entries(ROOMS)) { g.fillStyle = W.switches.some(s => !s.on && s.room === n) ? 'rgba(6,6,14,.85)' : 'rgba(150,84,46,.55)'; g.strokeStyle = '#c99a5a'; g.fillRect(X(r[0]), Y(r[1]), (r[2] - r[0]) * k, (r[3] - r[1]) * k); g.strokeRect(X(r[0]), Y(r[1]), (r[2] - r[0]) * k, (r[3] - r[1]) * k); g.fillStyle = 'rgba(255,233,200,.55)'; g.fillText(n.replace(/\d+$/, ''), X((r[0] + r[2]) / 2), Y((r[1] + r[3]) / 2) + 5); }
 const dot = (p, col, t) => { g.beginPath(); g.arc(X(p.x), Y(p.z), 11, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#fff'; g.font = '700 14px system-ui,sans-serif'; g.fillText(t, X(p.x), Y(p.z) + (Y(p.z) > h - 60 ? -16 : 27)); };
 for (const l of W.levers) if (l.used) dot(l.at, l.on ? '#2fbf4e' : {lever: '#e2331f', clock: '#3a80ff', fuse: '#e0a100'}[l.job || 'lever'], l.on ? 'Done' : JOBS[l.job || 'lever'].name);
 if (fuse.on && G.me.team === 'Hider') dot(fuse.by ? fuse.by.p1 : fuse.p, '#ffd84a', 'Fuse');
 { const m = G.me; g.save(); g.translate(X(m.p1.x), Y(m.p1.z)); g.rotate(-m.look); g.beginPath(); g.moveTo(0, -15); g.lineTo(10, 11); g.lineTo(0, 5); g.lineTo(-10, 11); g.closePath(); g.fillStyle = m.team === 'Hider' ? '#46e060' : '#ffb02e'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#000'; g.stroke(); g.restore(); }
};
const tick = () => {
 input(); step(); W.step(propNoise);
 const me = G.me; if (me && me.on === 'alive' && me.gun && fire && S.open === 'play') { if (me.team === 'Hider') { me.aimFrom = camAt.clone().addScaledVector(aimDir(me), camAt.distanceTo(eye(me))); } if (shoot(me)) { shake = 1; me.pitch = Math.min(1.45, me.pitch + 0.028 * GUNS[me.gun.k].kick); drop = 1; } }
 fire = !!keys.hold; { }
 if (me && me.on === 'alive' && me.gun?.ammo === 0 && !me.gun.load && me.gun.wait === 0) reload(me);
 if (G.phase === 'over' && G.me && (G.t -= 0) !== undefined) { S.overT = (S.overT || 0) + 1 / 60; if (S.overT > LONG.end && S.open === 'play') begin(G.mode); } else S.overT = 0;
};
const camera = (k, dt) => {
 const me = G.me; let first = false;
 if (!me) { menu.scene.camera(cam, dt); return first; }
 if (film(cam, dt)) { camAt.copy(cam.position); return false; }
 const at = me.p0.clone().lerp(me.p1, k), d = aimDir(me);
 S.zoom += ((keys.zoom && me.gun ? 1 : 0) - S.zoom) * Math.min(1, dt * 14); shake *= Math.exp(-dt * 11);
 const f = (S.fov || 75) - S.zoom * 26 + (me.fast > 17 ? 5 : 0) * (1 - S.zoom); if (Math.abs(cam.fov - f) > 0.05) { cam.fov += (f - cam.fov) * Math.min(1, dt * 9); cam.updateProjectionMatrix(); }
 if (me.on === 'alive' && me.team === 'Hunter' && !me.act) {
  first = true; const go = Math.min(1, me.fast / 8) * (me.ground ? 1 : 0.2), b = me.phase * Math.PI * 2;
  cam.position.set(at.x, at.y + 5 + Math.max(-1, kickS.dip) - me.duck * 2.3 - Math.abs(Math.cos(b)) * 0.13 * go, at.z); cam.rotation.set(me.pitch + shake * 0.012 + kickS.r * 0.03, me.look, Math.sin(b) * 0.004 * go + me.lz * 0.12 + kickS.tilt * 0.05, 'YXZ');
 } else {
  // over the shoulder. The camera comes closer when a wall is in the way
  const c = me.limp ? middle(me.limp) : me.on === 'alive' ? at.clone().setY(at.y + 4.9 - me.duck * 2) : me.last || at, r = V(Math.cos(me.look), 0, -Math.sin(me.look)), o = c.clone(), far = me.limp || me.on !== 'alive' ? 12 : 8.2 - S.zoom * 3.4;
  if (me.on === 'alive') { const h = W.cast(o, r, 1.7, W.Q.solid); o.addScaledVector(r, Math.max(0, (h ? h.timeOfImpact : 1.7) - 0.35)); }
  const b = d.clone().negate(); if (me.on !== 'alive') b.y = Math.max(0.35, b.y), b.normalize(); const h = W.cast(o, b, far + 0.5, W.Q.solid); S.dist = h ? Math.min(S.dist ?? far, h.timeOfImpact - 0.45) : (S.dist ?? far) + (far - (S.dist ?? far)) * Math.min(1, dt * 7);
  cam.position.copy(o).addScaledVector(b, Math.max(0.2, S.dist)); cam.lookAt(o.clone().addScaledVector(d, 30));
 }
 drawShow(cam, dt); camAt.copy(cam.position); return first;
};
// what the gun in front of the eyes does: it kicks and swings back, dips when one lands, and each gun has its own trick
const kickS = {z: 0, vz: 0, r: 0, vr: 0, y: 0, vy: 0, shot: -9, tilt: 0, vt: 0, ammo: 0, put: 0, dip: 0, vd: 0};
const spring = (o, x, v, k, c, dt) => { for (let n = Math.max(1, Math.ceil(dt / 0.012)), h = dt / n; n--; ) { o[v] += (-o[x] * k - o[v] * c) * h; o[x] += o[v] * h; } };
const smooth = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const hands = (dt, first) => {
 const me = G.me, K = kickS; if (me) gun.wear(me.paint || 0);
 if (me?.land) { K.vy -= Math.min(4, me.land * 0.05); K.vd -= Math.min(9, me.land * 0.13); me.land = 0; }
 spring(K, 'dip', 'vd', 190, 17, dt);
 for (const k in vm) vm[k].visible = first && me.gun?.k === k; if (!first || !me.gun) return;
 const m = vm[me.gun.k], g = me.gun, s = GUNS[g.k], b = me.phase * Math.PI * 2, go = Math.min(1, me.fast / 10), z = S.zoom;
 if (me.shotT !== K.shot) { K.shot = me.shotT; if (W.now - me.shotT < 0.1) { K.vz += 11 * s.kick; K.vr += 7.5 * s.kick; K.vt += (Math.random() - 0.5) * 5 * s.kick; } }
 if (K.g !== g.k) { K.g = g.k; K.ammo = g.ammo; } if (g.ammo > K.ammo && s.each) { K.put = 1; K.vy += 1.1; K.vr += 0.9; } K.ammo = g.ammo; K.put *= Math.exp(-dt * 9);
 spring(K, 'z', 'vz', 240, 17, dt); spring(K, 'r', 'vr', 170, 13, dt); spring(K, 'y', 'vy', 210, 14, dt); spring(K, 'tilt', 'vt', 150, 11, dt);
 sway.x *= Math.exp(-dt * 9); sway.y *= Math.exp(-dt * 9);
 const load = g.load ? 1 : 0; m.userData.l = (m.userData.l || 0) + (load - (m.userData.l || 0)) * Math.min(1, dt * 9); const l = m.userData.l, w = Math.min(1, g.wait / 0.35) * (me.shotT > W.now - 1.2 ? 0 : 1), since = W.now - me.shotT;
 m.position.set(0.8 - z * 0.52 + Math.sin(b) * 0.05 * go - sway.x - me.lz * 0.7, -1.02 + z * 0.12 + (g.k === 'revolver' ? 0.08 : 0) - Math.abs(Math.cos(b)) * 0.06 * go + sway.y - l * 0.3 - w * 0.7 - me.duck * 0.05 + K.y + Math.sin(W.now * 1.6) * 0.012, -2.9 + K.z + me.lx * 0.5);
 m.rotation.set(K.r + (g.k === 'revolver' ? 0.13 * (1 - z) : 0) - l * (s.each ? -0.32 : 0.2) - w * 0.7, 0.06 + z * 0.02 + (g.k === 'revolver' ? 0.2 * (1 - z) : 0) - sway.x * 0.8 + l * (s.each ? 0.5 : 0.2), l * 0.25 + Math.sin(b) * 0.018 * go + K.tilt * 0.5 - sway.x * 0.5);
 // the pump jerk of the shotgun, the lever of the rifle, and the revolver goes round and round on the finger
 const [body, , left] = m.children; body.rotation.set(0, 0, 0); body.position.set(0, 0, 0); left.visible = true; left.position.set(0, 0, 0);
 if (g.k === 'shotgun') { const p = since > 0.3 && since < 0.62 ? Math.sin((since - 0.3) / 0.32 * Math.PI) : 0; left.position.z = p * 0.32; m.position.z += p * 0.12; m.rotation.x += p * 0.1; left.position.y = -K.put * 0.35; left.position.z += K.put * 0.5; }
 if (g.k === 'rifle' && !load) { const t = (since - 0.28) / 0.6; if (t > 0 && t < 1) { body.rotation.x = smooth(t) * Math.PI * 2; left.visible = false; m.position.y -= Math.sin(t * Math.PI) * 0.25; m.position.z -= Math.sin(t * Math.PI) * 0.5; } }
 if (g.k === 'revolver' && load) { const t = 1 - g.load / s.reload; body.rotation.x = -smooth((t - 0.12) / 0.76) * Math.PI * 6; left.visible = false; m.position.y += Math.sin(Math.min(1, t) * Math.PI) * 0.3; }
 vscene.userData.f.intensity = 30 * gun.flashNow();
};
const frame = (dt, k) => {
 const first = camera(k, dt), D = 1.35 * dim(); ren.toneMappingExposure += (D - ren.toneMappingExposure) * Math.min(1, dt * 6); W.draw(k, W.now, cam.position); G.cam = cam.position; drawAll(k, G.me, S.xray, first); gun.draw(dt); hands(dt, first); if (S.open !== 'menu') hud(dt); drawMap();
 listen(cam.position, cam.getWorldDirection(V()));
 pic.show(scene, cam); if (first) { ren.clearDepth(); ren.render(vscene, vcam); }
};
const loop = t => {
 requestAnimationFrame(loop); const real = Math.min(0.1, (t - last) / 1000); last = t; if (S.manual) return;
 // the picture gets coarser when the computer cannot keep up, and finer again when it can
 S.fps += (1 / Math.max(real, 0.001) - S.fps) * 0.03; S.resT = (S.resT || 0) + real; if (S.show && (S.showT = (S.showT || 0) + real) > 0.4) { S.showT = 0; const g = S.card ||= (() => { const c = ren.getContext(), e = c.getExtension('WEBGL_debug_renderer_info'); return e ? c.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''; })(); $('speed').textContent = `${Math.round(S.fps)} pictures a second, sharpness ${Math.round(S.res * 100)}%, light ${pic.level()}. ${g}`; } if (S.resT > 2.5) { S.resT = 0; if (S.fps < 45 && S.res < 0.75 && pic.down()) S.res = 0.9; const r = S.fps < 48 ? Math.max(0.5, S.res - 0.1) : S.fps > 57 ? Math.min(1, S.res + 0.05) : S.res; if (r !== S.res) { S.res = r; size(); } }
 if (S.open === 'pause') { frame(0.0001, 1); return; }
 const sp = S.slow ? 0.2 : 1; acc = Math.min(acc + real * sp * 60, 5); while (acc >= 1) { tick(); acc--; } frame(real, acc);
};
// for the tests: everything within reach
window.GM = {pic, flip, CLIPS, shove, stumble, st, say: dt => hud(dt), LONG, G, W, S, CFG, MODES, T, keys, V, begin, tick, frame, step, become, hurt, put, hold, reload, noise, shoot, place, path, eye, aimDir, has, recorded, gunMesh: gun.gunMesh, house, HOUSE, ROOMS, BL: () => BLOCKS, startRound, cam: () => cam, ren: () => ren, camTo: (p, l) => { cam.position.set(...p); cam.lookAt(...l); }, pose: dt => { const f = camera(1, dt); hands(dt, f); gun.draw(dt); }, raw: () => { W.draw(1, W.now, cam.position); gun.draw(0.016); pic.show(scene, cam); }, drawAll, setFire: v => (fire = v), luau, noiseOf: propNoise, sound: soundOn};
init().catch(e => { console.error(e); $('lt').textContent = 'This browser cannot start the game: ' + e.message; });
