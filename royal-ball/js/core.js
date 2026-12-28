// The stage, saving, touch, hints and movement that every room shares.
const KEY = 'royalball.v1';
const FRESH = { name: '', asked: false, voice: true, sound: true, level: {}, done: {}, got: [], bag: [], cake: null, glass: null, beads: null,
  look: { skin: 3, hair: 'long', hairc: 0, dress: 'gown', color: 0, head: 'crown', hold: '', back: '', pet: '' } };
let S = JSON.parse(JSON.stringify(FRESH));
try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); S = { ...S, ...o, look: { ...S.look, ...o.look } }; } catch (e) { /* a private window still plays, it just cannot save */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* same */ } };

const $ = id => document.getElementById(id), svg = $('stage'), NS = 'http://www.w3.org/2000/svg';
const rnd = n => Math.random() * n | 0, one = a => a[rnd(a.length)];
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const who = () => S.name ? 'Princess ' + S.name : 'Princess';
// the recordings say 'Princess'. A name voice file, kept only on this device, has the same lines with the name in them
const plain = t => S.name ? t.split(who()).join('Princess') : t;
const NAMEKEY = 'royalball.namevoice'; let nameVoice = null;
try { nameVoice = JSON.parse(localStorage.getItem(NAMEKEY)); } catch (e) { /* none saved */ }
const useName = () => { const on = nameVoice && nameVoice.name.toLowerCase() === S.name.toLowerCase(); Voice.setExtra(on ? nameVoice.clips : null); return !!on; };
const praise = () => one(['You did it!', 'Hooray!', 'Beautiful!', 'Well done!', `Well done, ${who()}!`, 'That is just right!', `Clever thinking, ${who()}!`]);

