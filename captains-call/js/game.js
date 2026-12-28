// The ship's map, level lists, story, shipyard, workshop and saving.
'use strict';
const SAVE = 'captains-call-1', app = document.getElementById('app'), KINDS = ['gus', 'odette', 'tick', 'plume', 'marigold'];
let S = { best: {}, log: [], own: [], ship: {}, made: [], sound: true, voice: true, met: false, all: false };
try { S = Object.assign(S, JSON.parse(localStorage.getItem(SAVE)) || {}); } catch (e) { /* private mode: play without saving */ }
const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch (e) { /* same */ } };
const solved = who => CREW[who].levels.filter((_, i) => S.best[who + i]).length, total = () => KINDS.reduce((a, k) => a + solved(k), 0);
const part = line => { const i = line.indexOf(': '); return [line.slice(0, i), line.slice(i + 2)]; }, face = (who, sad) => svg(Art[who](sad), '0 0 200 200', 'face');
const nameOf = who => CREW[who] ? CREW[who].name : who === 'mum' ? 'Button\u2019s mum' : 'Button', tidy = t => t.replace(/'/g, '\u2019');
const YARD = { hull: ['Hull', { coral: 'Coral red', night: 'Night blue', mint: 'Sea mint' }, 'Oak'], sail: ['Sails', { stripes: 'Stripes', sunset: 'Sunset', stars: 'Stars' }, 'Plain'], flag: ['Flag', { fish: 'Fish', crown: 'Crown', smile: 'Smile' }, 'Red'], fig: ['Figurehead', { duck: 'Duck', star: 'Star', monster: 'Monster' }, 'None'] };
const PRICE = 3, shells = () => total() - S.own.length * PRICE;
const pickOne = a => a[Math.random() * a.length | 0];
let current = null, first = true;

function screen(cls, ...kids) { if (current && current.stop) current.stop(); current = null; Sound.hush(); document.querySelectorAll('.veil').forEach(e => e.remove()); app.className = cls; app.replaceChildren(...kids.flat().filter(Boolean)); scrollTo(0, 0); Sound.music(cls === 'map'); }
const btn = (label, f, icon, cls = '') => h('button', { class: cls, on: { click(e) { Sound.fx.tap(); f(e); } } }, icon ? h('span', { html: Art.icon(icon) }) : null, label);
const round = (icon, name, f) => h('button', { class: 'round', 'aria-label': name, title: name, html: Art.icon(icon), on: { click(e) { Sound.fx.tap(); f(e); } } });
const bar = (title, back, ...more) => h('header', {}, round('back', 'Back', back), h('h1', {}, title), h('div', { class: 'acts' }, more));
// A crew mate with a speech bubble. Tapping it says the words again.
function bubble() {
  const pic = h('span'), words = h('p'), el = h('button', { class: 'bubble', 'aria-label': 'Hear it again' }, pic, words); let last = null;
  const show = (who, text, quiet) => { last = [who, text]; pic.innerHTML = face(who); words.textContent = tidy(text); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); if (!quiet) Sound.say(who, text); };
  el.addEventListener('click', () => { if (last) Sound.say(...last); }); return { el, show };
}
function veil(...kids) { const box = h('div', { class: 'panel', role: 'dialog', 'aria-modal': 'true' }, kids), v = h('div', { class: 'veil' }, box); document.body.append(v); const b = box.querySelector('button.big') || box.querySelector('button'); if (b) b.focus({ preventScroll: true }); return () => v.remove(); }

