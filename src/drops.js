import { monsters, monsterDrops, mapNames, mapEnemiesArray, mapMonsterCounts } from './toolbox.js';
import { nm } from './util.js';
// Kristall-Mobs erscheinen in jeder Karte ihrer Welt, aber nur beim aktiven Spielen.
const CRYSTAL = /^Crystal(\d)$/;
let index;
const build = () => {
  const maps = {};
  mapEnemiesArray.forEach((raw, i) => {
    const count = Number(mapMonsterCounts?.[i]) || 0;
    if (count > 0) (maps[raw] ??= []).push({ map: i, name: nm(mapNames[i]), world: Math.floor(i / 50) + 1, count });
  });
  index = {};
  for (const [mob, drops] of Object.entries(monsterDrops)) {
    const crystal = mob.match(CRYSTAL);
    const place = (maps[mob] ?? []).sort((a, b) => b.count - a.count)[0];
    if (!crystal && (!place || monsters[mob]?.AFKtype !== 'FIGHTING')) continue;
    for (const d of drops) {
      const chance = (Number(d.effectiveChance) || 0) * (Number(d.quantity) || 1);
      if (!d.rawName || !chance) continue;
      const respawn = Math.max(5, Number(monsters[mob]?.RespawnTime) || 50);
      (index[d.rawName] ??= []).push({
        mob, name: nm(monsters[mob]?.Name ?? mob), chance, crystal: !!crystal,
        world: crystal ? Number(crystal[1]) + 1 : place.world, map: crystal ? null : place.name,
        // Grundwert ohne deine Boni: dient nur zum Vergleich der Karten untereinander
        rate: crystal ? 0 : chance * place.count * 3600 / respawn, count: place?.count ?? 0
      });
    }
  }
};
export const sourcesOf = (rawName) => {
  if (!index) build();
  const all = index[rawName] ?? [];
  const merge = (arr) => Object.values(arr.reduce((o, s) => {
    const e = (o[s.mob] ??= { ...s, chance: 0, rate: 0 }); e.chance += s.chance; e.rate += s.rate; return o;
  }, {}));
  return { afk: merge(all.filter((s) => !s.crystal)).sort((a, b) => b.rate - a.rate), crystal: merge(all.filter((s) => s.crystal)).sort((a, b) => b.chance - a.chance) };
};
