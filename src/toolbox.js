// Einzige Stelle, an der Code von Idleon Toolbox (GPL-3.0, https://github.com/Morta1/IdleonToolbox) eingebunden wird.
// Ändert Toolbox einen Dateinamen, muss nur diese Datei angepasst werden.
import '@tb/polyfills';
export { parseData } from '@tb/parsers/index';
export { getDropRate, getClassExpMulti, getAfkGain, getCashMulti, getRespawnRate } from '@tb/parsers/character';
export { getGoldenFoodMulti, getDoubleStatueDrop, getDoubleGoldenFoodDrop } from '@tb/parsers/misc';
export { getMaxDamage } from '@tb/parsers/damage';
export { getStatuesReadyToUpgrade, getInventoryClusters } from '@tb/parsers/world-1/statues';
export { getExaltedStampBonus } from '@tb/parsers/world-1/stamps';
export { getOptimizedGrimoireUpgrades } from '@tb/parsers/class-specific/grimoire';
export { getOptimizedUpgrades as getOptimizedCompassUpgrades } from '@tb/parsers/class-specific/compass';
export { getOptimizedTesseractUpgrades } from '@tb/parsers/class-specific/tesseract';
export { getOptimizedArmoryUpgrades } from '@tb/parsers/class-specific/royalGuardian';
export { evaluateBreakdownNode } from '@tb/parsers/breakdown';
export { getCachedAllItems } from '@tb/utility/goals/registry/ownedItems';
export { breakdownLinkFor } from '@tb/utility/breakdownSourceLinks';
export { hasAvailableToolUpgrade } from '@tb/utility/dashboard/characters';
export * as alerts from '@tb/utility/dashboard/account';
export { baseTrackers } from '@tb/utility/dashboard/baseTrackers';
export { alertMeta } from '@tb/utility/dashboard/alertMeta';
export { monsters, monsterDrops, items, mapNames, mapEnemiesArray, mapMonsterCounts, bundles, itemSources, crafts, shops } from '@tb/data/website-data/index.js';
