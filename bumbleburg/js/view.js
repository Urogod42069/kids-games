// Drawing the world and everything that moves in it.
'use strict';
const cam = { x: 0, y: 0, z: 1.4 };
const View = (() => {
  const cv = document.getElementById('world'), g = cv.getContext('2d'); let W = 0, H = 0, dpr = 1;
  const V = { w: null, lens: '', ghost: null, night: 0, snow: 0, hint: null, paused: false, t: 0, calm: matchMedia('(prefers-reduced-motion: reduce)').matches };
  let list = [], cars = [], bits = [], boats = [], friend = null, launch = null, plane = null, bursts = 0, clouds = [], waters = [];
  const rnd = Math.random, pick = a => a[Math.floor(rnd() * a.length)];
  for (let i = 0; i < 9; i++) clouds.push({ x: rnd(), y: rnd(), s: .6 + rnd() * .9, v: .004 + rnd() * .006 });
  const LENS = { power: ['#ffc21a', '#ef4b4b'], water: ['#1f9bec', '#ef4b4b'], clean: ['#5b5f78', ''], play: ['#2fb457', ''], school: ['#5a6fe0', ''], fire: ['#ff6a3a', ''], clinic: ['#ff4f6d', ''], shop: ['#2f86d6', ''], happy: ['#2fb457', '#ef4b4b'] };

  function size() { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
  addEventListener('resize', size); size(); Art.setScale(dpr > 1 ? 3 : 2);
  const toScreen = (u, v, z = 0) => { const p = P(u, v, z); return [(p[0] - cam.x) * cam.z + W / 2, (p[1] - cam.y) * cam.z + H / 2]; };
  function toTile(sx, sy) { const x = (sx - W / 2) / cam.z + cam.x, y = (sy - H / 2) / cam.z + cam.y; return [Math.floor((x / HW + y / HH) / 2), Math.floor((y / HH - x / HW) / 2)]; }
  function clampCam() { if (!V.w) return; const n = V.w.n; cam.z = Math.max(V.w.puzzle ? .8 : .45, Math.min(3.2, cam.z)); cam.x = Math.max(-n * HW, Math.min(n * HW, cam.x)); cam.y = Math.max(0, Math.min(n * HH * 2, cam.y)); }
  function zoomAt(sx, sy, k) { const x = (sx - W / 2) / cam.z + cam.x, y = (sy - H / 2) / cam.z + cam.y; cam.z *= k; clampCam(); cam.x = x - (sx - W / 2) / cam.z; cam.y = y - (sy - H / 2) / cam.z; clampCam(); }
  function lookAt(u, v, z) { const p = P(u, v); cam.x = p[0]; cam.y = p[1]; if (z) cam.z = z; clampCam(); }

  function setWorld(w) { V.w = w; cars = []; bits = []; boats = []; friend = launch = plane = null; V.lens = ''; V.ghost = V.hint = null; V.snow = 0; list = []; w.seenObjs = -1; }
  // the list of standing things, sorted from back to front
  function rebuild(w) {
    list = []; waters = []; const n = w.n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const T = w.ter[y * n + x]; if (T === TREE) list.push({ d: x + y, x, y, s: 'tree', k: (x * 7 + y * 13 + (x * y) % 5) % 4 }); else if (T === ROCK) list.push({ d: x + y, x, y, s: 'rock', k: 0 }); else if (T === WATER) waters.push([x, y]); }
    if (w.puzzle) { for (let i = 0; i < n * n; i++) { const x = i % n, y = i / n | 0, f = w.fixed[i], p = w.put[i]; if (f === 'home') list.push({ d: x + y, x, y, s: 'home1', k: i % 3, i }); else if (f === 'turbine') list.push({ d: x + y, x, y, s: 'turbine', k: 0, o: { t: 'turbine' } }); else if (p && p !== 'road') list.push({ d: x + y, x, y, s: p === 'work' ? 'work2' : p === 'shop' ? 'shop2' : p, k: 0, i, piece: 1 }); } }
    else for (const o of w.objs) { if (o.t === 'road') { if (terAt(w, o.x, o.y) !== WATER) continue; } list.push({ d: o.x + o.y + sizeOf(o.t) - 1, x: o.x, y: o.y, o }); }
    list.sort((a, b) => a.d - b.d || a.x - b.x);
    w.ground = new Array(n * n); const road = (x, y) => w.puzzle ? inside(w, x, y) && (w.put[y * n + x] === 'road' || w.fixed[y * n + x] === 'road') : isRoad(w, x, y); V.road = road;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, T = w.ter[i], m = (road(x - 1, y) ? 1 : 0) | (road(x + 1, y) ? 2 : 0) | (road(x, y - 1) ? 4 : 0) | (road(x, y + 1) ? 8 : 0);
      if (T === WATER) { const L = (a, b) => { const q = terAt(w, a, b); return q >= 0 && q !== WATER; }; w.ground[i] = ['water', (L(x - 1, y) ? 1 : 0) | (L(x, y - 1) ? 2 : 0)]; if (w.puzzle && road(x, y)) list.push({ d: x + y, x, y, s: bridgeWay(m), k: 0 }); }
      else if (road(x, y)) w.ground[i] = ['road', m]; else { const h = (x * 31 + y * 57 + x * y * 3) % 23; w.ground[i] = ['grass', h < 3 ? 4 + h % 2 : (x + y) % 2 + (h % 2) * 2]; } }
    if (w.puzzle) list.sort((a, b) => a.d - b.d || a.x - b.x);
    for (const q of list) if (q.o && q.o.t === 'road') { const x = q.x, y = q.y; q.s = bridgeWay((road(x - 1, y) ? 1 : 0) | (road(x + 1, y) ? 2 : 0) | (road(x, y - 1) ? 4 : 0) | (road(x, y + 1) ? 8 : 0)); q.k = 0; }
  }
  const bridgeWay = m => (m & 12) && !(m & 3) ? 'bridge1' : (m & 3) ? 'bridge0' : 'bridge1';
  function look(o) { const T = TYPES[o.t]; if (T.zone) return [o.lvl ? o.t + o.lvl : 'lot' + { home: 'H', shop: 'S', work: 'W' }[o.t], o.lvl ? o.k : 0]; return [o.t, 0]; }

  // little floating things: smoke, hearts, coins, confetti
  function bit(o) { if (bits.length < 420) bits.push(Object.assign({ u: 0, v: 0, z: 0, x: 0, y: 0, vx: 0, vy: 0, vz: 12, life: 1.6, age: 0, r: 3, col: '#fff', kind: 'dot', grav: 0 }, o)); }
  function poof(x, y, s = 1, col = '#f3ead7') { for (let i = 0; i < 9 * s; i++) bit({ u: x + s / 2, v: y + s / 2, vx: (rnd() - .5) * 70 * s, vy: (rnd() - .5) * 34 * s, vz: 14 + rnd() * 20, life: .55, r: 4 + rnd() * 4, col }); }
  function rise(x, y, z, kind, text, col) { bit({ u: x, v: y, z, vz: 26, life: 1.3, kind, text, col, r: 8 }); }
  function burst(u, v, z) { const col = pick(['#ef5f6b', '#ffc933', '#3fa7dd', '#8e63ce', '#38d39b', '#ff9ec4']); for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283, s = 60 + rnd() * 50; bit({ u, v, z, vx: Math.cos(a) * s, vy: 0, vz: Math.sin(a) * s + 14, grav: 46, life: 1.5, r: 2.6, col: rnd() < .25 ? '#fff' : col }); } }
  function confetti() { for (let i = 0; i < 90; i++) bit({ screen: 1, x: rnd() * W, y: -20 - rnd() * 120, vx: (rnd() - .5) * 60, vy: 170 + rnd() * 170, vz: 0, life: 3.4, r: 4 + rnd() * 4, col: pick(['#ef5f6b', '#ffc933', '#3fa7dd', '#8e63ce', '#38b48b']), kind: 'paper', spin: rnd() * 6 }); }

  function moveCars(w, dt) {
    const roads = w.objs.filter(o => o.t === 'road'), want = Math.min(46, Math.floor(roads.length / 5), 1 + Math.floor(w.people / 7));
    if (cars.length < want && roads.length > 5) { const o = pick(roads); cars.push({ x: o.x, y: o.y, px: o.x, py: o.y, p: 1, k: Math.floor(rnd() * 6), s: .9 + rnd() * .6 }); }
    if (cars.length > want + 3) cars.pop();
    for (let i = cars.length; i--;) { const c = cars[i]; c.p += dt * c.s; if (c.p < 1) continue; if (!V.road(c.x, c.y)) { cars.splice(i, 1); continue; }
      const opt = DIR4.filter(([a, b]) => V.road(c.x + a, c.y + b)), ahead = opt.filter(([a, b]) => c.x + a !== c.px || c.y + b !== c.py), d = pick(ahead.length ? ahead : opt); if (!d) { cars.splice(i, 1); continue; } c.px = c.x; c.py = c.y; c.x += d[0]; c.y += d[1]; c.p = 0; }
  }
  const carAt = c => { const p = Math.min(1, c.p), dx = c.x - c.px, dy = c.y - c.py; return [c.px + dx * p - dy * .14, c.py + dy * p + dx * .14, dy !== 0]; };

  function drawObj(q, w, t, n, fade) {
    let [s, k] = q.o && !q.s ? look(q.o) : [q.s, q.k]; const o = q.o, fp = o ? sizeOf(o.t) : 1, [bx, by] = P(q.x, q.y), cx = bx, cy = by + fp * HH; let sx = 1, sy = 1;
    const age = o && o.pop ? t - o.pop : 9; if (age < .5) { const e = age / .5; sy = 1 + Math.sin(e * 9) * .22 * (1 - e); sx = 2 - sy; if (o.fresh) { sy *= Math.min(1, e * 2.4); } }
    const spr = Art.get(s, k); g.save(); g.translate(cx, cy + fp * HH); g.scale(sx, sy); if (fade) g.globalAlpha = .5; const nn = o && TYPES[o.t] && TYPES[o.t].zone && o.lvl && !o.power ? Math.min(1, n + .35) : n;
    Art.draw(g, spr, 0, -fp * HH * 2, nn); const spin = V.calm ? 0 : t;
    if (s === 'turbine') Art.withCtx(g, () => Art.blades(0, -76 - 16, o && o.on === false ? .4 : spin * 1.7 + q.x, n)); else if (s === 'ferris') Art.withCtx(g, () => Art.wheel(0, -62 - 32, (o.on ? spin * (o.spin > t ? 2.4 : .35) : .2), n));
    else if (s === 'rocket' && !(launch && launch.o === o)) Art.draw(g, Art.get('rocketShip'), 0, -fp * HH * 2, n);
    g.restore();
    if (!o || fade || V.calm) return;
    if (s === 'fountain' && rnd() < .5) bit({ u: q.x + .5, v: q.y + .5, z: 22, vx: (rnd() - .5) * 26, vy: (rnd() - .5) * 12, vz: 34, grav: 120, life: .6, r: 1.6, col: '#c9f0ff' });
    if (V.paused) return; const puff = (u, v, z, r) => bit({ u: q.x + u, v: q.y + v, z, vx: 9, vy: 0, vz: 15, life: 2.2, r, grow: 5, col: '#8d93a8', kind: 'smoke' });
    if (s === 'work2' && o.power && rnd() < .035) puff(rnd() < .5 ? .24 : .5, .22, 68, 3.5); if (s === 'steam' && o.road && rnd() < .12) puff(rnd() < .5 ? .55 : 1.32, .5, 82, 7);
    if (o.burn && rnd() < .5) { bit({ u: q.x + .3 + rnd() * .4, v: q.y + .5, z: 14 + rnd() * 24, vz: 34, life: .7, r: 5, col: pick(['#ff6a3a', '#ffb400', '#ffd23f']) }); if (rnd() < .2) puff(.5, .5, 44, 4); }
  }

  function bubble(x, y, icon, bad, t, s = 1) { const b = V.calm ? 0 : Math.sin(t * 3 + x) * 2; g.save(); g.translate(x, y + b); const k = s / Math.max(.8, Math.min(1.5, cam.z)) * 1.2; g.scale(k, k); g.fillStyle = bad ? '#fff' : '#eafbe6'; g.strokeStyle = bad ? '#ef4b4b' : '#2fb457'; g.lineWidth = 2; g.beginPath(); g.moveTo(-4, 9); g.lineTo(0, 16); g.lineTo(4, 9); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(0, 0, 11.5, 0, 7); g.fill(); g.stroke(); g.drawImage(Art.icon(icon), -8, -8, 16, 16); g.restore(); }

  function lensColor(w, i) {
    const L = V.lens, o = w.g[i], [good, bad] = LENS[L];
    if (L === 'power' || L === 'water') { if (!o) return null; if (o.t === 'road') { const m = o.net; return m && (L === 'power' ? m.ps : m.ws) ? [good, .5] : ['#8b8fa8', .5]; } const uses = L === 'power' ? powerUse(o) : waterUse(o); if (!uses && !TYPES[o.t][L]) return null; return o[L] ? [good, .75] : [bad, .7]; }
    if (L === 'clean') return w.smoke[i] > .06 ? [w.smoke[i] >= .35 ? '#4a4d63' : '#8b8fa8', Math.min(.75, .2 + w.smoke[i] * .5)] : null;
    if (L === 'happy') { if (!o || o.t !== 'home' || !o.lvl) return null; let c = 0; for (const s of LADDER.home) for (const k of s) if (met(w, o, k)) c++; return [c > 7 ? good : c > 4 ? '#ffc21a' : bad, .8]; }
    return w.cover[L][i] ? [good, .4] : null;
  }
  const diamond = (x, y, s = 1) => { const [a, b] = P(x, y); g.beginPath(); g.moveTo(a, b); g.lineTo(a + HW * s, b + HH * s); g.lineTo(a, b + HH * 2 * s); g.lineTo(a - HW * s, b + HH * s); g.closePath(); };

  function frame(dt) {
    const w = V.w; if (!w) return; const t = V.t += dt, n = w.n;
    if (w.seenObjs !== w.stamp) { rebuild(w); w.seenObjs = w.stamp; }
    const N = V.night; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sky = g.createLinearGradient(0, 0, 0, H), mix = (a, b) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * N)).join()})`; }; sky.addColorStop(0, mix('#5cc3f2', '#141843')); sky.addColorStop(1, mix('#c9f0fb', '#39418a')); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    if (N > .3) { g.fillStyle = `rgba(255,255,255,${(N - .3) * .9})`; for (let i = 0; i < 60; i++) { const x = (i * 197.3) % W, y = (i * 91.7) % H; g.fillRect(x, y, 1.6 + i % 2, 1.6 + i % 2); } }
    g.fillStyle = `rgba(255,255,255,${.75 - N * .62})`; for (const c of clouds) { if (!V.calm) c.x = (c.x + c.v * dt) % 1.3; const x = (c.x - .15) * W * 1.1, y = c.y * H, s = c.s * 34; g.beginPath(); g.ellipse(x, y, s * 2, s * .5, 0, 0, 7); g.arc(x - s * .7, y - s * .3, s * .6, 0, 7); g.arc(x + s * .2, y - s * .55, s * .8, 0, 7); g.arc(x + s, y - s * .2, s * .5, 0, 7); g.fill(); }

    g.setTransform(dpr * cam.z, 0, 0, dpr * cam.z, dpr * (W / 2 - cam.x * cam.z), dpr * (H / 2 - cam.y * cam.z));
    const x0 = cam.x - W / 2 / cam.z - 70, x1 = cam.x + W / 2 / cam.z + 70, y0 = cam.y - H / 2 / cam.z - 50, y1 = cam.y + H / 2 / cam.z + 140, seen = (x, y) => { const a = (x - y) * HW, b = (x + y) * HH; return a > x0 && a < x1 && b > y0 && b < y1; };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if (!seen(x, y)) continue; const [a, b] = P(x, y), q = w.ground[y * n + x], wet = q[0] === 'water' ? 1 : 0; Art.draw(g, Art.get(q[0], q[1]), a, b, N); if (y === n - 1) Art.draw(g, Art.get('edgeL', wet), a, b, N); if (x === n - 1) Art.draw(g, Art.get('edgeR', wet), a, b, N); }
    if (!V.calm) { g.strokeStyle = `rgba(255,255,255,${.5 - N * .3})`; g.lineWidth = 1.3; g.beginPath(); for (const [x, y] of waters) { if (!seen(x, y)) continue; const f = Math.sin(t * 1.3 + x * 2.1 + y * 3.7); if (f < .2) continue; const [a, b] = P(x + .5, y + .5, -5), l = 6 * f; g.moveTo(a - l + (x % 3) * 4, b + (y % 3) * 2 - 2); g.lineTo(a + l + (x % 3) * 4, b + (y % 3) * 2 - 2); } g.stroke(); }
    if (V.snow > 0) { g.fillStyle = `rgba(255,255,255,${.72 * V.snow})`; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (w.ground[y * n + x][0] === 'grass' && seen(x, y)) { diamond(x, y); g.fill(); } }
    if (V.lens && !w.puzzle) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if (!seen(x, y)) continue; const c = lensColor(w, y * n + x); if (c) { g.globalAlpha = c[1]; g.fillStyle = c[0]; diamond(x, y); g.fill(); g.globalAlpha = 1; } }
    if (w.puzzle) { g.strokeStyle = 'rgba(40,70,60,.16)'; g.lineWidth = 1; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (w.ter[y * n + x] === GRASS) { diamond(x, y); g.stroke(); }
      if (w.puzzle === 'parks') for (const i in w.put) circle(i % n + .5, (i / n | 0) + .5, PARK_R, '#2fb457'); }
    const G = V.ghost; if (G) { const T = TYPES[G.t], r = G.r || (T && T.cover && T.cover[1]); if (r) circle(G.x + G.s / 2, G.y + G.s / 2, r + (G.s - 1) / 2, G.ok ? '#2fb457' : '#ef4b4b'); for (let j = 0; j < G.s; j++) for (let i = 0; i < G.s; i++) { diamond(G.x + i, G.y + j); g.fillStyle = G.ok ? 'rgba(47,180,87,.45)' : 'rgba(239,75,75,.5)'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); } }
    if (V.sel && w.g[V.sel.y * n + V.sel.x] === V.sel) { const s = sizeOf(V.sel.t); g.strokeStyle = '#fff'; g.lineWidth = 3.4; diamond(V.sel.x, V.sel.y, s); g.stroke(); const T = TYPES[V.sel.t]; if (T.cover) circle(V.sel.x + s / 2, V.sel.y + s / 2, T.cover[1] + (s - 1) / 2, '#2fb457'); }
    if (V.hint) { g.fillStyle = `rgba(255,210,63,${.55 + Math.sin(t * 6) * .3})`; diamond(V.hint.i % n, V.hint.i / n | 0); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.stroke(); }

    if (!w.puzzle && !V.paused && !V.calm) { moveCars(w, dt); if (waters.length > 12 && boats.length < Math.min(3, waters.length / 40)) { const c = pick(waters); if (!at(w, ...c)) boats.push({ x: c[0], y: c[1], px: c[0], py: c[1], p: 1 }); }
      for (const c of boats) { c.p += dt * .28; if (c.p >= 1) { const o = DIR4.filter(([a, b]) => terAt(w, c.x + a, c.y + b) === WATER && !at(w, c.x + a, c.y + b)), f = o.filter(([a, b]) => c.x + a !== c.px || c.y + b !== c.py), d = pick(f.length ? f : o) || [0, 0]; c.px = c.x; c.py = c.y; c.x += d[0]; c.y += d[1]; c.p = 0; } } }
    const lanes = {}; for (const c of cars) { const a = carAt(c), d = Math.floor(a[0] + .5) + Math.floor(a[1] + .5); (lanes[d] = lanes[d] || []).push([c, a]); }
    for (const c of boats) { const a = [c.px + (c.x - c.px) * c.p, c.py + (c.y - c.py) * c.p], d = Math.round(a[0] + a[1]); (lanes[d] = lanes[d] || []).push([null, a]); }
    let last = -1; const flush = d => { while (last < d) { last++; for (const [c, a] of lanes[last] || []) { const [px, py] = P(a[0], a[1]), hi = c && terAt(w, c.x, c.y) === WATER ? 3 : 0; Art.draw(g, c ? Art.get('car', c.k + (a[2] ? 6 : 0)) : Art.get('boat'), px, py - hi, N); } } };
    for (const q of list) { if (q.d > last) flush(q.d - 1); if (!seen(q.x, q.y)) continue; drawObj(q, w, t, N, V.lens && q.o && !V.softLens); } flush(2 * n + 2);
    if (G && G.t !== 'dozer') { const T = TYPES[G.t]; let s = T && T.zone ? { home: 'lotH', shop: 'lotS', work: 'lotW' }[G.t] : G.t; if (w.puzzle) s = { work: 'work2', shop: 'shop2' }[s] || s; if (s !== 'road' && s !== 'look') { g.globalAlpha = .75; const [a, b] = P(G.x, G.y); Art.draw(g, Art.get(s), a, b, 0); if (s === 'turbine') Art.withCtx(g, () => Art.blades(0 + a, b + 16 - 76, .4, 0)); g.globalAlpha = 1; } }

    // speech bubbles
    if (w.puzzle) { const r = w.read; if (r && w.puzzle !== 'spots') w.targets.forEach((i, k) => { if (w.puzzle === 'roads' && !k) return; const [a, b] = P(i % n + .5, (i / n | 0) + .5, 46); bubble(a, b, r.good[k] ? 'happy' : w.puzzle === 'roads' ? 'power' : 'play', !r.good[k], t, 1.25); }); }
    else if (!V.title && (!V.lens || V.softLens)) for (const o of w.objs) { if (!TYPES[o.t].zone && !(TYPES[o.t].group && !o.road && !TYPES[o.t].free)) { if (!(TYPES[o.t].group && !o.power)) continue; } if (!seen(o.x, o.y)) continue; const s = sizeOf(o.t), top = Art.get(...look(o)).oy - (s > 1 ? 30 : 0);
      let need = o.burn ? 'fire' : !o.road && !TYPES[o.t].free ? 'road' : !o.power ? 'power' : o.t === 'home' && !o.water ? 'water' : ''; const show = need || (TYPES[o.t].zone && Math.floor(t / 5 + o.x * 3 + o.y * 7) % 9 === 0 ? wants(w, o) : ''); if (!show) continue; const [a, b] = P(o.x + s / 2, o.y + s / 2, Math.max(26, top - 8)); bubble(a, b, show, !!need, t, o.burn ? 1.5 : 1); }

    // sparks and smoke
    for (let i = bits.length; i--;) { const b = bits[i]; b.age += dt; if (b.age > b.life) { bits[i] = bits[bits.length - 1]; bits.pop(); continue; } if (b.screen) { b.x += b.vx * dt; b.y += b.vy * dt; continue; } b.x += b.vx * dt; b.y += b.vy * dt; b.vz -= b.grav * dt; b.z += b.vz * dt; const a = 1 - b.age / b.life, [px, py] = P(b.u, b.v, b.z), X = px + b.x, Y = py + b.y;
      if (b.kind === 'text') { g.globalAlpha = Math.min(1, a * 2); g.font = `800 ${15 / Math.min(1.3, cam.z) * 1.1}px ui-rounded, system-ui, sans-serif`; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#fff'; g.strokeText(b.text, X, Y); g.fillStyle = b.col; g.fillText(b.text, X, Y); }
      else if (b.kind === 'icon') { g.globalAlpha = Math.min(1, a * 2); g.drawImage(Art.icon(b.text), X - 9, Y - 9, 18, 18); }
      else { g.globalAlpha = b.kind === 'smoke' ? a * .5 : a; g.fillStyle = b.col; g.beginPath(); g.arc(X, Y, b.r + (b.grow || 0) * b.age, 0, 7); g.fill(); } g.globalAlpha = 1; }
    if (friend) drawFriend(t); if (friend) moveFriend(w, dt); moveSky(w, dt, t);
    if (V.snow > 0 && !V.calm) { g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 110; i++) { const x = (i * 137.5 + Math.sin(t + i) * 22) % W, y = (i * 71 + t * (36 + i % 5 * 11)) % H; g.beginPath(); g.arc(x, y, 1.4 + i % 3, 0, 7); g.fill(); } }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); for (const b of bits) if (b.screen) { g.save(); g.translate(b.x, b.y); g.rotate(b.spin + b.age * 5); g.fillStyle = b.col; g.globalAlpha = Math.min(1, (b.life - b.age) * 2); g.fillRect(-b.r, -b.r / 2, b.r * 2, b.r); g.restore(); }
  }
  function circle(u, v, r, col) { const [x, y] = P(u, v); g.beginPath(); g.ellipse(x, y, r * HW * 1.414, r * HH * 1.414, 0, 0, 7); g.globalAlpha = .16; g.fillStyle = col; g.fill(); g.globalAlpha = 1; g.setLineDash([9, 7]); g.lineWidth = 3; g.strokeStyle = col; g.stroke(); g.setLineDash([]); }

  // ---- visitors
  function invite(kind) {
    const w = V.w, z = w.objs.filter(o => TYPES[o.t].zone && o.lvl), goal = z.length ? pick(z) : { x: w.start[0], y: w.start[1] };
    if (kind === 'dino') { friend = { kind, u: 0, v: goal.y + .5, goal, hits: 0, wait: 0, path: 0 }; friend.u = Math.max(.5, goal.x - 9); V.follow = 1.6; }
    if (kind === 'ufo') friend = { kind, u: goal.x - 12, v: goal.y - 4, goal, z: 170, wait: 0 };
    if (kind === 'fireworks') bursts = 16;
  }
  function moveFriend(w, dt) {
    const f = friend; f.age = (f.age || 0) + dt; const dx = f.goal.x + .5 - f.u, dy = f.goal.y + .5 - f.v, d = Math.hypot(dx, dy);
    if (f.kind === 'dino') {
      if (f.happy) { f.u += dt * 2.6; f.v -= dt * .4; if (rnd() < .08) rise(f.u, f.v, 60, 'icon', 'clinic'); if (f.u > w.n + 1) { friend = null; View.on.friendGone && View.on.friendGone(true); } return; }
      if (f.wait > 0) { f.wait -= dt; return; } if (d > .3) { f.u += dx / d * dt * 1.5; f.v += dy / d * dt * 1.5; return; }
      if (f.goal.t) View.on.stomp(f.goal); f.path++; f.wait = 1.3; const z = w.objs.filter(o => TYPES[o.t].zone && o.lvl && Math.hypot(o.x - f.u, o.y - f.v) > 1.5); if (f.path >= 4 || !z.length) { f.happy = true; return; } z.sort((a, b) => Math.hypot(a.x - f.u, a.y - f.v) - Math.hypot(b.x - f.u, b.y - f.v)); f.goal = z[Math.min(z.length - 1, 2 + Math.floor(rnd() * 4))];
    } else { if (f.away) { f.z += dt * 90; f.u += dt * 5; if (f.z > 700) friend = null; return; } if (d > .15) { f.u += dx / d * Math.min(d, dt * 3.4); f.v += dy / d * Math.min(d, dt * 3.4); f.z += (120 - f.z) * dt; } else { f.wait += dt; if (f.wait > 2.6) { f.away = true; View.on.ufoGift(f); } } }
  }
  function drawFriend(t) { const f = friend, [x, y] = P(f.u, f.v, f.z || 0); g.save(); g.translate(x, y); if (f.kind === 'dino') { g.fillStyle = 'rgba(30,45,70,.2)'; g.beginPath(); g.ellipse(0, 1, 24, 8, 0, 0, 7); g.fill(); g.scale(1.25, 1.25); Art.withCtx(g, () => Art.dino(f.wait > 0 ? 0 : t, f.happy)); if (!f.happy) { g.restore(); g.save(); bubble(x + 6, y - 92, 'gift', true, t, 1.5); } }
    else { if (f.wait > 0 && !f.away) { const b = g.createLinearGradient(0, 0, 0, f.z); b.addColorStop(0, 'rgba(255,240,140,.85)'); b.addColorStop(1, 'rgba(255,240,140,.1)'); g.fillStyle = b; g.beginPath(); g.moveTo(-10, 0); g.lineTo(10, 0); g.lineTo(34, f.z); g.lineTo(-34, f.z); g.fill(); } g.translate(0, Math.sin(t * 3) * 4); Art.withCtx(g, () => Art.ufo(t)); } g.restore(); }
  function moveSky(w, dt, t) {
    if (!w.puzzle && !V.calm) { if (!plane && rnd() < dt * .03) plane = { u: -8, v: 4 + rnd() * (w.n - 8) }; if (plane) { plane.u += dt * 3; const [x, y] = P(plane.u, plane.v, 190); g.save(); g.translate(x, y); g.rotate(.42); Art.withCtx(g, () => Art.plane(t)); g.restore(); if (plane.u > w.n + 10) plane = null; } }
    if (bursts > 0 && rnd() < dt * 3) { bursts--; const p = [cam.x, cam.y], u = (p[0] / HW + p[1] / HH) / 2, v = (p[1] / HH - p[0] / HW) / 2, q = (rnd() - .5) * 9; burst(u + q, v - q + (rnd() - .5) * 3, 60 + rnd() * 90); Sound.play('boom'); }
    if (launch) { launch.v += dt * 60; launch.z += launch.v * dt; const o = launch.o, [x, y] = P(o.x, o.y, launch.z); Art.draw(g, Art.get('rocketShip'), x, y, V.night); for (let i = 0; i < 3; i++) bit({ u: o.x + 1, v: o.y + 1, z: launch.z, vx: (rnd() - .5) * 40, vz: -60 * rnd(), life: .9, r: 6, grow: 8, col: pick(['#ffb400', '#ff6a3a', '#fff', '#d5d9e6']) }); if (launch.z > 1100) { launch = null; bursts = 6; } }
  }
  // was the visitor tapped?
  function tapFriend(sx, sy) { const f = friend; if (!f || f.kind !== 'dino' || f.happy) return false; const [x, y] = toScreen(f.u, f.v, 34); if (Math.hypot(sx - x, sy - y) > 62 * Math.max(.8, cam.z)) return false; f.hits++; f.wait = Math.max(f.wait, .5); rise(f.u, f.v, 70, 'icon', f.hits > 2 ? 'happy' : 'clinic'); if (f.hits >= 3) { f.happy = true; } return true; }

  return Object.assign(V, { size, toScreen, toTile, zoomAt, clampCam, lookAt, setWorld, frame, poof, rise, burst, confetti, invite, tapFriend, on: {}, LENS, busy: () => !!friend, launch(o) { if (!launch) { launch = { o, z: 0, v: 0 }; Sound.play('launch'); } }, get W() { return W; }, get H() { return H; } });
})();
