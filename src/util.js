const SUF = ['', 'K', 'M', 'B', 'T', 'Q', 'QQ'];
export const num = (v, d = 2) => {
  v = Number(v); if (!Number.isFinite(v)) return '–';
  const a = Math.abs(v);
  if (a < 1000) return v.toLocaleString('de-AT', { maximumFractionDigits: a < 10 ? d : 1 });
  if (a < 1e5) return Math.round(v).toLocaleString('de-AT');
  const i = Math.floor(Math.log10(a) / 3);
  if (i >= SUF.length) return v.toExponential(2).replace('e+', 'e').replace('.', ',');
  return (v / 10 ** (3 * i)).toLocaleString('de-AT', { maximumSignificantDigits: 3 }) + SUF[i];
};
export const nm = (s) => String(s ?? '').replace(/_/g, ' ').replace(/\s+/g, ' ').trim()
  .toLowerCase().replace(/(^|[\s(\-/])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()).replace(/\b(?=[ivx]{2,})(x{0,3}(?:ix|iv|v?i{0,3}))\b/gi, (m) => m.toUpperCase());
export const pl = (n, one, many) => `${num(n)} ${n === 1 ? one : many}`;
export const text = (s) => String(s ?? '').replace(/_/g, ' ').replace(/\{/g, '+').replace(/\+\+/g, '+').replace(/@/g, ' ').replace(/\s+/g, ' ').trim();
export const list = (arr, max = 5) => arr.length <= max ? arr.join(', ') : `${arr.slice(0, max).join(', ')} und ${arr.length - max} weitere`;
export const sum = (arr, f = (x) => x) => (arr ?? []).reduce((s, x) => s + (Number(f(x)) || 0), 0);
export const dur = (h) => h < 1 ? `${Math.max(1, Math.round(h * 60))} Min` : h < 48 ? `${Math.round(h)} Std` : `${Math.round(h / 24)} Tage`;
export const live = (x) => x && !/filler|under_construction|^name$|not_yet/i.test(x.name ?? x.displayName ?? '');
