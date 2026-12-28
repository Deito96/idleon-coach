import './style.css';
import { PROFIL, TOOLBOX, CATS, MODES } from './config.js';
import { load, save } from './data.js';
import { num } from './util.js';
const INFO = __INFO__;
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mem = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(`coach.${k}`)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(`coach.${k}`, JSON.stringify(v)); } catch { /* egal */ } } };
const catName = Object.fromEntries(CATS);
const w = new Worker('./worker.js?v=' + INFO.gebaut); let n = 0; const wait = {};
w.onmessage = ({ data }) => { const p = wait[data.id]; delete wait[data.id]; if (data.e) p[1](new Error(data.e)); else p[0](data.r); };
w.onerror = () => { Object.values(wait).forEach((p) => p[1](new Error('Die Auswertung ist abgestürzt. Lade die Seite neu.'))); };
const ask = (op, arg) => new Promise((a, b) => { wait[++n] = [a, b]; w.postMessage({ id: n, op, arg }); });

const TIMES = [[5, '5 Min'], [15, '15 Min'], [30, '30 Min'], [60, '1 Std'], [999, 'Viel Zeit'], ['afk', 'Ich gehe AFK']];
const S = { d: null, src: '', profil: new URLSearchParams(location.search).get('profile') || mem.get('profil', PROFIL), tab: location.hash.slice(1) || 'schritte', zeit: mem.get('zeit', 999), cats: new Set(mem.get('cats', [])), modus: '', q: '', sel: null, geld: 'f2p', p2w: false, done: mem.get('done', {}), hide: mem.get('hide', []), pins: mem.get('pins', []), checks: mem.get('checks', {}), path: [], dq: '', stat: 'drop', busy: false, err: '' };
const today = () => new Date().toISOString().slice(0, 10);
const isDone = (s) => S.done[s.id] && (s.daily ? S.done[s.id].tag === today() : S.done[s.id].stand === S.d.lastUpdated);
const ago = (t) => { const m = Math.max(0, Math.round((Date.now() - t) / 6e4)); return m < 60 ? `vor ${m} Min` : m < 2880 ? `vor ${Math.round(m / 60)} Std` : `vor ${Math.round(m / 1440)} Tagen`; };
const mins = (m) => m >= 60 ? `${num(m / 60, 1)} Std` : `${m} Min`;

const matches = (s, noCat) => {
  if (S.hide.includes(s.id)) return false; if (!!s.p2w !== S.p2w) return false;
  if (S.zeit === 'afk' ? !(s.mode === 'afk' || s.mode === 'candy') : s.min > S.zeit) return false;
  if (S.modus && s.mode !== S.modus) return false;
  if (!noCat && S.cats.size && !S.cats.has(s.cat)) return false;
  if (S.q) { const h = `${s.title} ${s.why} ${s.who ?? ''} ${s.where ?? ''} ${catName[s.cat]} ${s.how.join(' ')}`.toLowerCase(); if (!S.q.toLowerCase().split(/\s+/).every((x) => h.includes(x))) return false; }
  return true;
};
const rows = () => S.d.steps.filter((s) => matches(s)).sort((a, b) => S.pins.includes(b.id) - S.pins.includes(a.id) || isDone(a) - isDone(b) || b.score - a.score);

