// Lässt alle Regeln über die Testprofile von Toolbox laufen. Schlägt das fehl, bleibt die letzte gute Version online.
import fs from 'node:fs'; import { analyse } from '../build/engine.mjs';
const dir = `${process.env.TOOLBOX ?? './toolbox'}/__test__/fixtures`; const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json')); let bad = 0; let ok = 0;
for (const f of files) {
  const txt = fs.readFileSync(`${dir}/${f}`, 'utf8'); if (!JSON.parse(txt).data) continue;
  try {
    const r = analyse(txt); const text = JSON.stringify(r.steps); const fail = r.steps.length < 10 || r.errors.length > 5 || r.stats.length < 4 || /undefined|NaN/.test(text) || new Set(r.steps.map((s) => s.id)).size !== r.steps.length;
    console.log(fail ? 'FEHLER' : 'ok', f, `${r.steps.length} Schritte`, r.errors.length ? JSON.stringify(r.errors) : ''); if (fail) bad++; else ok++;
  } catch (e) { bad++; console.log('FEHLER', f, e.message); }
}
if (bad || !ok) process.exit(1);
