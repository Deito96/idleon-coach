// Woher kommt eine Bonusquelle? Kurze Erklärungen plus passende Items aus den Spieldaten.
import { items, itemSources } from './toolbox.js';
import { nm, num, list } from './util.js';
const TEXT = [
  [/tesseract map/i, 'Arcane Cultist: auf den Tesseract-Maps Tachyonen farmen, jede Map hat eigene Boni'],
  [/royal statue/i, 'Royal Guardian: Royal Statues mit Fund-Items leveln'],
  [/royal guardian family/i, 'Familienbonus: einen Royal Guardian hochleveln'],
  [/menagerie/i, 'Luminous Menagerie in World 7: Rang erhöhen und Boosts kaufen'],
  [/jelly operator/i, 'Jelly Operator in World 7: Operationen abschließen, tägliche Versuche nutzen'],
  [/^card multi/i, 'Passive Karten der höchsten Bosse sammeln'],
  [/celestial skull/i, 'Celestial Skulls: die angezeigten Account-Ziele erfüllen'],
  [/equinox/i, 'Equinox in World 3: neue Träume abschließen (Research Grid schaltet mehr frei)'],
  [/coral kid/i, 'Coral Kid in World 7: Upgrades mit Divinity-Punkten kaufen'],
  [/weekly boss/i, 'Wochenboss in World 2: Bonus kaufen, gilt nur diese Woche'],
  [/meritocracy/i, 'Wird wöchentlich von allen gewählt, nur abstimmen möglich'],
  [/curses/i, 'Gebets-Flüche: Gebet mit Schadensfluch ablegen'],
  [/golden kebab|golden food/i, 'Goldenes Food in einen freien Food-Slot legen'],
  [/reliquarium|minehead/i, 'Minehead in World 7: nächsten Gegner besiegen'],
  [/schematic/i, 'The Hole: Schematics bei Kaipu kaufen'],
  [/vial/i, 'Alchemy: das passende Vial entdecken und auf Lv 13 bringen'],
  [/ninja mastery/i, 'Sneaking: Ninja-Mastery-Stufe erhöhen'],
  [/armor set/i, 'Ein vollständiges Rüstungsset einmal tragen und beim Smithy freischalten'],
  [/button/i, 'The Button in World 7: weiterdrücken'], [/glimbo/i, 'Glimbo-Tausche in World 7 machen'],
  [/arcane|wraith|tempest|grimoire|compass/i, 'Masterclass-Upgrades kaufen'], [/chip/i, 'Lab-Chip anlegen'],
  [/legend/i, 'Legend Talents in World 7'], [/exotic/i, 'Exotic Market in World 6: wechselt wöchentlich']
];
const SLOT = { 'Hat Rack': (i) => /HELMET/.test(i.Type), 'Cape Vine': (i) => i.Type === 'CAPE', Gallery: (i) => /TROPHY|NAMETAG/.test(i.Type), Equipment: (i) => !/PREMIUM_HELMET/.test(i.Type) };
let paid;
const itemsWith = (slot, stat) => {
  paid ??= new Set(Object.values(itemSources?.bundles ?? {}).flatMap((o) => Object.keys(o)));
  const key = stat.replace(/[%_\s]/g, '').toLowerCase(); const best = {};
  for (const [raw, i] of Object.entries(items)) {
    if (!i?.UQ1txt || paid.has(raw) || !SLOT[slot](i) || /not_yet|filler|blank/i.test(i.displayName ?? '')) continue;
    for (const [t, v] of [[i.UQ1txt, i.UQ1val], [i.UQ2txt, i.UQ2val]]) if (t && Number(v) > 0 && String(t).replace(/[%_\s]/g, '').toLowerCase() === key) best[i.displayName] = Math.max(best[i.displayName] ?? 0, Number(v));
  }
  return Object.entries(best).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([n, v]) => `${nm(n)} (${num(v)} %)`);
};
export const hint = (name) => {
  const m = name.match(/^(Hat Rack|Cape Vine|Gallery|Equipment) \((.+)\)$/i);
  if (m) { const l = itemsWith(m[1], m[2]); return l.length ? `gibt es auf ${list(l, 4)}` : 'aktuell nur auf Bundle-Items oder gar nicht'; }
  return TEXT.find(([r]) => r.test(name))?.[1] ?? '';
};