// ---------------- the sea map
const LAND = { gus: 'M-130 60C-150 10-100-34-40-30 20-60 120-44 136 10 150 60 90 86 0 86S-116 96-130 60Z', odette: 'M-124 50C-140-6-70-50 10-40 90-46 140 0 128 46 110 90 40 82-20 88S-112 90-124 50Z', tick: 'M-140 44C-130-10-60-26 0-40 70-36 140-10 138 40 120 92 50 80 0 90S-136 90-140 44Z', plume: 'M-126 56C-146 0-84-40-20-36 60-54 130-30 134 30 140 84 60 90 0 84S-110 98-126 56Z', marigold: 'M-136 46C-140-8-80-40 0-34 80-48 134-14 134 40 130 90 60 84 0 90S-126 92-136 46Z' };
const MARK = {                                          // something on each island that shows its kind of puzzle
  gus: P('M20-20V-96M20-90 96-62M60-76V-40', 'none', 12) + P('M20-20V-96M20-90 96-62', 'none', 4, C.sun) + B(44, -42, 34, 26, 4, C.wood, 5), odette: P('M40-16 50-104H86L96-16Z', C.cream) + P('M46-66H90M43-40H93', 'none', 12, C.coral) + B(46, -132, 44, 28, 5, C.sun, 5) + P('M42-132 68-154 94-132Z', C.coral, 5),
  tick: P('M60-14C60-60 62-80 74-104', 'none', 16) + P('M60-14C60-60 62-80 74-104', 'none', 7, C.wood) + P('M74-104C40-128 20-112 14-92 34-98 52-100 74-104 60-74 62-66 66-58 82-72 84-88 74-104 100-108 116-100 124-80 130-108 108-130 74-104Z', C.leaf, 5), plume: P('M24-14V-84L64-116 104-84V-14Z', C.cream) + P('M14-80 64-122 114-80', 'none', 10, C.plum) + B(52, -50, 26, 36, 4, C.plum, 5) + O(64, -76, 9, C.sun, 4), marigold: P('M20-10V-54H112V-10', '#e6b48a', 5) + P('M10-54H122L104-88H28Z', C.coral) + P('M44-54V-88M66-54V-88M88-54V-88', 'none', 4) + B(52, -42, 28, 32, 3, C.wood, 5)
};
function map() {
  const tall = innerHeight > innerWidth, W = tall ? 820 : 1240, H = tall ? 1130 : 760, at = tall ? { gus: [200, 200], odette: [610, 215], tick: [195, 810], plume: [620, 790], marigold: [410, 985] } : { gus: [205, 205], odette: [620, 185], tick: [1035, 215], plume: [990, 600], marigold: [250, 600] }, mid = tall ? [405, 520] : [620, 480];
  const waves = Array.from({ length: 34 }, (_, i) => { const x = (i * 397) % W, y = (i * 263) % H; return P(`M${x} ${y}q12-11 24 0t24 0`, 'none', 4, C.foam, 'opacity=".4"'); }).join('');
  const root = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart' }, waves + KINDS.map(k => `<path d="M${mid[0]} ${mid[1]}Q${(mid[0] + at[k][0]) / 2 + 40} ${(mid[1] + at[k][1]) / 2 - 40} ${at[k][0]} ${at[k][1]}" fill="none" stroke="${C.cream}" stroke-width="5" stroke-dasharray="3 17" stroke-linecap="round" opacity=".75"/>`).join(''));
  for (const k of KINDS) {
    const n = solved(k), [x, y] = at[k], g = s('g', { class: 'isle', tabindex: 0, role: 'button', 'aria-label': `${CREW[k].name}: ${CREW[k].job}, ${n} of 10 solved`, transform: `translate(${x} ${y})` },
      `<g class="lift">` + `<path d="${LAND[k]}" fill="${C.foam}" stroke="${C.foam}" stroke-width="34" stroke-linejoin="round" opacity=".45"/>` + P(LAND[k], C.sand) + G(P(LAND[k], '#8fbf7a', 0), 0, -8, .82) + MARK[k] + G(Art[k](), -118, -112, .78) + B(-122, 44, 244, 78, 14, C.paper, 6) + T(CREW[k].job, 0, 76, 27) + Array.from({ length: 10 }, (_, i) => `<circle cx="${(i - 4.5) * 22}" cy="99" r="7.5" fill="${i < n ? C.sun : '#fff'}" stroke="${C.ink}" stroke-width="3.5"/>`).join('') + '</g>');
    press(g, () => { Sound.fx.page(); levels(k); }); root.append(g);
  }
  const ship = s('g', { class: 'myship', tabindex: 0, role: 'button', 'aria-label': 'My ship', transform: `translate(${mid[0] - 137} ${mid[1] - 150}) scale(.66)` }, `<g class="bob">${Art.ship(S.ship, S.log.length ? G(Art.button(), 148, 160, .5) : '')}</g>` + P('M-20 338q26-22 52 0t52 0 52 0 52 0 52 0 52 0 52 0 52 0', 'none', 8, C.foam)); press(ship, () => { Sound.fx.page(); yard(); }); root.append(ship);
  const n = total(), hello = bubble(), dock = h('nav', {}, btn(shells() >= PRICE ? `My ship (${shells()} shells!)` : 'My ship', yard), btn('Workshop', workshop), btn('Captain\u2019s log', log)), kit = round('gear', 'Settings', settings); kit.classList.add('kit');
  screen('map', h('h1', { class: 'logo' }, 'Captain\u2019s Call'), root, dock, hello.el, kit);
  if (first) { first = false; const [w, t] = part(S.met ? TALK.back : TALK.welcome); S.met = true; save(); hello.show(w, t); } else if (n === 50 && !S.all) { S.all = true; save(); hello.show(...part(TALK.all)); } else hello.el.remove();
}
let lastTall; addEventListener('resize', () => { const t = innerHeight > innerWidth; if (app.className === 'map' && t !== lastTall) map(); lastTall = t; }); lastTall = innerHeight > innerWidth;

