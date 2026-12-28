import { build } from 'esbuild';
import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process';
const TB = path.resolve(process.env.TOOLBOX ?? './toolbox'); const OUT = path.resolve('dist');
if (!fs.existsSync(TB + '/parsers')) throw new Error(`Toolbox-Code nicht gefunden: ${TB}`);
const base = { bundle: true, alias: { '@tb': TB }, tsconfig: TB + '/tsconfig.json', loader: { '.js': 'jsx', '.woff2': 'file' }, jsx: 'automatic', nodePaths: [TB + '/node_modules', path.resolve('node_modules')], define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'warning', legalComments: 'none' };
const seiten = (d, p = '') => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? seiten(`${d}/${e.name}`, `${p}/${e.name}`) : [`${p}/${e.name.replace(/\.[jt]sx?$/, '')}`.replace(/\/index$/, '') || '/']);
base.define.__SEITEN__ = JSON.stringify(seiten(TB + '/pages'));
if (process.argv[2] === 'test') { await build({ ...base, entryPoints: ['src/engine.js'], outfile: 'build/engine.mjs', format: 'esm', platform: 'node' }); }
else {
  fs.rmSync(OUT, { recursive: true, force: true }); fs.cpSync('public', OUT, { recursive: true });
  const git = (f) => { try { return execSync(`git -C "${TB}" log -1 --format=${f}`).toString().trim(); } catch { return ''; } };
  const info = { toolbox: git('%h'), toolboxDatum: git('%cI'), gebaut: new Date().toISOString(), repo: process.env.GITHUB_REPOSITORY ?? '' };
  const note = '/* IdleOn Coach, GPL-3.0. Enthält Code von Idleon Toolbox (https://github.com/Morta1/IdleonToolbox), GPL-3.0, unverändert gebündelt. */';
  await build({ ...base, define: { ...base.define, __INFO__: JSON.stringify(info) }, entryPoints: { worker: 'src/worker.js', app: 'src/app.js' }, outdir: OUT, format: 'iife', platform: 'browser', target: 'es2020', minify: true, banner: { js: note } });
  const v = Date.now().toString(36); const h = fs.readFileSync(OUT + '/index.html', 'utf8').replaceAll('__V__', v); fs.writeFileSync(OUT + '/index.html', h);
  fs.writeFileSync(OUT + '/version.json', JSON.stringify(info)); console.log('Fertig:', info);
}
