// Plays the recorded lines in voice.mp3, which holds many short clips one after another.
// voice-index.js says where each one sits. A line with no recording stays silent and shows as text: the game never uses a computer voice.
'use strict';
const Voice = (() => {
  const key = (who, t) => who + '|' + t.toLowerCase().replace(/['\u2019]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  let file = null; const kept = new Map(); let node = null, turn = 0;
  const load = () => file || (file = fetch('voice.mp3').then(r => { if (!r.ok) throw new Error('no voice file'); return r.arrayBuffer(); }).catch(e => { file = null; throw e; }));
  async function clip(ac, k) {
    if (kept.has(k)) return kept.get(k);
    const bytes = (await load()).slice(VOICE[k][0], VOICE[k][0] + VOICE[k][1]);
    const b = await new Promise((ok, no) => { const p = ac.decodeAudioData(bytes, ok, no); if (p) p.then(ok, no); });
    kept.set(k, b); if (kept.size > 24) kept.delete(kept.keys().next().value); return b;
  }
  function stop() { turn++; if (node) { try { node.stop(); } catch (e) { /* already over */ } node = null; } }
  async function play(ac, who, text) {          // settles when the words are over
    stop(); const me = turn, k = key(who, text); if (!ac || typeof VOICE === 'undefined' || !VOICE[k]) return false;
    try {
      const b = await clip(ac, k); if (me !== turn) return true;
      const n = node = ac.createBufferSource(); n.buffer = b; n.connect(ac.destination);
      await new Promise(r => { n.onended = r; setTimeout(r, b.duration * 1000 + 700); n.start(); }); return true;
    } catch (e) { return false; }
  }
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* older devices */ }   // so voices play with the iPad's silent switch on
  return { play, stop, key, load };
})();
if (typeof module !== 'undefined') module.exports = Voice;
