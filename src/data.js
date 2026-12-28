import { API } from './config.js';
// Zuerst live von Toolbox. Lehnt Toolbox das ab, gilt der letzte Stand aus diesem Browser, und der direkte Abruf pausiert einen Tag.
const CACHE = 'coach-profile-v1'; const key = (p) => `./_profil/${encodeURIComponent(p.toLowerCase())}`;
const get = async (url, ms) => { const c = new AbortController(); const t = setTimeout(() => c.abort(), ms); try { const r = await fetch(url, { signal: c.signal, cache: 'no-store' }); if (!r.ok) throw Object.assign(new Error(`Status ${r.status}`), { status: r.status }); return await r.text(); } finally { clearTimeout(t); } };
export const save = async (p, txt) => { try { (await caches.open(CACHE)).put(key(p), new Response(txt)); } catch { /* ohne Zwischenspeicher weiter */ } };
const cached = async (p) => { try { const r = await (await caches.open(CACHE)).match(key(p)); return r ? await r.text() : null; } catch { return null; } };
const when = (t) => { try { return JSON.parse(t).lastUpdated ?? 0; } catch { return -1; } };
const PAUSE = 'coach.abrufPause'; const paused = () => { try { return Date.now() < Number(localStorage.getItem(PAUSE)); } catch { return false; } };
export const load = async (p) => {
  let missing = false;
  if (!paused()) try { const t = await get(API + encodeURIComponent(p), 20000); if (when(t) >= 0) { save(p, t); return { txt: t, src: 'live' }; } } catch (e) { missing = e.status === 404; if (!missing && navigator.onLine !== false) try { localStorage.setItem(PAUSE, Date.now() + 864e5); } catch { /* egal */ } }
  if (missing) throw new Error(`Toolbox kennt kein öffentliches Profil „${p}“. Prüfe den Namen und ob das Profil in Toolbox auf öffentlich steht.`);
  const old = await cached(p); if (old) return { txt: old, src: 'browser' };
  return null; // noch nie geladen: die Seite zeigt, wie es geht
};
