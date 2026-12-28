// All sound is made on the spot with the browser's synthesiser, and the talking is recorded, see voice.js.
'use strict';
const Sound = (() => {
  let ac = null, sfx = null, tune = null, timer = 0, next = 0, step = 0;
  const S = { on: true, music: true };
  function wake() {
    if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); sfx = ac.createGain(); tune = ac.createGain(); sfx.connect(ac.destination); tune.connect(ac.destination); apply(); timer = setInterval(band, 200); }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  }
  function apply() { if (ac) { sfx.gain.value = S.on ? .5 : 0; tune.gain.value = S.on && S.music ? .16 : 0; } }
  function note(f, t, d, v = .3, type = 'triangle', out = sfx, slide = 0) {
    if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .03);
  }
  function hiss(t, d, v, freq) { if (!ac) return; const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length); const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = v; s.buffer = b; s.connect(f); f.connect(g); g.connect(sfx); s.start(t); }
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  const CH = [[48, 64, 67, 72], [45, 60, 64, 69], [53, 65, 69, 72], [55, 62, 67, 71]], PENTA = [72, 74, 76, 79, 81, 84];
  function band() {                                               // a slow, soft tune that never quite repeats
    if (!ac || ac.state !== 'running' || !S.on || !S.music || document.hidden) return; if (next < ac.currentTime) next = ac.currentTime + .1;
    while (next < ac.currentTime + .5) { const c = CH[Math.floor(step / 16) % 4], q = step % 16; if (q === 0) note(hz(c[0]), next, 2.8, .5, 'sine', tune); if (q % 4 === 2) note(hz(c[1 + (step >> 2) % 3]), next, .9, .28, 'triangle', tune); if (Math.random() < .3) note(hz(PENTA[Math.floor(Math.random() * 6)]), next, 1.1, .22, 'sine', tune); next += .27; step++; }
  }
  const play = {
    road() { note(230 + Math.random() * 40, ac.currentTime, .09, .3, 'triangle'); },
    place() { const t = ac.currentTime; note(392, t, .12); note(587, t + .06, .18); },
    big() { const t = ac.currentTime; [392, 494, 587, 784].forEach((f, i) => note(f, t + i * .07, .3)); },
    dig() { hiss(ac.currentTime, .25, .5, 700); }, no() { note(200, ac.currentTime, .16, .3, 'sine', sfx, -60); }, tap() { note(660, ac.currentTime, .07, .16); },
    up() { const t = ac.currentTime; note(659, t, .14, .16); note(880, t + .08, .22, .16); }, coin() { const t = ac.currentTime; note(988, t, .08, .2, 'square'); note(1319, t + .08, .25, .14, 'square'); },
    win() { const t = ac.currentTime;[523, 659, 784, 1047, 784, 1047].forEach((f, i) => note(f, t + i * .12, .35, .3)); }, star() { note(1175, ac.currentTime, .4, .25); note(1568, ac.currentTime + .05, .5, .2); },
    roar() { note(170, ac.currentTime, .7, .4, 'sawtooth', sfx, -100); hiss(ac.currentTime, .5, .3, 500); }, yum() { const t = ac.currentTime; note(300, t, .12, .3, 'sine', sfx, 200); note(400, t + .13, .16, .3, 'sine', sfx, 250); },
    splash() { hiss(ac.currentTime, .35, .4, 2400); }, boom() { hiss(ac.currentTime, .6, .35, 900); note(900, ac.currentTime, .3, .05, 'sine', sfx, -600); }, bell() { const t = ac.currentTime; for (let i = 0; i < 4; i++) note(i % 2 ? 880 : 988, t + i * .14, .16, .2); },
    launch() { hiss(ac.currentTime, 2.6, .7, 500); note(80, ac.currentTime, 2.4, .3, 'sawtooth', sfx, 300); }, ufo() { const t = ac.currentTime; for (let i = 0; i < 6; i++) note(600 + (i % 2) * 180, t + i * .13, .15, .15, 'sine'); },
  };
  function device(text) {                                         // only if the recordings could not be loaded
    const q = window.speechSynthesis; if (!q) return; q.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = .92; u.pitch = 1.1; const v = q.getVoices().filter(k => /^en/.test(k.lang) && k.localService); const w = v.find(k => /samantha|karen|google us/i.test(k.name)); if (w) u.voice = w; q.speak(u);
  }
  // the exact numbers stay on the screen, and the recordings say what they mean
  const spoken = t => t.replace(/This road (?:makes|carries) [\d,.]+ (power|water), and [\d,.]+ is wanted\./, 'This road needs more $1 than it has.')
    .replace(/This road has [\d,.]+ (power|water), and [\d,.]+ is being used\.(.*)$/, (m, k, rest) => rest.trim() ? (k === 'water' ? 'Not enough water!' : rest) : `There is plenty of ${k} on this road.`);
  let talking = 0;
  async function say(text) {
    const me = ++talking; if (window.speechSynthesis) speechSynthesis.cancel(); if (tune) { apply(); tune.gain.value *= .35; }
    const said = await Voice.speak(ac, spoken(text)); if (!said && me === talking) device(text); if (me === talking) apply();
  }
  document.addEventListener('visibilitychange', () => { if (!ac) return; document.hidden ? ac.suspend() : ac.resume(); });
  return { state: S, wake, apply, say, play(k) { if (ac && S.on && ac.state === 'running') play[k](); }, hush() { talking++; Voice.stop(); apply(); window.speechSynthesis && speechSynthesis.cancel(); } };
})();
