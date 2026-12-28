// The five puzzle rooms. Each visit is three short puzzles, then a present.
// Nothing can be lost: a wrong try gets a funny answer, and after two the right one glows.
const A = Art, MEADOW = (s1 = '#7fcbd9', s2 = '#fdf0d5') => A.SKY(s1, s2) + A.cloud(180, 130, 1) + A.cloud(880, 90, 1.2) + A.cloud(-300, 40, 1.1) + A.cloud(1400, 160, 1);

// Runs three puzzles, moves the difficulty by how it went, and hands over the present
async function visit(r, name, play, bye) {
  let slips = 0; const lv = LV(name); gems(0);
  for (let i = 0; i < 3; i++) {
    slips += await play(Math.max(0, lv - (i === 0 && lv > 1 ? 1 : 0)), i) || 0; gems(i + 1); r.tip = null; r.lag = 7000;
    if (i < 2) await r.wait(500);
  }
  S.level[name] = Math.max(0, Math.min(6, lv + (slips <= 3 ? 1 : slips > 8 ? -1 : 0))); S.done[name] = (S.done[name] || 0) + 1; save();
  await r.say(bye, false); await present(r, name);
}

// ---------- Bunny's garden: remember who hid where ----------
ROOMS.bunny = async r => {
  r.bg.innerHTML = MEADOW() + A.hill(400, 50, '#a9d18a') + A.hill(470, 40, '#8cc474', 150) + A.tree(60, 440, 1.2) + A.tree(1130, 430, 1.3, '#4fa869') + A.tree(-160, 480, 1.4) + A.tree(1390, 480, 1.5) + A.hill(560, 24, '#78b763', 60);
  const SPOTS = [[520, 500], [960, 500], [740, 480], [610, 730], [1040, 730], [830, 730]];
  const COVER = [
    () => A.C(-60, -46, 46, '#2f8a50') + A.C(60, -46, 46, '#2f8a50') + A.C(0, -74, 62, '#3f9a5a') + A.R(-102, -52, 204, 56, 26, '#3f9a5a') + A.flower(-50, -50, 14, '#f58aa8') + A.flower(14, -84, 15, '#f58aa8') + A.flower(56, -40, 13, A.CREAM),
    () => A.P('M-76 -108H76L58 0H-58Z', '#d9713f') + A.R(-86, -126, 172, 32, 10, '#e98a55') + A.heart(0, -46, 22, A.CREAM),
    () => A.R(-92, -112, 184, 114, 16, '#b97846') + A.P('M-92 -76H92V-68H-92ZM-92 -38H92V-30H-92Z', '#8f5630') + A.R(-102, -122, 204, 28, 12, '#cf9058') + A.star(0, -52, 15, A.GOLD),
    () => A.R(-52, -76, 104, 80, 24, '#fdeed6') + A.P('M-104 -62C-100 -170 100 -170 104 -62Q0 -44 -104 -62Z', '#e4406f') + A.C(-46, -96, 15, A.CREAM) + A.C(16, -118, 17, A.CREAM) + A.C(62, -82, 12, A.CREAM) + A.P('M-15 4V-22a15 15 0 0 1 30 0V4Z', '#7a4a78'),
    () => A.L('M-78 -90Q-124 -84 -116 -30', '#2c8f9a', 13) + A.L('M80 -40L128 -106', '#2c8f9a', 16) + A.R(-84, -118, 168, 122, 22, '#3fb0ba') + A.R(-84, -44, 168, 14, 0, '#2c8f9a') + A.flower(0, -82, 22, A.CREAM),
    () => A.P('M-100 -112H100L84 4H-84Z', '#e2b04e') + [-92, -64, -36].map(y => A.L(`M-88 ${y}H88`, '#c08c2e', 6)).join('') + A.R(-108, -124, 216, 26, 13, '#f1c76a') + A.P('M-20 -112Q0 -70 20 -112Z', A.ROSE)
  ];
  const p = r.princess(150, 740, .82); const bun = thing(r.main, 300, 760, .8, A.friend('bunny'), 'bob');
  const want = thing(r.top, 330, 330, 1, ''); let place = add('', r.main); r.main.insertBefore(place, p.el);
  const NAME = { frog: 'frog', chick: 'baby chick', mouse: 'mouse', kitten: 'kitty cat', hedgehog: 'hedgehog', ladybird: 'ladybug' };
  await visit(r, 'bunny', async (lv, turn) => {
    const [n, ask, swaps] = [[2, 2, 0], [3, 2, 0], [3, 3, 0], [4, 3, 0], [4, 3, 1], [5, 3, 1], [6, 4, 1]][lv];
    want.draw(''); place.innerHTML = ''; let slips = 0, ready = false, target = null, solve;
    const ids = mix([0, 1, 2, 3, 4, 5].slice(0, Math.max(n, 3))).slice(0, n).sort((a, b) => SPOTS[a][1] - SPOTS[b][1]);
    const beasts = mix(Object.keys(A.CRIT)).slice(0, n);
    const spots = ids.map((id, i) => { const [x, y] = SPOTS[id], b = thing(place, x, y, 1, A.CRIT[beasts[i]]()), c = thing(place, x, y, 1, COVER[id]()); return { x, y, id, who: beasts[i], b, c, out: false }; });
    const up = s => { Sound.fx.pop(); s.out = true; s.b.el.style.display = ''; return r.fly(s.b, s.x, s.y - 112, 1, 260); }, down = async s => { s.out = false; await r.fly(s.b, s.x, s.y - 4, 1, 260); if (!s.out) s.b.el.style.display = 'none'; };
    spots.forEach(s => s.c.tap(() => tapped(s))); spots.forEach(s => s.b.tap(() => tapped(s)));
    r.line = '';
    if (turn === 0) await r.say('Bunny is playing hide and seek! Watch where everyone hides.'); else await r.say('Again! Watch where they hide.');
    for (const s of spots) { up(s); s.b.act('shake', 400); await r.say(`The ${NAME[s.who]}!`, false); await r.wait(250); }
    await r.wait(500); await Promise.all(spots.map(down)); Sound.fx.whoosh();
    for (let k = 0; k < swaps; k++) {
      const [a, b] = mix(spots); r.chat('Oh! Two of them are swapping!'); await r.wait(900); await Promise.all([up(a), up(b)]); await r.wait(300);
      place.append(a.b.el, b.b.el); const ab = a.b, bb = b.b; await Promise.all([r.fly(ab, b.x, b.y - 112, 1, 1300, 90), r.fly(bb, a.x, a.y - 112, 1, 1300, 50)]);
      a.b = bb; b.b = ab; [a.who, b.who] = [b.who, a.who]; place.insertBefore(a.b.el, a.c.el); place.insertBefore(b.b.el, b.c.el); await Promise.all([down(a), down(b)]); await r.wait(400);
    }
    async function tapped(s) {
      if (!ready || s.out) { return; } ready = false;
      s.c.act('shake', 400);
      if (s.who === target) {
        up(s); Sound.fx.good(); r.burst(s.x, s.y - 130); bun.act('hop', 1000); p.cheer(); s.c.in.classList.remove('pulse'); await r.say(one(['You found the ', 'There is the ', 'Peekaboo, ']) + NAME[s.who] + '!', false); solve();
      } else {
        slips++; miss++; up(s); Sound.fx.giggle(); await r.say(`That is the ${NAME[s.who]}!`, false); await down(s);
        if (miss > 1) spots.find(q => q.who === target).c.in.classList.add('pulse'); ready = true; r.chat(r.line);
      }
    }
    let miss = 0;
    for (const t of mix(spots.map(s => s.who)).slice(0, ask)) {
      target = t; miss = 0; const s = spots.find(q => q.who === t); r.tip = () => ready ? [s.x, s.y - 60] : null;
      want.draw(`<g class="pop">${A.bubble(170, 160, -20, 150)}${A.G(0, 58, 1.05, A.CRIT[t]())}</g>`); const w = new Promise(q => solve = q); ready = true; r.touched(); r.chat(`Where is the ${NAME[t]}?`); r.line = `Where is the ${NAME[t]}?`; await r.until(w); await r.wait(200);
    }
    r.tip = null; want.draw(''); spots.filter(s => !s.out).forEach(up); await r.wait(300); Sound.fx.tada(); spots.forEach(s => s.b.act('hop', 1100)); await r.say(praise(), false); await Promise.all(spots.map(down)); return slips;
  }, 'Everyone is found! Now Bunny is ready for the ball.');
};

