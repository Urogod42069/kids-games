// The five puzzle screens. Each takes a level and gives back a board, a side panel, and undo, reset and show-me-one-move.
// ctx.win(count) ends the level, ctx.say(i) speaks an "oops" line, ctx.note(text) writes under the board.
'use strict';
function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const k in props) { const v = props[k]; if (k === 'html') e.innerHTML = v; else if (k === 'on') for (const n in v) e.addEventListener(n, v[n]); else if (k === 'class') e.className = v; else if (v !== undefined && v !== false && v !== null) e.setAttribute(k, v === true ? '' : v); }
  e.append(...kids.flat().filter(k => k !== null && k !== undefined && k !== false)); return e;
}
const NS = 'http://www.w3.org/2000/svg';
const s = (tag, a = {}, inner = '') => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); e.innerHTML = inner; return e; };
const at = (e, x, y, more = '') => { e.style.transform = `translate(${x}px,${y}px) ${more}`; };
const press = (e, f) => { e.addEventListener('click', f); e.addEventListener('keydown', k => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); f(k); } }); };
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

const Play = {
  // ---------------- Gus: harbour jam
  gus(lv, ctx) {
    let boats = lv.boats.map(b => b.slice()), past = [], over = false;
    const root = s('svg', { viewBox: '-20 -20 740 640', class: 'board' }), els = [];
    root.innerHTML = B(-14, -14, 628, 628, 26, C.wood, 6) + B(0, 0, 600, 600, 12, C.sea, 5) + [1, 2, 3, 4, 5].map(i => P(`M${i * 100} 14V586M14 ${i * 100}H586`, 'none', 2, '#ffffff2e')).join('')
      + `<rect x="592" y="203" width="130" height="194" fill="${C.sea}"/>`.replace('194', '94') + P('M622 250H694M672 228 696 250 672 272', 'none', 11, C.sun);
    const count = h('p', { class: 'count', role: 'status' });
    const draw = () => { boats.forEach((b, i) => at(els[i], b[0] * 100, b[1] * 100)); count.textContent = plural(past.length, 'move'); };
    const move = (i, d) => { if (!d || over) return; past.push(boats.map(b => b.slice())); boats[i][boats[i][3] === 'h' ? 0 : 1] += d; Sound.fx.slide(); draw(); if (Harbour.won(boats)) { over = true; els[0].style.transitionDuration = '.9s'; at(els[0], 760, 200); ctx.win(past.length); } };
    boats.forEach((b, i) => {
      const g = s('g', { class: 'boat', tabindex: 0, role: 'button', 'aria-label': (i ? `Boat ${i}` : 'Our red boat') + (b[3] === 'h' ? ', slides left and right' : ', slides up and down') }, b[3] === 'h' ? Art.boat(b[2], i) : `<g transform="translate(100 0) rotate(90)">${Art.boat(b[2], i)}</g>`);
      let from = null;
      g.addEventListener('pointerdown', e => { if (over) return; from = { x: e.clientX, y: e.clientY, r: Harbour.range(boats, i), k: 600 / (root.getBoundingClientRect().width * 600 / 740), d: 0 }; g.setPointerCapture(e.pointerId); g.classList.add('held'); });
      g.addEventListener('pointermove', e => { if (!from) return; const v = ((b[3] === 'h' ? e.clientX - from.x : e.clientY - from.y) * from.k) / 100; from.d = Math.max(from.r[0], Math.min(from.r[1], v)); const q = boats[i]; at(g, (q[0] + (b[3] === 'h' ? from.d : 0)) * 100, (q[1] + (b[3] === 'v' ? from.d : 0)) * 100); });
      const end = () => { if (!from) return; const d = Math.round(from.d); from = null; g.classList.remove('held'); d ? move(i, d) : draw(); };
      g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end);
      g.addEventListener('keydown', e => { const d = { h: { ArrowLeft: -1, ArrowRight: 1 }, v: { ArrowUp: -1, ArrowDown: 1 } }[b[3]][e.key]; if (d) { e.preventDefault(); const r = Harbour.range(boats, i); if (d >= r[0] && d <= r[1]) move(i, d); } });
      els.push(g); root.append(g);
    });
    draw();
    return { el: root, side: [h('p', { class: 'how' }, 'Drag a boat along its own line. Get the red boat to the arrow.'), count],
      undo() { if (past.length && !over) { boats = past.pop(); draw(); } }, reset() { if (over) return; boats = lv.boats.map(b => b.slice()); past = []; draw(); },
      show() { const r = Harbour.solve(boats); if (!r) return 'Try starting again, then ask me once more.'; move(r[0][0], r[0][1]); els[r[0][0]].classList.add('glow'); setTimeout(() => els[r[0][0]].classList.remove('glow'), 1600); return 'I moved one boat for you. What does that open up?'; } };
  },

  // ---------------- Odette: light and mirrors
  odette(lv, ctx) {
    let put = {}, past = [], over = false, tool = '/', lit = [];
    const { w, h: hh } = lv, root = s('svg', { viewBox: `-14 -14 ${w * 100 + 28} ${hh * 100 + 28}`, class: 'board' }), taken = new Set([...lv.rocks, ...lv.lamps.map(l => l[0]), ...lv.lanterns.map(l => l[0]), ...(lv.fixed || []).map(f => f[0])]);
    const pos = c => [c % w * 100, (c / w | 0) * 100];
    root.innerHTML = B(-10, -10, w * 100 + 20, hh * 100 + 20, 22, '#22304d', 6);
    const under = s('g'), rays = s('g', { class: 'rays' }), top = s('g'); root.append(under, rays, top);
    const left = () => { const v = Object.values(put), hv = v.filter(p => 'xy'.includes(p)).length; return [lv.mirrors - v.length + hv, lv.halves - hv]; };
    const tray = h('div', { class: 'tray' });
    const edit = f => { if (over) return; past.push({ ...put }); f(); draw(); };
    const tap = c => {
      const p = put[c], [m, x] = left();
      if (p) return edit(() => { if (p === '/' || p === 'x') { put[c] = p === '/' ? '\\' : 'y'; Sound.fx.turn(); } else { delete put[c]; Sound.fx.tap(); } });
      let t = tool; if (t === '/' ? !m : !x) t = t === '/' ? (x ? 'x' : '') : (m ? '/' : '');
      if (!t) { ctx.note('No mirrors left. Tap one twice to pick it up again.'); Sound.fx.oops(); return; }
      edit(() => { put[c] = t; Sound.fx.place(); });
    };
    for (let c = 0; c < w * hh; c++) if (!taken.has(c)) { const [x, y] = pos(c), g = s('g', { class: 'cell', tabindex: 0, role: 'button', 'aria-label': `Square ${c % w + 1}, ${(c / w | 0) + 1}`, transform: `translate(${x} ${y})` }, `<rect x="4" y="4" width="92" height="92" rx="12"/>`); press(g, () => tap(c)); under.append(g); }
    lv.rocks.forEach((c, i) => { const [x, y] = pos(c); under.append(s('g', { transform: `translate(${x} ${y})` }, Art.rock(i))); });
    function draw() {
      const r = Light.trace(lv, put); rays.innerHTML = r.rays.map(([a, b, c, d, col]) => { const q = `M${a * 100 + 50} ${b * 100 + 50}L${c * 100 + 50} ${d * 100 + 50}`; return P(q, 'none', 20, Art.tint[col], 'opacity=".28"') + P(q, 'none', 7, Art.tint[col]) + `<path d="${q}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-dasharray="4 26" class="flow"/>`; }).join('');
      let o = ''; const put1 = (c, a) => { const [x, y] = pos(c); o += G(a, x, y); };
      lv.lamps.forEach(([c, d, col]) => put1(c, Art.lamp(d, col))); (lv.fixed || []).forEach(([c, p]) => put1(c, Art.mirror(p, true))); for (const c in put) put1(+c, Art.mirror(put[c]));
      const now = lv.lanterns.map(([c, col], i) => { const ok = r.got[i] === col; put1(c, Art.lantern(col, ok) + (r.got[i] && !ok ? P('M32 92 68 92', 'none', 6, Art.tint[r.got[i]]) : '')); return ok; });
      if (now.some((v, i) => v && !lit[i])) Sound.fx.light(); lit = now; top.innerHTML = o; top.style.pointerEvents = 'none';
      const [m, x] = left(), btn = (t, n, name) => h('button', { class: 'tool' + (tool === t ? ' on' : ''), 'aria-pressed': String(tool === t), on: { click() { tool = t; Sound.fx.tap(); draw(); } } }, h('span', { class: 'pic', html: svg(Art.mirror(t), '-6 -6 112 112') }), h('span', {}, name, h('b', {}, `${n} left`)));
      tray.replaceChildren(btn('/', m, 'Mirror'), ...(lv.halves ? [btn('x', x, 'Half mirror')] : []));
      if (r.won && !over) { over = true; setTimeout(() => ctx.win(Object.keys(put).length), 500); }
    }
    draw(); const mixed = lv.lanterns.some(l => ![1, 2, 4].includes(l[1]));
    return { el: root, dark: true, side: [h('p', { class: 'how' }, 'Tap a square to add a mirror. Tap it again to turn it, and once more to pick it up.' + (mixed ? ' A lantern with two shapes needs both colours at once.' : '')), tray],
      undo() { if (past.length && !over) { put = past.pop(); draw(); } }, reset() { if (!over) { past.push({ ...put }); put = {}; draw(); } },
      show() {
        const a = lv.answer, wrong = Object.keys(put).filter(c => a[c] !== put[c]), miss = Object.keys(a).filter(c => a[c] !== put[c]); if (!miss.length) return '';
        const c = miss[0]; edit(() => { if (put[c]) delete put[c]; const half = 'xy'.includes(a[c]), [m, x] = left(); if (half ? !x : !m) { const k = wrong.find(k => k !== c && put[k] && 'xy'.includes(put[k]) === half); if (k) delete put[k]; } put[c] = a[c]; }); Sound.fx.place(); return 'I put one mirror where I would. Can you see why?';
      } };
  },

  // ---------------- Tick: exact orders
  tick(lv, ctx) {
    const b = Orders.read(lv.rows), root = s('svg', { viewBox: `-14 -14 ${b.w * 100 + 28} ${b.h * 100 + 28}`, class: 'board' });
    let main = [], trick = [], row = 'main', sel = -1, past = [], run = null, timer = 0, over = false, spin = 0, bonks = 0;
    let o = B(-10, -10, b.w * 100 + 20, b.h * 100 + 20, 22, C.sand, 6); for (let i = 0; i < b.w * b.h; i++) { const x = i % b.w * 100, y = (i / b.w | 0) * 100; o += (x / 100 + y / 100) % 2 ? `<rect x="${x}" y="${y}" width="100" height="100" fill="#e3c283" opacity=".55"/>` : ''; if (b.rocks.has(i)) o += G(Art.rock(i), x, y); } root.innerHTML = o;
    const trail = s('g'), [gx, gy] = [b.goal % b.w * 100, (b.goal / b.w | 0) * 100]; root.append(trail, s('g', { transform: `translate(${gx} ${gy})` }, Art.flag()));
    const pearls = b.pearls.map(p => { const g = s('g', { class: 'pearl' }, G(Art.pearl(), p % b.w * 100, (p / b.w | 0) * 100)); root.append(g); return g; }), crab = s('g', { class: 'crab' }, `<g transform="scale(1.02)">${Art.crabTop()}</g>` + P('M-13-56 0-70 13-56', 'none', 7, C.ink)); root.append(crab);
    const stand = (x, y, d) => { let t = d * 90 + 90; while (t - spin > 180) t -= 360; while (t - spin < -180) t += 360; spin = t; at(crab, x * 100 + 50, y * 100 + 50, `rotate(${t}deg)`); };
    const home = () => { clearTimeout(timer); run = null; trail.innerHTML = ''; pearls.forEach(p => p.classList.remove('got')); stand(b.start % b.w, b.start / b.w | 0, b.dir); mark(-1, -1); go.replaceChildren(h('span', { html: Art.icon('play') }), 'Go'); };
    const panel = h('div', { class: 'orders' }), go = h('button', { class: 'big' }), one = h('button', {}, h('span', { html: Art.icon('step') }), 'One step');
    const NAME = { F: 'Forward', L: 'Turn left', R: 'Turn right', T: 'My trick' }, list = () => row === 'main' ? main : trick;
    const change = f => { if (over) return; past.push([main.map(a => a.slice()), trick.map(a => a.slice())]); if (past.length > 60) past.shift(); home(); f(); draw(); };
    const add = c => { const cap = row === 'main' ? lv.slots : lv.trick; if (list().length >= cap) { ctx.note(lv.reps ? 'No room left. Could one order do the work of two?' : 'No room left. Tap an order to take it out.'); Sound.fx.oops(); return; } Sound.fx.place(); change(() => { const i = sel < 0 ? list().length : sel + 1; list().splice(i, 0, [c, 1]); if (sel >= 0) sel = i; }); };
    function slots(name, arr, cap) {
      const cells = Array.from({ length: cap }, (_, i) => { const a = arr[i], on = row === name && sel === i; return h('button', { class: 'slot' + (a ? ' full' : '') + (on ? ' on' : ''), 'data-at': name + i, 'aria-label': a ? `${NAME[a[0]]}${a[1] > 1 ? `, ${a[1]} times` : ''}` : 'Empty space', on: { click() { row = name; sel = a && !on ? i : -1; Sound.fx.tap(); draw(); } } }, a ? h('span', { html: Art[a[0]]() }) : null, a && a[1] > 1 ? h('b', {}, '\u00d7' + a[1]) : null); });
      return h('div', { class: 'line' + (row === name ? ' active' : '') }, lv.trick ? h('button', { class: 'tag', on: { click() { row = name; sel = -1; draw(); } } }, name === 'main' ? 'My orders' : 'My trick') : null, h('div', { class: 'slots' }, cells));
    }
    function draw() {
      const pal = ['F', 'L', 'R', ...(lv.trick && row === 'main' ? ['T'] : [])].map(c => h('button', { class: 'order', on: { click: () => add(c) } }, h('span', { html: Art[c]() }), NAME[c])), a = sel >= 0 && list()[sel];
      const tune = a ? h('div', { class: 'tune' }, lv.reps ? [h('span', {}, 'How many times?'), ...[1, 2, 3, 4].map(n => h('button', { class: a[1] === n ? 'on' : '', on: { click() { Sound.fx.turn(); change(() => { a[1] = n; }); } } }, String(n)))] : null, h('button', { class: 'out', on: { click() { Sound.fx.tap(); change(() => { list().splice(sel, 1); sel = -1; }); } } }, h('span', { html: Art.icon('bin') }), 'Take out')) : null;
      panel.replaceChildren(h('div', { class: 'palette' }, pal), slots('main', main, lv.slots), ...(lv.trick ? [slots('trick', trick, lv.trick)] : []), ...(tune ? [tune] : []));
    }
    function mark(i, j) { panel.querySelectorAll('.now').forEach(e => e.classList.remove('now')); if (i >= 0) { const e = panel.querySelector(`[data-at="main${i}"]`); if (e) e.classList.add('now'); } if (j >= 0) { const e = panel.querySelector(`[data-at="trick${j}"]`); if (e) e.classList.add('now'); } }
    function tick1() {                             // one step, true while there is more to do
      const { value: v, done } = run.steps.next(); if (done) { const l = run.last; run.ended = true; if (l) { ctx.say(l.y * b.w + l.x === b.goal ? 3 : 2); Sound.fx.oops(); } return false; }
      const moved = !run.last || v.x !== run.last.x || v.y !== run.last.y; if (moved && v.c === 'F' && !v.bonk) { const p = run.last || { x: b.start % b.w, y: b.start / b.w | 0 }; trail.innerHTML += P(`M${p.x * 100 + 50} ${p.y * 100 + 50}L${v.x * 100 + 50} ${v.y * 100 + 50}`, 'none', 9, '#b98b3d', 'stroke-dasharray="2 18"'); }
      const had = run.last ? run.last.got : 0; run.last = v; mark(v.i, v.j); stand(v.x, v.y, v.d);
      if (v.got !== had) { b.pearls.forEach((_, k) => pearls[k].classList.toggle('got', !!(v.got >> k & 1))); Sound.fx.pearl(); } else if (!v.bonk) Sound.fx.step();
      if (v.bonk) { run.ended = true; Sound.fx.bonk(); crab.classList.add('bonk'); setTimeout(() => crab.classList.remove('bonk'), 400); ctx.say(bonks++ % 2); return false; }
      if (v.won) { over = true; run.ended = true; setTimeout(() => ctx.win(main.length, { main, trick }), 450); return false; } return true;
    }
    const start = () => { home(); run = { steps: Orders.run(b, main, trick), last: null, ended: false }; };
    go.addEventListener('click', () => {
      if (over) return; if (run && timer && !run.ended) { home(); timer = 0; return; } if (!main.length) { ctx.note('Give Tick some orders first.'); return; }
      sel = -1; draw(); start(); go.replaceChildren(h('span', { html: Art.icon('restart') }), 'Stop'); const loop = () => { if (tick1()) timer = setTimeout(loop, 380); else { timer = 0; go.replaceChildren(h('span', { html: Art.icon('play') }), 'Go'); } }; timer = setTimeout(loop, 250);
    });
    one.addEventListener('click', () => { if (over) return; if (!main.length) { ctx.note('Give Tick some orders first.'); return; } if (timer) { clearTimeout(timer); timer = 0; go.replaceChildren(h('span', { html: Art.icon('play') }), 'Go'); } if (!run || run.ended) { sel = -1; draw(); start(); } tick1(); });
    home(); draw();
    return { el: root, side: [h('p', { class: 'how' }, (b.pearls.length ? 'Collect every pearl, then get to the flag.' : 'Get Tick to the flag.') + (lv.reps ? ' Tap an order to choose how many times.' : '')), panel, h('div', { class: 'goes' }, go, one)], stop() { clearTimeout(timer); },
      undo() { if (past.length && !over) { home(); [main, trick] = past.pop(); sel = -1; draw(); } }, reset() { change(() => { main = []; trick = []; sel = -1; row = 'main'; }); },
      show() {
        const A = lv.answer, same = (x, y) => JSON.stringify(x) === JSON.stringify(y); if (!A) return 'You made this one, so you know it best!';
        if (lv.trick && A.trick.length && !same(trick, A.trick)) { change(() => { trick = A.trick.map(a => a.slice()); sel = -1; row = 'main'; }); return 'Here is a trick that would work. When should I do it?'; }
        let k = 0; while (k < main.length && k < A.main.length && same(main[k], A.main[k])) k++; if (k >= A.main.length) { change(() => { main = A.main.map(a => a.slice()); }); return 'Press Go and watch!'; }
        change(() => { main = A.main.slice(0, k + 1).map(a => a.slice()); sel = -1; }); return k ? 'That much is right, and I added one more order.' : 'I would start like this.';
      } };
  },

  // ---------------- Plume: mysteries
  plume(lv, ctx) {
    let put = {}, past = [], pick = null, over = false, tries = 0; const n = lv.seats, ord = ['1st', '2nd', '3rd', '4th', '5th'], NAMES = { red: 'red hat', blue: 'blue hat', yellow: 'yellow hat', green: 'green hat', purple: 'purple hat' };
    const name = t => CREW[t] ? CREW[t].name : NAMES[t] || t, setOf = t => lv.sets.findIndex(x => x.includes(t)), key = (k, i) => k + ',' + i;
    const board = h('div', { class: `mystery ${lv.place}`, style: `--n:${n}` }), check = h('button', { class: 'big', on: { click: test } }, 'Check it'), clues = h('ol', { class: 'clues' }, lv.clues.map(([t]) => h('li', {}, h('button', { 'aria-pressed': 'false', on: { click(e) { const b = e.currentTarget, v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(v)); Sound.fx.tap(); } } }, t))));
    const save = () => past.push({ ...put }), where = t => Object.keys(put).find(k => put[k] === t);
    const drop = (t, k) => { if (over) return; if (k && +k.split(',')[0] !== setOf(t)) { ctx.note('That goes in a different row.'); return; } const old = where(t); if (k === old || (!k && !old)) { pick = null; draw(); return; } save(); const other = k && put[k]; if (old) delete put[old]; if (k) { put[k] = t; if (other && old) put[old] = other; } pick = null; Sound.fx.place(); draw(); };
    function token(t) {
      const b = h('button', { class: 'token' + (pick === t ? ' on' : ''), 'aria-label': name(t), html: Art.thing(t) + `<i>${name(t).replace(' hat', '')}</i>` }); let st = null, fly = null;
      b.addEventListener('pointerdown', e => { if (over) return; st = [e.clientX, e.clientY]; b.setPointerCapture(e.pointerId); });
      b.addEventListener('pointermove', e => { if (!st) return; if (!fly && Math.hypot(e.clientX - st[0], e.clientY - st[1]) > 9) { fly = b.cloneNode(true); fly.className = 'token fly'; fly.style.width = b.offsetWidth + 'px'; document.body.append(fly); b.classList.add('gone'); } if (fly) { fly.style.left = e.clientX + 'px'; fly.style.top = e.clientY + 'px'; } });
      const up = e => { if (!st) return; st = null; if (!fly) return; fly.remove(); fly = null; b.classList.remove('gone'); b.dataset.dragged = 1; const el = document.elementFromPoint(e.clientX, e.clientY), k = el && el.closest('[data-k]'); if (k) drop(t, k.dataset.k); else if (el && el.closest('.tokens')) drop(t, null); };
      b.addEventListener('pointerup', up); b.addEventListener('pointercancel', () => { st = null; if (fly) { fly.remove(); fly = null; b.classList.remove('gone'); } });
      b.addEventListener('click', e => { e.stopPropagation(); if (b.dataset.dragged) { delete b.dataset.dragged; return; } if (over) return; if (pick && pick !== t && where(t) && setOf(pick) === setOf(t)) { drop(pick, where(t)); return; } pick = pick === t ? null : t; Sound.fx.tap(); draw(); });
      return b;
    }
    function draw() {
      const seats = Array.from({ length: n }, (_, i) => h('div', { class: 'seat' }, lv.sets.map((_, k) => { const t = put[key(k, i)]; return h('div', { class: 'spot' + (pick && setOf(pick) === k ? ' want' : ''), 'data-k': key(k, i), role: 'button', tabindex: t ? undefined : 0, 'aria-label': `Place ${i + 1}`, on: { click() { if (pick) drop(pick, key(k, i)); }, keydown(e) { if (e.key === 'Enter' && pick && !t) drop(pick, key(k, i)); } } }, t ? token(t) : null); }), h('b', {}, lv.labels ? ord[i] : i === 0 ? 'far left' : i === n - 1 ? 'far right' : String(i + 1))));
      const rows = lv.sets.map((x, k) => h('div', { class: 'tokens', on: { click() { if (pick && setOf(pick) === k) drop(pick, null); } } }, x.filter(t => !where(t)).map(token)));
      board.replaceChildren(h('div', { class: 'seats' }, seats), ...rows); check.disabled = Object.keys(put).length < n * lv.sets.length;
    }
    function test() {
      if (over) return; const p = {}; for (const k in put) p[put[k]] = +k.split(',')[1]; const bad = lv.clues.filter(([, c]) => !Mystery.ok(c, p)).length; tries++;
      if (bad === (lv.fib ? 1 : 0)) { over = true; board.classList.add('done'); ctx.win(tries); return; }
      Sound.fx.oops(); ctx.say(tries % 2 ? 0 : 1); ctx.note(lv.fib ? (bad ? `Right now ${bad} clues would be fibs. There should be exactly one.` : 'Right now no clue is a fib. There should be exactly one.') : bad === 1 ? 'One clue does not fit yet. Which one?' : `${bad} clues do not fit yet. Which ones?`);
    }
    draw();
    return { el: board, side: [h('p', { class: 'how' }, (lv.fib ? 'Exactly one clue is a fib. ' : '') + 'Drag everything into place. Tap a clue to cross it off.'), clues, check],
      undo() { if (past.length && !over) { put = past.pop(); draw(); } }, reset() { if (!over) { save(); put = {}; draw(); } },
      show() { const t = lv.sets.flat().find(t => where(t) !== key(setOf(t), lv.answer[t])); if (!t) return 'I think it is all in the right place. Press Check it!'; pick = null; drop(t, key(setOf(t), lv.answer[t])); return `I am sure about the ${CREW[t] ? 'seat for ' + name(t) : name(t)}. Can you find the clue that proves it?`; } };
  },

  // ---------------- Marigold: ferry trips
  marigold(lv, ctx) {
    const N = lv.who.length, full = (1 << N) - 1; let far = 0, side = 0, load = [], trips = 0, used = 0, past = [], busy = false, over = false;
    const label = { pirate1: 'pirate', pirate2: 'pirate', pirate3: 'pirate', sailor1: 'sailor', sailor2: 'sailor', sailor3: 'sailor', kid1: 'small', kid2: 'small', big1: 'big', big2: 'big' }, nm = k => CREW[k] ? CREW[k].name : k === 'button' ? 'Button' : label[k] || k;
    const root = s('svg', { viewBox: '0 0 1000 600', class: 'board' });
    root.innerHTML = B(4, 4, 992, 592, 24, C.sea, 6) + [[330, 90], [600, 140], [430, 470], [640, 520], [340, 545], [520, 60]].map(([x, y]) => P(`M${x} ${y}q14-13 28 0t28 0`, 'none', 5, C.foam, 'opacity=".55"')).join('') + P('M7 30Q7 7 30 7H230C290 90 240 190 262 300 280 420 240 500 262 593H30Q7 593 7 570Z', C.sand) + P('M7 30Q7 7 30 7H196C250 100 206 190 226 300 240 420 206 500 226 593H30Q7 593 7 570Z', '#8fbf7a', 0) + P('M993 30Q993 7 970 7H770C710 90 760 190 738 300 720 420 760 500 738 593H970Q993 593 993 570Z', C.sand) + P('M993 30Q993 7 970 7H804C750 100 794 190 774 300 760 420 794 500 774 593H970Q993 593 993 570Z', '#8fbf7a', 0) + G(Art.flag(), 900, 500, .8);
    const boat = s('g', { class: 'ferry' }, P('M-20 74H290C282 142 256 160 220 160H50C14 160-12 142-20 74Z', C.wood) + P('M-13 98H283', 'none', 5) + (lv.keeper ? G(Art.marigold(), 78, -50, .62) + P('M-20 74H290', 'none', 6) : '')); root.append(boat);
    const S = .98, els = lv.who.map((k, i) => { const cr = CREW[k] || k === 'button', g = s('g', { class: 'rider', tabindex: 0, role: 'button', 'aria-label': nm(k) }, G(Art[k](), 0, 0, cr ? S / 2 : S) + (lv.time ? O(74, 74, 19, C.cream, 4) + T(lv.time[i], 74, 82, 24) : '')); press(g, () => tap(i)); root.append(g); return g; });
    const info = h('p', { class: 'count', role: 'status' }), go = h('button', { class: 'big', on: { click: cross } }, 'Cross the water');
    const size = l => l.reduce((a, i) => a + Ferry.size(lv, i), 0);
    function draw(over2) {
      const bx = side ? 450 : 280; at(boat, bx, 250); const n = [0, 0];
      els.forEach((e, i) => {
        const k = load.indexOf(i); if (k >= 0) { const L = load.length, w = lv.keeper ? [-12, 186, 88] : L === 1 ? [86] : [26, 146]; at(e, bx + w[k], 250 + (lv.keeper && k === 2 ? 58 : -22)); root.append(e); return; }
        const sd = far >> i & 1, q = i; n[sd]++; at(e, (sd ? 784 : 14) + (q % 2) * 102, 34 + (q >> 1) * (N > 4 ? 178 : 220) + (q % 2) * 58);
      });
      go.disabled = busy || !(lv.keeper || load.length); info.textContent = lv.limit ? `${used} of ${lv.limit} minutes used` : plural(trips, 'crossing');
    }
    function tap(i) {
      if (busy || over) return; const k = load.indexOf(i); if (k >= 0) { load.splice(k, 1); Sound.fx.tap(); draw(); return; }
      if ((far >> i & 1) !== side) { ctx.note('The boat is on the other side.'); Sound.fx.oops(); return; }
      if (size([...load, i]) > lv.cap) { ctx.note(Ferry.size(lv, i) > 1 ? 'There is not enough room. That one takes two seats.' : 'The boat is full.'); Sound.fx.oops(); return; } load.push(i); Sound.fx.place(); draw();
    }
    function cross() {
      if (busy || over || !(lv.keeper || load.length)) return; const was = [far, side, trips, used, load.slice()]; busy = true; load.forEach(i => { far ^= 1 << i; }); side = 1 - side; trips++; used += Ferry.cost(lv, load); Sound.fx.splash();
      draw(); setTimeout(() => {
        load = []; const bad = Ferry.trouble(lv, far, side), late = lv.limit && used > lv.limit; busy = false; draw();
        if (bad || late) { busy = true; go.disabled = true; Sound.fx.oops(); ctx.note(late ? 'The storm got there first! Try a different plan.' : bad.pirates ? 'More pirates than sailors! The pirates took all the snacks.' : { catmouse: 'The cat chased the mouse!', mousecheese: 'The mouse ate the cheese!', dogcat: 'The dog chased the cat!', dogduck: 'The dog chased the ducks!', mousebread: 'The mouse ate the bread!', duckbread: 'The duck ate the bread!' }[bad.a + bad.b]);
          els.forEach((e, i) => { if (bad && (bad.pirates ? lv.who[i].startsWith('pirate') && (far >> i & 1) === bad.side : [bad.a, bad.b].includes(lv.who[i]))) { e.classList.add('shake'); setTimeout(() => e.classList.remove('shake'), 1500); } });
          ctx.say(late ? 2 : trips % 2); setTimeout(() => { [far, side, trips, used] = was; load = was[4]; busy = false; draw(); }, 2100); return; }
        past.push(was); if (far === full) { over = true; ctx.win(lv.limit ? used : trips); }
      }, 1050);
    }
    draw(); const verb = { catmouse: ['cat', 'chases the', 'mouse'], mousecheese: ['mouse', 'eats the', 'cheese'], dogcat: ['dog', 'chases the', 'cat'], dogduck: ['dog', 'chases the', 'duck'], mousebread: ['mouse', 'eats the', 'bread'], duckbread: ['duck', 'eats the', 'bread'] };
    const rules = [...(lv.eats || []).map(([a, b]) => { const v = verb[a + b]; return h('li', { 'aria-label': `The ${v[0]} ${v[1]} ${v[2]}` }, h('span', { html: Art.thing(a) }), h('em', {}, v[1].replace(' the', '')), h('span', { html: Art.thing(b) })); })], words = [];
    if (lv.keeper) words.push(`Marigold rows. There ${lv.cap === 1 ? 'is 1 seat' : `are ${lv.cap} seats`} for everyone else.`); else words.push('Somebody has to row the boat, both ways.');
    if (lv.eats) words.push('They only cause trouble when Marigold is on the other side.'); if (lv.rule === 'pirates') words.push('The boat holds 2. On each side, there must never be more pirates than sailors, unless no sailors are there at all.');
    if (lv.size) words.push(lv.keeper ? 'The dog takes up 2 seats.' : 'The boat holds 2 small ones, or 1 big one.'); if (lv.time) words.push(`The boat holds 2. The number shows how many minutes each one takes to row across. Two together go at the slower speed. The storm comes in ${lv.limit} minutes.`);
    return { el: root, side: [h('p', { class: 'how' }, 'Tap to get in or out of the boat. ' + words.join(' ')), rules.length ? h('ul', { class: 'rules' + (rules.length > 3 ? ' two' : '') }, rules) : null, info, go],
      undo() { if (busy || over) return; if (load.length) { load = []; draw(); return; } if (past.length) { [far, side, trips, used] = past.pop(); load = []; draw(); } }, reset() { if (busy || over) return; far = side = trips = used = 0; load = []; past = []; draw(); },
      show() { if (busy) return ''; const r = Ferry.solve(lv, far, side); if (!r || lv.limit && used + r.cost > lv.limit) return 'We can\u2019t make it in time from here. Undo a trip or two, then ask me again.'; load = r.path[0].slice(); draw(); return load.length ? 'I would take this lot next. Press the button if you agree.' : 'I would go back with an empty boat now.'; } };
  }
};
