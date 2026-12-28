// Title, the castle grounds, presents, the dressing room, the ball, and the grown-ups panel.
const FRIENDS = ['bunny', 'dragon', 'giraffe', 'unicorn', 'bear'];
const WARD = {                     // what can be worn, in the order presents hand it out within each kind
  dress: ['gown', 'petal', 'stars', 'tutu', 'dino', 'tiers', 'knight'], head: ['crown', 'flowers', 'bunny', 'horn', 'pirate', 'wizard', 'dino'],
  hold: ['wand', 'balloon', 'lolly', 'brolly', 'lantern'], back: ['butterfly', 'cape', 'fairy', 'dragon'], pet: ['kitten', 'snail', 'chick', 'baby', 'frog'] };
const FREE = ['dress:gown', 'dress:petal', 'head:crown', 'head:flowers'];
const CALL = { 'dress:stars': 'a starry dress', 'dress:tutu': 'a ballet tutu', 'dress:dino': 'a dinosaur suit', 'dress:tiers': 'a ruffle dress', 'dress:knight': 'shining armor', 'head:bunny': 'bunny ears', 'head:horn': 'a unicorn horn', 'head:pirate': 'a pirate hat', 'head:wizard': 'a wizard hat', 'head:dino': 'a dinosaur hood', 'hold:wand': 'a magic wand', 'hold:balloon': 'a red balloon', 'hold:lolly': 'a giant lollipop', 'hold:brolly': 'an umbrella', 'hold:lantern': 'a star lantern', 'back:butterfly': 'butterfly wings', 'back:cape': 'a long red cape', 'back:fairy': 'fairy wings', 'back:dragon': 'dragon wings', 'pet:kitten': 'a little kitty cat', 'pet:snail': 'a snail with a crown', 'pet:chick': 'a little baby chick', 'pet:baby': 'a baby dragon', 'pet:frog': 'a frog prince' };
const has = id => FREE.includes(id) || S.got.includes(id);
function nextGift() {              // go round the kinds so each present feels different
  for (let i = 0; i < 5; i++) { const k = ['pet', 'hold', 'back', 'head', 'dress'][(S.got.length + i) % 5], v = WARD[k].find(x => !has(k + ':' + x)); if (v) return [k, v]; } return null;
}
const pic = (k, v) => ({ dress: () => A.G(0, 82, .52, A.DRESS[v](v === 'dino' ? '#5fae57' : A.COLORS[S.look.color])), head: () => v === 'dino' ? A.G(0, 230, .66, A.HEAD.dino()) : A.G(0, v === 'wizard' ? 290 : v === 'bunny' ? 270 : 292, v === 'wizard' || v === 'bunny' ? .72 : .78, A.HEAD[v]()), hold: () => A.G(-4, { balloon: 50, brolly: 40, lantern: -26, lolly: 24, wand: 20 }[v], .68, A.HOLD[v]()), back: () => A.G(0, v === 'cape' ? 78 : 118, v === 'cape' ? .52 : .4, A.BACK[v]()), pet: () => A.G(0, 44, .78, A.PET[v]()) }[k]());
const RAYS = A.G(0, 0, 1, [...Array(12)].map((_, i) => `<path transform="rotate(${i * 30})" d="M0 0L-90 -1100H90Z" fill="#fff3dc" opacity=".13"/>`).join(''), 'rays');