// ---------- Dragon's kitchen: build the cake in the picture, from the bottom up ----------
ROOMS.dragon = async r => {
  let tiles = ''; for (let x = -1400; x < 2600; x += 100) for (let y = -900; y < 600; y += 100) if ((x + y) / 100 % 2 === 0) tiles += A.R(x, y, 100, 100, 0, '#fbdcae');
  r.bg.innerHTML = A.R(-1400, -900, 4000, 2900, 0, '#fde7c4') + tiles + A.R(-1400, 210, 1580, 20, 6, '#b97846') + A.R(1020 + 180, 210, 1500, 20, 6, '#b97846')
    + [[40, '#4c8fdc'], [110, '#e4406f'], [-40, '#6cc6a4'], [-120, '#f7b52c'], [-300, '#8a5bc4'], [-380, '#e4406f'], [1270, '#6cc6a4'], [1350, '#f7b52c']].map(([x, c]) => A.R(x - 26, 142, 52, 68, 12, c) + A.R(x - 30, 130, 60, 18, 8, A.CREAM)).join('') + A.R(-1400, 596, 4000, 1400, 0, '#c98a5b') + A.R(-1400, 590, 4000, 26, 0, '#e2aa78') + [...Array(12)].map((_, i) => A.R(-1370 + i * 340, 660, 310, 900, 18, '#bb7b4d')).join('');
  const p = r.princess(150, 610, .78), d = thing(r.main, 1040, 612, 1, A.friend('dragon'), 'bob');
  const order = thing(r.top, 880, 205, 1, ''), cake = thing(r.main, 560, 520, 1, ''), tray = add('', r.main); cake.el.style.pointerEvents = 'none';
  const F = Object.keys(A.CAKES), TOP = Object.keys(A.TOPS), W = i => 230 - i * 26;
  await visit(r, 'dragon', async (lv, turn) => {
    const [n, ch, cand, hide] = [[2, 2, 0], [2, 3, 0], [3, 3, 3], [3, 4, 4], [4, 4, 4], [4, 5, 5], [4, 5, 5, 1]][lv];
    const pool = mix(F).slice(0, Math.max(ch, 2)), goal = { layers: [], top: one(TOP), candles: cand ? 1 + rnd(cand) : 0 }; while (goal.layers.length < n) { const f = one(pool); if (f !== goal.layers[goal.layers.length - 1]) goal.layers.push(f); }
    const made = { layers: [] }, steps = [...goal.layers.map(f => ({ k: 'layer', v: f })), ...(cand ? [{ k: 'candles', v: goal.candles }] : []), { k: 'top', v: goal.top }];
    let slips = 0, miss = 0, busy = true, i = 0, opts = [], solve; const over = new Promise(q => solve = q);
    const peek = v => order.draw(`<g class="${v === 1 ? 'pop' : ''}">${A.bubble(240, 270, 60, 210)}` + (v === 'hid' ? A.T(0, 10, 1.1, 0, A.C(-34, 6, 28, '#cfe6ee') + A.C(4, -12, 38, '#cfe6ee') + A.C(42, 6, 30, '#cfe6ee') + A.R(-60, 4, 130, 30, 15, '#cfe6ee')) + A.C(-12, 6, 5, A.INK) + A.C(24, 6, 5, A.INK) : A.G(0, 104, .62, A.cake(goal, true) + A.E(0, 4, 140, 10, '#e9d2b4'))) + '</g>');
    peek(1); cake.put(560, 520, 1).draw(A.stand()); order.el.onpointerdown = () => { if (hide) { peek(2); setTimeout(() => r.live && peek('hid'), 2500); } };
    const ys = 520;
    function lay() {
      tray.innerHTML = ''; const st = steps[i]; let set = st.k === 'layer' ? pool : st.k === 'top' ? mix([st.v, ...mix(TOP.filter(t => t !== st.v))].slice(0, Math.min(4, Math.max(2, ch)))) : [1, 2, 3, 4, 5].slice(0, cand);
      const gap = Math.min(230, 1000 / set.length); opts = set.map((v, j) => {
        const x = 600 + (j - (set.length - 1) / 2) * gap, art = st.k === 'layer' ? A.G(0, 22, .78, A.layer(v, 190)) : st.k === 'top' ? A.G(0, 36, 1.15, A.TOPS[v]()) : A.G(0, 40, .95, A.candles(v, false, 30));
        const t = thing(tray, x, 712, 1, A.E(0, 44, gap * .44, 22, '#9a5f38') + A.E(0, 36, gap * .44, 22, A.CREAM) + art + A.R(-gap * .46, -58, gap * .92, 132, 20, '#fff', 'opacity="0"')); t.v = v; t.act('pop'); return t.tap(() => pick(t));
      });
      const ok = opts.find(t => t.v === st.v); r.tip = () => busy ? null : [ok.x, ok.y];
      const line = st.k === 'layer' ? (i ? 'What comes next?' : 'Look at the picture. Which part goes at the bottom?') : st.k === 'top' ? 'What goes on the very top?' : 'How many candles?'; r.line = line; busy = false; return line;
    }
    async function pick(t) {
      if (busy) return; busy = true; const st = steps[i], art = st.k === 'layer' ? A.layer(t.v, W(i)) : st.k === 'top' ? A.TOPS[t.v]() : A.candles(t.v, false, t.v > 3 ? 27 : 34); Sound.fx.tap();
      const m = thing(r.top, t.x, t.y, .8, art); t.el.style.opacity = .35;
      if (t.v === st.v) {
        const y = ys - made.layers.length * 56 + (st.k === 'top' ? (made.candles ? 46 : 2) : 0); await r.fly(m, 560, y - 60, 1, 360, 60); await r.fly(m, 560, y, 1, 130); m.gone(); Sound.fx.drop(); Sound.note(60 + [0, 2, 4, 5, 7, 9, 12][i], 0, .4, .25);
        if (st.k === 'layer') made.layers.push(t.v); else made[st.k] = t.v; cake.draw(A.stand() + A.cake(made)); cake.act('shake', 300); miss = 0; i++;
        if (st.k === 'candles') await r.say(['', 'One candle!', 'One, two!', 'One, two, three!', 'One, two, three, four!', 'One, two, three, four, five!'][t.v], false);
        if (i < steps.length) { const l = lay(); if (steps[i].k !== 'layer' || i === 1) r.chat(l); } else solve();
      } else {                     // the dragon eats every mistake
        slips++; miss++; await r.fly(m, d.x, d.y - 150, .5, 480, 120); m.gone(); Sound.fx.chomp(); d.act('shake', 400); r.burst(d.x, d.y - 150, 8, ['#fff3dc', '#84492f']); await r.say(one(['Yum! I ate that one.', 'Oops! Gobble, gobble.', 'So tasty! Try another.']), false); t.el.style.opacity = 1;
        if (hide) { peek(2); setTimeout(() => r.live && i < steps.length && peek('hid'), 2500); } if (miss > 1) opts.find(q => q.v === st.v).in.classList.add('pulse'); busy = false;
      }
    }
    const l = lay(); busy = true; await r.say(turn ? 'Another cake, please! Make it just like the picture.' : 'Dragon wants a cake for the ball! Make it just like the picture.'); if (hide) { r.chat('Look carefully, then remember it!'); await r.wait(3200); peek('hid'); } r.chat(l); r.line = l; busy = false; r.touched();
    await r.until(over); r.tip = null; tray.innerHTML = ''; order.draw(''); order.el.onpointerdown = null; S.cake = goal; save();
    if (goal.candles) { d.act('shake', 400); Sound.fx.fire(); for (let q = 0; q < 6; q++) r.burst(900 - q * 55, 400, 4, ['#f7852c', '#ffe07a', '#e4406f'], .5); await r.wait(400); cake.draw(A.stand() + A.cake(made, true)); }
    Sound.fx.tada(); r.burst(560, 300, 26); p.cheer(); d.act('hop', 1500); await r.say(praise(), false); await r.fly(cake, 560, 520, .01, 300); return slips;
  }, 'What a cake! Now Dragon is ready for the ball.');
};

