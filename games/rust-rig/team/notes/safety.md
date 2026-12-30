# Is anything bad in here? (30 Dec 2026, 15:02 UTC, asked for by the owner)

| Looked at | How | Found |
|---|---|---|
| Programs, archives, installers, links, submodules | list of all 429 files, and the real type of every picture and data file | none, every file is what its name says |
| Malware | 5,884 public YARA rules (Neo23x0/signature-base) on every file; the scanner finds a made-up web shell | 0 hits |
| What the finished game does | opened as a file in Chromium for 24 s, every request written down | nothing goes to the internet, no download, no window, no worker, no cookie, no right asked for |
| Hidden or packed code in the game | `eval`, `new Function`, `atob`, `createObjectURL`, `.download` in `index.html` | 0 of each. Long lines are the pictures and the bundler |
| Characters that disguise code | bidi and zero-width characters in 331 text files | none |
| Keys and passwords | 1,392 old versions on all branches, 333 MB | none |
| GitHub's automation | `rust-rig.yml` | may only read, uses no secrets, only GitHub's own actions |
| Packages | `npm audit`, where they come from | only registry.npmjs.org. One warning: esbuild up to 0.24.2, its test server can be read by other web pages. We never start that server and it is not in the game |

**Only somebody who builds the game starts programs:** `npm install` brings in esbuild (a program), the tests start a browser that a script controls. Whoever only wants to play or read needs neither.

## Keep it this way
- No programs, no archives in the repository. No code in the game that loads something or talks to anybody
- With the next new build: esbuild to the newest version, then the whole test run
- `tools/safe.mjs` looks at that in two seconds: no programs or archives among the files (by name and by their first letters), no hidden characters, nothing in `src/` that loads, unpacks or talks to anybody. It is part of `test/list.cjs`, the first test of every run. That the running game asks for nothing from outside is checked by `test/frame.cjs`
- Not looked at: who else may write to the repository (the owner sees it under Settings, Collaborators); `main` has no protection against being overwritten
