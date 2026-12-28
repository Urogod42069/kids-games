// Sound effects and a quiet sea tune, made on the spot, so there are no audio files for them.
'use strict';
const Sound = (() => {
  let ac, out, on = true, talk = true, timer = 0;
  const wake = () => {
    if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination); }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  };
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(n => addEventListener(n, wake, true));
  const hz = m => 440 * 2 ** ((m - 69) / 12), live = () => on && ac && ac.state === 'running';
  function note(m, at = 0, len = .35, vol = .22, type = 'triangle', slide = 0) {
    if (!live()) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(hz(m), t); if (slide) o.frequency.exponentialRampToValueAtTime(hz(m + slide), t + len);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .05);
  }
  function puff(at = 0, len = .2, vol = .2, f = 1200) {
    if (!live()) return; const n = ac.sampleRate * len | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; g.gain.value = vol; s.connect(q).connect(g).connect(out); s.start(ac.currentTime + at);
  }
  const bell = (m, at = 0, v = .18) => { note(m, at, .9, v, 'sine'); note(m + 12, at, .5, v * .35, 'sine'); };
  const fx = {
    tap: () => note(74, 0, .08, .16, 'sine', 4), place: () => { note(57, 0, .11, .28, 'sine', -6); puff(0, .05, .15, 800); }, turn: () => { note(69, 0, .06, .14, 'square', 3); puff(.02, .04, .14, 2600); }, slide: () => puff(0, .3, .3, 500),
    step: () => { puff(0, .05, .3, 1500); note(62, 0, .05, .12, 'sine'); }, bonk: () => { note(42, 0, .22, .4, 'square', -7); puff(0, .12, .4, 300); }, pearl: () => [79, 84, 91].forEach((m, i) => bell(m, i * .06, .14)), light: () => [76, 83, 88].forEach((m, i) => bell(m, i * .05, .13)),
    oops: () => { note(58, 0, .2, .2, 'triangle', -4); note(52, .17, .3, .2, 'triangle', -3); }, splash: () => { puff(0, .5, .45, 700); puff(.1, .4, .3, 1500); }, page: () => puff(0, .16, .22, 2200),
    win: () => { [[60, 64, 67], [65, 69, 72], [67, 71, 74], [72, 76, 79, 84]].forEach((c, i) => c.forEach(m => note(m, [0, .16, .32, .52][i], i === 3 ? 1 : .2, .11))); }
  };
  const TUNE = [62, 0, 65, 69, 0, 67, 65, 0, 62, 60, 0, 0, 62, 0, 65, 69, 0, 72, 74, 0, 72, 69, 0, 0, 74, 0, 72, 69, 0, 67, 65, 0, 67, 69, 0, 0, 65, 0, 62, 60, 0, 64, 62, 0, 0, 0, 0, 0], BASS = [38, 38, 41, 36, 38, 41, 43, 45, 38, 41, 34, 41, 34, 36, 38, 38];
  function music(go) {
    clearInterval(timer); timer = 0; if (!go) return; let step = 0, next = 0;
    timer = setInterval(() => {
      if (!live() || document.hidden) { next = 0; return; } if (next < ac.currentTime) next = ac.currentTime + .05;
      while (next < ac.currentTime + .5) { const at = next - ac.currentTime, m = TUNE[step % 48]; if (step % 3 === 0) note(BASS[step / 3 % 16], at, .6, .1); if (m) note(m, at, .4, .06, 'triangle'); step++; next += .27; }
    }, 120);
  }
  let talking = 0;
  async function say(who, text) {
    if (!talk) { Voice.stop(); return; } const me = ++talking; if (out) out.gain.setTargetAtTime(.16, ac.currentTime, .05);     // everything else steps back while someone talks
    await Voice.play(ac, who, text); if (me === talking && out) out.gain.setTargetAtTime(.5, ac.currentTime, .2);
  }
  const hush = () => { talking++; Voice.stop(); if (out) out.gain.setTargetAtTime(.5, ac.currentTime, .1); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { hush(); if (ac) ac.suspend(); } });
  return { fx, music, say, hush, set: (s, t) => { on = s; talk = t; if (!t) hush(); } };
})();