async function present(r, from) {
  const g = nextGift(); if (g) { S.got.push(g.join(':')); S.look[g[0]] = g[1]; save(); }        // saved first, so leaving early never loses it
  const L = add('', r.top); add(`<g class="fade">${A.R(-1400, -900, 4000, 2900, 0, '#4b2a5e', 'opacity=".93"')}</g>`, L); thing(L, 600, 420, 1, RAYS);
  const big = A.friend(from, { beads: neck(S.beads), hat: true });
  thing(L, 190, 740, from === 'giraffe' ? .8 : 1.1, big, 'bob'); const box = thing(L, 600, 620, 1.35, A.gift(one([A.ROSE, A.SEA, '#4c8fdc', '#8a5bc4']))); box.act('pop'); Sound.fx.shine();
  r.line = 'A present for you! Tap it!'; r.lag = 3500; r.touched(); r.tip = () => [600, 520]; r.chat(`A present for you, ${who()}! Tap it!`);
  let n = 0; await r.until(new Promise(ok => box.tap(() => { if (n > 2) return; n++; Sound.fx.shake(); box.act('shake', 400); r.burst(600, 460, 6 * n); if (n === 3) ok(); }))); r.tip = null; r.lag = 7000;
  box.act('lidoff'); Sound.fx.tada(); r.burst(600, 420, 40, undefined, 1.6); await r.wait(600); if (g) { const it = thing(L, 600, 480, .3, pic(...g)); await r.fly(it, 600, 400, 3, 500, 40); r.fly(box, 600, 1300, 1, 350).catch(() => {}); await r.say(`${CALL[g.join(':')]}!`, false); await r.wait(600); await r.fly(it, 600, 420, .1, 250); it.gone(); } else await r.fly(box, 600, 1300, 1, 350);
  const p = thing(L, 600, 700, 1.32, A.princess(S.look)); p.act('spin', 900); await r.wait(500); p.act('cheer', 2100); r.burst(600, 400, 24);
  await r.say(g ? `It looks wonderful, ${who()}!` : 'You have every present in the whole kingdom! Hooray!', false);
  const all = FRIENDS.every(f => S.done[f]), first = all && !S.balled;
  const btn = (x, art, fn) => { const t = thing(L, x, 610, 1, A.C(0, 8, 92, '#2f1a3c') + A.C(0, 0, 92, '#cdeae6') + art); t.act('pop'); t.tap(() => { Sound.fx.tap(); fn(); }); return t; };
  if (first) { r.line = 'Everyone is ready! Time for the royal ball!'; btn(1000, A.G(0, 34, .19, `<g transform="translate(-600 -330)">${A.castle()}</g>`) + A.G(0, 40, .9, A.star(0, 0, 26, A.GOLD), 'pulse'), () => enter('ball')); r.tip = () => [1000, 610]; }
  else {
    r.line = 'Play again, or go back to the castle?'; const head = { bunny: [0, 108, .72], dragon: [0, 118, .68], giraffe: [-36, 400, .74], unicorn: [-48, 126, .62], bear: [0, 104, .7] }[from];
    btn(1000, A.G(...head, `<g>${A.friend(from).replace(/class="bob[^"]*"/g, '')}</g>`) + A.G(62, 58, .7, A.C(0, 0, 40, A.SEA) + A.L('M15 -14A21 21 0 1 0 21 4', '#fff', 9) + A.P('M4 -22L28 -26L22 0Z', '#fff')), () => enter(from));
    const c = btn(1000, A.G(0, 62, .24, `<g transform="translate(-600 -560)">${A.castle()}${A.P('M556 560V480a44 44 0 0 1 88 0V560Z', '#7a4a78')}</g>`), () => enter('castle')); c.put(1000, 390);
    const clip = 'btnclip'; add(`<defs><clipPath id="${clip}"><circle r="90"/></clipPath></defs>`, L); L.querySelectorAll('.tap > g').forEach(e => { if (e.childElementCount > 2 && e.children[2].tagName === 'g') { const w = document.createElementNS(NS, 'g'); w.setAttribute('clip-path', `url(#${clip})`); e.insertBefore(w, e.children[2]); w.appendChild(e.children[3]); } });
  }
  r.chat(r.line); r.touched();
}