const detail = (s) => {
  const ch = s.checks ? (S.checks[s.id]?.tag === today() ? S.checks[s.id].n : []) : [];
  return `<article class="detail" aria-label="Anleitung">
  <h2>${esc(s.title)}</h2><p class="why">${esc(s.why)}</p>
  <dl>${s.where ? `<div><dt>Wo</dt><dd>${esc(s.where)}</dd></div>` : ''}${s.who ? `<div><dt>Wer</dt><dd>${esc(s.who)}</dd></div>` : ''}${s.p2w ? '' : `<div><dt>Wie</dt><dd>${MODES[s.mode]}, ${s.mode === 'afk' ? `${mins(s.min)} zum Einrichten` : `rund ${mins(s.min)}`}</dd></div>`}${(s.facts ?? []).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
  ${s.how.length ? s.checks ? `<ul class="checks">${s.how.map((h, i) => `<li><label><input type="checkbox" data-check="${i}" ${ch.includes(h.split(' (')[0]) ? 'checked' : ''}><span>${esc(h)}</span></label></li>`).join('')}</ul>` : `<ul class="how">${s.how.map((h) => { const i = h.indexOf(': '); return `<li>${i > 0 && i < 46 ? `<b>${esc(h.slice(0, i))}</b>${esc(h.slice(i))}` : esc(h)}</li>`; }).join('')}</ul>` : ''}
  <div class="acts"><button class="gold" data-do="done">${isDone(s) ? 'Doch nicht erledigt' : 'Erledigt'}</button><button data-do="pin">${S.pins.includes(s.id) ? 'Nicht mehr anheften' : 'Anheften'}</button><button data-do="hide">Ausblenden</button>${s.page ? `<a href="${TOOLBOX}${s.page}?profile=${encodeURIComponent(S.profil)}" target="_blank" rel="noopener">In Toolbox öffnen</a>` : ''}</div></article>`;
};
const holen = () => `<section class="holen"><h1>${S.d ? 'Neuen Spielstand holen' : 'Spielstand aus Toolbox holen'}</h1><p class="lead">Toolbox gibt deine Daten nicht direkt an andere Seiten weiter. Du kopierst sie dort mit einem Tipp, danach merkt sich diese Seite deinen Stand.</p>
  <ol><li><a class="btn" href="${TOOLBOX}/account/misc/general" target="_blank" rel="noopener">Toolbox öffnen</a><span>Oben rechts das Menü öffnen und „Copy raw data“ wählen. Bist du dort nicht angemeldet, nimm dein <a href="${TOOLBOX}/account/misc/general?profile=${encodeURIComponent(S.profil)}" target="_blank" rel="noopener">öffentliches Profil</a>.</span></li><li><button class="gold" data-clip>Aus Zwischenablage laden</button><span>Zurück hierher und einmal drücken. Fragt der Browser nach, erlaube das Einfügen. Passiert nichts, füge die Daten unter <a href="#mehr">Einstellungen</a> ein.</span></li></ol></section>`;
