import * as T from './toolbox.js';
import { STATS, charStats, explain } from './stats.js';
import { nm, num } from './util.js';
import { hint } from './hints.js';
import account from './rules/account.js';
import worlds from './rules/worlds.js';
import chars from './rules/chars.js';
import alerts from './rules/alerts.js';
import p2w from './rules/p2w.js';
export const RULES = [...account, ...worlds, ...chars, ...alerts, ...p2w];

export const parse = (raw) => {
  const j = typeof raw === 'string' ? JSON.parse(raw) : raw;
  const p = j?.data ? T.parseData(j.data, j.charNames, j.companion, j.guildData, j.serverVars, j.accountCreateTime, j.tournament) : T.parseData(j);
  if (!p?.account || !p?.characters?.length) throw new Error('In diesen Daten steckt kein lesbarer Account.');
  return { ...p, lastUpdated: j.lastUpdated ?? p.account?.timeAway?.GlobalTime * 1000 };
};
const SEITEN = new Set(__SEITEN__);
const bad = /undefined|NaN|\[object/;
export const analyse = (raw) => {
  const { account: a, characters: cs, lastUpdated } = parse(raw);
  globalThis.__acc = a;
  let items = []; try { items = T.getCachedAllItems(cs, a) ?? []; } catch { /* leer */ }
  const st = charStats(a, cs);
  const best = (id) => { const r = st.map((x) => ({ c: x.c, v: x.s[id]?.v ?? -1, x })).sort((p, q) => q.v - p.v)[0]; return r; };
  const memo = {};
  const lines = (id, c) => (memo[`${id}|${c.name}`] ??= explain(st.find((x) => x.c === c)?.s[id]?.b));
  const ctx = { a, cs, st, best, lines, items, lastUpdated };
  const steps = []; const errors = [];
  for (const r of RULES) {
    try {
      for (const s of r.run(ctx) ?? []) {
        const step = { cat: r.cat, rule: r.id, ...s, how: (s.how ?? []).filter((h) => h && !bad.test(h)) };
        if (!SEITEN.has(step.page)) step.page = null; // Toolbox hat die Seite umbenannt: Link weglassen
        if (bad.test(`${step.title}${step.why}${step.where ?? ''}${step.who ?? ''}`)) { errors.push([r.id, 'Unvollständige Daten']); continue; }
        // Reihenfolge: Nutzen, mit Bonus für kurze Aufgaben (bei AFK zählt nur das Einrichten)
        step.score = Math.round((step.nutzen * 10 - 6 * Math.log2(Math.max(1, step.min) / 5 + 1)) * 10) / 10;
        steps.push(step);
      }
    } catch (e) { errors.push([r.id, e.message]); }
  }
  steps.sort((x, y) => y.score - x.score);
  const stats = STATS.map((s) => { const b = best(s.id); if (!b || b.v < 0) return null; return { id: s.id, name: s.name, cat: s.cat, unit: s.unit, who: b.c.name, value: b.v, chars: st.map((x) => ({ name: x.c.name, v: x.s[s.id]?.v })), lines: lines(s.id, b.c).sort((x, y) => y.share - x.share).map(({ otherClass, ...l }) => ({ ...l, hint: l.empty ? hint(l.name) : '' })) }; }).filter(Boolean);
  const vip = cs.map((c) => ({ name: c.name, cls: nm(c.class), level: c.level, target: nm(c.afkTarget), map: nm(c.currentMap), skills: Object.entries(c.skillsInfo ?? {}).filter(([, v]) => v?.level > 0).map(([k, v]) => [nm(k), v.level]) }));
  return { steps, errors, stats, chars: vip, lastUpdated, account: { name: cs[0].name, tome: a.tome?.totalPoints ?? null, bundles: (a.bundles ?? []).filter((b) => b.owned).length, pets: (a.companions?.list ?? []).filter((x) => x.acquired).length }, tree: a, rawChars: cs };
};
// Datenbrowser: liefert eine Ebene eines beliebigen Bereichs
export const peek = (root, path) => {
  let v = root; for (const k of path) v = v?.[k];
  const short = (x) => x == null ? '–' : typeof x === 'number' ? num(x) : typeof x === 'boolean' ? (x ? 'ja' : 'nein') : typeof x === 'string' ? x.replace(/_/g, ' ').slice(0, 220) : null;
  if (v == null || typeof v !== 'object') return { value: short(v) };
  return { rows: Object.entries(v).filter(([, x]) => typeof x !== 'function').slice(0, 600).map(([k, x]) => { const s = short(x); if (s != null) return { k, s }; const n = Object.keys(x).length; const label = x.displayName ?? x.name ?? x.bubbleName ?? x.saltName; return { k, label: label ? nm(label) : null, info: [x.level != null && typeof x.level !== 'object' ? `Lv ${num(x.level)}${x.maxLevel ? ` / ${num(x.maxLevel)}` : ''}` : '', x.acquired === true ? 'vorhanden' : ''].filter(Boolean).join(' · '), n, open: true }; }) };
};