// ---------- title ----------
ROOMS.title = async r => {
  r.bg.innerHTML = A.SKY('#f28b93', '#fde0b8') + A.cloud(160, 170, 1) + A.cloud(1010, 120, 1.1) + A.cloud(-320, 60, 1.2) + A.hill(560, 50, '#8cc474') + `<g transform="translate(0 60)">${A.castle()}${A.P('M546 560V462a54 54 0 0 1 108 0V560Z', '#7a4a78')}</g>` + A.bush(330, 640, 1) + A.bush(880, 640, 1) + A.hill(650, 26, '#6fb35c', 90) + A.bush(-120, 700, 1.4) + A.bush(1330, 700, 1.4);
  thing(r.main, 160, 740, .9, A.friend('dragon'), 'bob'); thing(r.main, 1070, 760, .72, A.friend('giraffe'), 'bob slow'); thing(r.main, 870, 770, .85, A.friend('bunny'), 'bob'); r.princess(370, 780, .9);
  add(`<g text-anchor="middle" fill="#fffaf0" stroke="#7a2450" stroke-width="22" stroke-linejoin="round" paint-order="stroke"><text x="600" y="${view.y < -60 ? 40 : 130}" font-size="104">The Royal Ball</text></g>`, r.main);
  const b = thing(r.top, 620, 610, 1, A.C(0, 10, 108, '#a5263f') + A.C(0, 0, 108, A.ROSE) + A.P('M-30 -50L56 0L-30 50Z', '#fffaf0', 'stroke="#fffaf0" stroke-width="16" stroke-linejoin="round"'), 'pulse');
  r.tip = () => [620, 620]; r.lag = 5000; b.tap(() => { Sound.wake(); Sound.fx.shine(); if (!S.asked) panel(true); else enter('castle'); });
};

