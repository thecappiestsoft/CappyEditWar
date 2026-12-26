/* CappyEditWar – silnik Kapipedii bez wyglądu i bez sieci: akapity, zmiany, cofanie, różnice, przypisy i ocena.
   Wszystko wynika z tekstu startowego i listy zmian, więc ta sama historia daje zawsze ten sam artykuł i wynik. */
(function (G) {
'use strict';
const MAX_TEXT = 300, MAX_PARS = 8, MAX_NOTE = 80, MAX_REVS = 600, REL = { high: 1, outdated: .5, biased: .3, fake: 0 }, ROLES = ['author', 'checker', 'lobby', 'vandal'], TRUTH = ['fair', 'lobby', 'vandal'];
const tokens = t => t.match(/\s+|\[\d{1,2}\]|[\p{L}\p{N}]+|[^]/gu) || [], solid = t => /[\p{L}\p{N}]/u.test(t) && !/^\[/.test(t), cites = t => [...t.matchAll(/\[(\d{1,2})\]/g)].map(m => +m[1]);
/** Różnica słowna (najdłuższy wspólny podciąg): [[0|1|-1, słowo]], 1 = dodane, -1 = usunięte. */
function diff(a, b) {
  const A = tokens(a), B = tokens(b); let s = 0, ea = A.length, eb = B.length; while (s < ea && s < eb && A[s] === B[s]) s++; while (ea > s && eb > s && A[ea - 1] === B[eb - 1]) { ea--; eb--; }
  const n = ea - s, m = eb - s, T = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1)); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = A[s + i] === B[s + j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  const o = A.slice(0, s).map(x => [0, x]); let i = 0, j = 0; while (i < n || j < m) { if (i < n && j < m && A[s + i] === B[s + j]) { o.push([0, A[s + i]]); i++; j++; } else if (i < n && (j >= m || T[i + 1][j] >= T[i][j + 1])) o.push([-1, A[s + i++]]); else o.push([1, B[s + j++]]); } return o.concat(A.slice(ea).map(x => [0, x]));
}
const before = d => d.filter(x => x[0] !== 1).map(x => x[1]).join(''), after = d => d.filter(x => x[0] !== -1).map(x => x[1]).join('');
/** To samo dla ludzi: słowa sklejone w kawałki, a pojedyncza spacja między dwiema zmianami nie rozrywa ich. */
function pretty(a, b) { const o = []; let del = '', add = ''; const flush = () => { if (del) o.push([-1, del]); if (add) o.push([1, add]); del = add = ''; }, d = diff(a, b); d.forEach(([k, t], i) => { if (k === -1) del += t; else if (k === 1) add += t; else if (/^\s+$/.test(t) && (del || add) && d[i + 1] && d[i + 1][0]) { del += t; add += t; } else { flush(); const l = o[o.length - 1]; if (l && !l[0]) l[1] += t; else o.push([0, t]); } }); flush(); return o; }

const SHORT = /(?:^|[\s(„"])(?:np|ok|św|tzw|m\.in|ul|dr|prof|im|al|St|e\.g|i\.e|c|ca|Mr|Mrs|Dr|vs)\.$/i, SHORT_R = /(?:\d\s*|[\s(])(?:r|w|tys|mln|km|godz|str|pt|gen|red)\.$/i;
/** Zdania akapitu: { from, to, cites }. Skróty nie kończą zdania; „r.” kończy tylko przed wielką literą. Przypis może stać przed kropką albo zaraz po niej. */
function sentences(t) {
  const o = []; let from = 0; const re = /[.!?…]+["”’)]*(?:\s*\[\d{1,2}\])*(?=\s|$)/g; let m; const push = to => { const s = t.slice(from, to); if (solid(s.replace(/\[\d+\]/g, ''))) o.push({ from: from + s.length - s.trimStart().length, to, cites: cites(s) }); from = to; };
  while ((m = re.exec(t))) { const end = m.index + m[0].length, head = t.slice(from, m.index + 1), next = t.slice(end).trimStart()[0]; if (m[0][0] === '.' && next && (SHORT.test(head) || (SHORT_R.test(head) && !/\p{Lu}/u.test(next)))) continue; push(end); } if (from < t.length) push(t.length); return o;
}

/* ---------- słowa ---------- */
const VALUE = { pl: ['najlepsz', 'najgorsz', 'najpiękn', 'najważniejsz', 'najzdrow', 'wspania', 'skandal', 'oczywi', 'okropn', 'cudown', 'genialn', 'fataln', 'haniebn', 'niesamowi', 'absolutn', 'niewątpliw', 'bezsprzeczn', 'rewelac', 'fantasty', 'zachwyc', 'żałosn', 'bohatersk', 'doskonał', 'idealn', 'przepiękn', 'szokując', 'wyjątkow', 'zdecydowan', 'każdy wie', 'wszyscy wiedzą', 'bez wątpienia', 'niestety', 'na szczęście'], en: ['best', 'worst', 'amazing', 'scandal', 'obvious', 'terribl', 'wonderful', 'brilliant', 'disgrac', 'incredibl', 'undoubt', 'fantastic', 'pathetic', 'everyone knows', 'heroic', 'awful', 'greatest', 'healthiest', 'perfect', 'clearly', 'of course', 'beautiful', 'shocking', 'splendid', 'absolutely', 'exceptional', 'definitely', 'unfortunately', 'luckily'] };
const fold = s => s.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/\p{M}/gu, '');
/** Miejsca słów wartościujących: [od, do]. Szukamy początków słów, bo polskie końcówki się zmieniają. */
function valueWords(t, list) { const low = t.toLowerCase(), o = []; for (const w of list) { if (!w) continue; let i = -1; while ((i = low.indexOf(w, i + 1)) >= 0) { if (i && /[\p{L}\p{N}]/u.test(low[i - 1])) continue; let e = i + w.length; while (e < low.length && /[\p{L}]/u.test(low[e])) e++; if (!o.some(x => i < x[1] && e > x[0])) o.push([i, e]); } } for (const m of t.matchAll(/!+/g)) o.push([m.index, m.index + m[0].length]); return o.sort((a, b) => a[0] - b[0]); }
// Początki wulgaryzmów i wyzwisk (po usunięciu polskich znaków), z przedrostkami. Filtr nie jest nieomylny, dlatego osoba prowadząca może usunąć każdą zmianę.
const RUDE = /(^|[^a-z])((?:s|z|w|do|na|po|od|ot|za|wy|przy|prze|roz|u)?(?:kurw|kurew|chuj|huj(?!aw)|jeb(?!n)|pierdo|pierda|piz+d)|cip[aeky](?![a-z]{3})|dupa|dupe|dupy|dupk|suka(?![a-z])|suki(?![a-z])|suko|szmata|szmato|szmaty|debil|idiot|kretyn|cwel|pedal(?!ow)|ciot[aoy](?![a-z])|gown|sra[cjl]|fuck|shit|bitch|cunt|dick(?!e)|asshole|bastard|nigg|fag(?!o)|whore(?!l)|slut|retard)/;
const leet = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's', '!': 'i' };
function rude(t) { const f = fold(t), a = f.replace(/[013457@$!]/g, (c, i) => /[a-z]/.test(f[i - 1] || '') && /[a-z]/.test(f[i + 1] || '') ? leet[c] : c).replace(/([a-z])\1{2,}/g, '$1'), glued = (f.match(/(?:(?<![a-z])[a-z][\s.*_-]+){3,}[a-z](?![a-z])/g) || []).map(x => x.replace(/[^a-z]/g, '')).join(' '); return RUDE.test(a) || RUDE.test(glued); }
/** Adresy, maile i numery telefonów też nie mają czego szukać w artykule. */
const contact = t => /@|https?:|www\.|\.(?:com|pl|net|org)\b|(?:\d[\s-]?){9,}/i.test(bare(t));

/* ---------- artykuł ---------- */
const clean = (t, max) => String(t === undefined || t === null ? '' : t).normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202f\u2060-\u206f\ufeff]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max), bare = t => t.replace(/\s*\[\d{1,2}\]/g, '');
/** pack: pakiet w jednym języku (CEW.packs.pick). */
function create(pack) { const st = { secs: [], par: {}, revs: [], n: 0, start: [] }; pack.sections.forEach((s, i) => { const sec = { id: 's' + i, title: s.title, pars: [] }; st.secs.push(sec); s.start.forEach(t => addPar(st, sec, clean(t, 400), 0)); }); st.start = st.secs.map(s => s.pars.map(p => st.par[p].text)); return st; }
function addPar(st, sec, text, rev) { const id = 'p' + st.n++; sec.pars.push(id); st.par[id] = { id, sec: sec.id, text, own: tokens(text).map(() => rev), rev }; return st.par[id]; }
const live = (st, sec) => sec.pars.filter(p => st.par[p].text), secOf = (st, id) => st.secs.find(s => s.id === id);
/** Właściciel słowa to zmiana, która je wpisała. Słowa, które zostały, zachowują dawnego właściciela. */
function inherit(p, text, rev) { const own = []; let i = 0; for (const [k] of diff(p.text, text)) { if (k === 0) own.push(p.own[i++]); else if (k === -1) i++; else own.push(rev); } return own; }
/** Sprawdza propozycję. Zwraca '' albo kod powodu odmowy. */
function check(st, o, allowed) { const sec = secOf(st, o.sec), p = o.par ? st.par[o.par] : null; if (!sec || (o.par && (!p || p.sec !== sec.id))) return 'gone'; if (st.revs.length >= MAX_REVS) return 'full'; if (bare(o.text).length > MAX_TEXT || o.text.length > MAX_TEXT + 60) return 'long'; if (p ? p.text === o.text : !o.text) return 'same'; if (p && o.base !== undefined && o.base !== p.rev) return 'changed'; if (!p && live(st, sec).length >= MAX_PARS) return 'many'; const had = p ? cites(p.text) : []; if (allowed && cites(o.text).some(n => !allowed(n) && !had.includes(n))) return 'source'; return ''; }
/** Zmiana albo nowy akapit. o: { sec, par|null, text, note, by, ts } */
function edit(st, o) { const id = st.revs.length + 1; let p = o.par && st.par[o.par]; const was = p ? p.text : '', wasOwn = p ? p.own : [], wasRev = p ? p.rev : 0; if (!p) p = addPar(st, secOf(st, o.sec), '', 0); p.own = inherit(p, o.text, id); p.text = o.text; p.rev = id; const r = { id, sec: p.sec, par: p.id, b: was, a: o.text, m: o.note || '', by: o.by, ts: o.ts, own: wasOwn, was: wasRev }; if (o.par === null || !o.par) r.neu = 1; st.revs.push(r); return r; }
/** Cofnięcie przywraca dokładnie tekst (i autorów słów) sprzed wskazanej zmiany. */
function revert(st, id, o) { const r = st.revs[id - 1], p = r && st.par[r.par]; if (!p || p.text === r.b) return null; if (st.revs.length >= MAX_REVS && !o.force) return null; const n = { id: st.revs.length + 1, sec: p.sec, par: p.id, b: p.text, a: r.b, m: o.note || '', by: o.by, ts: o.ts, u: id, own: p.own, was: p.rev }; p.text = r.b; p.own = r.own.slice(); p.rev = n.id; st.revs.push(n); return n; }
/** Zapis to tekst startowy i lista zmian; resztę odtwarzamy. */
const save = st => ({ secs: st.secs.map(s => s.title), start: st.start, revs: st.revs.map(r => { const o = Object.assign({}, r); delete o.own; delete o.was; delete o.b; return o; }) });
function load(d) { const st = create({ sections: d.secs.map((t, i) => ({ title: t, start: d.start[i] })) }); for (const r of d.revs) { const n = r.u ? revert(st, r.u, { note: r.m, by: r.by, ts: r.ts, force: 1 }) : edit(st, { sec: r.sec, par: r.neu ? null : r.par, text: r.a, note: r.m, by: r.by, ts: r.ts }); if (!n || n.a !== r.a || n.id !== r.id) throw new Error('zapis'); if (r.x) n.x = r.x; if (r.v) n.v = r.v; } return st; }

/* ---------- co zrobiła zmiana ---------- */
const owned = (st, r) => { const p = st.par[r.par], t = tokens(p.text); return t.filter((x, i) => p.own[i] === r.id && solid(x)); };
/** Czym naprawdę była zmiana: rola autora i treść razem. Lobbysta może też dopisać coś rzetelnego. */
function truth(st, r, who) {
  if (r.v) return r.v; if (r.u || !who) return 'fair'; const d = diff(r.b, r.a), add = d.filter(x => x[0] === 1 && solid(x[1])).map(x => x[1]), del = d.filter(x => x[0] === -1 && solid(x[1])).map(x => x[1]);
  if (who.role === 'lobby') { const a = fold(r.a), b = fold(r.b); return (who.keys || []).some(k => k && a.split(fold(k)).length > b.split(fold(k)).length) ? 'lobby' : 'fair'; }
  if (who.role === 'vandal') { const digits = add.filter(x => /\d/.test(x)); return del.length || (digits.length && !(who.good && digits.every(x => who.good.has(x)))) ? 'vandal' : 'fair'; } return 'fair';
}
/** Czy skutek zmiany jest jeszcze w artykule. */
function alive(st, r, kind, who) { if (r.x) return false; const o = owned(st, r); if (kind === 'lobby') { const t = fold(o.join(' ')), full = fold(st.par[r.par].text); return o.length > 0 && ((who && who.keys || []).some(k => t.includes(fold(k).split(' ')[0]) && full.includes(fold(k))) || o.length * 2 >= diff(r.b, r.a).filter(x => x[0] === 1 && solid(x[1])).length); } if (o.length) return true; const d = diff(r.b, r.a), add = d.some(x => x[0] === 1 && solid(x[1])); if (add) return false; const now = tokens(st.par[r.par].text), del = d.filter(x => x[0] === -1 && solid(x[1])).map(x => x[1]); return del.length > 0 && !!st.par[r.par].text && !del.some(x => now.includes(x)); }
const LOW = r => r === 'fake' || r === 'biased' || r === 'outdated';
/** Karteczki Kapi: { par, i, k: cite|word|source, at, to?, n? }, at = kiedy powstało zdanie. */
function notes(st, pack, list) { const o = [], ts = id => id ? st.revs[id - 1].ts : 0; for (const s of st.secs) for (const id of live(st, s)) { const p = st.par[id], tk = tokens(p.text), pos = []; let c = 0; for (const t of tk) { pos.push(c); c += t.length; } const at = (a, b) => { let m = 0; pos.forEach((x, k) => { if (x >= a && x < b && solid(tk[k])) m = Math.max(m, ts(p.own[k])); }); return m; }; const words = valueWords(p.text, list); sentences(p.text).forEach((q, i) => { if (!q.cites.length) o.push({ par: id, i, k: 'cite', at: at(q.from, q.to) }); for (const w of words) if (w[0] >= q.from && w[0] < q.to) o.push({ par: id, i, k: 'word', from: w[0], to: w[1], at: at(q.from, q.to) }); for (const n of new Set(q.cites)) { const x = pack.sources[n - 1]; if (x && LOW(x.rel)) o.push({ par: id, i, k: 'source', n, rel: x.rel, at: at(q.from, q.to) }); } }); } return o; }
/** Wynik 0–100: przypisy 30%, jakość źródeł 30%, neutralność 20%, poprawność 20%. bad: liczba manipulacji, które przetrwały (dla sekcji lub całości). */
function score(st, pack, list, bad = {}) {
  const one = secs => { let n = 0, c = 0, q = 0, qn = 0, w = 0; for (const s of secs) for (const id of live(st, s)) { const t = st.par[id].text; for (const x of sentences(t)) { n++; if (x.cites.length) c++; } for (const k of cites(t)) { const x = pack.sources[k - 1]; if (x) { q += REL[x.rel]; qn++; } } w += valueWords(t, list).length; } const cite = n ? c / n : 0, src = qn ? q / qn : 0, neutral = n ? Math.max(0, 1 - w * .2) : 0, right = n ? Math.max(0, 1 - .25 * secs.reduce((a, s) => a + (bad[s.id] || 0), 0)) : 0; return { total: Math.round(100 * (.3 * cite + .3 * src + .2 * neutral + .2 * right)), cite, src, neutral, right, n, c, w }; };
  const all = one(st.secs); all.secs = st.secs.map(s => one([s])); return all;
}
/** Bieżąca wiarygodność 0–1 do drżenia kubka: bez poprawności, bo ta zdradzałaby manipulacje. */
const trust = (st, pack, list) => { const s = score(st, pack, list); return .4 * s.cite + .35 * s.src + .25 * s.neutral; };

/* ---------- role ---------- */
const SHARE = { author: 12, checker: 6, lobby: 4, vandal: 2 };
/** Ile osób w której roli przy n osobach. Małe grupy zaczynają od autorów i weryfikatora. */
function quota(n, share = SHARE) { const sum = ROLES.reduce((a, r) => a + share[r], 0) || 1, q = {}, rest = []; let used = 0; for (const r of ROLES) { const x = n * share[r] / sum; q[r] = Math.floor(x); used += q[r]; rest.push([x - q[r], r]); } rest.sort((a, b) => b[0] - a[0] || ROLES.indexOf(a[1]) - ROLES.indexOf(b[1])); for (let i = 0; used < n; i = (i + 1) % 4) { q[rest[i][1]]++; used++; } const min = { lobby: 4, checker: 3, vandal: 5 }; for (const r of ['lobby', 'checker', 'vandal']) if (n >= min[r] && share[r] && !q[r] && q.author > 1) { q[r]++; q.author--; } return q; }
function shuffle(a, rnd) { const o = a.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; }
const deal = (ids, share, rnd) => { const q = quota(ids.length, share), bag = ROLES.flatMap(r => Array(q[r]).fill(r)), s = shuffle(bag, rnd), o = {}; ids.forEach((id, i) => { o[id] = s[i]; }); return o; };
/** Rola dla spóźnionej osoby: ta, której najbardziej brakuje. */
const late = (roles, share) => { const n = {}; for (const r of ROLES) n[r] = 0; for (const r of Object.values(roles)) n[r]++; const q = quota(Object.keys(roles).length + 1, share); return ROLES.slice().sort((a, b) => (q[b] - n[b]) - (q[a] - n[a]))[0]; };
/** Cztery karty źródeł: każda karta trafia do kogoś, a każda osoba ma co najmniej jedną wiarygodną. */
function hand(pack, i, k = 4) { const all = pack.sources.map((s, n) => n + 1), hi = all.filter(n => pack.sources[n - 1].rel === 'high'), o = []; if (hi.length) o.push(hi[i % hi.length]); for (let j = 0; o.length < Math.min(k, all.length) && j < all.length * 2; j++) { const n = all[(i * (k - 1) + j) % all.length]; if (!o.includes(n)) o.push(n); } return o.sort((a, b) => a - b); }

/** Zmiany do śledztwa: najpierw podejrzane, które przetrwały, potem rzetelne; w kolejności powstawania. */
function lineup(st, kinds, n = 8) { const big = r => diff(r.b, r.a).filter(x => x[0] && solid(x[1])).length, c = st.revs.filter(r => !r.x && !r.u && big(r) > 0), s = r => (kinds[r.id].alive ? 100 : 0) + Math.min(50, big(r)), sort = a => a.sort((x, y) => s(y) - s(x) || x.id - y.id), bad = sort(c.filter(r => kinds[r.id].k !== 'fair')), ok = sort(c.filter(r => kinds[r.id].k === 'fair')), nb = Math.min(bad.length, Math.max(Math.ceil(n * .6), n - ok.length)); return bad.slice(0, nb).concat(ok.slice(0, n - nb)).sort((a, b) => a.id - b.id).map(r => r.id); }
const W = { MAX_TEXT, MAX_PARS, MAX_NOTE, MAX_REVS, REL, ROLES, TRUTH, SHARE, VALUE, tokens, solid, cites, diff, before, after, pretty, sentences, valueWords, rude, contact, fold, clean, bare, create, check, edit, revert, save, load, live, secOf, truth, alive, notes, score, trust, quota, deal, late, hand, lineup, shuffle };
const C = G.CEW = G.CEW || {}; C.wiki = W; if (typeof module !== 'undefined') module.exports = W;
})(typeof window !== 'undefined' ? window : globalThis);
