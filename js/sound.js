/* CappyEditWar – krótkie dźwięki z przeglądarki, bez plików. */
(function (G) {
'use strict';
const C = G.CEW; let ctx = null, on = true, lastAt = 0;
function tone(f, t, len, type, vol, to) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len + .02); }
const PLAY = { rev: t => { tone(880, t, .05, 'square', .02); tone(1175, t + .05, .08, 'triangle', .05); }, start: t => [392, 523, 659].forEach((f, i) => tone(f, t + i * .11, .25, 'triangle', .1)), end: t => [659, 523, 392].forEach((f, i) => tone(f, t + i * .13, .3, 'triangle', .1)), war: t => [220, 208, 196].forEach((f, i) => tone(f, t + i * .16, .22, 'sawtooth', .05)), pin: t => [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * .1, .4, 'triangle', .1)), kapi: t => { tone(330, t, .1, 'sine', .07); tone(415, t + .1, .16, 'sine', .07); } };
function play(k) { if (!on) return; try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); const t = ctx.currentTime; if (k === 'rev') { if (t - lastAt < .4) return; lastAt = t; } PLAY[k](t); } catch (e) { /* brak dźwięku nie przeszkadza */ } }
C.sound = { play, set: v => { on = v; } };
})(window);