// ---------------- one crew mate's ten puzzles. Three unsolved ones are always open, so nobody has to get stuck.
function levels(who) {
  const c = CREW[who], n = solved(who), wait = [];
  const list = c.levels.map((l, i) => { const best = S.best[who + i], open = best || i < n + 3; if (!open) wait.push(i); return h('button', { class: 'level' + (best ? ' done' : '') + (open ? '' : ' shut'), disabled: !open, on: { click() { Sound.fx.page(); play(who, i); } } }, h('b', {}, String(i + 1)), h('span', {}, l.title), best ? h('i', { html: svg(Art.flag(), '0 0 100 100') + (best <= l.par ? svg(P('M50 8 61 37 92 39 68 58 76 88 50 71 24 88 32 58 8 39 39 37Z', C.sun, 6), '0 0 100 100') : ''), 'aria-label': best <= l.par ? 'Solved, captain\u2019s best' : 'Solved' }) : null); });
  screen('levels ' + who, bar(c.job, map), h('section', {}, h('div', { class: 'who' }, h('span', { html: face(who) }), h('h2', {}, c.name), h('p', {}, c.blurb)), h('div', { class: 'grid' }, list), wait.length ? h('p', { class: 'small' }, 'Pick any open puzzle. Each one you solve opens another.') : null));
}

