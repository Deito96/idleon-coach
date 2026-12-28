// Legt eine Kopie des öffentlichen Profils neben die Seite. Sie dient nur als Reserve, falls der direkte Abruf nicht klappt.
import fs from 'node:fs'; const { profil } = JSON.parse(fs.readFileSync('config.json'));
try {
  const r = await fetch(`https://profiles.idleontoolbox.workers.dev/api/profiles/?profile=${encodeURIComponent(profil)}`, { signal: AbortSignal.timeout(30000) }); const t = await r.text();
  if (!r.ok || !JSON.parse(t).data) throw new Error(`Status ${r.status}`);
  fs.mkdirSync('dist/data', { recursive: true }); fs.writeFileSync(`dist/data/${profil.toLowerCase()}.json`, t); console.log('Profilkopie gespeichert:', profil);
} catch (e) { console.log(`::warning::Keine Profilkopie (${e.message}). Die Seite lädt direkt von Toolbox.`); }
