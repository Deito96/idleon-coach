// Regeln: Statuen, Stamps, Gold Food, Drop Rate, Schaden, Karten, Slab, Tome, Punkte
import * as T from '../toolbox.js';
import { sourcesOf } from '../drops.js';
import { gaps, lever } from '../stats.js';
import { num, nm, list, sum, live, pl, text } from '../util.js';

// Erprobte Maps für Kristall-Mobs (Quelle: gameslikefinder.com Statue Guide). Ohne Eintrag wählt die Regel selbst.
const CRYSTAL_MAP = { 1: 'Frogs, World 1', 2: 'Sandy Pots, World 2', 3: 'Dedotated Rams, World 3', 4: 'Clammies, World 4', 5: 'Tremor Wurms, World 5', 6: 'Minichief Spirits, World 6', 7: 'jede dichte Map in World 7' };
const CANDY = { BOX: 'Penguins, World 3', TWOSOUL: 'Quenchies, World 3', SEESAW: 'Cryosnakes, World 3' };
const CAVE = { VILLAGER: ['Gloomie Mushroom', 'Gloomie Grotto in The Hole'], DRAGON: ['Ancient Golem', 'The Temple in The Hole'] };
const est = (c, dr) => { const v = c * dr; return v >= 1 ? `mit deiner Drop Rate rund ${num(v)} pro Kill` : `mit deiner Drop Rate rund 1 pro ${num(1 / v)} Kills`; };
const pct = (x) => { const p = x * 100; return p >= 0.01 ? `${num(p, 2)} %` : `1 zu ${num(1 / x)}`; };
export const questStand = (a, cs, name) => {
  for (const npc of Object.values(a.quests ?? {}).flat()) for (const q of npc?.npcQuests ?? []) if (q.QuestName === name) { const done = new Set((q.completed ?? []).filter((x) => x.status === 1).map((x) => x.charIndex)); return cs.filter((c, i) => !done.has(c.playerId ?? i)); }
  return null;
};
const PRIO_STATUE = { DRAGON: 10, EXP: 8, POWER: 7, KACHOW: 7, BATTLEAXE: 7, PECUNIA: 6, TWOSOUL: 5, SPELUNKY: 7, CORAL: 7, VILLAGER: 6, ESSENCE: 6, FEASTY: 5 };