// ---------------- playing a puzzle
function play(who, i, custom) {
  const c = CREW[who], lv = custom ? custom.level : c.levels[i], says = bubble(), note = h('p', { class: 'note', role: 'status' }); let asked = 0, timer, ended = false;
  const ctx = {
    say: k => says.show(who, c.oops[k]), note(t) { note.textContent = t; note.classList.remove('pop'); void note.offsetWidth; note.classList.add('pop'); clearTimeout(timer); timer = setTimeout(() => { note.textContent = ''; }, 5200); },
    win(count, how) { if (ended) return; ended = true; clearTimeout(timer); setTimeout(() => won(count, how), 700); }
  };
  const back = () => custom ? custom.back(false) : levels(who), game = Play[who](lv, ctx);
  const again = () => play(who, i, custom);
  // Help comes only when it is asked for, a little at a time: a question to think about, then a clue, then one move.
  function help() {
    if (ended) return;
    const seed = custom ? 0 : i; says.el.classList.add('open');
    if (asked === 0) says.show(who, c.ask[seed % 3]); else if (asked === 1) says.show(who, c.tip[seed % 3]); else { const t = game.show(); if (t) ctx.note(t); }
    asked = Math.min(2, asked + 1); ask.lastChild.textContent = ['', 'Give me a clue', 'Show me one move'][asked];
  }
  const ask = btn('Ask ' + c.name, help, 'hint', 'ask');
  function won(count, how) {
    Sound.fx.win(); confetti(); if (custom) { if (custom.done) custom.done(how); const close = veil(h('span', { html: face('odette') }), h('h2', {}, 'It works!'), h('p', {}, 'You solved it.'), h('div', { class: 'row' }, btn('Done', () => { close(); custom.back(true); }, null, 'big'))); Sound.say(...part(TALK.proven)); return; }
    const id = who + i, old = S.best[id], was = total(); S.best[id] = Math.min(old || 999, count); save();
    const line = c.win[(i + was) % c.win.length], unit = { gus: 'move', odette: 'mirror', tick: 'order', marigold: lv.limit ? 'minute' : 'crossing' }[who], best = count <= lv.par, next = c.levels.findIndex((_, k) => k > i && !S.best[who + k]);
    const stat = who === 'plume' ? (count === 1 ? 'Right the very first time!' : `You kept thinking, and got it on try ${count}.`) : who === 'odette' ? 'Every lantern is glowing.' : best ? `You used ${plural(count, unit)}. Nobody can do it in fewer!` : `You used ${plural(count, unit)}. It can be done in ${lv.par}, if you ever want to try.`;
    const go = f => () => { close(); const b = STORY[S.log.length]; if (b && total() >= b.at) story(b, f); else f(); };
    const close = veil(h('span', { html: face(who) }), h('h2', {}, best && who !== 'odette' ? 'Captain\u2019s best!' : 'Solved!'), h('p', { class: 'said' }, tidy(line)), h('p', {}, stat), old ? null : h('p', { class: 'got', html: svg(Art.shell(), '0 0 100 100') + ' You found a shell' }),
      h('div', { class: 'row' }, next >= 0 && next < solved(who) + 3 ? btn('Next puzzle', go(() => play(who, next)), null, 'big') : null, btn('Sea map', go(map)), best || who === 'odette' ? null : btn('Try for fewer', go(again))));
    Sound.say(who, line);
  }
  screen(`play p-${who}`, bar(custom ? custom.title : `${i + 1}. ${lv.title}`, back, ask, round('undo', 'Undo', () => { if (!ended) game.undo(); }), round('restart', 'Start again', () => { if (!ended) game.reset(); })),
    h('main', {}, h('div', { class: 'stage' + (game.dark ? ' dark' : '') }, game.el, note), h('aside', {}, says.el, game.side)));
  current = game; if (!custom) says.show(who, lv.intro); else says.show('odette', 'Can it be solved? Let\u2019s find out!', true);
}
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const box = h('div', { class: 'confetti', 'aria-hidden': 'true' });
  for (let i = 0; i < 46; i++) box.append(h('i', { style: `left:${Math.random() * 100}%;background:${pickOne([C.coral, C.sun, C.plum, C.leaf, C.cream])};animation-delay:${Math.random() * .5}s;animation-duration:${1.6 + Math.random() * 1.4}s;--r:${Math.random() * 900 - 450}deg` })); document.body.append(box); setTimeout(() => box.remove(), 3800);
}

