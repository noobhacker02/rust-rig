// Nothing in here may look or behave like something bad: the owner opens this repository on other computers too (30 Dec 2026, team/notes/safety.md).
//   node tools/safe.mjs        two seconds, no browser. Part of test/list.cjs, the first test of every run
// That the finished game asks for nothing from outside while it runs is what test/frame.cjs looks at.
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../..'),
 bad = [],
 files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {cwd: root, encoding: 'utf8', maxBuffer: 1 << 26})
  .split('\0')
  .filter(f => f && fs.existsSync(path.join(root, f))),
 PROGRAM = /\.(exe|dll|bat|cmd|ps1|psm1|msi|scr|jar|apk|dmg|pkg|so|dylib|vbs|hta|lnk|iso|zip|rar|7z|gz|tgz|xz|tar|wasm|node|docm|xlsm)$/i,
 // the first letters of programs and archives, whatever the file is called: Windows, Linux, Mac, zip, gzip, rar, 7z
 MAGIC = ['4d5a', '7f454c46', 'cffaedfe', 'cafebabe', '504b0304', '1f8b08', '52617221', '377abcaf'],
 DATA = /\.(jpg|png|webp|gif|bin|woff2?|mp3|ogg|wav)$/i,
 // turns text into code, unpacks hidden data into a file, or talks to somebody
 CODE =
  /\beval\(|\bnew Function\(|\batob\(|createObjectURL|\.download\b|XMLHttpRequest|\bfetch\(|new WebSocket|sendBeacon|serviceWorker|importScripts|new Worker\(|document\.cookie/,
 // characters nobody sees, which make code look like something else
 HIDDEN = /[\u202a-\u202e\u2066-\u2069\u200b-\u200d\u2060\u00ad]/;
let text = 0;
for (const f of files) {
 const b = fs.readFileSync(path.join(root, f)),
  head = b.subarray(0, 4).toString('hex');
 if (PROGRAM.test(f) || MAGIC.some(m => head.startsWith(m))) bad.push(`${f}: a program or an archive`);
 if (DATA.test(f)) continue;
 text++;
 const t = b.toString('utf8'),
  h = HIDDEN.exec(t);
 if (h) bad.push(`${f}: a hidden character (U+${h[0].codePointAt(0).toString(16)}) in line ${t.slice(0, h.index).split('\n').length}`);
 if (/^games\/rust-rig\/src\//.test(f)) {
  const c = CODE.exec(t.replace(/^\s*\/\/.*$/gm, ''));
  if (c) bad.push(`${f}: ${c[0]} has no place in the game`);
 }
 // the finished file: three.js can load pictures with fetch() and XMLHttpRequest, nobody calls it. The rest is not even in there
 if (f === 'games/rust-rig/index.html') {
  const c = /\beval\(|\bnew Function\(|\batob\(|createObjectURL|\.download\b|new WebSocket|sendBeacon|document\.cookie|importScripts/.exec(t);
  if (c) bad.push(`${f}: ${c[0]}`);
 }
}
for (const t of bad) console.log('FAIL ' + t);
console.log(bad.length ? `RED: ${bad.length} things that do not belong here` : `GREEN: ${files.length} files, ${text} of them text, nothing bad`);
process.exit(bad.length ? 1 : 0);
