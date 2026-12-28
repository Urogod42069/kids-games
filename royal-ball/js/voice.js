// Plays the recorded lines in voice.mp3, which holds many short clips one after another.
// lines.js says where each one sits. The same file is used by both games.
const Voice = (() => {
  const key = t => t.toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const ready = fetch('voice.mp3').then(r => { if (!r.ok) throw new Error('no voice file'); return r.arrayBuffer(); }); ready.catch(() => {});
  const kept = new Map(); let extra = null, node = null, turn = 0;
  // the longest recorded stretches that cover the whole text, or null if some words were never recorded
  function parts(text) {
    const s = text.match(/[^.!?]+[.!?]*/g) || [], out = [];
    for (let i = 0; i < s.length;) { if (!key(s[i])) { i++; continue; } let j = s.length, k; for (; j > i; j--) { k = key(s.slice(i, j).join(' ')); if (LINES[k] || extra && extra[k]) break; } if (j === i) return null; out.push(k); i = j; }
    return out;
  }
  async function clip(ac, k) {
    const own = extra && extra[k], id = (own ? 'own ' : '') + k; if (kept.has(id)) return kept.get(id);
    const bytes = own ? Uint8Array.from(atob(own), c => c.charCodeAt(0)).buffer : (await ready).slice(LINES[k][0], LINES[k][0] + LINES[k][1]);
    const b = await new Promise((ok, no) => { const p = ac.decodeAudioData(bytes, ok, no); if (p) p.then(ok, no); });
    kept.set(id, b); if (kept.size > 40) kept.delete(kept.keys().next().value); return b;
  }
  function stop() { turn++; if (node) { try { node.stop(); } catch (e) { /* already over */ } node = null; } }
  async function speak(ac, text) {  // true once it has been said or cut short, false if it could not be
    stop(); const me = turn, ks = parts(text); if (!ks || !ac) return false;
    try {
      const bufs = await Promise.all(ks.map(k => clip(ac, k)));
      for (const b of bufs) {
        if (me !== turn) return true; const n = node = ac.createBufferSource(); n.buffer = b; n.connect(ac.destination);
        await new Promise(r => { n.onended = r; setTimeout(r, b.duration * 1000 + 700); n.start(); }); if (me === turn) await new Promise(r => setTimeout(r, 90));
      }
      return true;
    } catch (e) { return false; }
  }
  // lets the voice play on an iPad whose silent switch is on
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* older devices */ }
  return { speak, stop, parts, setExtra: c => { extra = c; for (const k of [...kept.keys()]) if (k.startsWith('own ')) kept.delete(k); } };
})();