const vSchritte = () => {
  const L = rows(); const open = L.filter((s) => !isDone(s)); if (!L.some((s) => s.id === S.sel)) S.sel = matchMedia('(min-width:900px)').matches ? open[0]?.id ?? null : null;
  const cur = L.find((s) => s.id === S.sel); const cnt = {}; S.d.steps.filter((s) => matches(s, true)).forEach((s) => { cnt[s.cat] = (cnt[s.cat] ?? 0) + 1; });
  let plan = ''; if (typeof S.zeit === 'number' && S.zeit < 999) { let t = 0; const p = open.filter((s) => t + s.min <= S.zeit && (t += s.min)); if (p.length > 1) plan = `Das schaffst du jetzt: die markierten ${p.length} Schritte, zusammen ${mins(t)}.`; S.plan = p.map((s) => s.id); } else S.plan = [];
  return `<section class="zeit" aria-label="Zeit"><h1>Wie viel Zeit hast du?</h1><div class="seg" role="group">${TIMES.map(([v, l]) => `<button data-zeit="${v}" aria-pressed="${S.zeit === v}">${l}</button>`).join('')}</div>${plan ? `<p class="plan">${plan}</p>` : ''}</section>
  <div class="tools"><input id="q" type="search" placeholder="Suchen, zum Beispiel Statue oder Deitine" aria-label="Schritte durchsuchen" value="${esc(S.q)}"><select id="modus" aria-label="Spielweise"><option value="">Jede Spielweise</option>${Object.entries(MODES).map(([k, v]) => `<option value="${k}" ${S.modus === k ? 'selected' : ''}>${v}</option>`).join('')}</select><div class="seg small" role="group" aria-label="Bezahlinhalte"><button data-geld="0" aria-pressed="${!S.p2w}">Ohne Geld</button><button data-geld="1" aria-pressed="${S.p2w}">Pay to Win</button></div></div>
  ${S.p2w ? '<p class="note">Hier steht nur, was du noch nicht besitzt. Für die Schritte unter „Ohne Geld“ brauchst du nichts davon.</p>' : `<div class="cats" role="group" aria-label="Kategorien"><button data-cat="" aria-pressed="${!S.cats.size}">Alle</button>${CATS.filter(([k]) => cnt[k] || S.cats.has(k)).map(([k, l]) => `<button data-cat="${k}" aria-pressed="${S.cats.has(k)}">${l} <i>${cnt[k] ?? 0}</i></button>`).join('')}</div>`}
  <div class="split"><ol class="list">${L.map((s) => `<li class="${s.id === S.sel ? 'on' : ''} ${isDone(s) ? 'fin' : ''} ${S.plan.includes(s.id) ? 'inplan' : ''}"><button data-step="${esc(s.id)}" aria-expanded="${s.id === S.sel}"><span class="t">${S.pins.includes(s.id) ? '<em>Angeheftet</em> ' : ''}${esc(s.title)}</span><span class="m">${catName[s.cat] ?? s.cat}${s.p2w ? '' : `, ${s.mode === 'klick' ? '' : `${MODES[s.mode]}, `}${mins(s.min)}`}</span><span class="nutz" title="Nutzen ${num(s.nutzen, 1)} von 10"><b style="width:${s.nutzen * 10}%"></b></span></button>${s.id === S.sel ? `<div class="inline">${detail(s)}</div>` : ''}</li>`).join('') || `<li class="empty">Mit diesen Filtern bleibt nichts übrig. <button data-reset>Filter zurücksetzen</button></li>`}</ol><aside>${cur ? detail(cur) : ''}</aside></div>`;
};
const vBereiche = () => {
  const g = CATS.filter(([k]) => k !== 'p2w').map(([k, l]) => ({ k, l, s: S.d.steps.filter((s) => s.cat === k && !s.p2w && !isDone(s) && !S.hide.includes(s.id)), st: S.d.stats.filter((x) => x.cat === k) })).filter((x) => x.s.length || x.st.length).sort((a, b) => (b.s[0]?.score ?? 0) - (a.s[0]?.score ?? 0));
  return `<h1>Hauptproblem pro Bereich</h1><p class="lead">Oben steht der Bereich, in dem ein Schritt gerade am meisten bringt.</p><div class="areas">${g.map((x) => `<section><h2>${x.l}</h2><div>${x.st.map((q) => `<p class="wert">${q.name}: <b>${num(q.value)}${q.unit === '%' ? ' %' : q.unit}</b> bei ${esc(q.who)}</p>`).join('')}${x.s[0] ? `<p class="prob">${esc(x.s[0].title)}</p><p>${esc(x.s[0].why)}</p>` : '<p>Hier ist gerade nichts offen.</p>'}</div>${x.s.length ? `<button data-area="${x.k}">${x.s.length === 1 ? 'Schritt' : `${x.s.length} Schritte`} zeigen</button>` : ''}</section>`).join('')}</div>`;
};
const vWerte = () => {
  const q = S.d.stats.find((x) => x.id === S.stat) ?? S.d.stats[0]; if (!q) return '<p>Keine Werte in diesem Profil.</p>'; const f = (v) => v == null ? '–' : num(v) + (q.unit === '%' ? ' %' : q.unit); const on = q.lines.filter((l) => !l.empty); const off = q.lines.filter((l) => l.empty).sort((a, b) => b.lever - a.lever);
  const max = Math.max(...q.chars.map((c) => c.v ?? 0), 1e-9); const val = (l) => l.unit === 'multiplier' ? `${num(l.value)}x` : l.unit === 'percent' ? `${num(l.value)} %` : num(l.value);
  const H = mem.get(`verlauf.${S.profil}`, []); const prev = [...H].reverse().find((h) => h.t < S.d.lastUpdated && h.v[q.id]); const diff = prev ? q.value / prev.v[q.id] - 1 : null;
  return `<h1>Woher deine Werte kommen</h1><div class="seg wrap" role="group">${S.d.stats.map((x) => `<button data-stat="${x.id}" aria-pressed="${x.id === q.id}">${x.name}</button>`).join('')}</div>
  <div class="two"><section><h2>${q.name} pro Charakter</h2><p class="lead">Bester Wert: ${f(q.value)} bei ${esc(q.who)}.${diff != null && Math.abs(diff) > 0.0005 ? ` Seit ${new Date(prev.t).toLocaleDateString('de-AT')}: ${diff > 0 ? '+' : ''}${num(diff * 100, 1)} %.` : ''}</p><ul class="bars">${[...q.chars].sort((a, b) => (b.v ?? 0) - (a.v ?? 0)).map((c) => `<li><span>${esc(c.name)}</span><div><b style="width:${Math.max(0.5, (c.v ?? 0) / max * 100)}%"></b></div><span>${f(c.v)}</span></li>`).join('')}</ul></section>
  <section><h2>Was am meisten trägt</h2><p class="lead">So viel würdest du ohne die Quelle verlieren.</p><ul class="bars">${on.slice(0, 14).map((l) => `<li><span>${esc(l.name)} <i>${val(l)}</i></span><div><b style="width:${l.share * 100}%"></b></div><span>${num(l.share * 100, 1)} %</span></li>`).join('')}</ul></section>
  <section class="wide"><h2>Was noch auf null steht</h2><p class="lead">Sortiert nach Hebel. Quellen ganz unten lohnen sich kaum.</p><table><thead><tr><th>Quelle</th><th>Woher</th><th>Wirkung</th></tr></thead><tbody>${off.slice(0, 40).map((l) => `<tr><td>${esc(l.name)}</td><td>${esc(l.hint || '–')}</td><td>${l.unit === 'multiplier' ? 'Multiplikator' : `+100 hier = +${num(l.lever * 100, 1)} %`}</td></tr>`).join('')}</tbody></table></section></div>`;
};
const vDaten = async () => {
  let body;
  if (S.dq.length > 1) { const r = await ask('search', S.dq); body = r.length ? `<ul class="data">${r.map((x) => `<li><button data-path="${esc(JSON.stringify(x.path))}"><span>${esc(x.name)}</span><i>${esc(x.path.slice(0, -1).join(' / '))}</i><b>${x.level != null ? `Lv ${num(x.level)}` : ''}</b></button></li>`).join('')}</ul>` : '<p>Nichts gefunden. Versuche den englischen Namen aus dem Spiel.</p>'; }
  else { const r = await ask('peek', S.path); body = r?.rows ? `<ul class="data">${r.rows.map((x) => x.open ? `<li><button data-path="${esc(JSON.stringify([...S.path, x.k]))}"><span>${esc(x.label ?? x.k)}</span><i>${x.label ? esc(x.k) : ''}</i><b>${esc(x.info || `${x.n} Einträge`)}</b></button></li>` : `<li><div><span>${esc(x.k)}</span><b>${esc(x.s)}</b></div></li>`).join('')}</ul>` : `<p>${esc(r?.value ?? '–')}</p>`; }
  return `<h1>Alle Daten</h1><p class="lead">Alles, was Toolbox aus deinem Spielstand liest, auch Bereiche ohne eigene Regel.</p><input id="dq" type="search" placeholder="Zum Beispiel Mason Jar oder Kattlekruk" aria-label="Daten durchsuchen" value="${esc(S.dq)}"><nav class="crumbs" aria-label="Pfad"><button data-path="[]">Start</button>${S.path.map((p, i) => `<button data-path="${esc(JSON.stringify(S.path.slice(0, i + 1)))}">${esc(p)}</button>`).join('')}</nav>${body}`;
};
const vMehr = () => `<h1>Einstellungen</h1><div class="set">
  <section><h2>Profil</h2><form id="pf"><label for="pn">Name deines öffentlichen Toolbox-Profils</label><div class="row"><input id="pn" value="${esc(S.profil)}" autocomplete="off"><button class="gold">Profil laden</button></div></form></section>
  <section><h2>Daten von Hand laden</h2><p>Falls „Aus Zwischenablage laden“ nicht geht: „Copy raw data“ aus Toolbox hier einfügen. Die Auswertung startet von selbst.</p><textarea id="raw" rows="3" aria-label="Toolbox-Rohdaten"></textarea><div class="row"><button data-raw>Eingefügte Daten auswerten</button><label class="file">Datei wählen<input type="file" id="file" accept=".json,.txt"></label></div></section>
  <section><h2>Ausgeblendete Schritte</h2>${S.hide.length ? `<p>${S.hide.length} ausgeblendet.</p><button data-unhide>Alle wieder anzeigen</button>` : '<p>Keine.</p>'}</section>
  <section><h2>Darstellung</h2><div class="seg" role="group">${[['', 'Wie das Gerät'], ['light', 'Hell'], ['dark', 'Dunkel']].map(([v, l]) => `<button data-theme-set="${v}" aria-pressed="${mem.get('theme', '') === v}">${l}</button>`).join('')}</div></section>
  <section><h2>Stand</h2><p>Toolbox-Version ${esc(INFO.toolbox)} vom ${INFO.toolboxDatum ? new Date(INFO.toolboxDatum).toLocaleDateString('de-AT') : '–'}. Diese Seite wurde am ${new Date(INFO.gebaut).toLocaleString('de-AT')} gebaut.</p>${S.d?.errors.length ? `<p>Diese Regeln sind mit deinem Spielstand ausgefallen: ${esc(S.d.errors.map((e) => `${e[0]} (${e[1]})`).join(', '))}. Alles andere läuft.</p>` : S.d ? '<p>Alle Regeln laufen mit deinem Spielstand.</p>' : ''}<p>Der Nutzen von 1 bis 10 ist eine Einschätzung in den Regeln. Werte, Fehlstände und Hebel sind aus deinem Spielstand gerechnet. Zeiten sind geschätzt.</p></section>
  <section><h2>Herkunft</h2><p>Die Berechnungen stammen von <a href="https://github.com/Morta1/IdleonToolbox" target="_blank" rel="noopener">Idleon Toolbox</a> (GPL-3.0). Diese Seite steht unter derselben Lizenz.${INFO.repo ? ` <a href="https://github.com/${esc(INFO.repo)}" target="_blank" rel="noopener">Quellcode</a>.` : ''} Kein offizielles Angebot von Lavaflame2 oder Toolbox.</p></section></div>`;