export default [
  { id: 'statuen-farmen', cat: 'statues', run: ({ a, cs, best, st }) => {
    const s = (a.statues ?? []).filter(live); if (!s.length) return [];
    const mid = [...s].map((x) => x.level).sort((p, q) => p - q)[Math.floor(s.length / 2)];
    const dr = best('drop'); const cr = [...st].filter((x) => /Divine_Knight|Death_Bringer|Royal_Guardian/.test(x.c.class)).sort((p, q) => (q.s.drop?.v ?? 0) - (p.s.drop?.v ?? 0))[0];
    const score = (x) => (PRIO_STATUE[x.name] ?? 3) * (mid / (x.level + 20));
    return s.filter((x) => x.level < mid * 0.85).sort((p, q) => score(q) - score(p)).slice(0, 7).map((x, i) => {
      const { afk, crystal } = sourcesOf(`EquipmentStatues${x.statueIndex + 1}`); const up = x.level ? Math.round((mid / x.level - 1) * 100) : null;
      const base = { id: `statue-${x.name}`, title: `${nm(x.name)}-Statue leveln (Lv ${x.level})`, nutzen: 8.5 - i * 0.6, page: '/account/misc/general',
        why: `Sie liegt weit unter deinem Mittelwert von Lv ${mid}.${up ? ` Auf Lv ${mid} wäre ihr Bonus um ${up} % höher.` : ''}`,
        facts: [['Doppel-Drop-Chance', st.find((y) => y.c === dr.c)?.s.statue?.v == null ? '–' : `${num(st.find((y) => y.c === dr.c).s.statue.v)} %`], ['Onyx', x.onyxStatue ? 'ja' : 'nein'], ['Zenith', x.zenithStatue ? 'ja' : 'nein']] };
      if (x.name === 'KACHOW') { const open = questStand(a, cs, 'Monolith3'); return { ...base, min: 30, mode: 'candy', where: 'Monolith, World 3', who: open?.length ? `Noch offen bei: ${list(open.map((c) => c.name), 11)}` : open ? 'Auf allen Charakteren erledigt' : 'Jeder Charakter einmal', how: open && !open.length ? ['Die Quest ist überall erledigt. Kachow kommt sonst nur in winzigen Mengen, also keine Zeit investieren.'] : ['Kachow droppt bei keinem Monster. Die lohnende Quelle ist die Quest „A Lack of Modesty“ beim Monolith: 10.000 Kachow und 10.000 EhExPee pro Charakter.', 'Dafür muss der Charakter 100.000 Statuen selbst aufheben. Am schnellsten mit Time Candy oder aktiv auf der Frogs-Map in World 1.', 'Voraussetzung ist die Onyx-Quest davor (20.000 Power-Statuen). Die kannst du von einem anderen Charakter übergeben.'] }; }
      if (CAVE[x.name] && !afk.length && !crystal.length) return { ...base, min: 3, mode: 'afk', where: CAVE[x.name][1], who: `${dr.c.name} (${nm(dr.c.class)}, höchste Drop Rate)`, how: [`AFK bei ${CAVE[x.name][0]}, ${CAVE[x.name][1]}. Nur dort droppt diese Statue.`, 'Die Dragon-Warrior-Statue verstärkt alle anderen Statuen, deshalb steht sie vor den übrigen.', 'Wichtig sind AFK Gains, Multikill und Drop Rate. Kristall-Mobs gibt es hier nicht.', 'Beim Statue Man in World 1 abgeben.'].filter((h) => x.name === 'DRAGON' || !/Dragon/.test(h)) };
      const w7 = crystal[0]?.world === 7; const cand = CANDY[x.name]; const aktiv = crystal[0] && !w7; const how = [];
      if (aktiv) how.push(`Aktiv: ${crystal[0].name} auf ${CRYSTAL_MAP[crystal[0].world]}. Drop-Chance ${pct(crystal[0].chance)} pro Kill, ${est(crystal[0].chance, (cr ?? dr).s?.drop?.v ?? dr.v)}.`, `Vorher Kristall-Chance hochziehen: Talent „Cmon Out Crystals“, Chocolatey Chip im Lab, Kristall-Karten.`);
      if (cand) how.push(`Map: ${cand}. Diese Statue droppt bei normalen Monstern, deshalb wirken hier Time Candies und AFK.`);
      if (afk[0]) how.push(`${aktiv ? 'AFK-Alternative' : 'AFK'}: ${afk[0].name}, ${afk[0].map} (World ${afk[0].world}), ${pct(afk[0].chance)} pro Kill, ${est(afk[0].chance, dr.v)}.${afk[1] ? ` Danach ${afk[1].name}, ${afk[1].map}.` : ''}`);
      if (w7) how.push('In World 7 ist die Grundchance winzig. AFK mit hoher Drop Rate und Multikill bringt hier mehr als Kristall-Mobs.');
      how.push(`Drop Rate vorbereiten: Drop-Rate-Karten, Obols, Star Signs und das Gebet mit Drop Rate anlegen. ${dr.c.name} steht jetzt bei ${num(dr.v)}x.`, 'Alles zusammen beim Statue Man in World 1 abgeben.');
      const who = aktiv ? (cr?.c ?? dr.c) : dr.c;
      return { ...base, min: aktiv ? 30 : 3, mode: aktiv ? 'aktiv' : cand ? 'candy' : 'afk', who: `${who.name} (${nm(who.class)}${aktiv ? ', Orb of Remembrance gibt der Divine-Knight-Linie Drop Rate' : ', höchste Drop Rate'})`, where: aktiv ? CRYSTAL_MAP[crystal[0].world] : cand ?? (afk[0] ? `${afk[0].map}, World ${afk[0].world}` : 'Keine Quelle in den Spieldaten'), how };
    });
  } },
  { id: 'statuen-aufwerten', cat: 'statues', run: ({ a, items }) => {
    const r = T.getStatuesReadyToUpgrade(a, items); const out = [];
    if (r.length) out.push({ id: 'statue-up', title: `${r.length} ${r.length === 1 ? 'Statue' : 'Statuen'} auf Onyx oder Zenith heben`, nutzen: 9, min: 4, mode: 'klick', why: 'Du hast die nötige Menge schon. Der Bonus steigt sofort.', where: 'Statue Man, World 1 Town', how: r.map((x) => `${nm(x.name)} → ${x.to}: ${x.to === 'Onyx' ? 'einen Stapel mit genau 20.000' : 'einen Stapel mit genau 1.000.000'} Stück ablegen.`), page: '/account/misc/general' });
    const rest = (a.statues ?? []).filter((x) => live(x) && !x.zenithStatue);
    if (rest.length && a.currentWorld >= 7) out.push({ id: 'statue-zenith', title: `${pl(rest.length, 'Statue ist', 'Statuen sind')} noch nicht Zenith`, nutzen: 6, min: 5, mode: 'afk', why: 'Zenith-Statuen geben einen weiteren Multiplikator und füttern den Zenith Market.', where: 'Je nach Statue, siehe unten', how: [`Es fehlen: ${list(rest.map((x) => nm(x.name)), 12)}.`, 'Pro Statue brauchst du 1.000.000 Stück auf einem Stapel. Nimm zuerst die, die du AFK farmen kannst.'], page: '/account/misc/general' });
    return out;
  } },
  { id: 'zenith-market', cat: 'w7', run: ({ a, items }) => {
    const inv = T.getInventoryClusters(items); const m = (a.zenith?.market ?? []); const bal = a.zenith?.clusters ?? 0; const all = bal + inv.total;
    const can = m.filter((u) => u.cost <= all && u.costToMax > 0).sort((x, y) => x.cost - y.cost); if (!can.length) return [];
    const order = ['DOUBLE_CLUSTER', 'TRUE_ZEN', 'SUPER_DUPERS', 'LAMP_BOOST'];
    const first = [...can].sort((x, y) => (order.indexOf(x.name) + 1 || 9) - (order.indexOf(y.name) + 1 || 9));
    return [{ id: 'zenith', title: inv.total ? `${num(inv.total)} Zenith Clusters abgeben und ausgeben` : 'Zenith Clusters ausgeben', nutzen: 9, min: 5, mode: 'klick', why: `Zusammen hast du ${num(all)} Clusters. ${can.length} Upgrades sind damit leistbar.`, where: 'Zenelith, Doodle Reef (World 7)', who: inv.byOwner.length ? `Liegt bei: ${list(inv.byOwner.map((x) => `${x.owner} (${num(x.amount)})`), 4)}` : undefined,
      how: first.slice(0, 6).map((u) => `${nm(u.name)} (Lv ${u.level}): nächste Stufe kostet ${num(u.cost)}.`), page: '/account/world-7/zenith-market' }];
  } },
  { id: 'stamps', cat: 'stamps', run: ({ a, best }) => {
    const ex = a.compass?.exaltedStamps ?? {}; const all = ['combat', 'skills', 'misc'].flatMap((k) => (a.stamps?.[k] ?? []).map((s, i) => ({ ...s, i, k, exalted: !!ex[k]?.[i] })));
    const out = []; const free = a.compass?.remainingExaltedStamps ?? 0;
    const want = ['Matty_Bag_Stamp', 'Mason_Jar_Stamp', 'Golden_Apple_Stamp', 'Golden_Sixes_Stamp', 'Kruker_Stamp', 'Drippy_Drop_Stamp', 'Droplots_Stamp', 'Crop_Evo_Stamp', 'Card_Stamp', 'Void_Sword_Stamp', 'Dementia_Sword_Stamp', 'Maxo_Slappo_Stamp', 'Potion_Stamp', 'Biblio_Stamp', 'Refinery_Stamp', 'Atomic_Stamp'];
    const cand = want.map((w) => all.find((s) => s.displayName === w)).filter((s) => s && s.level > 0 && !s.exalted);
    const why = { Golden_Apple_Stamp: 'mehr Gold Food', Golden_Sixes_Stamp: 'mehr Drop Rate', Matty_Bag_Stamp: 'mehr Tragekapazität', Mason_Jar_Stamp: 'mehr Tragekapazität', Kruker_Stamp: 'mehr Kattlekruk-Level pro Tag', Drippy_Drop_Stamp: 'mehr Alchemy-Liquid', Droplots_Stamp: 'mehr Liquid-Limit', Crop_Evo_Stamp: 'schnellere Crop-Evolution' };
    if (free > 0) out.push({ id: 'exalt', title: `${pl(free, 'Exalted Stamp', 'Exalted Stamps')} vergeben`, nutzen: 9, min: 3, mode: 'klick', why: `Ein Exalt verstärkt den Stamp um ${num(T.getExaltedStampBonus(a).value)} %. ${all.filter((s) => s.exalted).length} Stamps sind bei dir schon exalted und hier ausgeblendet.`, where: 'Compass (Wind Walker) → Stamps', who: 'Wind Walker', how: cand.length ? cand.slice(0, 6).map((s) => `${nm(s.displayName)} (Lv ${s.level})${why[s.displayName] ? `: ${why[s.displayName]}` : ''}`) : ['Alle Stamps aus der Empfehlungsliste sind schon exalted. Nimm den Stamp, dessen Bonus du gerade am meisten brauchst.'], page: '/account/world-1/stamps' });
    const missing = all.filter((s) => !s.level && live(s) && !/blank/i.test(s.displayName));
    if (missing.length) out.push({ id: 'stamps-fehlen', title: `${pl(missing.length, 'Stamp fehlt', 'Stamps fehlen')} dir`, nutzen: 5, min: 20, mode: 'aktiv', why: 'Jeder neue Stamp gibt einen dauerhaften Bonus und Tome-Punkte.', how: missing.slice(0, 8).map((s) => { const q = sourcesOf(s.rawName); const f = q.afk[0] ?? q.crystal[0]; return `${nm(s.displayName)}: ${f ? `${f.name}${f.map ? `, ${f.map}` : ''} (World ${f.world})` : 'Quest, Shop oder Event (Toolbox-Wiki öffnen)'}`; }), page: '/account/world-1/stamps' });
    const low = all.filter((s) => s.level > 0 && s.level < s.maxLevel);
    if (low.length) out.push({ id: 'stamps-coins', title: `${pl(low.length, 'Stamp', 'Stamps')} unter ihrem Max-Level`, nutzen: 7, min: 5, mode: 'klick', why: 'Hier fehlen nur Münzen, kein Material.', where: 'Stamps-Menü, World 1', how: [...low].sort((x, y) => (y.maxLevel - y.level) - (x.maxLevel - x.level)).slice(0, 6).map((s) => `${nm(s.displayName)}: ${s.level} / ${s.maxLevel}`), page: '/account/world-1/stamps' });
    return out;
  } },
  { id: 'goldfood', cat: 'goldfood', run: ({ a, cs, best, lines }) => {
    const b = best('gfood'); const L = lines('gfood', b.c); const out = []; const g = gaps(L, a);
    const top = L.filter((l) => !l.empty).sort((x, y) => y.share - x.share).slice(0, 4);
    out.push({ id: 'gfood-quellen', title: g.frei.length ? `Gold Food: ${pl(g.frei.length, 'starke Quelle', 'starke Quellen')} noch bei null` : 'Gold Food: die Hauptquellen weiter ausbauen', nutzen: 7, min: 10, mode: 'klick', why: `Dein bester Wert ist ${num(b.v)}x (${b.c.name}). Den größten Anteil haben ${list(top.map((l) => `${l.name} (${Math.round(l.share * 100)} %)`), 4)}.`, how: [...g.frei.slice(0, 6).map((l) => `${l.name}: ${lever(l)}`), `Ausbauen: ${list(top.map((l) => l.name), 4)}. Dort liegt schon der meiste Wert, jede Stufe zählt.`, g.klein ? `${pl(g.klein, 'weitere Quelle ist', 'weitere Quellen sind')} leer, bringt aber kaum etwas (+100 % additiv = +${num((g.additiv ?? 0) * 100, 1)} %).` : ''], page: '/account/world-6/beanstalk' });
    const eq = cs.filter((c) => (c.food ?? []).filter((f) => f?.Type === 'GOLDEN_FOOD').length < 3 && c.level > 100);
    if (eq.length) out.push({ id: 'gfood-slots', title: `${eq.length} Charaktere haben weniger als 3 goldene Foods angelegt`, nutzen: 6, min: 6, mode: 'klick', why: 'Goldene Foods werden nie verbraucht. Leere Plätze sind verschenkt.', who: list(eq.map((c) => c.name), 11), how: ['Kämpfer: Golden Kebabs (Schaden), Golden Nomwich (Hauptwerte), Golden Cake (AFK).', 'Skiller: das goldene Food des jeweiligen Skills und Golden Bread oder Ham je nach Ziel.', 'Große Stapel bringen mehr: das meiste auf einen Charakter legen, der es gerade braucht.'], page: '/characters' });
    return out;
  } },
  { id: 'droprate', cat: 'drop', run: ({ a, best, lines }) => {
    const b = best('drop'); const L = lines('drop', b.c); const g = gaps(L, a);
    const leg = (a.legendTalents?.talents ?? []).find((t) => /Drop_Party/.test(t.name)); const out = [];
    const line = L.find((l) => /legend/i.test(l.name));
    if (leg && leg.level < leg.maxLevel && line) out.push({ id: 'dr-legend', title: `Greatest Drop Party Ever (Lv ${leg.level}/${leg.maxLevel})`, nutzen: line.lever * 5 > 0.06 ? 8 : 5, min: 1, mode: 'klick', why: `Ein Punkt gibt +500 % additiv. Bei deinen Werten sind das echte +${num(line.lever * 500, 1)} % Drop Rate.`, where: 'Legend Talents, World 7', how: [a.legendTalents.pointsLeftToSpend > 0 ? `Du hast ${a.legendTalents.pointsLeftToSpend} Punkte frei.` : 'Du hast gerade keinen freien Punkt. Den nächsten Punkt mit den anderen Talenten vergleichen.'], page: '/account/world-7/legend-talents' });
    const top = L.filter((l) => !l.empty).sort((x, y) => y.share - x.share).slice(0, 4);
    out.push({ id: 'dr-quellen', title: g.frei.length ? `Drop Rate: ${pl(g.frei.length, 'Multiplikator fehlt', 'Multiplikatoren fehlen')} dir` : 'Drop Rate: Hauptquellen ausbauen', nutzen: 8, min: 15, mode: 'klick', why: `${b.c.name} hat ${num(b.v)}x. +100 % additiv heben das nur um ${num((g.additiv ?? 0) * 100, 1)} %, ein Multiplikator wirkt voll. Am stärksten sind bei dir ${list(top.map((l) => l.name), 4)}.`, how: g.frei.slice(0, 11).map((l) => `${l.name}: ${lever(l)}`), page: '/characters' });
    return out;
  } },
  { id: 'schaden', cat: 'damage', run: ({ a, best, lines }) => {
    const b = best('damage'); const L = lines('damage', b.c); if (!L.length) return [];
    const top = L.filter((l) => !l.empty).sort((x, y) => y.share - x.share); const g = gaps(L, a); if (!g.frei.length) return [];
    return [{ id: 'dmg-quellen', title: `Schaden: ${pl(g.frei.length, 'Quelle fehlt', 'Quellen fehlen')} dir`, nutzen: 7.5, min: 15, mode: 'klick', why: `Stärkster Charakter ist ${b.c.name}. Die größten Beiträge kommen von ${list(top.slice(0, 4).map((l) => l.name), 4)}.`, how: g.frei.slice(0, 11).map((l) => `${l.name}: ${lever(l)}`), page: '/characters' }];
  } },
  { id: 'karten', cat: 'cards', run: ({ a, best }) => {
    const c = Object.values(a.cards ?? {}).filter((x) => x?.rawName && x.maxStars); const open = c.filter((x) => x.stars < x.maxStars && x.amount > 0).map((x) => ({ ...x, rest: x.nextLevelReq - x.amount, pct: x.amount / x.nextLevelReq }));
    if (!open.length) return []; const good = /drop|damage|exp|golden|afk|multikill|all stat|crit/i;
    const pick = open.filter((x) => good.test(nm(x.effect)) && !/event/i.test(x.category)).sort((x, y) => y.pct - x.pct).slice(0, 7);
    return [{ id: 'karten', title: `${open.length} Karten sind nicht auf Max-Sternen`, nutzen: 6, min: 5, mode: 'afk', why: 'Karten mit Schaden, Drop Rate, EXP und AFK Gains lohnen sich am meisten. Hier die, die am nächsten am nächsten Stern sind.', who: `${best('drop').c.name} (höchste Drop Rate)`, how: pick.map((x) => `${nm(x.displayName)} (${x.stars}/${x.maxStars} Sterne, ${nm(x.category)}): noch ${num(x.rest)} Karten für ${nm(x.effect).replace(/[{+]/g, '').trim()}`), page: '/tools/card-search' }];
  } },
  { id: 'slab', cat: 'tome', run: ({ a }) => {
    const m = (a.looty?.slabItems ?? []).filter((s) => !s.obtained && !s.unobtainable); if (!m.length) return [];
    const f = m.map((s) => { const q = sourcesOf(s.itemRawName ?? s.rawName); return { s, q: q.afk[0] ?? q.crystal[0], craft: !!(T.crafts?.[s.name] || T.crafts?.[s.itemRawName]) }; });
    const drop = f.filter((x) => x.q).sort((x, y) => y.q.chance - x.q.chance); const craft = f.filter((x) => !x.q && x.craft); const out = [];
    if (craft.length) out.push({ id: 'slab-craft', title: `Slab: ${craft.length} fehlende Items kannst du herstellen`, nutzen: 6, min: 15, mode: 'klick', why: 'Einmal herstellen reicht. Jedes neue Item stärkt den Slab-Bonus und die Tome.', where: 'Amboss', how: [list(craft.map((x) => nm(x.s.name)), 18) + '.'], page: '/account/world-5/slab' });
    if (drop.length) out.push({ id: 'slab-drop', title: `Slab: ${drop.length} fehlende Items droppen bei Monstern`, nutzen: 5, min: 10, mode: 'afk', why: `Insgesamt fehlen dir ${m.length} erhältliche Items.`, how: drop.slice(0, 10).map((x) => `${nm(x.s.name)}: ${x.q.name}, ${x.q.map ?? 'Kristall-Mobs'} (World ${x.q.world})`), page: '/account/world-5/slab' });
    return out;
  } },
  { id: 'tome', cat: 'tome', run: ({ a }) => {
    const t = (a.tome?.tome ?? []).filter((x) => live(x) && x.maxPoints > 0).map((x) => ({ ...x, miss: x.maxPoints - x.points, pct: x.points / x.maxPoints })); if (!t.length) return [];
    const top = [...t].sort((x, y) => y.miss - x.miss).slice(0, 8);
    return [{ id: 'tome-luecken', title: `Tome: bis zu ${num(sum(t, (x) => x.miss))} Punkte offen`, nutzen: 7, min: 10, mode: 'klick', why: `Du hast ${num(a.tome.totalPoints)} Punkte. Die größten Lücken zeigen, welche Systeme du vernachlässigst.`, how: top.map((x) => `${nm(x.name).replace(/\(Tap.*/, '')}: ${num(x.points)} von ${num(x.maxPoints)} Punkten`), page: '/account/world-4/tome' }];
  } },
  { id: 'greenstacks', cat: 'tome', run: ({ a }) => { const l = a.looty; if (!l?.greenstackableCount) return []; const r = l.greenstackableCount - l.greenStackedCount; return r > 0 ? [{ id: 'greenstacks', title: `${r} Greenstacks fehlen`, nutzen: 5, min: 2, mode: 'afk', why: 'Ein Greenstack sind 10 Millionen Stück im Lager. Sie zählen für Equinox und Tome.', how: ['Material über den 3D-Printer laufen lassen: ein Sample pro fehlendem Material.', 'Mob-Drops mit dem Charakter mit der höchsten Drop Rate AFK farmen.', 'Die genaue Liste steht in Toolbox unter Slab.'], page: '/account/world-5/slab' }] : []; } },
  { id: 'erfolge', cat: 'tome', run: ({ a }) => { const m = (a.achievements ?? []).filter((x) => !x.completed && live(x) && x.desc && !/filler/i.test(x.desc)); return m.length ? [{ id: 'erfolge', title: `${pl(m.length, 'Erfolg ist', 'Erfolge sind')} offen`, nutzen: 4, min: 20, mode: 'aktiv', why: 'Sie geben dauerhafte Boni, Candies und Gems.', how: m.slice(0, 7).map((x) => `${nm(x.name)}: ${text(x.desc).replace(/-{3,}/g, '–')}`), page: '/account/task-board/achievements' }] : []; } },
  { id: 'deathnote', cat: 'damage', run: ({ a, best }) => {
    const goal = 1e9; const L = Object.entries(a.deathNote ?? {}).filter(([k]) => k !== 'miniBosses').flatMap(([k, w]) => (w.mobs ?? []).filter((m) => m?.kills < goal).map((m) => ({ ...m, w: Number(k) + 1 }))).sort((x, y) => y.kills - x.kills);
    return L.length ? [{ id: 'deathnote', title: `Death Note: ${L.length} Monster unter 1 Milliarde Kills`, nutzen: 6, min: 3, mode: 'afk', why: 'Mehr Kills geben höhere Totenköpfe und damit Multikill pro Welt.', who: `${best('kpk').c.name} (höchstes Kill per Kill: ${num(best('kpk').v)}x)`, how: L.slice(0, 8).map((m) => `${nm(m.displayName)} (World ${m.w}): ${num(m.kills)} Kills`), page: '/account/world-3/death-note' }] : [];
  } }
];
