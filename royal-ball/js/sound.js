// Sounds are made on the spot, so there are no audio files. Speech is recorded, see voice.js.
const Sound = (() => {
  let ac, out, on = true, talk = true, timer, step = 0;
  const wake = () => {
    if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination); }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  };
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(n => addEventListener(n, wake, true));
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  function note(m, at = 0, len = .35, vol = .25, type = 'triangle', slide = 0) {
    if (!on || !ac || ac.state !== 'running') return;
    const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(hz(m), t); if (slide) o.frequency.exponentialRampToValueAtTime(hz(m + slide), t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g).connect(out); o.start(t); o.stop(t + len + .05);
  }
  function puff(at = 0, len = .2, vol = .2, f = 1200) {
    if (!on || !ac || ac.state !== 'running') return;
    const n = ac.sampleRate * len | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; g.gain.value = vol; s.connect(q).connect(g).connect(out); s.start(ac.currentTime + at);
  }
  const bell = (m, at = 0, v = .22) => { note(m, at, .9, v, 'sine'); note(m + 12, at, .5, v * .35, 'sine'); note(m + 19, at, .25, v * .2, 'sine'); };
  const fx = {
    tap: () => note(76, 0, .09, .2, 'sine', 5), pop: () => note(64, 0, .13, .3, 'sine', 14), drop: () => { note(55, 0, .14, .3, 'sine', -8); puff(0, .08, .15, 500); },
    good: () => [72, 76, 79].forEach((m, i) => bell(m, i * .08)), oops: () => { note(60, 0, .2, .22, 'triangle', -5); note(54, .17, .28, .22, 'triangle', 4); },
    chomp: () => [0, .16, .32].forEach(t => { puff(t, .09, .5, 700); note(45, t, .08, .25, 'square', -4); }), giggle: () => [84, 88, 86, 91].forEach((m, i) => note(m, i * .09, .09, .16, 'sine', 3)),
    tada: () => [[60, 64, 67], [65, 69, 72], [67, 71, 74], [72, 76, 79, 84]].forEach((c, i) => c.forEach(m => note(m, [0, .18, .36, .6][i], i === 3 ? 1.1 : .2, .13))), shine: () => [84, 88, 91, 96, 100].forEach((m, i) => bell(m, i * .06, .1)),
    shake: () => { puff(0, .12, .3, 2400); puff(.12, .12, .3, 2000); }, whoosh: () => puff(0, .35, .35, 900), hoof: () => { puff(0, .05, .4, 1700); }, fire: () => puff(0, .6, .6, 400),
    boom: () => { puff(0, .5, .5, 260); [90, 95, 98, 102].forEach((m, i) => note(m + Math.random() * 4, .08 + i * .05, .25, .05, 'sine')); }, roar: () => note(40, 0, .5, .25, 'sawtooth', -6), neigh: () => note(88, 0, .6, .12, 'triangle', -14)
  };
  // a small waltz for the ball
  const TUNE = [76, 0, 79, 84, 0, 83, 81, 0, 77, 81, 0, 0, 74, 0, 77, 83, 0, 81, 79, 0, 76, 79, 0, 0, 76, 0, 79, 84, 0, 88, 86, 0, 84, 81, 0, 0, 79, 81, 79, 77, 76, 74, 72, 0, 76, 72, 0, 0];
  const BASS = [48, 53, 55, 48, 48, 53, 55, 48, 48, 48, 53, 53, 55, 55, 48, 48], CH = { 48: [64, 67], 53: [65, 69], 55: [65, 71] };
  function music(go) {
    clearInterval(timer); timer = 0; if (!go) return; step = 0; let next = 0;
    timer = setInterval(() => {
      if (!ac || ac.state !== 'running' || document.hidden) { next = 0; return; }
      if (next < ac.currentTime) next = ac.currentTime + .05;
      while (next < ac.currentTime + .5) {
        const at = next - ac.currentTime, b = BASS[Math.floor(step / 3) % 16], m = TUNE[step % 48];
        if (step % 3 === 0) note(b, at, .5, .2, 'triangle'); else CH[b].forEach(x => note(x, at, .2, .05, 'triangle'));
        if (m) bell(m, at, .12); step++; next += .3;
      }
    }, 120);
  }
  const syn = window.speechSynthesis; let voice, saying = 0;
  const pick = () => { if (!syn) return; const v = syn.getVoices().filter(x => /^en/i.test(x.lang)), near = v.filter(x => x.localService); const from = near.length ? near : v; voice = ['Samantha', 'Karen', 'Moira', 'Tessa', 'Zira', 'Aria', 'Female'].map(n => from.find(x => x.name.includes(n))).find(Boolean) || from[0]; };
  if (syn) { pick(); syn.addEventListener && syn.addEventListener('voiceschanged', pick); }
  function device(text) {          // only if the recordings could not be loaded
    const me = ++saying; if (syn) syn.cancel();
    const guess = 500 + text.length * 68;
    if (!syn || !voice) return new Promise(r => setTimeout(r, Math.min(guess, 1800)));
    return new Promise(r => {
      const u = new SpeechSynthesisUtterance(text); u.voice = voice; u.lang = voice.lang; u.rate = .92; u.pitch = 1.15; u.onend = u.onerror = r; Sound.u = u;
      setTimeout(() => me === saying ? syn.speak(u) : r(), 40); setTimeout(r, guess + 1500);
    });
  }
  let talking = 0;
  async function say(text) {       // settles when the words are over
    if (!talk) { Voice.stop(); return new Promise(r => setTimeout(r, 500)); }
    const me = ++talking; if (syn) syn.cancel(); if (out) out.gain.setTargetAtTime(.24, ac.currentTime, .05);      // sounds step back while someone talks
    const said = await Voice.speak(ac, text); if (!said && me === talking) await device(text);
    if (me === talking && out) out.gain.setTargetAtTime(.5, ac.currentTime, .2);
  }
  const hush = () => { saying++; Voice.stop(); if (syn) syn.cancel(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { hush(); if (ac) ac.suspend(); } });
  return { fx, note, bell, music, say, hush, wake, set: (s, t) => { on = s; talk = t; if (!t) hush(); } };
})();