// ---------- the castle grounds, where every game is a place ----------
ROOMS.castle = async r => {
  const n = FRIENDS.filter(f => S.done[f]).length, all = n === 5, f = (k, o) => A.friend(k, { hat: !!S.done[k], beads: neck(S.beads), ...o });
  r.bg.innerHTML = A.SKY('#f4949a', '#fde6c0') + A.cloud(130, 110, 1) + A.cloud(960, 60, 1.1) + A.cloud(-330, 60, 1.2) + A.cloud(1450, 140, 1) + A.hill(430, 60, '#a9d18a') + A.tree(-190, 480, 1.4) + A.tree(1400, 480, 1.5) + A.tree(330, 470, .9) + A.hill(520, 34, '#8cc474', 120) + A.castle() + A.hill(566, 10, '#7dbd68') + A.P('M546 556C540 620 470 700 420 1800H820C760 700 662 620 654 556Z', '#f6e0b0');
  const spot = (x, y, s, html, to, name, box, cls = 'bob') => { const t = thing(r.main, x, y, s, html, cls); t.el.insertAdjacentHTML('beforeend', `<rect x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}" fill="#fff" opacity="0"/>`); t.to = to; t.tap(() => { if (moving) return; Sound.fx.pop(); t.act('shake', 400); r.chat(name); setTimeout(() => room === r && enter(to), 260); }); return t; };
  const door = spot(600, 560, 1, A.P('M-64 4V-104a64 64 0 0 1 128 0V4Z', '#e3c09c') + A.P('M-52 4V-102a52 52 0 0 1 104 0V4Z', all ? '#ffe9a3' : '#7a4a78') + (all ? A.star(0, -80, 24, A.ROSE) + A.C(-24, -26, 9, A.SEA) + A.C(22, -34, 9, '#4c8fdc') + A.C(0, -8, 9, A.GOLD) : A.L('M0 -154V4', '#5d3560', 5) + A.C(-12, -62, 6, A.GOLD) + A.C(12, -62, 6, A.GOLD)), 'ball', 'The ball!', [-70, -190, 140, 200], all ? 'pulse' : '');
  const kit = spot(170, 500, .92, A.R(-140, -150, 170, 154, 8, '#fdeed6') + A.P('M-164 -144L-56 -236L54 -144Z', '#c4562f') + A.R(-16, -240, 30, 66, 4, '#b97846') + A.R(-116, -108, 62, 54, 8, '#7a4a78') + A.G(-85, -58, .28, A.cake({ layers: ['berry', 'lemon'], top: 'cherry' })) + A.G(80, 10, .92, f('dragon')), 'dragon', "Dragon's kitchen!", [-170, -260, 370, 280]);
  const gir = spot(1010, 560, .68, f('giraffe'), 'giraffe', "Giraffe's necklace!", [-130, -620, 290, 640]);
  const bun = spot(150, 740, 1, A.G(88, 4, .95, f('bunny')) + A.bush(-26, 14, 1.05) + A.G(-46, -78, .5, A.CRIT.chick()), 'bunny', 'Hide and seek!', [-130, -230, 320, 250]);
  const uni = spot(1030, 750, 1, A.R(-190, -130, 330, 136, 30, '#2c7f4a') + A.R(-190, -138, 330, 126, 30, '#43a263') + A.flower(-150, -100, 13, '#f58aa8') + A.flower(-162, -36, 12, A.CREAM) + A.flower(104, -112, 13, A.CREAM) + A.G(-20, 14, .92, f('unicorn')), 'unicorn', "Unicorn's maze!", [-200, -290, 350, 300]);
  const ber = spot(446, 715, .84, A.G(-62, 2, 1, f('bear')) + A.G(74, -70, .32, A.windowPic(S.glass ?? 0)), 'bear', "Bear's window!", [-150, -260, 310, 280]);
  const me = spot(706, 770, 1, A.G(100, 6, 1, A.L('M-30 0L-10 -60M30 0L10 -60', '#b97846', 9) + A.E(0, -138, 50, 88, A.GOLD) + A.E(0, -138, 40, 77, '#c9eef0') + A.L('M-20 -160L4 -190M-22 -128L16 -174', '#fff', 7) + A.heart(0, -230, 15, A.ROSE)) + A.G(0, 0, .72, A.princess({ ...S.look })), 'mirror', 'Dress up!', [-95, -310, 250, 325], '');
  if (S.name) { const w = Math.max(210, 110 + S.name.length * 26); const b = add(`<g transform="translate(600 ${view.y < -40 ? 20 : 48})">${A.P(`M${-w / 2 - 40} -22L${-w / 2 - 14} 6L${-w / 2 - 40} 36H${-w / 2 + 30}V-22ZM${w / 2 + 40} -22L${w / 2 + 14} 6L${w / 2 + 40} 36H${w / 2 - 30}V-22Z`, '#a5263f')}${A.R(-w / 2, -32, w, 62, 10, A.ROSE)}<text y="16" text-anchor="middle" font-size="44" fill="#fffaf0"></text></g>`, r.main); b.querySelector('text').textContent = S.name; }
  const todo = FRIENDS.filter(k => !S.done[k]), first = { bunny: bun, dragon: kit, giraffe: gir, unicorn: uni, bear: ber };
  r.tip = () => { if (all && !S.balled) return [600, 480]; const t = todo.length ? first[todo[0]] : first[one(FRIENDS)]; return [t.x, t.y - 90]; };
  r.line = all && !S.balled ? 'Everyone is ready! Come to the royal ball!' : !n ? `Welcome, ${who()}! There is a ball tonight. Help your friends get ready!` : todo.length ? 'Who shall we help next?' : one(['What shall we play?', 'Where shall we go?']); await r.wait(400); r.chat(r.line);
};

