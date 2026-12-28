// Nur was dem Account wirklich fehlt. Gekaufte Bundles und vorhandene Pets tauchen nie auf.
import * as T from '../toolbox.js';
import { gaps } from '../stats.js';
import { nm, list, pl, text } from '../util.js';
const TOP = [/drop/i, /damage/i, /golden|gold food/i, /afk/i, /multikill|kill per/i, /all stat|class exp|exp/i, /bubble|cooking|lab|printer|farm|research|kruk/i];
export default [
  { id: 'pets', cat: 'p2w', run: ({ a }) => { const c = a.companions; const L = (c?.list ?? []).filter((x) => x?.name && x.effect && !x.acquired && !/filler|blank|not_officially|only_100/i.test(x.effect)); if (!L.length) return []; const w = (x) => { const i = TOP.findIndex((r) => r.test(x.effect)); return i < 0 ? 9 : i; }; const out = [];
    if (c.tokens?.remaining > 0) out.push({ id: 'pet-token', title: `${c.tokens.remaining} Pet-Token einlösen`, nutzen: 9, min: 2, mode: 'klick', cat: 'daily', why: 'Den Token hast du schon, er kostet nichts mehr.', how: L.sort((x, y) => w(x) - w(y)).slice(0, 6).map((x) => `${nm(x.name)}: ${text(x.effect)}`), page: '/account/misc/tournament' });
    out.push({ id: 'p2w-pets', p2w: true, title: `${L.length} Pets fehlen dir`, nutzen: 5, min: 2, mode: 'klick', why: 'Pets gibt es auch gratis über den Gratis-Claim und Pet Crystals. Schneller geht es nur mit Gems.', how: L.sort((x, y) => w(x) - w(y)).slice(0, 10).map((x) => `${nm(x.name)}: ${text(x.effect)}`), page: '/account/misc/tournament' }); return out; } },
  { id: 'bundles', cat: 'p2w', run: ({ a }) => { const m = (a.bundles ?? []).filter((b) => !b.owned && T.bundles?.[b.name]); const own = (a.bundles ?? []).filter((b) => b.owned).length; if (!m.length) return [];
    const c = m.map((b) => ({ b, d: T.bundles[b.name], i: Object.keys(T.itemSources?.bundles?.[b.name] ?? {}).map((r) => T.items[r]).filter((i) => i?.UQ1txt) })).filter((x) => x.i.length);
    return [{ id: 'p2w-bundles', p2w: true, title: `${m.length} Bundles besitzt du nicht`, nutzen: 3, min: 1, mode: 'klick', why: `${own} hast du schon, die zählen hier nicht. Kein Schritt in deiner F2P-Liste setzt eines davon voraus. Viele sind nicht dauernd im Shop.`, how: c.slice(0, 14).map((x) => `${x.d.name ? nm(x.d.name) : `Bundle mit ${nm(x.i[0].displayName)}`} (${x.b.price ?? x.d.price} $): ${list(x.i.map((i) => `${nm(i.displayName)} ${i.UQ1val} ${nm(i.UQ1txt)}`), 2)}`), page: '/account/prem-currency/bundles' }]; } },
  { id: 'p2w-stats', cat: 'p2w', run: ({ a, best, lines }) => [['drop', 'Drop Rate'], ['damage', 'Schaden'], ['gfood', 'Gold Food']].flatMap(([id, name]) => {
    const g = gaps(lines(id, best(id).c), a); const all = [...g.bundles.filter((l) => l.lever >= 0.05), ...g.pets.filter((l) => l.lever >= 0.05)]; if (!all.length) return [];
    return [{ id: `p2w-${id}`, p2w: true, title: `${name}: ${pl(all.length, 'Bonus', 'Boni')} über Pets oder Bundles`, nutzen: 5, min: 1, mode: 'klick', why: 'So viel Vorsprung haben Zahler hier. Pets gehen auch gratis, dauern aber länger.', how: all.map((l) => { const p = (a.companions?.list ?? []).find((x) => !x.acquired && nm(x.name) === nm(l.name.replace(/companion|\(|\)/gi, ''))); return `${l.name}: ${p ? text(p.effect) : g.bundles.includes(l) ? 'aktuell nur auf Bundle-Items bekannt' : 'Pet'}`; }), page: '/account/misc/tournament' }];
  }) }
];
