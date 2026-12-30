// Puts everything into one page that needs no internet: index.html
import {build} from 'esbuild';
import {readFileSync, writeFileSync} from 'node:fs';
const r = await build({entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2022', write: false, legalComments: 'none', loader: {'.mp3': 'binary'}});
const js = r.outputFiles[0].text.replaceAll('</script', '<\\/script');
writeFileSync(process.argv[2] || 'index.html', readFileSync('src/shell.html', 'utf8').replace('<!--GAME-->', () => `<script>${js}</script>`));
console.log('built', Math.round(js.length / 1024) + ' KB');