// ---------------- the story
const SKY = { fog: ['#b8c9cc', '#8fb0b5'], pirate: ['#ffd9a0', '#2a8794'], night: ['#1c2747', '#22304d'], storm: ['#5b6a80', '#27566b'], mum: ['#f6b27a', '#c25d5d'] };
function scene(kind) {
  const [a, b] = SKY[kind], stars = kind === 'night' ? Array.from({ length: 40 }, (_, i) => dot((i * 173) % 1200, (i * 97) % 330, 2 + i % 3, C.cream)).join('') + O(1020, 90, 46, C.cream, 0) + O(1000, 78, 40, a, 0) : '';
  const extra = { fog: O(200, 400, 260, '#fff', 0, 40) + O(900, 330, 330, '#fff', 0, 46) + O(560, 470, 420, '#fff', 0, 40), pirate: G(Art.ship({ hull: 'night', sail: 'stars', flag: 'crown' }), 760, 150, .85), storm: P('M120 80C60 80 60 20 130 30 160-20 260-10 270 30 340 20 340 90 280 86ZM840 100C780 100 780 40 850 50 880 0 980 10 990 50 1060 40 1060 110 1000 106Z', '#39465a') + P('M900 112 870 180H910L880 250', 'none', 10, C.sun), mum: G(Art.mum(), 640, 40, 2.5), night: '' }[kind];
  return svg(`<rect width="1200" height="520" fill="${a}"/>` + stars + (kind === 'fog' ? '' : extra) + `<rect y="410" width="1200" height="120" fill="${b}"/>` + G(Art.ship(S.ship, kind === 'fog' && !S.log.length ? '' : G(Art.button(), 148, 160, .5)), 170, 130, .95) + P('M0 436q40-26 80 0t80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0V530H0Z', b, 6) + (kind === 'fog' ? `<g opacity=".6">${extra}</g>` : ''), '0 0 1200 520', 'scene', 'preserveAspectRatio="xMidYMax slice"');
}
function story(b, then) {
  const pic = h('div', { html: scene(b.scene) }), says = bubble(), acts = h('div', { class: 'row' }); screen('story', h('h1', {}, tidy(b.title)), pic, says.el, acts); let queue = b.say.slice(), chosen = false;
  function next() {
    if (queue.length) { says.show(...part(queue.shift())); acts.replaceChildren(queue.length || chosen ? btn('Next', next, null, 'big') : ''); if (!queue.length && !chosen) acts.replaceChildren(h('p', { class: 'call' }, 'What\u2019s the call, Captain?'), ...b.pick.map((p, i) => btn(tidy(p[0]), () => { chosen = true; S.log.push(i); save(); queue = p[1].slice(); next(); }, null, 'choice'))); }
    else then();
  }
  next();
}
function log() {
  const done = S.log.map((p, i) => h('li', {}, h('b', {}, tidy(STORY[i].title)), tidy(STORY[i].pick[p][2]))), next = STORY[S.log.length];
  screen('log', bar('Captain\u2019s log', map), h('section', {}, done.length ? h('ol', {}, done) : h('p', {}, 'Nothing here yet. Your big decisions will be written down here.'), next ? h('p', { class: 'small' }, `Something will happen after ${plural(Math.max(1, next.at - total()), 'more puzzle').replace(/puzzles?$/, m => Math.max(1, next.at - total()) === 1 ? 'puzzle' : 'puzzles')}...`) : null,
    h('p', {}, `${total()} of 50 puzzles solved.`)));
}

// ---------------- the shipyard
let yardSaid = false;
function yard() {
  const pic = h('div', { class: 'big-ship' }), cash = h('p', { class: 'cash' }), rows = h('div', { class: 'yard' }), says = bubble();
  function draw() {
    pic.innerHTML = svg(Art.ship(S.ship), '-6 -6 440 350'); cash.innerHTML = svg(Art.shell(), '0 0 100 100') + ` ${plural(shells(), 'shell')}`;
    rows.replaceChildren(...Object.entries(YARD).map(([k, [title, items, basic]]) => h('div', {}, h('h2', {}, title), h('div', { class: 'opts' }, [['', basic], ...Object.entries(items)].map(([v, name]) => { const have = !v || S.own.includes(k + v), on = (S.ship[k] || '') === v; return h('button', { class: on ? 'on' : '', 'aria-pressed': String(on), disabled: !have && shells() < PRICE, on: { click() { if (!have) { S.own.push(k + v); Sound.fx.win(); } else Sound.fx.place(); S.ship[k] = v || undefined; save(); draw(); } } }, name, have ? null : h('small', {}, `${PRICE} shells`)); })))));
  }
  draw(); screen('ship', bar('My ship', map, cash), h('section', {}, h('div', {}, pic, says.el), rows)); says.show(...part(TALK.yard), yardSaid); yardSaid = true;
}