// ---------- dressing room ----------
ROOMS.mirror = async r => {
  r.bg.innerHTML = A.R(-1400, -900, 4000, 2900, 0, '#2f8f8c') + [...Array(40)].map((_, i) => A.R(-1400 + i * 100, -900, 46, 1560, 0, '#37a09b')).join('') + A.R(-1400, 650, 4000, 1300, 0, '#c98a5b') + A.R(-1400, 642, 4000, 20, 0, '#fdeed6') + A.E(300, 740, 280, 46, '#b52a57') + A.E(300, 736, 246, 36, A.ROSE) + A.E(300, 392, 226, 330, A.GOLD) + A.E(300, 392, 202, 306, '#d5f1ee') + A.L('M170 330L260 200M160 420L230 320', '#fff', 14, 'opacity=".8"') + A.heart(300, 62, 34, A.ROSE);
  const p = thing(r.main, 300, 735, 1.42, A.princess(S.look)); p.tap(() => { Sound.fx.giggle(); p.act('spin', 900); });
  add(A.R(548, 100, 632, 676, 40, '#20706e', 'opacity=".5"') + A.R(548, 92, 632, 676, 40, '#fffaf0'), r.main); const tabs = add('', r.main), grid = add('', r.main);
  const wear = (k, v) => { S.look[k] = v; save(); p.draw(A.princess(S.look)); Sound.fx.shine(); p.act('spin', 900); show(); };
  let tab = 'dress';
  function show() {
    tabs.innerHTML = grid.innerHTML = '';
    const TABS = { dress: () => A.G(0, 58, .36, A.DRESS.gown(A.ROSE)), head: () => A.G(0, 250, .66, A.HEAD.crown()), hold: () => A.G(-6, 14, .5, A.HOLD.wand()), back: () => A.G(0, 68, .28, A.BACK.butterfly()), pet: () => A.G(0, 26, .55, A.PET.kitten()), me: () => A.C(0, 0, 26, A.SKINS[S.look.skin]) + A.P('M-27 2C-32 -42 32 -42 27 2C20 -14 4 -20 -27 2Z', A.HAIRS[S.look.hairc]) + A.C(-9, 5, 3.5, A.INK) + A.C(9, 5, 3.5, A.INK) + A.L('M-7 14Q0 20 7 14', A.INK, 3) };
    Object.keys(TABS).forEach((k, i) => thing(tabs, 610 + i * 102, 158, 1, A.C(0, 0, 47, tab === k ? '#f9c9d2' : '#efe3cf') + TABS[k]()).tap(() => { tab = k; Sound.fx.tap(); show(); }));
    const tile = (x, y, w, h, on, art, fn) => { const t = thing(grid, x, y, 1, A.R(-w / 2, -h / 2, w, h, 24, on ? '#f9c9d2' : '#f6ecd9', on ? `stroke="${A.ROSE}" stroke-width="7"` : '') + art); if (fn) t.tap(fn); return t; };
    if (tab === 'me') {
      A.SKINS.forEach((c, i) => tile(620 + i * 98, 280, 86, 86, S.look.skin === i, A.C(0, 0, 30, c), () => wear('skin', i)));
      Object.keys(A.hairBack).forEach((h, i) => tile(626 + i * 119, 420, 108, 150, S.look.hair === h, A.G(0, 158, .52, A.face({ ...S.look, hair: h })), () => wear('hair', h)));
      A.HAIRS.forEach((c, i) => tile(612 + i * 84, 580, 74, 86, S.look.hairc === i, A.C(0, 0, 26, c), () => wear('hairc', i))); return;
    }
    const list = WARD[tab], opt = tab !== 'dress'; (opt ? ['', ...list] : list).forEach((v, i) => {
      const x = 638 + i % 4 * 151, y = 312 + (i / 4 | 0) * 176, own = !v || has(tab + ':' + v);
      tile(x, y, 138, 162, S.look[tab] === v, !v ? A.L('M-26 -26L26 26M26 -26L-26 26', '#cbb89b', 11) : own ? pic(tab, v) : `<g opacity=".5">${A.G(0, 52, .42, A.gift('#cdb48f').replace(/#f7b52c|#f9c96b/gi, '#e9d9ba'))}</g>`, () => { if (own) wear(tab, v); else { Sound.fx.oops(); r.chat('That one is still in a present! Play with your friends to win it.'); } });
    });
    if (tab === 'dress') A.COLORS.forEach((c, i) => tile(606 + i * 74, 694, 64, 74, S.look.color === i, A.C(0, 0, 22, c, 'stroke="#e3c9a4" stroke-width="2"'), () => wear('color', i)));
  }
  show(); r.line = 'What would you like to wear?'; r.chat(r.line);
};