const TABS = [['schritte', 'Nächste Schritte'], ['bereiche', 'Bereiche'], ['werte', 'Werte'], ['daten', 'Daten'], ['mehr', 'Einstellungen']];
let turn = 0;
const draw = async (keep) => {
  const me = ++turn; if (!TABS.some(([k]) => k === S.tab)) S.tab = 'schritte';
  const src = { live: '', browser: '', hand: '' }[S.src] ?? '';
  $('#head').innerHTML = `<div class="who"><strong>${esc(S.d ? S.d.account.name : 'IdleOn Coach')}</strong><span>${S.busy ? 'Lade Profil …' : S.d ? `Spielstand ${ago(S.d.lastUpdated)}${src}` : ''}</span></div>${S.d ? `<button data-holen ${S.busy ? 'disabled' : ''}>Neuen Stand holen</button>` : ''}`;
  $('#tabs').innerHTML = TABS.map(([k, l]) => `<a href="#${k}" ${S.tab === k ? 'aria-current="page"' : ''}>${l}</a>`).join('');
  const f = document.activeElement?.id; const pos = document.activeElement?.selectionStart;
  let h = S.err ? `<p class="err" role="alert">${esc(S.err)}</p>` : '';
  if (S.holen && S.d) h += holen();
  if (S.d && !S.busy && !S.err && !S.holen && Date.now() - S.d.lastUpdated > 864e5 * 2) h += '<p class="note">Dein Spielstand ist älter als zwei Tage. Mit „Neuen Stand holen“ bekommst du wieder aktuelle Empfehlungen.</p>';
  if (S.tab === 'mehr') h += vMehr(); else if (!S.d) h += S.busy ? '<p class="lead load">Dein Profil wird geladen und durchgerechnet. Das dauert ein paar Sekunden.</p>' : holen(); else h += S.tab === 'bereiche' ? vBereiche() : S.tab === 'werte' ? vWerte() : S.tab === 'daten' ? await vDaten() : vSchritte();
  if (me !== turn) return; $('#main').innerHTML = h;
  if (f && $(`#${f}`) && /^d?q$/.test(f)) { const e = $(`#${f}`); e.focus(); try { e.setSelectionRange(pos, pos); } catch { /* egal */ } }
  if (!keep) scrollTo(0, 0);
};
const use = async (txt, src) => { S.d = await ask('analyse', txt); S.src = src; S.err = ''; const H = mem.get(`verlauf.${S.profil}`, []).filter((h) => h.t !== S.d.lastUpdated); H.push({ t: S.d.lastUpdated, v: Object.fromEntries(S.d.stats.map((s) => [s.id, s.value])) }); mem.set(`verlauf.${S.profil}`, H.sort((a, b) => a.t - b.t).slice(-90)); };
const reload = async () => { if (S.busy) return; S.busy = true; S.err = ''; draw(true); try { const r = await load(S.profil); if (r) await use(r.txt, r.src); } catch (e) { S.err = e.message; } S.busy = false; draw(true); };
const byHand = async (txt) => { S.busy = true; draw(true); try { await use(txt, 'hand'); save(S.profil, txt); S.holen = false; S.tab = 'schritte'; location.hash = 'schritte'; } catch (e) { S.err = /JSON|token/i.test(e.message) ? 'In der Zwischenablage liegen keine Toolbox-Daten. Wähle in Toolbox zuerst „Copy raw data“ und versuche es noch einmal.' : `Diese Daten lassen sich nicht lesen: ${e.message}`; } S.busy = false; draw(); };
const step = () => S.d.steps.find((s) => s.id === S.sel);
document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; const D = b.dataset;
  if ('holen' in D) { S.holen = !S.holen; S.err = ''; return draw(); }
  if ('clip' in D) { navigator.clipboard.readText().then(byHand, () => { S.err = 'Der Browser hat das Einfügen nicht erlaubt. Füge die Daten unter Einstellungen von Hand ein.'; draw(); }); return; }
  if (D.zeit) { S.zeit = D.zeit === 'afk' ? 'afk' : +D.zeit; mem.set('zeit', S.zeit); S.sel = null; return draw(true); }
  if (D.geld) { S.p2w = D.geld === '1'; S.sel = null; return draw(true); }
  if ('cat' in D) { if (!D.cat) S.cats.clear(); else if (S.cats.has(D.cat)) S.cats.delete(D.cat); else S.cats.add(D.cat); mem.set('cats', [...S.cats]); S.sel = null; return draw(true); }
  if ('reset' in D) { S.cats.clear(); S.q = ''; S.modus = ''; S.zeit = 999; mem.set('cats', []); mem.set('zeit', 999); return draw(true); }
  if (D.step) { const wide = matchMedia('(min-width:900px)').matches; S.sel = S.sel === D.step && !wide ? null : D.step; draw(true).then(() => { const el = $(`[data-step="${CSS.escape(D.step)}"]`); el?.focus({ preventScroll: true }); if (!wide && S.sel) el?.scrollIntoView({ block: 'start' }); }); return; }
  if (D.do) { const s = step(); if (D.do === 'done') { if (isDone(s)) delete S.done[s.id]; else S.done[s.id] = { tag: today(), stand: S.d.lastUpdated }; mem.set('done', S.done); if (isDone(s)) S.sel = null; } if (D.do === 'pin') { S.pins = S.pins.includes(s.id) ? S.pins.filter((x) => x !== s.id) : [...S.pins, s.id]; mem.set('pins', S.pins); } if (D.do === 'hide') { S.hide.push(s.id); mem.set('hide', S.hide); S.sel = null; } return draw(true); }
  if (D.area) { S.cats = new Set([D.area]); S.zeit = 999; S.q = ''; S.modus = ''; S.p2w = false; S.sel = null; mem.set('cats', [D.area]); mem.set('zeit', 999); location.hash = 'schritte'; return; }
  if (D.stat) { S.stat = D.stat; return draw(true); }
  if (D.path) { S.path = JSON.parse(D.path); S.dq = ''; return draw(); }
  if ('raw' in D) return byHand($('#raw').value);
  if ('unhide' in D) { S.hide = []; mem.set('hide', []); return draw(true); }
  if ('themeSet' in D) { mem.set('theme', D.themeSet); theme(); return draw(true); }
  if ('update' in D) location.reload();
});
document.addEventListener('paste', (e) => { if (e.target.id !== 'raw') return; const x = e.clipboardData?.getData('text'); if (x) { e.preventDefault(); byHand(x); } });
let timer; document.addEventListener('input', (e) => { if (e.target.id === 'q') { S.q = e.target.value; S.sel = null; draw(true); } if (e.target.id === 'dq') { S.dq = e.target.value; clearTimeout(timer); timer = setTimeout(() => draw(true), 200); } });
document.addEventListener('change', async (e) => {
  if (e.target.id === 'modus') { S.modus = e.target.value; S.sel = null; draw(true); } if (e.target.id === 'file' && e.target.files[0]) byHand(await e.target.files[0].text());
  if (e.target.dataset.check) { const s = step(); const k = s.how[+e.target.dataset.check].split(' (')[0]; const c = S.checks[s.id]?.tag === today() ? S.checks[s.id].n : []; S.checks[s.id] = { tag: today(), n: e.target.checked ? [...c, k] : c.filter((x) => x !== k) }; if (s.how.every((h) => S.checks[s.id].n.includes(h.split(' (')[0]))) { S.done[s.id] = { tag: today(), stand: S.d.lastUpdated }; mem.set('done', S.done); S.sel = null; draw(true); } mem.set('checks', S.checks); }
});
document.addEventListener('submit', (e) => { if (e.target.id !== 'pf') return; e.preventDefault(); const p = $('#pn').value.trim(); if (!p) return; S.profil = p; mem.set('profil', p); S.d = null; location.hash = 'schritte'; reload(); });
addEventListener('hashchange', () => { S.tab = location.hash.slice(1) || 'schritte'; draw(); });
const theme = () => { const t = mem.get('theme', ''); if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme; };
// Neue Fassung der Seite melden, Profil nach langer Pause von selbst neu laden
let seen = Date.now(); document.addEventListener('visibilitychange', async () => { if (document.hidden) { seen = Date.now(); return; } if (Date.now() - seen < 18e5) return; if (S.src !== 'hand') reload(); try { const v = await (await fetch('./version.json', { cache: 'no-store' })).json(); if (v.gebaut !== INFO.gebaut) $('#neu').hidden = false; } catch { /* offline */ } });
theme(); draw(); reload();