// ---------- Giraffe's necklace: carry on the pattern ----------
const NOTES = { round: 72, star: 76, gem: 79, heart: 84, flower: 74, leaf: 81 };
const neck = b => b && b.length ? Array.from({ length: 4 }, (_, q) => A.L(`M18 ${-292 - q * 40}Q48 ${-262 - q * 40} 78 ${-292 - q * 40}`, '#8f4f27', 4) + [0, 1, 2].map(i => A.G(24 + i * 24, -284 - q * 40 + (i === 1 ? 7 : 0), .5, A.BEADS[b[(q * 3 + i) % b.length]]())).join('')).join('') : '';
ROOMS.giraffe = async r => {
  r.bg.innerHTML = A.SKY('#f7a072', '#fde3a7') + A.C(420, 420, 110, '#fff0bd') + A.hill(470, 40, '#e5b35c') + G2(250, 460, .8) + G2(1300, 470, 1.1) + G2(-250, 470, 1) + A.hill(560, 26, '#d29c45', 90);
  function G2(x, y, s) { return A.G(x, y, s, A.P('M-8 0L-4 -90L-40 -130M-4 -90L36 -136M-8 0H12L8 -90Z', '#7a4729', 'stroke="#7a4729" stroke-width="8"') + A.E(-30, -150, 74, 26, '#7d9c4a') + A.E(44, -160, 66, 24, '#8fae55')); }
  const p = r.princess(130, 740, .8), g = thing(r.main, 1040, 760, 1, A.friend('giraffe', {}), 'bob slow'), str = add('', r.main), tray = add('', r.main);
  const bird = k => A.E(0, 0, 40, 30, '#4c8fdc') + A.P('M-30 -4L-74 -22L-66 14Z', '#3873bb') + A.C(26, -22, 24, '#5c9ee8') + A.C(32, -28, 5, A.INK) + A.P('M46 -26L70 -14L44 -10Z', A.GOLD) + `<g class="wings">${A.P('M-16 -8Q-20 -64 -46 -70Q-50 -24 14 0Z', '#7db6f2')}</g>`;
  await visit(r, 'giraffe', async (lv, turn) => {
    const [pats, len, holes, ch] = [[['AB'], 6, 1, 2], [['AB'], 8, 2, 2], [['AAB', 'ABB'], 9, 2, 2], [['ABC'], 9, 3, 3], [['AABB', 'ABC'], 8, 3, 3], [['ABAC', 'AABC'], 8, 3, 3], [['ABAC', 'ABCB', 'AABC'], 8, 4, 4]][lv];
    const pat = one(pats), kinds = mix(Object.keys(A.BEADS)), seq = Array.from({ length: len }, (_, i) => kinds['ABC'.indexOf(pat[i % pat.length])]);
    // early on the gaps are at the end; later some are in the middle
    let gaps = Array.from({ length: holes }, (_, i) => len - holes + i); if (lv >= 4) { gaps = [pat.length - 1 + rnd(2), len - 2, len - 1]; if (holes > 3) gaps.unshift(1); gaps = [...new Set(gaps)].sort((a, b) => a - b); }
    str.innerHTML = tray.innerHTML = ''; const X = i => 280 + (i + .5) * 560 / len, Y = x => 255 + 80 * (1 - ((x - 560) / 300) ** 2);
    add(A.L('M260 255Q560 415 860 255', '#8f4f27', 6), str); thing(str, 236, 240, 1, bird(), 'bob'); add(`<g transform="translate(884 240) scale(-1 1)">${bird()}</g>`, str);
    const s = 30 * 9 / Math.max(len, 8) / 30, beads = seq.map((k, i) => { const x = X(i), t = thing(str, x, Y(x), s, gaps.includes(i) ? A.C(0, 0, 30, '#fff3dc', 'stroke="#8f4f27" stroke-width="5" stroke-dasharray="9 9"') : A.BEADS[k]()); t.tap(() => { if (t.k) { Sound.bell(NOTES[k]); t.act('hop', 480); } }); t.k = !gaps.includes(i); return t; });
    let busy = true, slips = 0, miss = 0, solve; const over = new Promise(q => solve = q), used = [...new Set(seq)], set = mix([...used, ...kinds.filter(k => !used.includes(k))].slice(0, Math.max(ch, used.length)));
    const opts = set.map((k, j) => { const t = thing(tray, 560 + (j - (set.length - 1) / 2) * 170, 610, 1, A.E(0, 58, 74, 18, '#b27f30') + A.C(0, 0, 70, '#fffaf0') + A.G(0, 0, 1.5, A.BEADS[k]())); t.k = k; return t.act('pop').tap(() => pick(t)); });
    const glow = () => beads.forEach((b, i) => b.in.classList.toggle('pulse', i === gaps[0])); r.tip = () => { const o = opts.find(t => t.k === seq[gaps[0]]); return busy || !o ? null : [o.x, o.y]; };
    const listen = async () => { for (let i = 0; i < len; i++) { if (beads[i].k) { Sound.bell(NOTES[seq[i]]); beads[i].act('hop', 480); } await r.wait(230); } };
    await r.say(turn ? 'One more necklace! What comes next?' : 'Giraffe wants a very long necklace! Listen to the pattern.', true); await listen(); glow(); r.line = 'Which bead comes next?'; r.chat(r.line); busy = false; r.touched();
    async function pick(t) {
      if (busy) return; busy = true; const i = gaps[0], b = beads[i], m = thing(r.top, t.x, t.y, 1.4, A.BEADS[t.k]()); await r.fly(m, b.x, b.y, s, 420, 50);
      if (t.k === seq[i]) { m.gone(); b.draw(A.BEADS[t.k]()); b.k = true; b.in.classList.remove('pulse'); b.act('hop', 480); Sound.bell(NOTES[t.k]); r.burst(b.x, b.y, 9); gaps.shift(); miss = 0; opts.forEach(o => o.in.classList.remove('pulse')); glow(); if (gaps.length) busy = false; else solve(); }
      else { slips++; miss++; Sound.fx.oops(); g.act('no', 450); await r.go(600, e => m.put(b.x + e * 60, b.y + e * 600, s, e * 300)); m.gone(); if (miss > 1) opts.find(o => o.k === seq[i]).in.classList.add('pulse'); busy = false; r.chat(one(['Not quite. Look at the pattern!', 'Oops, try a different one!'])); }
    }
    await r.until(over); r.tip = null; await r.wait(350); await listen(); tray.innerHTML = '';
    await Promise.all(beads.map((b, i) => r.fly(b, g.x + 48, g.y - 290 - (i % 4) * 40, .4, 500 + i * 60, 60))); str.innerHTML = ''; S.beads = seq; save(); g.draw(A.friend('giraffe', { beads: neck(seq) })); g.act('hop', 1500); Sound.fx.tada(); r.burst(g.x + 48, g.y - 340, 24); p.cheer(); await r.say(praise(), false); return slips;
  }, 'So sparkly! Now Giraffe is ready for the ball.');
};