// ---------- the ball: no puzzle, just the party the friends were getting ready for ----------
ROOMS.ball = async r => {
  const here = FRIENDS.filter(f => S.done[f]); if (here.length === 5) { S.balled = true; save(); }
  let fl = ''; for (let j = 0; j < 14; j++) for (let i = 0; i < 30; i++) if ((i + j) % 2) fl += A.P(`M${-1400 + i * 130 + 65} ${470 + j * 60}l65 30l-65 30l-65 -30Z`, '#e9a9b4');
  r.bg.innerHTML = A.SKY('#2f1f57', '#8a4a86') + [...Array(60)].map((_, i) => A.C(-900 + (i * 487) % 3000, -800 + (i * 263) % 1150, 2 + i % 3, '#fff3dc', `opacity="${.4 + i % 5 * .12}"`)).join('') + A.P('M1000 66A56 56 0 1 1 954 146A48 48 0 0 0 1000 66Z', '#fff0bd') + A.R(-1400, 470, 4000, 1500, 0, '#f3c3c4') + fl + [...Array(34)].map((_, i) => A.R(-1000 + i * 96, 384, 26, 90, 10, '#fdeed6')).join('') + A.R(-1400, 368, 4000, 24, 8, '#fff7e6') + A.R(-1400, 462, 4000, 18, 6, '#e3c09c') + A.tower(110, 480, 190, 330, '#a5355f', 0) + A.G(110, 285, .3, A.windowPic(S.glass ?? 0)) + A.lights(150);
  if (S.cake) thing(r.main, 1070, 440, .62, A.P('M-170 60H170L190 260H-190Z', A.CREAM) + A.P('M-176 58H176L170 100Q140 120 114 100Q86 120 58 100Q28 120 0 100Q-28 120 -58 100Q-86 120 -114 100Q-140 120 -170 100Z', A.ROSE) + A.stand() + A.cake(S.cake, true)).tap(e => { Sound.fx.chomp(); r.burst(1070, 330, 14, ['#fff3dc', '#f27a9c', '#f7b52c']); });
  const PL = { giraffe: [860, 660, .74], dragon: [280, 640, .92], bear: [420, 560, .72], unicorn: [980, 770, .85], bunny: [170, 770, .85] }, SND = { giraffe: 'shine', dragon: 'roar', bear: 'drop', unicorn: 'neigh', bunny: 'giggle' };
  ['bear', 'dragon', 'giraffe', 'unicorn', 'bunny'].filter(f => here.includes(f)).forEach((f, i) => { const t = thing(r.main, ...PL[f], A.friend(f, { hat: true, beads: neck(S.beads) }), 'dance'); t.in.style.animationDelay = -i * .3 + 's'; t.tap(e => { e.stopPropagation(); Sound.fx[SND[f]](); t.in.classList.remove('dance'); t.act(one(['spin', 'hop'])); setTimeout(() => { t.in.classList.remove('spin', 'hop'); t.in.classList.add('dance'); }, 1000); const [x, y] = PL[f]; r.burst(x, y - 160 * t.s, 12); if (f === 'dragon') r.burst(x + 60, y - 200, 12, ['#f7852c', '#ffe07a']); }); });
  const p = thing(r.main, 600, 740, 1, A.princess(S.look), 'dance'); let busy = false;
  const twirl = () => { p.in.classList.remove('dance'); p.act('spin'); setTimeout(() => { p.in.classList.remove('spin'); p.in.classList.add('dance'); }, 900); };
  p.tap(e => { e.stopPropagation(); Sound.fx.shine(); twirl(); r.burst(p.x, p.y - 200, 14); });
  r.on(svg, 'pointerdown', e => {   // sky makes fireworks, floor makes the princess dance over there
    const q = at(e); if (e.target.closest('.tap')) return;
    if (q.y < 400) { Sound.fx.boom(); const c = one([['#ffd45e', '#fff3dc'], ['#f58aa8', '#e4406f'], ['#7fdccf', '#fff3dc'], ['#b79af0', '#f7b52c']]); r.burst(q.x, q.y, 34, c, 1.1); }
    else if (!busy) { busy = true; twirl(); r.fly(p, q.x, Math.max(560, Math.min(780, q.y)), .7 + (Math.max(560, Math.min(780, q.y)) - 560) / 733, 800, 30).then(() => busy = false).catch(() => {}); }
  });
  Sound.music(true); r.tip = () => [600, 230]; r.lag = 9000;
  if (here.length === 5) r.line = `Welcome to the royal ball, ${who()}! Tap the sky for fireworks, and tap your friends to dance!`; else r.line = here.length ? 'The party is starting! Help more friends, and they will come too.' : 'Nobody is here yet! Help your friends get ready, and they will come to the ball.'; await r.wait(300); r.chat(r.line);
};

