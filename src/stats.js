import * as T from './toolbox.js';
import { nm, num } from './util.js';
import { hint } from './hints.js';
// Zerlegt eine Toolbox-Aufschlüsselung und rechnet aus, wie stark jede Quelle wirkt.
const val = (n) => T.evaluateBreakdownNode(n);
const walk = (nodes, parents, out) => {
  for (const n of nodes ?? []) {
    if (!n) continue;
    if (n.children) { if (n.combine !== 'list') walk(n.children, [...parents, n], out); }
    else out.push({ n, parents });
  }
  return out;
};
export const explain = (breakdown) => {
  if (!breakdown?.tree) return [];
  const root = { name: '', combine: breakdown.combine ?? 'product', children: breakdown.tree.filter(Boolean) };
  const total = val(root);
  return walk(root.children, [root], []).map(({ n, parents }) => {
    const old = n.value; const mult = n.unit === 'multiplier';
    // Anteil: um wie viel % sinkt der Endwert ohne diese Quelle
    n.value = mult ? 1 : 0; const without = val(root); n.value = old;
    // Hebel: was bringen +100 Punkte additiv bzw. +10 % beim Multiplikator
    n.value = mult ? old * 1.1 : (Number(old) || 0) + 100; const more = val(root); n.value = old;
    const group = [...parents].reverse().find((p) => p.name)?.name ?? '';
    let link = null; try { link = T.breakdownLinkFor(n)?.url ?? null; } catch { /* nur ein Link */ }
    const name = /^(equipment|gallery|hat rack|cape vine)$/i.test(n.name) && group ? `${n.name} (${nm(group)})` : n.name;
    return {
      name: String(name).replace(/_/g, ' '), value: Number(old) || 0, unit: n.unit ?? 'flat', link,
      share: total ? Math.max(0, 1 - without / total) : 0, lever: total ? more / total - 1 : 0,
      empty: mult ? Math.abs((Number(old) || 1) - 1) < 1e-9 : !Number(old), otherClass: !!n.otherClass
    };
  });
};
export const STATS = [
  { id: 'drop', name: 'Drop Rate', cat: 'drop', unit: 'x', get: (c, a, cs) => { const r = T.getDropRate(c, a, cs); return [r?.dropRate, r?.breakdown]; } },
  { id: 'damage', name: 'Schaden', cat: 'damage', unit: '', get: (c, a, cs, p) => [p?.maxDamage, p?.damageBreakdown] },
  { id: 'gfood', name: 'Gold Food', cat: 'goldfood', unit: 'x', get: (c, a, cs) => { const r = T.getGoldenFoodMulti(c, a, cs); return [r?.value, r?.breakdown]; } },
  { id: 'exp', name: 'Klassen-EXP', cat: 'chars', unit: 'x', get: (c, a, cs) => { const r = T.getClassExpMulti(c, a, cs); return [r?.value, r?.breakdown]; } },
  { id: 'cash', name: 'Münzen', cat: 'chars', unit: 'x', get: (c, a, cs, p) => { const r = T.getCashMulti(c, a, cs, p); return [r?.cashMulti, r?.breakdown]; } },
  { id: 'afk', name: 'AFK Gains', cat: 'skilling', unit: '%', get: (c, a, cs) => { const r = T.getAfkGain(c, cs, a); return [r?.afkGains == null ? null : r.afkGains * 100, r?.breakdown]; } },
  { id: 'kpk', name: 'Kill per Kill', cat: 'damage', unit: 'x', get: (c, a, cs, p) => [p?.killPerkill?.value, p?.killPerkill?.breakdown] },
  { id: 'statue', name: 'Doppelte Statuen', cat: 'statues', unit: '%', get: (c, a, cs) => { const r = T.getDoubleStatueDrop(a, c, cs); return [r?.value, r?.breakdown]; } }
];
export const charStats = (a, cs) => cs.map((c) => {
  let p = {}; try { p = T.getMaxDamage(c, cs, a) ?? {}; } catch { /* Wert fehlt dann */ }
  const s = {};
  for (const st of STATS) { try { const [v, b] = st.get(c, a, cs, p); s[st.id] = { v: Number.isFinite(v) ? v : null, b }; } catch { s[st.id] = { v: null }; } }
  return { c, p, s };
});

// Trennt leere Quellen in erreichbar, Pet, Bundle und nicht beeinflussbar
const PAID = /bundle|pack$|gem shop/i; const LUCK = /^vote|april|event bonus|server/i;
export const gaps = (lines, a) => {
  const pets = new Set((a.companions?.list ?? []).filter((x) => !x.acquired).map((x) => nm(x.name)));
  const off = new Set((a.companions?.list ?? []).filter((x) => /not_officially|only_100/i.test(x.effect ?? '')).map((x) => nm(x.name)));
  const isPet = (l) => { const n = nm(l.name.replace(/companion|\(|\)/gi, '')); return /companion/i.test(l.name) || pets.has(n); };
  const seen = new Set();
  const g = { frei: [], pets: [], bundles: [], klein: 0, additiv: null };
  for (const l of [...lines].sort((x, y) => y.lever - x.lever)) {
    const small = l.unit !== 'multiplier' && l.lever < 0.05;
    if (small && l.unit === 'percent') g.additiv = Math.max(g.additiv ?? 0, l.lever);
    if (!l.empty || l.otherClass || LUCK.test(l.name) || off.has(nm(l.name.replace(/companion|\(|\)/gi, ''))) || seen.has(l.name + l.unit)) continue; seen.add(l.name + l.unit);
    if (PAID.test(l.name)) g.bundles.push(l); else if (isPet(l)) g.pets.push(l); else if (small) g.klein++; else if (/nur auf Bundle-Items/.test(hint(l.name))) g.bundles.push(l); else g.frei.push(l);
  }
  return g;
};
export const lever = (l) => {
  const v = l.unit === 'multiplier' ? 'wirkt voll als Multiplikator' : `+${l.unit === 'percent' ? '10 %' : '10'} hier = rund +${num(l.lever * 10, 1)} % gesamt`;
  const h = hint(l.name); return h ? `${h}. ${v[0].toUpperCase()}${v.slice(1)}` : v;
};