// ---------------- the workshop: make a puzzle, prove it works, let somebody else try it
let shopSaid = false;
function workshop() {
  const says = bubble(), card = (m, i) => h('div', { class: 'made' }, h('b', {}, m.name || 'My puzzle'), h('span', {}, `${CREW[m.kind].job}. ${m.proof ? 'Tested, and it works!' : 'Not tested yet.'}`), h('div', { class: 'row' }, btn('Play', () => tryIt(i, workshop), 'play'), btn('Change', () => build(i)), round('bin', 'Throw away', e => { const b = e.currentTarget; if (b.dataset.sure) { S.made.splice(i, 1); save(); workshop(); } else { b.dataset.sure = 1; b.classList.add('sure'); b.textContent = 'Sure?'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.classList.remove('sure'); b.innerHTML = Art.icon('bin'); } }, 2500); } })));
  const add = kind => () => { if (S.made.length >= 24) S.made.shift(); S.made.push({ kind, name: '', cells: {}, proof: null }); save(); build(S.made.length - 1); };
  screen('shop', bar('Workshop', map), h('section', {}, says.el, h('div', { class: 'row' }, btn('New crab path', add('tick'), null, 'big'), btn('New light puzzle', add('odette'), null, 'big')), S.made.length ? S.made.map(card).reverse() : null)); says.show(...part(TALK.shop), shopSaid); shopSaid = true;
}
const GW = 7, GH = 6;
function toLevel(m) {                                     // cells: square number to a piece name
  const e = Object.entries(m.cells), get = p => e.filter(([, v]) => v[0] === p).map(([c, v]) => [+c, ...v.slice(1)]);
  if (m.kind === 'tick') { const rows = Array.from({ length: GH }, (_, y) => Array.from({ length: GW }, (_, x) => { const v = m.cells[y * GW + x]; return !v ? '.' : v[0] === 'start' ? '>v<^'[v[1]] : { rock: '#', pearl: 'o', flag: 'G' }[v[0]]; }).join('')); return get('start').length && get('flag').length ? { rows, slots: 14, trick: 5, reps: 1, answer: m.proof } : null; }
  return get('lamp').length && get('lantern').length ? { w: GW, h: GH, lamps: get('lamp'), lanterns: get('lantern'), rocks: get('rock').map(r => r[0]), fixed: [], mirrors: 6, halves: 2, answer: m.proof || {} } : null;
}
const tryIt = (i, back) => { const m = S.made[i], level = toLevel(m); if (!level) { build(i, m.kind === 'tick' ? 'Your puzzle needs Tick and a flag first.' : 'Your puzzle needs a lamp and a lantern first.'); return; } play(m.kind, 0, { level, title: m.name || 'My puzzle', back, done(how) { m.proof = how || true; save(); } }); };
function build(i, msg) {
  const m = S.made[i], root = s('svg', { viewBox: `-14 -14 ${GW * 100 + 28} ${GH * 100 + 28}`, class: 'board' }), light = m.kind === 'odette', note = h('p', { class: 'note', role: 'status' }, msg || ''); let tool = light ? 'lamp1' : 'start';
  const TOOLS = light ? { lamp1: ['Red lamp', () => Art.lamp(0, 1), ['lamp', 0, 1]], lamp2: ['Blue lamp', () => Art.lamp(0, 2), ['lamp', 0, 2]], lan1: ['Red lantern', () => Art.lantern(1, 1), ['lantern', 1]], lan2: ['Blue lantern', () => Art.lantern(2, 1), ['lantern', 2]], lan3: ['Purple lantern', () => Art.lantern(3, 1), ['lantern', 3]], rock: ['Rock', () => Art.rock(0), ['rock']] }
    : { start: ['Tick', () => G(Art.crabTop(), 50, 54), ['start', 0]], flag: ['Flag', Art.flag, ['flag']], pearl: ['Pearl', Art.pearl, ['pearl']], rock: ['Rock', () => Art.rock(0), ['rock']] };
  const art = v => ({ lamp: () => Art.lamp(v[1], v[2]), lantern: () => Art.lantern(v[1], 1), rock: () => Art.rock(0), start: () => `<g transform="translate(50 50) rotate(${v[1] * 90 + 90})">${Art.crabTop()}${P('M-13-56 0-70 13-56', 'none', 7)}</g>`, flag: Art.flag, pearl: Art.pearl })[v[0]]();
  const set = c => {
    const v = m.cells[c], t = TOOLS[tool][2], turn = v && (v[0] === 'lamp' || v[0] === 'start') && v[0] === t[0] && (v[0] === 'start' || v[2] === t[2]);
    if (turn && v[1] < 3) { m.cells[c] = [v[0], v[1] + 1, ...v.slice(2)]; Sound.fx.turn(); } else if (turn || v && JSON.stringify(v) === JSON.stringify(t)) { delete m.cells[c]; Sound.fx.tap(); }
    else { if (t[0] === 'start' || t[0] === 'flag') for (const k in m.cells) if (m.cells[k][0] === t[0]) delete m.cells[k]; if (t[0] === 'pearl' && Object.values(m.cells).filter(x => x[0] === 'pearl').length >= 8) { note.textContent = 'Eight pearls is plenty!'; return; } m.cells[c] = t.slice(); Sound.fx.place(); }
    m.proof = null; note.textContent = ''; save(); draw();
  };
  const pal = h('div', { class: 'palette make' }), name = h('input', { maxlength: 24, value: m.name, placeholder: 'Name your puzzle', 'aria-label': 'Puzzle name', autocomplete: 'off', on: { input() { m.name = name.value.trim(); save(); } } });
  function draw() {
    root.innerHTML = B(-10, -10, GW * 100 + 20, GH * 100 + 20, 22, light ? '#22304d' : C.sand, 6);
    for (let c = 0; c < GW * GH; c++) { const g = s('g', { class: 'cell', role: 'button', tabindex: 0, 'aria-label': `Square ${c % GW + 1}, ${(c / GW | 0) + 1}`, transform: `translate(${c % GW * 100} ${(c / GW | 0) * 100})` }, `<rect x="4" y="4" width="92" height="92" rx="12"/>` + (m.cells[c] ? art(m.cells[c]) : '')); press(g, () => set(c)); root.append(g); }
    pal.replaceChildren(...Object.entries(TOOLS).map(([k, [n, a]]) => h('button', { class: 'tool' + (tool === k ? ' on' : ''), 'aria-pressed': String(tool === k), on: { click() { tool = k; Sound.fx.tap(); draw(); } } }, h('span', { class: 'pic', html: svg(a(), '-6 -6 112 112') }), n)));
  }
  draw(); screen('play build', bar('Make a puzzle', workshop), h('main', {}, h('div', { class: 'stage' + (light ? ' dark' : '') }, root, note), h('aside', {}, name, h('p', { class: 'how' }, 'Choose a piece, then tap a square. Tap ' + (light ? 'a lamp' : 'Tick') + ' again to turn it around.' + (light ? ' Whoever plays gets 6 mirrors and 2 half mirrors.' : '')), pal, btn('Test it', () => tryIt(i, ok => ok ? workshop() : build(i)), 'play', 'big'))));
}

