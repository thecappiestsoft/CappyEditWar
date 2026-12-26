/* CappyEditWar – pokój. Stan mówi, jaki jest etap; dokument niesie artykuł i historię bez autorów; rola idzie tylko do swojej osoby (setData).
   Bez otwartego pokoju ten plik z niczym się nie łączy. */
(function (G) {
'use strict';
const C = G.CEW, K = G.CappyRoom, MAX = 60; let X = null, room = null, busy = false, err = '', common = '', sent = {}, mine = {};
function cfg() {
  const o = { app: 'cappyeditwar', lang: C.getLang(), nicks: 'generated', max: MAX, saveDoc: false, role: 'view' }, q = new URLSearchParams(location.search), port = /^\d+$/.exec(q.get('broker') || ''), file = location.protocol === 'file:', here = file || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  if (file) o.joinUrl = 'https://app.cappysoft.pl/CappyEditWar/'; if (port && here) o.brokers = ['ws://127.0.0.1:' + port[0]]; if (here && q.has('relay')) o.rtc = false; return o;
}
function attach(r) {
  room = r; err = ''; common = ''; sent = {}; mine = {}; r.doc.clear(); r.on('people', () => X.people()); r.on('join', p => X.join(p.id)); r.on('back', p => X.join(p.id)); r.on('gone', p => X.gone(p.id)); r.on('status', X.people); r.on('vote', X.vote); r.on('end', () => { room = null; X.people(); });
  r.on('message', m => { let a; try { a = X.message(m.from, m.type, m.data, !!(m.person && m.person.pilot)); } catch (e) { a = { err: 'gone' }; console.error(e); } m.reply(a || { err: 'gone' }); }); for (const p of r.people) if (p.online) X.join(p.id); X.people();
}
async function open() { if (room || busy) return; busy = true; err = ''; X.people(); try { attach(await K.create(cfg())); } catch (e) { err = K.errorText(e, C.getLang()); } busy = false; X.people(); }
async function resume() { try { const r = await K.resumeHost(cfg()); if (r) attach(r); return !!r; } catch (e) { err = K.errorText(e, C.getLang()); X.people(); return false; } }
function state(s) { if (!room) return; const j = JSON.stringify(s); if (j !== common) { common = j; room.setState(s); } }
/** Do telefonów idą tylko te kawałki artykułu, które się zmieniły. */
function doc(o) { if (!room) return; const ch = {}, next = {}; let n = 0; for (const k in o) { const j = next[k] = JSON.stringify(o[k]); if (sent[k] !== j) { ch[k] = o[k]; n++; } } for (const k in sent) if (!(k in next)) { ch[k] = null; n++; } sent = next; if (n) room.doc.update(ch); }
function data(id, d) { if (!room) return; const j = JSON.stringify(d); if (mine[id] === j || !room.people.some(p => p.id === id)) return; mine[id] = j; room.setData(id, d); }
const vote = (question, options, meta) => { if (room) room.openRound({ question, options: options.map(o => ({ id: o[0], text: o[1] })), meta: meta || {}, pick: 1 }); };
const votes = () => { const r = room && room.round; return r ? Object.assign({}, r.votes) : {}; };
function close() { if (!room || !room.round) return null; if (room.round.open) room.closeRound(); const v = votes(), t = Object.assign({}, room.round.tally); room.clearRound(); return { votes: v, tally: t }; }
C.room = { mount: x => { X = x; }, cfg, open, resume, state, doc, data, vote, votes, close, players: () => room ? room.people.filter(p => !p.pilot) : [], get room() { return room; }, get busy() { return busy; }, get err() { return err; }, get count() { const r = room && room.round; return r ? r.count : 0; } };
})(window);
