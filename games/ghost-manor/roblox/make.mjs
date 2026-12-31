// Writes the game for Roblox Studio: node roblox/make.mjs [house numbers] -> roblox/GhostManor.rbxlx (a place file, plain text)
// The old mansion stands in the world, the houses made by chance wait in ServerStorage. Only give numbers that test/maps.cjs called good
// Same lists as the game in the browser: src/mapdata.js, src/props.js, src/config.js. No plugin, no download, nothing runs but the short scripts in roblox/*.luau.
import fs from 'fs'; import path from 'path'; import {fileURLToPath} from 'url'; import * as T from 'three';
import * as M from '../src/mapdata.js'; import {KINDS, DOOR, HANGER} from '../src/props.js'; import {luau} from '../src/config.js'; import {chance} from '../src/random.js'; import {GUN_PARTS} from './guns.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), V = (x, y, z) => new T.Vector3(x, y, z), esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
let id = 0; const n = x => +x.toFixed(4);
const item = (cls, name, props = '', kids = '') => `<Item class="${cls}" referent="R${++id}"><Properties><string name="Name">${esc(name)}</string>${props}</Properties>${kids}</Item>\n`;
const cf = (p, q) => { const e = new T.Matrix4().makeRotationFromQuaternion(q).elements, R = [e[0], e[4], e[8], e[1], e[5], e[9], e[2], e[6], e[10]]; return `<CoordinateFrame name="CFrame"><X>${n(p.x)}</X><Y>${n(p.y)}</Y><Z>${n(p.z)}</Z>${R.map((v, i) => `<R${(i / 3) | 0}${i % 3}>${+v.toFixed(6)}</R${(i / 3) | 0}${i % 3}>`).join('')}</CoordinateFrame>`; };
const c3 = c => `<Color3uint8 name="Color3uint8">${(0xff000000 + c) >>> 0}</Color3uint8>`, bool = (k, v) => `<bool name="${k}">${!!v}</bool>`, num = (k, v) => `<float name="${k}">${n(v)}</float>`, vec = (k, x, y, z) => `<Vector3 name="${k}"><X>${n(x)}</X><Y>${n(y)}</Y><Z>${n(z)}</Z></Vector3>`;
const MAT = {smooth: 272, wood: 512, planks: 528, neon: 288, slate: 800, metal: 1088, fabric: 1312, glass: 1568};
/** a part. Roblox cylinders lie along x, ours stand along y. Balls that are not round get a ball mesh in a block */
const part = (name, form, p, q, s, color, mat, o = {}) => {
 let kids = o.kids || '', shape = 1; q = q.clone();
 if (form === 'cyl') { q.multiply(new T.Quaternion().setFromAxisAngle(V(0, 0, 1), Math.PI / 2)); s = [s[1], s[0], s[2]]; shape = 2; }
 if (form === 'ball') { if (Math.max(...s) - Math.min(...s) < 0.01) shape = 0; else kids += item('SpecialMesh', 'Mesh', '<token name="MeshType">3</token>'); }
 s = s.map(v => Math.max(0.05, v));
 return item('Part', name, bool('Anchored', true) + bool('CanCollide', !o.ghost) + bool('CastShadow', !o.noShadow) + cf(p, q) + c3(color) + `<token name="Material">${MAT[mat] || 272}</token><token name="shape">${shape}</token>` + num('Transparency', o.clear || 0) + vec('size', ...s) + '<token name="TopSurface">0</token><token name="BottomSurface">0</token>', kids);
};
// what each surface becomes: [colour, material]. Wallpaper, rugs and paintings need pictures later: they have to be uploaded to Roblox by the owner's account
const SURF = {floor: [0x7a4526, 'planks'], ceiling: [0x3c1f12, 'planks'], wood: [0x4a2515, 'wood'], trim: [0x54291a, 'wood'], polish: [0x64301a, 'wood'], panel: [0x43210f, 'wood'], paperRed: [0x8d5a50, 'fabric'], paperGold: [0x7a5530, 'fabric'], paperGreen: [0x35513f, 'fabric'], paperCream: [0x7d6d55, 'fabric'], stone: [0x84786a, 'slate'], black: [0x0a0605, 'smooth'], log: [0xff6a20, 'neon'], gold: [0xc8923c, 'metal'], lamp: [0xffdc9a, 'neon'], curtain: [0x9c1d17, 'fabric'], runner: [0x741d18, 'fabric'], rug: [0x741d18, 'fabric'], rugBlue: [0x26344a, 'fabric'], books: [0x5a3226, 'fabric'], clock: [0xe4d8bc, 'smooth'], night: [0x1b2c50, 'neon'], art0: [0x3a3426, 'fabric'], art1: [0x2f3a30, 'fabric'], art2: [0x40302a, 'fabric'], none: [0, 'smooth']};
const word = (k, v) => item('StringValue', k, `<string name="Value">${esc(v)}</string>`);
const yaw = r => new T.Quaternion().setFromAxisAngle(V(0, 1, 0), r || 0), one = new T.Quaternion();
const block = b => { const [c, m] = SURF[b.m]; if (!SURF[b.m]) throw Error('no surface ' + b.m); return part(b.m, b.shape || 'box', V(...b.p), yaw(b.r), b.s, c, m, {kids: b.m === 'lamp' ? word('Room', M.roomAt(b.p[0], b.p[2]) || '') : '', ghost: b.ghost, clear: b.m === 'none' ? 1 : 0, noShadow: /^(paper|panel|night|lamp|rug|runner|art|books|log|clock|none|ceiling)/.test(b.m)}); };
/** things of simple shapes, put together at p with turn q. The script Setup welds and frees them */
const thing = (name, parts, p, q, attrs = {}) => {
 const kids = parts.map(([f, x, y, z, w, h, d, c, tx = 0, ex = 0], i) => {
  const lie = f === 'cyl' && ex, r = f === 'leaf' ? yaw(Math.PI / 2 - ex).multiply(new T.Quaternion().setFromEuler(new T.Euler(0.35, 0, 0))) : f === 'arm' ? yaw(ex) : new T.Quaternion().setFromEuler(new T.Euler(tx, 0, lie ? Math.PI / 2 : 0));
  return part(f === 'glow' ? 'Bulb' : 'P' + i, f === 'cyl' ? 'cyl' : f === 'ball' || f === 'glow' ? 'ball' : 'box', V(x, y, z).applyQuaternion(q).add(p), q.clone().multiply(r), lie ? [h, w, d] : [w, h, d], c, f === 'glow' ? 'neon' : 'smooth', {ghost: f === 'leaf' || f === 'glow'});
 }).join('');
 return item('Model', name, '', kids + Object.entries(attrs).map(([k, v]) => item(typeof v === 'number' ? 'NumberValue' : 'StringValue', k, typeof v === 'number' ? `<double name="Value">${v}</double>` : `<string name="Value">${esc(v)}</string>`)).join(''));
};
const invisible = (name, p, q, kids = '') => part(name, 'box', p, q, [1, 1, 1], 0xffffff, 'smooth', {ghost: true, clear: 1, noShadow: true, kids});
const folder = (name, kids) => item('Folder', name, '', kids);
/** the house that stands in the lists now, as a folder */
const world = name => {
const house = folder('House', M.BLOCKS.map(block).join(''));
const props = folder('Props', M.PROPS.map(([k, x, y, z, r = 0]) => thing(k, KINDS[k].parts, V(x, y + 0.02, z), yaw(r), {Sound: KINDS[k].snd, Loud: KINDS[k].loud || 1, Heavy: KINDS[k].heavy || 1, Breaks: KINDS[k].brk ? 1 : 0})).join(''));
const doors = folder('Doors', M.DOORS.map(d => thing('Door', DOOR.parts, V(...d.p), yaw(d.ax === 'x' ? 0 : -Math.PI / 2))).join(''));
const lamps = folder('Lamps', M.LIGHTS.map(l => {
 const p = V(...l.p), q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(p, V(...l.aim), Math.abs(l.aim[0] - l.p[0]) + Math.abs(l.aim[2] - l.p[2]) < 1 ? V(0, 0, 1) : V(0, 1, 0)));
 // Front (5) looks along -z of the part. Roblox lamps reach 60 studs at most, angles are the whole cone
 return invisible(l.n, p, q, word('Room', M.lampRoom(l)) + item('SpotLight', 'Light', bool('Shadows', true) + '<token name="Face">5</token>' + num('Angle', Math.min(180, (l.a * 360) / Math.PI)) + num('Range', Math.min(60, l.far)) + num('Brightness', Math.min(8, Math.sqrt(l.i) / 9)) + `<Color3 name="Color"><R>${n((l.c >> 16) / 255)}</R><G>${n(((l.c >> 8) & 255) / 255)}</G><B>${n((l.c & 255) / 255)}</B></Color3>`));
}).join('') + M.HANGING.map(h => thing('Chandelier', HANGER.parts, V(h.p[0], h.y, h.p[2]), one, {Room: h.n})).join(''));
const levers = folder('Levers', M.LEVERS.map(l => item('Model', l.n, '', part('Plate', 'box', V(...l.p), yaw(l.r), [2.6, 2.6, 0.3], 0x1d2024, 'metal') + part('Handle', 'cyl', V(0, 1, 0.7).applyQuaternion(yaw(l.r)).add(V(...l.p)), yaw(l.r).multiply(new T.Quaternion().setFromAxisAngle(V(0, 0, 1), Math.PI / 2)), [0.4, 2.1, 0.4], 0xc9882a, 'metal', {ghost: true}))).join(''));
const rooms = folder('Rooms', Object.entries(M.ROOMS).map(([k, r]) => item('StringValue', k.replace(/\d+$/, '').replace(/^./, c => c.toUpperCase()), `<string name="Value">${r.slice(0, 4).map(v => n(v)).join(',')},${k}</string>`)).join(''));
const lightSwitches = folder('Switches', M.switches().map(s => item('Model', s.n, '', word('Room', s.n) + part('Plate', 'box', V(...s.p), yaw(s.r), [1.1, 1.6, 0.3], 0xc8923c, 'metal', {ghost: true}) + part('Nub', 'box', V(0, 0, 0.25).applyQuaternion(yaw(s.r)).add(V(...s.p)), yaw(s.r), [0.4, 0.75, 0.3], 0xf2e6cc, 'smooth', {ghost: true}))).join(''));
const spawns = folder('Spawns', Object.entries(M.SPAWN).map(([k, l]) => folder(k, l.map((p, i) => invisible(k + (i + 1), V(p[0], p[1] + 3, p[2]), one)).join(''))).join(''));
 return item('Folder', name, '', house + props + doors + lamps + levers + lightSwitches + rooms + spawns + item('StringValue', 'Title', `<string name="Value">${esc(M.HOUSE.name)}</string>`));
};
const seeds = process.argv.slice(2).map(Number); if (!seeds.length) seeds.push(1, 4, 27);
M.mansion(); const first = world('GhostManor'), more = seeds.map(n => { chance(n); return world('House' + n); }).join('');
const guns = folder('Guns', Object.entries(GUN_PARTS).map(([k, l]) => { const q = one; return item('Model', k, '', part('Hand', 'box', V(0, 0, 0), q, [0.1, 0.1, 0.1], 0, 'smooth', {ghost: true, clear: 1}) + l.map(([f, x, y, z, w, h, d, c, t = 0], i) => part('P' + i, f, V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(t, 0, 0)), [w, h, d], c, c === 0x5a2a14 ? 'wood' : 'metal', {ghost: true})).join('')); }).join(''));
const src = f => fs.readFileSync(path.join(here, f), 'utf8'), code = (cls, name, s) => item(cls, name, `<ProtectedString name="Source">${esc(s)}</ProtectedString>`);
const doc = '<roblox version="4">\n' +
 item('Workspace', 'Workspace', num('Gravity', 196.2) + bool('StreamingEnabled', false) + '<token name="PlayerCharacterDestroyBehavior">2</token>', first + /* Duration 0: no sparkling shield */ item('SpawnLocation', 'Start', bool('Anchored', true) + cf(V(0, 0.2, 30), one) + vec('size', 8, 0.2, 8) + '<int name="Duration">0</int>' + num('Transparency', 1) + bool('CanCollide', false))) +
 item('Lighting', 'Lighting', num('Brightness', 0) + num('ClockTime', 0) + '<token name="Technology">4</token>' + '<Color3 name="Ambient"><R>0.36</R><G>0.3</G><B>0.3</B></Color3><Color3 name="OutdoorAmbient"><R>0.05</R><G>0.05</G><B>0.1</B></Color3>' + bool('GlobalShadows', true)) +
 item('ReplicatedStorage', 'ReplicatedStorage', '', folder('Configs', code('ModuleScript', 'GameConfig', luau())) + code('ModuleScript', 'Show', src('Show.luau')) + code('ModuleScript', 'Shop', src('Shop.luau')) + guns) +
 item('ServerScriptService', 'ServerScriptService', '', code('ModuleScript', 'House', src('House.luau')) + code('Script', 'Game', src('Game.server.luau'))) +
 item('ServerStorage', 'ServerStorage', '', folder('Houses', more)) +
 item('StarterPlayer', 'StarterPlayer', bool('EnableMouseLockOption', false), // Shift is for running
  item('StarterPlayerScripts', 'StarterPlayerScripts', '', code('ModuleScript', 'Stage', src('Stage.luau')) + code('ModuleScript', 'Extras', src('Extras.luau')) + code('LocalScript', 'Player', src('Player.client.luau')))) +
 '</roblox>\n';
