import { API } from './config.js';
// Reihenfolge: live von Toolbox, dann die Kopie von GitHub, dann der letzte Stand aus diesem Browser.
const CACHE = 'coach-profile-v1'; const key = (p) => `./_profil/${encodeURIComponent(p.toLowerCase())}`;
const get = async (url, ms) => { const c = new AbortController(); const t = setTimeout(() => c.abort(), ms); try { const r = await fetch(url, { signal: c.signal, cache: 'no-store' }); if (!r.ok) throw Object.assign(new Error(`Status ${r.status}`), { status: r.status }); return await r.text(); } finally { clearTimeout(t); } };
export const save = async (p, txt) => { try { (await caches.open(CACHE)).put(key(p), new Response(txt)); } catch { /* ohne Zwischenspeicher weiter */ } };
const cached = async (p) => { try { const r = await (await caches.open(CACHE)).match(key(p)); return r ? await r.text() : null; } catch { return null; } };
const when = (t) => { try { return JSON.parse(t).lastUpdated ?? 0; } catch { return -1; } };
export const load = async (p) => {
  let missing = false;
  try { const t = await get(API + encodeURIComponent(p), 20000); if (when(t) >= 0) { save(p, t); return { txt: t, src: 'live' }; } } catch (e) { missing = e.status === 404; }
  if (missing) throw new Error(`Toolbox kennt kein öffentliches Profil „${p}“. Prüfe den Namen und ob das Profil in Toolbox auf öffentlich steht.`);
  const c = []; try { const t = await get(`./data/${encodeURIComponent(p.toLowerCase())}.json`, 20000); if (when(t) >= 0) c.push({ txt: t, src: 'kopie' }); } catch { /* keine Kopie */ }
  const old = await cached(p); if (old) c.push({ txt: old, src: 'browser' });
  if (!c.length) throw new Error('Die Toolbox-Daten sind gerade nicht erreichbar. Prüfe deine Verbindung oder lade die Daten unten als Datei.');
  return c.sort((a, b) => when(b.txt) - when(a.txt))[0];
};