// ---------- Unicorn's hedge maze ----------
function maze(cols, rows, extra) {
  const N = cols * rows, open = Array.from({ length: N }, () => new Set()), seen = new Set([0]), st = [0], near = c => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => { const x = c % cols + a, y = (c / cols | 0) + b; return x < 0 || y < 0 || x >= cols || y >= rows ? -1 : y * cols + x; }).filter(v => v >= 0);
  while (st.length) { const c = st[st.length - 1], n = near(c).filter(v => !seen.has(v)); if (!n.length) { st.pop(); continue; } const v = one(n); open[c].add(v); open[v].add(c); seen.add(v); st.push(v); }
  for (let i = 0; i < extra; i++) { const c = rnd(N), v = one(near(c)); open[c].add(v); open[v].add(c); }
  const path = (a, b, shut) => { const from = { [a]: -1 }, q = [a]; for (const c of q) { if (c === b) break; for (const v of open[c]) if (!(v in from) && v !== shut) { from[v] = c; q.push(v); } } if (!(b in from)) return null; const p = []; for (let c = b; c !== a; c = from[c]) p.unshift(c); return p; };
  const dist = a => { const d = Array(N).fill(-1); d[a] = 0; const q = [a]; for (const c of q) for (const v of open[c]) if (d[v] < 0) { d[v] = d[c] + 1; q.push(v); } return d; };
  return { cols, rows, N, open, path, dist };
}
ROOMS.unicorn = async r => {
  r.bg.innerHTML = A.R(-1400, -900, 4000, 2900, 0, '#8cc474') + [...Array(70)].map((_, i) => { const x = -900 + (i * 397) % 2900, y = -600 + (i * 211) % 2100; return i % 3 ? A.L(`M${x} ${y}l6 -14M${x + 10} ${y}l2 -16M${x + 20} ${y}l-3 -12`, '#78b160', 4) : A.flower(x, y, 11, i % 2 ? '#fff3dc' : '#f58aa8'); }).join('');
  const board = add('', r.main), KEYART = A.L('M-30 0H22M10 0V14M22 0V16', A.GOLD, 10) + A.C(-34, 0, 17, 'none', `stroke="${A.GOLD}" stroke-width="10"`), APPLE = A.C(-9, 0, 18, '#d92b45') + A.C(9, 0, 18, '#d92b45') + A.L('M0 -14Q2 -28 10 -32', '#7a4729', 5) + A.E(16, -26, 11, 6, '#5fa84a');
  let held = false, aim = null; r.on(svg, 'pointerdown', e => { held = true; aim && aim(at(e), true); }); r.on(svg, 'pointermove', e => { if (held) aim && aim(at(e), false); }); r.on(window, 'pointerup', () => held = false); r.on(window, 'pointercancel', () => held = false);
  await visit(r, 'unicorn', async (lv, turn) => {
    const [cols, rows, extra, key, ap] = [[4, 3, 2, 0, 2], [5, 3, 1, 0, 2], [5, 4, 1, 0, 3], [5, 4, 0, 1, 2], [6, 4, 1, 1, 3], [7, 4, 0, 1, 3], [7, 5, 0, 1, 4]][lv];
    let m, goal, keyAt = -1; for (let i = 0; i < 60; i++) { m = maze(cols, rows, extra); const d = m.dist(0); goal = d.indexOf(Math.max(...d)); if (!key) break; const e = [...Array(m.N).keys()].filter(c => c && c !== goal && m.path(0, c, goal) && !m.path(0, goal).includes(c)); if (e.length) { keyAt = one(e.filter(c => m.open[c].size === 1).concat(e).slice(0, 3)); break; } } if (key && keyAt < 0) keyAt = 0;
    const w = Math.min(1000 / cols, 640 / rows, 180), x0 = 600 - cols * w / 2, y0 = 440 - rows * w / 2, cx = c => x0 + (c % cols + .5) * w, cy = c => y0 + ((c / cols | 0) + .5) * w, u = w / 180;
    board.innerHTML = ''; let walls = `M${x0} ${y0}H${x0 + cols * w}V${y0 + rows * w}H${x0}Z`; for (let c = 0; c < m.N; c++) { const x = c % cols, y = c / cols | 0; if (x < cols - 1 && !m.open[c].has(c + 1)) walls += `M${x0 + (x + 1) * w} ${y0 + y * w}v${w}`; if (y < rows - 1 && !m.open[c].has(c + cols)) walls += `M${x0 + x * w} ${y0 + (y + 1) * w}h${w}`; }
    const hw = 34 * Math.max(.72, u); add(A.R(x0, y0, cols * w, rows * w, 0, '#f6e0b0') + A.L(walls, '#d5b77c', hw, 'transform="translate(0 9)"') + A.L(walls, '#2c7f4a', hw) + A.L(walls, '#43a263', hw * .62, 'transform="translate(0 -4)"'), board);
    for (let c = 0; c < m.N; c += 3) add(A.flower(x0 + (c % cols + 1) * w, y0 + ((c / cols | 0) + 1) * w - 3, 11, c % 2 ? '#fff3dc' : '#f58aa8'), board);
    const trail = add('', board), pr = thing(board, cx(goal), cy(goal) + w * .4, u * .36, A.princess({ ...S.look, pet: '' })), gate = key ? thing(board, cx(goal), cy(goal), u, A.P('M-66 66V-14a66 66 0 0 1 132 0V66Z', '#e3c09c') + A.P('M-54 66V-12a54 54 0 0 1 108 0V66Z', '#b97846') + A.L('M-27 -56V64M0 -64V64M27 -56V64', '#8f5630', 5) + A.heart(0, 6, 32, A.GOLD) + A.C(0, 0, 8, A.INK) + A.R(-4, 0, 8, 20, 3, A.INK)) : null;
    const apples = mix([...Array(m.N).keys()].filter(c => c && c !== goal && c !== keyAt)).slice(0, ap), food = {}; apples.forEach(c => food[c] = thing(board, cx(c), cy(c), u * 1.1, APPLE, 'bob')); const kt = key ? thing(board, cx(keyAt), cy(keyAt), u * 1.25, KEYART, 'pulse') : null;
    const uni = thing(board, cx(0), cy(0) + w * .36, u * .52, `<g>${A.friend('unicorn')}</g>`), body = uni.in.firstChild; if (key) pr.el.style.display = 'none'; let cur = 0, walking = false, next = [], got = !key, slips = 0, solve, done = false, dir = 1; const over = new Promise(q => solve = q);
    const flip = k => { if (k !== dir) { dir = k; body.setAttribute('transform', `scale(${k} 1)`); } };
    const push = v => { const from = next.length ? next[next.length - 1] : cur; if (next.length < 12 && m.open[from].has(v)) { next.push(v); walk(); return true; } return false; };
    async function walk() {
      if (walking) return; walking = true;
      try {
        while (next.length && !done) {
          const v = next.shift(); if (v === goal && !got) { next = []; Sound.fx.oops(); gate.act('shake', 400); r.chat('The gate is locked. Find the golden key!'); r.line = 'Find the golden key, then open the gate.'; break; }
          if (v % cols !== cur % cols) flip(v % cols > cur % cols ? 1 : -1); trail.insertAdjacentHTML('beforeend', A.star(cx(cur), cy(cur) + 8, 9, ['#f58aa8', '#f7b52c', '#7fdccf'][cur % 3])); cur = v; Sound.fx.hoof(); await r.fly(uni, cx(v), cy(v) + w * .36, uni.s, next.length > 2 ? 130 : 210, 14 * u);
          if (food[v]) { food[v].gone(); delete food[v]; Sound.fx.chomp(); r.burst(cx(v), cy(v), 8, ['#d92b45', '#5fa84a']); }
          if (v === keyAt && !got) { got = true; pr.el.style.display = ''; kt.gone(); Sound.fx.shine(); r.burst(cx(v), cy(v), 14); await r.fly(gate, gate.x, gate.y, .01, 500); r.line = 'The gate is open! Bring Unicorn to the princess.'; r.chat('The key! The gate is open!'); }
          if (v === goal) { done = true; solve(); }
        }
      } finally { walking = false; }
    }
    // a finger can drag along the path, or tap any place that is a clear walk away
    aim = (q, tap) => {
      const x = Math.floor((q.x - x0) / w), y = Math.floor((q.y - y0) / w); if (done || x < 0 || y < 0 || x >= cols || y >= rows) return; const t = y * cols + x, from = next.length ? next[next.length - 1] : cur; if (t === from) return;
      const p = m.path(from, t); let c = from, straight = true; for (const v of p) { if (Math.abs(v - c) !== Math.abs(p[0] - from)) straight = false; c = v; } if (p.length === 1 || (straight && p.length <= (tap ? 9 : 3))) p.forEach(push);
      else if (tap) { Sound.fx.tap(); uni.act('no', 450); }
    };
    r.on(window, 'keydown', e => { const k = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[e.key]; if (k && !done && room === r) { r.touched(); if (next.length < 2) push((next.length ? next[next.length - 1] : cur) + k); } });
    r.tip = () => { if (done || walking) return null; const p = m.path(cur, got ? goal : keyAt); if (!p || !p.length) return null; let i = 0; while (i + 1 < p.length && Math.abs(p[i + 1] - p[i]) === Math.abs(p[0] - cur)) i++; return [cx(cur), cy(cur), cx(p[i]), cy(p[i])]; };
    r.touched(); r.line = key ? 'Find the golden key, then open the gate.' : 'Bring Unicorn through the maze to the princess.'; r.chat((turn ? 'Another maze! ' : 'Unicorn is lost in the hedges! ') + (turn ? r.line : key ? r.line : 'Slide your finger to show the way.'));
    await r.until(over); aim = null; r.tip = null; Sound.fx.tada(); Sound.fx.neigh(); r.burst(cx(goal), cy(goal), 24); pr.act('hop', 1500); uni.act('hop', 1500); await r.say(praise(), false); await r.wait(200); return slips;
  }, 'You found the way! Now Unicorn is ready for the ball.');
};

