import cfg from '../config.json';
export const PROFIL = cfg.profil;
export const API = 'https://profiles.idleontoolbox.workers.dev/api/profiles/?profile=';
export const TOOLBOX = 'https://idleontoolbox.com';
// Neue Kategorie: hier eintragen und in einer Regel als cat verwenden
export const CATS = [
  ['statues', 'Statuen'], ['drop', 'Drop Rate'], ['goldfood', 'Gold Food'], ['damage', 'Schaden'], ['skilling', 'Skilling und Ressourcen'], ['alchemy', 'Alchemy'],
  ['stamps', 'Stamps'], ['cards', 'Karten'], ['sailing', 'Sailing'], ['tome', 'Tome und Slab'], ['chars', 'Charaktere'], ['master', 'Masterclasses'],
  ['w3', 'World 3'], ['w4', 'World 4'], ['w5', 'World 5'], ['w6', 'World 6'], ['w7', 'World 7'], ['daily', 'Täglich'], ['p2w', 'Pay to Win']
];
export const MODES = { klick: 'Nur klicken', aktiv: 'Aktiv spielen', candy: 'Candy', afk: 'AFK' };
