// Runs the real Roblox scripts with made-up players. Needs two packages that are not in the repository:
// npm i luau-web@1.5.1 @rbxts/types in some folder, then: node test/luau.mjs <that folder> [players in each round ...]
import fs from 'fs'; import path from 'path'; import {fileURLToPath, pathToFileURL} from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), box = path.resolve(process.argv[2]), rounds = process.argv.slice(3).map(Number), rd = f => fs.readFileSync(path.join(here, f), 'utf8');
// Technology and PlayerCharacterDestroyBehavior are in place files, but scripts may not see them
if (!rounds.length) rounds.push(2, 4, 8, 5, 3, 8, 4, 12);
const {LuauState} = await import(pathToFileURL(path.join(box, 'node_modules/luau-web/src/index.js'))), types = f => fs.readFileSync(path.join(box, 'node_modules/@rbxts/types/include/generated', f), 'utf8');
// names of everything Roblox has
const classes = {}; for (const f of ['None.d.ts', 'PluginSecurity.d.ts']) for (const m of types(f).matchAll(/^interface (\w+)(?:<[^>\n]*>)?(?: extends ([^{\n]+?))? \{\n([\s\S]*?)^\}/gm)) { const c = classes[m[1]] ??= [null, {}]; const up = m[2]?.replace(/Omit<(\w+).*/, '$1').match(/\w+/)[0]; if (up && up !== m[1]) c[0] = up; for (const q of m[3].matchAll(/^    (?:readonly )?(\w+)(\??)([(:<]) ?(\S*)/gm)) if (!q[1].startsWith('_')) c[1][q[1]] = q[3] !== ':' || q[4] === '(this' ? 'method' : q[4].startsWith('RBXScriptSignal') ? 'event' : 'prop'; }
for (const m of fs.readFileSync(path.join(box, 'node_modules/@rbxts/types/include/roblox.d.ts'), 'utf8').matchAll(/^interface (\w+)(?: extends (\w+))?[^{\n]* \{\n([\s\S]*?)^\}/gm)) if (classes[m[1]]) for (const q of m[3].matchAll(/^\t(?:readonly )?(\w+)(\??)([(:<]) ?(\S*)/gm)) classes[m[1]][1][q[1]] ??= q[3] !== ':' ? 'method' : q[4].startsWith('RBXScriptSignal') ? 'event' : 'prop';
for (const c of Object.values(classes)) if (c[0] && !classes[c[0]]) c[0] = null;
const enums = {}; for (const m of types('enums.d.ts').matchAll(/export namespace (\w+) \{\n([\s\S]*?)^    \}/gm)) enums[m[1]] = [...m[2].matchAll(/interface (\w+) extends/g)].map(q => q[1]);
// the place file
const xml = fs.readFileSync(process.env.PLACE || path.join(here, '../roblox/GhostManor.rbxlx'), 'utf8'), un = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&'), lines = [], src = {}, wrong = new Set(); let depth = -1; const FILE = {size: 'Size', shape: 'Shape', Color3uint8: 'Color', TopSurface: 'x', BottomSurface: 'x'};
const has = (c, k) => { for (; c; c = classes[c][0]) if (classes[c][1][k]) return true; return false; };
for (const m of xml.matchAll(/<Item class="(\w+)"[^>]*><Properties>([\s\S]*?)<\/Properties>|<\/Item>/g)) {
 if (m[0] === '</Item>') { depth--; continue; } depth++; const [, c, p] = m, g = r => (p.match(r) || [])[1], n = un(g(/name="Name">([^<]*)/) || c), v3 = t => { const q = g(new RegExp(`name="${t}">([\\s\\S]*?)</(?:Vector3|CoordinateFrame)>`)); return q ? ['X', 'Y', 'Z'].map(k => q.match(`<${k}>([^<]*)`)[1]).join(' ') : ''; };
 if (!classes[c]) wrong.add('class ' + c); for (const q of p.matchAll(/ name="(\w+)">/g)) { const k = FILE[q[1]] || q[1]; if (k !== 'x' && !['Name', 'Source'].includes(k) && !["Technology", "PlayerCharacterDestroyBehavior"].includes(k) && !has(c, k)) wrong.add(c + '.' + k); }
 const s = p.match(/name="Source">([\s\S]*?)<\/ProtectedString>/); if (s) src[n] = un(s[1]);
 lines.push([depth, c, n, v3('CFrame'), v3('size'), g(/name="Anchored">(\w+)/) || '', un(g(/name="Value">([^<]*)/) || '')].join('|'));
}
const T = o => '{' + Object.entries(o).map(([k, v]) => `["${k}"]=${Array.isArray(v) ? `{${v[0] ? `"${v[0]}"` : 'false'},{${Object.entries(v[1]).map(([a, b]) => `["${a}"]="${b}"`).join(',')}}}` : `"${v}"`}`).join(',') + '}';
const used = new Set(['DataModel', 'Workspace', 'Camera', 'Terrain', 'Player', 'PlayerGui', 'Humanoid', 'Motor6D', 'MeshPart', 'Decal', 'Accessory', 'Shirt', 'BodyColors', 'Sound', 'AnimationConstraint', 'BallSocketConstraint', 'Weld', 'Attachment', 'HumanoidDescription', 'TextButton', 'TextLabel', ...lines.map(l => l.split('|')[1])]); for (const s of Object.values(src)) for (const m of s.matchAll(/(?:Instance\.new|GetService|IsA|OfClass)\("(\w+)"/g)) used.add(m[1]);
for (const x of Object.values(src)) for (const m of x.matchAll(/"(Text(?:Button|Label))"/g)) used.add(m[1]);
for (const u of [...used]) for (let c = u; c && classes[c]; c = classes[c][0]) used.add(c);
const en = 'ENUMS = {' + Object.entries(enums).filter(([k]) => Object.values(src).some(s => s.includes('Enum.' + k)) || ['UserInputState', 'HumanoidRigType', 'RaycastFilterType', 'CameraType'].includes(k)).map(([k, v]) => `${k}={${v.map(i => `["${i}"]=true`).join(',')}}`).join(',') + '}';
const body = `local REALTYPE = typeof\nlocal game, workspace, typeof, ERRORS, PLAYED, BOUND, LOAD, CLASSES, ENUMS\nERRORS, PLAYED, BOUND = {}, {}, {}\nCLASSES = ${T(Object.fromEntries([...used].filter(c => classes[c]).map(c => [c, classes[c]])))}\n${en}\nlocal ROUNDS = {${rounds}}\n${rd('luau/fake.luau')}
LOAD([==[\n${lines.join('\n')}\n]==])
local LOADED = {}; local function warn(m) ERRORS[#ERRORS + 1] = "warn: " .. m end local print = function() end
local FILES = {}; local require = function(m) if not LOADED[m.Name] then LOADED[m.Name] = FILES[m.Name](m) end return LOADED[m.Name] end
${Object.keys(src).filter(n => n !== 'Game' && n !== 'Player').map(n => `FILES.${n} = function(script)\n${src[n]}\nend`).join('\n')}
local function GAME(script)\n${src.Game}\nend\nlocal function CLIENT(script)\n${src.Player}\nend\n${rd('luau/play.luau')}`;
if (process.env.DUMP) fs.writeFileSync(process.env.DUMP, body);
let bad = wrong.size; if (bad) console.log('not in Roblox, but in the place file:', [...wrong].join(', '));
const st = await LuauState.createAsync({});
for (const [n, s] of Object.entries(src)) { const f = st.loadstring(s, n); if (typeof f !== 'function') { bad++; console.log('FAIL', n, f); } else console.log('ok   compiles:', n); }
const f = st.loadstring(body, 'all'); if (typeof f !== 'function') { console.log('FAIL', String(f).slice(0, 500)); process.exit(1); }
const r = await f(); const [text, errors, n] = Array.isArray(r) ? r : [r]; console.log(text); if (n) { bad++; console.log(`FAIL ${n} errors, the first ones:\n${errors}`); }
console.log(bad ? 'NOT RIGHT' : 'all right'); process.exit(bad ? 1 : 0);