fs.writeFileSync(path.join(here, 'GhostManor.rbxlx'), doc);
// the shadow test: one dark room, one lamp, three figures. Small, opens at once
id = 0; const room = [[0, -0.5, 0, 60, 1, 60], [0, 9, -30, 60, 20, 1], [0, 9, 30, 60, 20, 1], [-30, 9, 0, 1, 20, 60], [30, 9, 0, 1, 20, 60], [0, 19, 0, 60, 1, 60]].map((b, i) => part('Wall' + i, 'box', V(b[0], b[1], b[2]), one, b.slice(3), 0xb58a6a, 'smooth')).join('');
const lampAt = new T.Quaternion(), test = '<roblox version="4">\n' + item('Workspace', 'Workspace', '', folder('Room', room + invisible('Lamp', V(0, 4, 22), lampAt, item('SpotLight', 'Light', bool('Shadows', true) + '<token name="Face">5</token>' + num('Angle', 120) + num('Range', 60) + num('Brightness', 5)))) + item('SpawnLocation', 'Start', bool('Anchored', true) + cf(V(16, 0.2, 12), one) + vec('size', 6, 0.2, 6) + num('Transparency', 1) + bool('CanCollide', false))) +
 item('Lighting', 'Lighting', num('Brightness', 0) + num('ClockTime', 0) + '<token name="Technology">4</token>' + bool('GlobalShadows', true)) + item('ServerScriptService', 'ServerScriptService', '', code('Script', 'ShadowTest', src('ShadowTest.server.luau'))) + '</roblox>\n';
fs.writeFileSync(path.join(here, 'ShadowTest.rbxlx'), test);
console.log('houses: the old mansion and ' + seeds.join(', '));
console.log(`${(doc.match(/class="Part"/g) || []).length} parts, ${(doc.length / 1048576).toFixed(1)} MB`);