// ---------------- settings
function settings() {
  const box = (key, label) => { const i = h('input', { type: 'checkbox', on: { change() { S[key] = i.checked; save(); Sound.set(S.sound, S.voice); } } }); i.checked = S[key]; return h('label', { class: 'check' }, i, label); };
  let sure = false; const wipe = h('button', { class: 'plain', on: { click() { if (!sure) { sure = true; wipe.textContent = 'Really erase everything? Tap again'; return; } S = { best: {}, log: [], own: [], ship: {}, made: [], sound: S.sound, voice: S.voice, met: false, all: false }; save(); first = true; close(); map(); } } }, 'Start over from the beginning');
  const close = veil(h('h2', {}, 'Settings'), box('voice', 'Crew voices'), box('sound', 'Music and sounds'), h('div', { class: 'row' }, btn('Done', () => close(), null, 'big')), wipe);
}

// ---------------- the first screen, which also lets the browser start making sound
Sound.set(S.sound, S.voice);
screen('title', h('div', { html: svg(`<g class="bob">${Art.ship(S.ship)}</g>` + G(Art.tick(), 60, 208, .42) + G(Art.gus(), 128, 190, .42) + G(Art.odette(), 206, 186, .42) + P('M-60 330q24-20 48 0t48 0 48 0 48 0 48 0 48 0 48 0 48 0 48 0 48 0 48 0', 'none', 8, C.foam), '-60 -10 540 360') }), h('h1', { class: 'logo' }, 'Captain\u2019s Call'), h('p', {}, 'Your ship. Your crew. You decide.'), btn(S.met ? 'Back to sea' : 'Set sail', map, null, 'big'));
Voice.load().catch(() => {});
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