// ---------- grown-ups panel ----------
function panel(first) {
  $('panel').hidden = false; $('pmore').hidden = first; $('ptitle').textContent = first ? 'Who is playing?' : 'For grown-ups'; $('pname').value = S.name; $('pvoice').checked = S.voice; $('psound').checked = S.sound; $('pdone').textContent = first ? 'Play' : 'Done'; $('preset').textContent = 'Start over from the beginning'; panel.first = first; panel.sure = false; Sound.hush(); nameNote();
}
const clean = () => $('pname').value.replace(/\s+/g, ' ').trim();
function nameNote(msg) { S.name = $('panel').hidden ? S.name : clean(); $('pnote').textContent = msg || (useName() ? `The game will say "Princess ${S.name}".` : 'The game will say "Princess". To hear the name too, load a name voice file.'); }
$('pname').addEventListener('input', () => nameNote());
$('pload').addEventListener('click', () => $('pfile').click());
$('pfile').addEventListener('change', async () => {
  const f = $('pfile').files[0]; $('pfile').value = ''; if (!f) return;
  try {
    const v = JSON.parse(await f.text()); if (v.kind !== 'royalball-name' || typeof v.name !== 'string' || !v.name || !v.clips) throw new Error('wrong file');
    nameVoice = { name: v.name.slice(0, 16), clips: v.clips }; $('pname').value = nameVoice.name; let kept = true; try { localStorage.setItem(NAMEKEY, JSON.stringify(nameVoice)); } catch (e) { kept = false; }
    nameNote(kept ? '' : 'Loaded for now, but this device would not save it.'); save(); Sound.say('Princess!');
  } catch (e) { nameNote('That is not a name voice file. Choose the file whose name ends in name-voice.json.'); }
});
$('preset').addEventListener('click', () => { if (!panel.sure) { panel.sure = true; $('preset').textContent = 'Tap again to erase all presents and progress'; return; } const { name, voice, sound, look } = S; S = JSON.parse(JSON.stringify(FRESH)); Object.assign(S, { name, voice, sound, asked: true }); Object.assign(S.look, { skin: look.skin, hair: look.hair, hairc: look.hairc }); save(); $('panel').hidden = true; enter('castle'); });
document.querySelector('#panel form').addEventListener('submit', e => { e.preventDefault(); S.name = clean(); S.asked = true; useName(); S.voice = $('pvoice').checked; S.sound = $('psound').checked; Sound.set(S.sound, S.voice); save(); $('pname').blur(); $('panel').hidden = true; scrollTo(0, 0); enter('castle'); });
let holdT; $('grown').addEventListener('pointerdown', () => { $('grown').classList.add('hold'); holdT = setTimeout(() => { $('grown').classList.remove('hold'); panel(false); }, 1200); });
for (const n of ['pointerup', 'pointerleave', 'pointercancel']) $('grown').addEventListener(n, () => { clearTimeout(holdT); $('grown').classList.remove('hold'); });
$('grown').addEventListener('keydown', e => { if (e.key === 'Enter') panel(false); });

Sound.set(S.sound, S.voice); useName();
room = new Room('title'); ROOMS.title(room);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
