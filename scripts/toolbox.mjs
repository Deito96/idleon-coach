// Installiert nur die Pakete, die der Rechenkern von Toolbox wirklich braucht. Fehlende erkennt es am Probebau selbst.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync, spawnSync } from 'node:child_process';
const dir = path.resolve(process.env.TOOLBOX ?? './toolbox'); const p = JSON.parse(fs.readFileSync(`${dir}/package.json`)); const v = { ...p.devDependencies, ...p.dependencies };
const need = new Set(['date-fns', 'lodash.merge', 'core-js']); const pkg = (s) => s.split('/').slice(0, s.startsWith('@') ? 2 : 1).join('/');
for (let round = 0; round < 12; round++) {
  fs.rmSync('build/dep', { recursive: true, force: true }); fs.mkdirSync('build/dep', { recursive: true }); fs.writeFileSync('build/dep/package.json', '{"private":true}');
  execFileSync('npm', ['i', '--no-save', '--ignore-scripts', '--no-audit', '--no-fund', '--legacy-peer-deps', ...[...need].map((n) => `${n}@${v[n] ?? 'latest'}`)], { cwd: 'build/dep', stdio: 'inherit' });
  fs.rmSync(`${dir}/node_modules`, { recursive: true, force: true }); fs.renameSync('build/dep/node_modules', `${dir}/node_modules`);
  const r = spawnSync('node', ['scripts/build.mjs', 'test'], { env: { ...process.env, TOOLBOX: dir }, encoding: 'utf8' }); if (r.status === 0) { console.log('Pakete:', [...need].join(', ')); process.exit(0); }
  // Nur Pakete nachladen, die Toolbox selbst in ihrer package.json führt
  const miss = [...`${r.stdout}${r.stderr}`.matchAll(/Could not resolve "([^"]+)"/g)].map((m) => pkg(m[1])).filter((n) => v[n] && !need.has(n));
  if (!miss.length) { console.error(r.stderr); process.exit(1); } miss.forEach((n) => need.add(n));
}
process.exit(1);
