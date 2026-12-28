import { analyse, peek } from './engine.js';
let last;
const search = (root, q) => {
  const out = []; const seen = new Set(); const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const go = (o, path, d) => {
    if (out.length >= 80 || d > 6 || !o || typeof o !== 'object' || seen.has(o)) return; seen.add(o);
    for (const [k, v] of Object.entries(o)) {
      if (!v || typeof v !== 'object') continue; const n = v.displayName ?? v.name ?? v.bubbleName ?? v.saltName; const hay = `${path.join(' ')} ${k} ${typeof n === 'string' ? n : ''}`.replace(/_/g, ' ').toLowerCase();
      if (words.every((w) => hay.includes(w)) && words.some((w) => `${k} ${n ?? ''}`.replace(/_/g, ' ').toLowerCase().includes(w))) out.push({ path: [...path, k], name: typeof n === 'string' ? n.replace(/_/g, ' ') : k, level: typeof v.level === 'number' ? v.level : null });
      go(v, [...path, k], d + 1);
    }
  };
  go(root, [], 0); return out;
};
self.onmessage = ({ data: { id, op, arg } }) => {
  try {
    let r;
    if (op === 'analyse') { const { tree, rawChars, ...rest } = analyse(arg); last = { Account: tree, Charaktere: Object.fromEntries(rawChars.map((c) => [c.name, c])) }; r = JSON.parse(JSON.stringify(rest)); }
    else if (op === 'peek') r = last ? peek(last, arg) : null;
    else if (op === 'search') r = last ? search(last, arg) : [];
    self.postMessage({ id, r });
  } catch (e) { self.postMessage({ id, e: e.message }); }
};