// ---------- Bear's window: fit the glass shapes ----------
ROOMS.bear = async r => {
  let br = ''; for (let j = 0; j < 22; j++) for (let i = 0; i < 26; i++) if ((i * 7 + j * 5) % 4 === 0) br += A.R(-1400 + i * 150 + (j % 2) * 75, -900 + j * 70, 140, 60, 10, '#8f6e96');
  r.bg.innerHTML = A.R(-1400, -900, 4000, 2900, 0, '#836189') + br + A.R(-1400, 620, 4000, 1400, 0, '#5d3f66') + A.R(-1400, 612, 4000, 18, 0, '#a583ab');
  const beam = add('', r.main), p = r.princess(130, 700, .78), b = thing(r.main, 1070, 716, 1.05, A.friend('bear'), 'bob'), W = { x: 600, y: 322, s: 1.1 };
  add(A.R(328, 50, 544, 544, 44, '#e3c09c') + A.R(340, 58, 520, 520, 36, '#fdeed6'), r.main); const win = thing(r.main, W.x, W.y - 4, W.s, ''), rug = add(A.R(270, 640, 660, 132, 66, '#e4406f') + A.R(286, 652, 628, 108, 54, '#f58aa8'), r.main), loose = add('', r.top); let last = -1;
  await visit(r, 'bear', async (lv, turn) => {
    const set = [[0, 1, 2], [0, 1, 2, 3], [2, 3, 4], [3, 4, 7], [4, 5, 6, 7], [5, 6, 7], [5, 6, 7]][lv].filter(i => i !== last), gi = one(set), pic = A.GLASS[gi], tint = lv < 2; last = gi; beam.innerHTML = '';
    const holes = pic.p.map(q => ({ q, x: W.x + q[2] * W.s, y: W.y - 4 + q[3] * W.s, full: false }));
    const paint = () => win.draw(A.windowBack(false) + holes.map(h => `<g transform="translate(${h.q[2]} ${h.q[3]})">` + (h.full ? A.glassPiece(h.q) : A.glassPiece(h.q, tint ? A.mix(h.q[1], '#1c1530', .72) : '#1c1530')) + '</g>').join('') + '<rect x="-230" y="-230" width="460" height="460" rx="24" fill="none" stroke="#2f2140" stroke-width="16"/>'); paint();
    let slips = 0, held = null, pick = null, solve; const over = new Promise(q => solve = q), n = pic.p.length, gap = 610 / n;
    const ps = mix(pic.p).map((q, i) => { const sx = 600 + (i - (n - 1) / 2) * gap, sy = 706, box = Math.max(...[...q[0].matchAll(/-?\d+(\.\d+)?/g)].map(v => Math.abs(+v[0]))), ss = Math.min(.5, Math.min(gap * .46, 52) / box); const t = thing(loose, sx, sy, ss, `<circle r="${Math.min(gap * .5, 62) / ss}" fill="#fff" opacity="0"/>` + A.glassPiece(q)); Object.assign(t, { q, sx, sy, ss }); return t.act('pop'); });
    const fits = (t, h) => !h.full && h.q[4] === t.q[4], drop = async (t, x, y) => {
      const h = holes.filter(k => fits(t, k)).sort((a, c) => Math.hypot(a.x - x, a.y - y) - Math.hypot(c.x - x, c.y - y))[0], hit = h && Math.hypot(h.x - x, h.y - y) < 105;
      if (hit) { h.full = true; t.set = true; t.el.style.pointerEvents = 'none'; await r.fly(t, h.x, h.y, W.s, 120); t.gone(); paint(); Sound.fx.drop(); Sound.bell(72 + holes.filter(k => k.full).length * 2); r.burst(h.x, h.y, 10); if (holes.every(k => k.full)) solve(); return; }
      if (y < 600 && Math.abs(x - 600) < 280) { slips++; t.miss = (t.miss || 0) + 1; Sound.fx.oops(); b.act('no', 450); if (t.miss === 2) { const k = holes.find(q => fits(t, q)); r.hand = null; r.burst(k.x, k.y, 8, ['#ffe07a']); } } r.fly(t, t.sx, t.sy, t.ss, 260).catch(() => {});
    };
    ps.forEach(t => t.tap(e => { if (held || t.set) return; const q = at(e); held = { t, id: e.pointerId, x: q.x, y: q.y, dx: 0, moved: false }; pick = t; Sound.fx.tap(); loose.appendChild(t.el); e.stopPropagation(); r.fly(t, q.x, q.y - 30, W.s, 110).catch(() => {}); }));
    const mv = e => { if (!held || e.pointerId !== held.id) return; const q = at(e); if (Math.hypot(q.x - held.x, q.y - held.y) > 14) held.moved = true; if (held.moved) held.t.put(q.x, q.y - 30, W.s); };
    const up = e => { if (!held || e.pointerId !== held.id) return; const h = held; held = null; const q = at(e); if (h.moved) { pick = null; drop(h.t, q.x, q.y - 30).catch(() => {}); } else r.fly(h.t, h.t.sx, h.t.sy - 26, h.t.ss * 1.25, 160).catch(() => {}); };
    const tapw = e => { if (held || !pick || pick.set) return; const q = at(e); if (q.y < 600) { const t = pick; pick = null; drop(t, q.x, q.y).catch(() => {}); } };
    const quit = []; for (const [k, f] of [['pointermove', mv], ['pointerup', up], ['pointercancel', up], ['pointerdown', tapw]]) { r.on(window, k, f); quit.push(() => window.removeEventListener(k, f)); }
    r.tip = () => { const t = ps.find(k => !k.set); if (!t || held) return null; const h = holes.find(k => fits(t, k)); return h && [t.sx, t.sy, h.x, h.y]; };
    r.line = 'Put each piece of glass where it fits.'; r.touched(); r.chat(turn ? 'Another window! ' + r.line : 'Oh no, Bear bumped the castle window! ' + r.line);
    await r.until(over); quit.forEach(f => f()); r.tip = null; win.draw(A.windowPic(gi)); S.glass = gi; save(); beam.innerHTML = `<g class="fade" opacity=".28">${A.P('M350 80L850 80L1240 1500L-40 1500Z', '#ffe9a3')}</g>`; Sound.fx.tada(); Sound.fx.shine(); r.burst(600, 320, 28); p.cheer(); b.act('hop', 1500); await r.say(`Look, it is ${pic.w}! ${praise()}`, false); await r.wait(300); return slips;
  }, 'The window shines again! Now Bear is ready for the ball.');
};