let view = { x: 0, y: 0, w: 1200, h: 800, k: 1 };
function fit() {                   // the middle 1200 x 800 is always in sight; scenery fills whatever is left over
  const W = innerWidth, H = innerHeight, k = Math.min(W / 1200, H / 800); view = { x: 600 - W / k / 2, y: 400 - H / k / 2, w: W / k, h: H / k, k };
  svg.setAttribute('viewBox', `${view.x} ${view.y} ${view.w} ${view.h}`);
}
addEventListener('resize', fit); fit();
const at = e => ({ x: view.x + e.clientX / view.k, y: view.y + e.clientY / view.k });
for (const n of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(n, e => e.preventDefault());
document.addEventListener('touchmove', e => { if (!$('panel').contains(e.target)) e.preventDefault(); }, { passive: false });

function add(html, to) { const g = document.createElementNS(NS, 'g'); g.innerHTML = html; to.appendChild(g); return g; }
// a thing with a place on the stage. move it with put(); its art sits in .in so css can animate that
function thing(to, x, y, s, html, cls = '') {
  const el = add(`<g class="${cls}">${html}</g>`, to), t = { el, in: el.firstChild, x, y, s, r: 0 };
  t.put = (nx = t.x, ny = t.y, ns = t.s, r = t.r) => { t.x = nx; t.y = ny; t.s = ns; t.r = r; el.setAttribute('transform', `translate(${nx.toFixed(2)} ${ny.toFixed(2)}) rotate(${r}) scale(${ns.toFixed(3)})`); return t; };
  t.draw = h => { t.in.innerHTML = h; return t; };
  t.act = (c, ms = 0) => { t.in.classList.remove(c); void t.in.getBoundingClientRect(); t.in.classList.add(c); if (ms) setTimeout(() => t.in.classList.remove(c), ms); return t; };
  t.tap = fn => { el.classList.add('tap'); el.addEventListener('pointerdown', e => { e.preventDefault(); if (e.isPrimary !== false || e.pointerType === 'touch') fn(e); }); return t; };
  t.gone = () => el.remove();
  return t.put();
}

// ---- rooms. leaving a room makes every wait inside it stop for good
class Left extends Error {}
let room = null;
addEventListener('unhandledrejection', e => { if (e.reason instanceof Left) e.preventDefault(); });
class Room {
  constructor(name) {
    this.name = name; this.live = true; this.off = []; svg.innerHTML = '';
    this.bg = add('', svg); this.main = add('', svg); this.top = add('', svg); this.fx = add('', svg); this.fx.style.pointerEvents = 'none';
    this.line = ''; this.last = performance.now(); this.tip = null; this.hand = null;
    this.on(window, 'pointerdown', () => this.touched(), true); this.on(window, 'pointermove', e => { if (e.buttons) this.touched(); }, true);
    const t = setInterval(() => this.idle(), 400); this.off.push(() => clearInterval(t));
  }
  on(el, n, f, o) { el.addEventListener(n, f, o); this.off.push(() => el.removeEventListener(n, f, o)); }
  leave() { this.live = false; this.off.forEach(f => f()); Sound.hush(); Sound.music(false); }
  wait(ms) { return new Promise((r, j) => setTimeout(() => this.live ? r() : j(new Left()), ms)); }
  until(p) { return p.then(v => { if (!this.live) throw new Left(); return v; }); }
  say(t, keep = true) { if (!this.live) return Promise.reject(new Left()); if (keep) this.line = t; return this.until(Sound.say(plain(t))); }
  chat(t) { this.say(t, false).catch(() => {}); }        // words nobody waits for
  go(ms, f) {                      // smooth movement: f gets 0..1
    return new Promise((r, j) => { const t0 = performance.now(), tick = () => { if (!this.live) return j(new Left()); const t = Math.min(1, (performance.now() - t0) / ms); f(t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, t); t < 1 ? requestAnimationFrame(tick) : r(); }; tick(); });
  }
  fly(t, x, y, s = t.s, ms = 420, arc = 0) { const a = { x: t.x, y: t.y, s: t.s }; return this.go(ms, (e, l) => t.put(a.x + (x - a.x) * e, a.y + (y - a.y) * e - Math.sin(l * Math.PI) * arc, a.s + (s - a.s) * e)); }
  burst(x, y, n = 16, cols = ['#f7b52c', '#e4406f', '#7fdccf', '#fff3dc'], pow = 1) {
    if (this.fx.childElementCount > 260) return;
    const ps = Array.from({ length: n }, (_, i) => { const a = Math.random() * 6.28, v = (90 + Math.random() * 230) * pow, r = 6 + Math.random() * 9, f = one(cols); return { t: thing(this.fx, x, y, 1, i % 3 ? Art.C(0, 0, r * .8, f) : Art.star(0, 0, r * 1.3, f)), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90 }; });
    this.go(1000, (e, l) => ps.forEach(p => p.t.put(x + p.vx * l, y + p.vy * l + 260 * l * l, Math.max(.01, 1 - l * l), l * 200))).then(() => ps.forEach(p => p.t.gone())).catch(() => {});
  }
  touched() { this.last = performance.now(); if (this.hand) { this.hand.gone(); this.hand = null; } }
  // tip() returns where to touch next, as [x, y] or a drag [x, y, x2, y2]. A white hand shows it when nothing has happened for a while
  idle() { if (this.tip && !this.hand && !document.hidden && $('panel').hidden && performance.now() - this.last > (this.lag || 7000)) this.show(); }
  async show() {
    const p = this.tip && this.tip(); if (!p || this.hand) return;
    const h = this.hand = thing(this.fx, p[0], p[1], .9, Art.hand());
    try { for (let i = 0; i < 3 && this.hand === h; i++) { h.put(p[0], p[1]); if (p.length > 2) { await this.wait(300); await this.fly(h, p[2], p[3], .9, 1000); await this.wait(300); } else { await this.fly(h, p[0], p[1] + 16, 1, 380); await this.fly(h, p[0], p[1], .9, 380); } } } catch (e) { return; }
    if (this.hand === h) { h.gone(); this.hand = null; this.last = performance.now(); if (this.line) this.chat(this.line); }
  }
  princess(x, y, s) { const t = thing(this.main, x, y, s, Art.princess(S.look)); t.cheer = () => { t.in.classList.remove('cheer'); void t.in.getBoundingClientRect(); t.in.classList.add('cheer'); setTimeout(() => t.in.classList.remove('cheer'), 2100); }; t.tap(() => { Sound.fx.giggle(); t.cheer(); }); return t; }
}

const LV = n => S.level[n] || 0;
const icon = (box, html) => `<svg viewBox="${box}" aria-hidden="true">${html}</svg>`;
$('home').innerHTML = icon('330 40 540 540', Art.castle() + Art.P('M556 560V480a44 44 0 0 1 88 0V560Z', '#7a4a78'));
$('again').innerHTML = icon('0 0 60 60', Art.P('M8 22H18L33 9V51L18 38H8Z', Art.ROSE) + Art.L('M41 21Q47 30 41 39M48 14Q59 30 48 46', Art.ROSE, 5));
$('again').addEventListener('pointerdown', () => { if (room && room.line) room.chat(room.line); });
const gems = (n, of = 3) => { $('gems').hidden = n < 0; $('gems').innerHTML = Array.from({ length: Math.max(0, of) }, (_, i) => `<svg viewBox="-36 -36 72 72" class="${i < n ? 'on' : ''}">${Art.BEADS.gem()}</svg>`).join(''); };

let moving = false;
async function enter(name) {
  if (moving) return; moving = true; $('veil').classList.add('shut'); Sound.fx.whoosh(); if (room) { room.live = false; }
  await new Promise(r => setTimeout(r, 420));
  if (room) room.leave(); room = new Room(name);
  $('home').hidden = $('again').hidden = name === 'castle' || name === 'title'; $('grown').hidden = name !== 'castle' && name !== 'title'; gems(-1);
  const r = room; Promise.resolve().then(() => ROOMS[name](r)).catch(e => { if (!(e instanceof Left)) { console.error(e); if (room === r && name !== 'castle') { moving = false; enter('castle'); } } });
  $('veil').classList.remove('shut'); await new Promise(r => setTimeout(r, 200)); moving = false;
}
$('home').addEventListener('click', () => enter('castle'));
const ROOMS = {};
