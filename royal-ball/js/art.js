// Every drawing in the game, as small functions that return SVG text.
// Characters stand with their feet at 0,0. Nothing here changes game state.
const Art = (() => {
  const INK = '#3b2140', CREAM = '#fff3dc', GOLD = '#f7b52c', ROSE = '#e4406f', SEA = '#1f9e94';
  const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
  const dk = (c, t = .18) => mix(c, '#3b2140', t), lt = (c, t = .3) => mix(c, '#ffffff', t);
  const P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
  const L = (d, s, w = 6, x = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const C = (x, y, r, f, a = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${a}/>`;
  const E = (x, y, rx, ry, f, a = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${a}/>`;
  const R = (x, y, w, h, r, f, a = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${a}/>`;
  // place something: the outer g carries position, the inner g is free for css movement
  const G = (x, y, s, inner, cls = '', attr = '') => `<g transform="translate(${x} ${y}) scale(${s})" ${attr}><g class="${cls}">${inner}</g></g>`;
  const T = (x, y, s, rot, inner) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${inner}</g>`;

  const starD = (r, n = 5, k = .5) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = Math.PI * i / n - Math.PI / 2, q = i % 2 ? r * k : r; d += (i ? 'L' : 'M') + (Math.cos(a) * q).toFixed(1) + ' ' + (Math.sin(a) * q).toFixed(1); } return d + 'Z'; };
  const star = (x, y, r, f, a = '') => `<path transform="translate(${x} ${y})" d="${starD(r)}" fill="${f}" stroke="${f}" stroke-width="${r * .22}" stroke-linejoin="round" ${a}/>`;
  const heart = (x, y, r, f) => `<path transform="translate(${x} ${y}) scale(${r / 20})" d="M0 18C-30 -2 -18 -22 -6 -17C-2 -15 0 -11 0 -9C0 -11 2 -15 6 -17C18 -22 30 -2 0 18Z" fill="${f}"/>`;
  const flower = (x, y, r, f, m = GOLD) => { let s = ''; for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; s += C((x + Math.cos(a) * r * .58).toFixed(1), (y + Math.sin(a) * r * .58).toFixed(1), (r * .46).toFixed(1), f); } return s + C(x, y, r * .34, m); };
  const eyes = (x, y, gap, r = 7) => `<g class="blink">${[-1, 1].map(k => E(x + k * gap, y, r, r * 1.25, INK) + C(x + k * gap + r * .3, y - r * .45, r * .38, '#fff')).join('')}</g>`;
  const smile = (x, y, w, s = INK, sw = 4) => L(`M${x - w} ${y}Q${x} ${y + w * .95} ${x + w} ${y}`, s, sw);
  const cheeks = (x, y, gap, c = '#f2788c', r = 11) => C(x - gap, y, r, c, 'opacity=".5"') + C(x + gap, y, r, c, 'opacity=".5"');
  const shadow = (w, y = 0) => E(0, y, w, w * .16, INK, 'opacity=".16"');
  const hat = (x, y, s = 1, rot = 0) => T(x, y, s, rot, P('M-26 0L0 -62L26 0Q0 10 -26 0Z', ROSE) + P('M-17 -21L-9 -40L14 -28L20 -14Z', GOLD) + C(0, -63, 10, CREAM));

  // ---------- the princess ----------
  const SKINS = ['#f9d9bf', '#efbf98', '#d99b6c', '#b97846', '#8d5630', '#5f3821'];
  const HAIRS = ['#2b1a1d', '#5a3222', '#8f4f27', '#d98a35', '#f3cf6b', '#c8452f', '#7c5ab8'];
  const COLORS = ['#e4406f', '#f58aa8', '#f7a72c', '#1f9e94', '#4c8fdc', '#8a5bc4', '#f4ead9', '#4b2a5e'];

  const hairBack = {
    long: h => P('M-60 -310C-72 -385 72 -385 60 -310C68 -262 86 -214 70 -160Q0 -138 -70 -160C-86 -214 -68 -262 -60 -310Z', dk(h, .25)),
    bob: h => P('M-62 -318C-72 -388 72 -388 62 -318C72 -286 72 -262 58 -246Q0 -232 -58 -246C-72 -262 -72 -286 -62 -318Z', dk(h, .25)),
    buns: h => P('M-60 -310C-66 -380 66 -380 60 -310C62 -280 50 -258 0 -256C-50 -258 -62 -280 -60 -310Z', dk(h, .25)) + [-1, 1].map(k => C(k * 50, -366, 30, h) + L(`M${k * 50 - 14} -372a16 16 0 0 1 28 0`, lt(h, .22), 4) + E(k * 43, -344, 13, 7, ROSE)).join(''),
    braids: h => P('M-60 -310C-66 -380 66 -380 60 -310C62 -280 50 -258 0 -256C-50 -258 -62 -280 -60 -310Z', dk(h, .25)),
    curls: h => [[-62, -290, 30], [62, -290, 30], [-70, -325, 32], [70, -325, 32], [-52, -362, 34], [52, -362, 34], [0, -378, 38], [-60, -255, 26], [60, -255, 26], [0, -320, 62]].map(a => C(...a, dk(h, .2))).join('')
  };
  const fringe = h => P('M-62 -292C-76 -384 76 -384 62 -292C56 -318 38 -334 14 -342C-8 -324 -42 -316 -62 -292Z', h) + L('M-34 -346Q-8 -364 24 -356', lt(h, .2), 5);
  const hairFront = {
    long: fringe, bob: fringe, buns: fringe,
    braids: h => fringe(h) + [-1, 1].map(k => [0, 1, 2, 3].map(i => E(k * (62 + i * 1.5), -264 + i * 25, 15 - i, 17, i % 2 ? lt(h, .1) : h)).join('') + C(k * 66, -170, 8, GOLD) + P(`M${k * 66} -166l-11 24h22Z`, h)).join(''),
    curls: h => [[-50, -326, 20], [-34, -346, 22], [-6, -356, 24], [24, -350, 23], [48, -332, 20], [58, -312, 13], [-60, -306, 13]].map(a => C(...a, h)).join('')
  };
  const bodice = c => P('M-32 -240Q0 -226 32 -240L30 -166Q0 -156 -30 -166Z', c);
  const puffs = c => C(-40, -224, 19, lt(c, .18)) + C(40, -224, 19, lt(c, .18));
  const DRESS = {
    gown: c => P('M-30 -172C-58 -150 -108 -96 -118 -30Q0 6 118 -30C108 -96 58 -150 30 -172Z', c) + P('M-30 -172C-48 -120 -62 -70 -60 -15Q0 -3 60 -15C62 -70 48 -120 30 -172Z', lt(c, .28)) + [-96, -58, -20, 20, 58, 96].map(x => C(x, -27 + (20 - Math.abs(x) * .2) * .6, 14, CREAM)).join('') + bodice(c) + heart(0, -196, 13, CREAM) + puffs(c),
    petal: c => [-60, 60].map(x => P(`M${x / 3} -178C${x * 1.6} -160 ${x * 1.9} -90 ${x * 1.3} -58C${x * .8} -80 ${x * .2} -120 ${x / 3} -178Z`, dk(c, .14))).join('') + [-34, 34].map(x => P(`M0 -178C${x * 2.4} -160 ${x * 2.4} -80 ${x * 1.2} -48C${x * .2} -70 ${-x * .3} -120 0 -178Z`, c)).join('') + P('M0 -178C-46 -150 -44 -78 0 -42C44 -78 46 -150 0 -178Z', lt(c, .3)) + bodice(c) + L('M-29 -168Q0 -158 29 -168', '#5fa84a', 9) + puffs('#7cc05f'),
    stars: c => P('M-30 -172L-92 -26Q0 0 92 -26L30 -172Z', c) + [[-50, -58, 11], [-8, -40, 9], [40, -66, 12], [-18, -98, 9], [16, -118, 7], [66, -34, 8]].map(a => star(...a, CREAM)).join('') + bodice(c) + star(0, -198, 12, CREAM) + puffs(c),
    tutu: c => [[-12, 100, 24, dk(c, .1)], [-25, 86, 22, c], [-37, 64, 18, lt(c, .3)]].map(([dy, w, h, f]) => E(0, -128 + dy, w, h, f)).join('') + bodice(c) + L('M-29 -166Q0 -156 29 -166', GOLD, 8) + L('M-24 -238L-22 -254M24 -238L22 -254', c, 7),
    tiers: c => [[-34, 104, c], [-72, 84, '#f7b52c'], [-108, 62, '#1f9e94'], [-140, 44, '#f58aa8']].map(([y, w, f]) => P(`M${-w * .6} ${y - 40}L${-w} ${y}Q${-w * .75} ${y + 16} ${-w / 2} ${y + 6}Q${-w / 4} ${y + 20} 0 ${y + 8}Q${w / 4} ${y + 20} ${w / 2} ${y + 6}Q${w * .75} ${y + 16} ${w} ${y}L${w * .6} ${y - 40}Z`, f)).join('') + bodice(c) + puffs(c),
    knight: c => P('M-30 -172L-62 -84Q0 -66 62 -84L30 -172Z', c) + P('M-34 -242Q0 -226 34 -242L34 -158Q0 -146 -34 -158Z', '#b9c3d0') + P('M0 -234L34 -242L34 -158Q17 -150 0 -151Z', '#98a5b6') + heart(0, -196, 16, c) + C(-41, -226, 19, '#cfd7e1') + C(41, -226, 19, '#a9b5c4') + L('M-33 -160Q0 -148 33 -160', GOLD, 8),
    dino: c => P('M34 -100C90 -92 118 -60 142 -26C100 -24 50 -34 20 -50Z', c) + P('M-38 -240Q0 -224 38 -240C58 -180 60 -110 46 -52L10 -46L0 -74L-10 -46L-46 -52C-60 -110 -58 -180 -38 -240Z', c) + E(0, -138, 30, 56, lt(c, .5)) + [-150, -124].map(y => L(`M-18 ${y}Q0 ${y + 7} 18 ${y}`, lt(c, .2), 4)).join('') + puffs(dk(c, .1)) + [[78, -92], [102, -72], [122, -50]].map(([x, y]) => P(`M${x - 10} ${y + 6}l12 -20l10 22Z`, GOLD)).join('')
  };
  const HEAD = {
    crown: () => P('M-38 -350L-44 -396L-20 -374L0 -408L20 -374L44 -396L38 -350Q0 -338 -38 -350Z', GOLD) + P('M-38 -350Q0 -338 38 -350L39 -360Q0 -348 -39 -360Z', '#e2932a') + C(0, -368, 7, ROSE) + C(-24, -363, 5, SEA) + C(24, -363, 5, SEA) + C(-44, -397, 5, CREAM) + C(0, -409, 6, CREAM) + C(44, -397, 5, CREAM),
    flowers: () => [[-54, -334, 15, '#f58aa8'], [-34, -354, 17, CREAM], [-8, -364, 19, ROSE], [20, -361, 17, '#f7a72c'], [44, -346, 16, '#f58aa8'], [58, -326, 13, CREAM]].map(([x, y, r, f]) => flower(x, y, r, f, f === '#f7a72c' ? CREAM : GOLD)).join(''),
    bunny: () => [-1, 1].map(k => T(k * 26, -346, 1, k * 12, E(0, -44, 16, 50, CREAM) + E(0, -42, 8, 36, '#f58aa8'))).join('') + L('M-52 -334Q0 -384 52 -334', CREAM, 10),
    horn: () => P('M-13 -350L2 -424L15 -352Z', GOLD) + L('M-9 -364L12 -370M-5 -384L9 -389M-1 -402L6 -405', '#e2932a', 4) + [-1, 1].map(k => P(`M${k * 30} -346L${k * 46} -388L${k * 54} -336Z`, CREAM)).join('') + flower(-20, -350, 13, '#f58aa8') + flower(26, -350, 13, SEA),
    pirate: () => P('M-72 -344C-60 -384 -36 -410 0 -410C36 -410 60 -384 72 -344Q0 -374 -72 -344Z', INK) + L('M-68 -346Q0 -376 68 -346', GOLD, 6) + heart(0, -386, 13, '#f58aa8'),
    wizard: () => P('M-44 -350L14 -446L44 -350Z', '#4b3a9e') + E(0, -348, 74, 13, '#38297f') + star(6, -390, 10, GOLD) + star(-14, -366, 6, GOLD) + star(24, -364, 6, GOLD),
    dino: () => P('M-68 -304C-84 -396 84 -396 68 -304C60 -336 34 -350 0 -350C-34 -350 -60 -336 -68 -304Z', '#5fae57') + [-30, 0, 30].map(x => P(`M${x - 14} ${-370 + Math.abs(x) * .16}l14 -28l14 28Z`, GOLD)).join('') + [-1, 1].map(k => C(k * 44, -362, 12, CREAM) + C(k * 44, -362, 5, INK)).join('')
  };
  const HOLD = {   // drawn from the hand, which is at 0,0
    wand: () => L('M-4 24L10 -52', '#8f4f27', 6) + star(13, -70, 22, GOLD) + C(13, -70, 6, CREAM),
    balloon: () => L('M0 0Q-10 -40 6 -78', CREAM, 3) + E(8, -122, 36, 44, ROSE) + P('M0 -80l8 -10l8 10Z', dk(ROSE)) + L('M-10 -140Q-6 -152 6 -154', '#fff', 6, 'opacity=".7"'),
    lolly: () => L('M0 22L6 -40', CREAM, 6) + C(8, -64, 30, '#f58aa8') + L('M8 -64a7 7 0 1 1 -11 -9a18 18 0 1 1 29 21a26 26 0 0 1 -30 4', CREAM, 6),
    brolly: () => L('M0 14Q0 26 12 22M0 14L0 -88', '#8f4f27', 5) + P('M-66 -80C-60 -146 60 -146 66 -80Q50 -94 33 -80Q17 -94 0 -80Q-17 -94 -33 -80Q-50 -94 -66 -80Z', SEA) + P('M-33 -80C-28 -120 -14 -130 0 -130C14 -130 28 -120 33 -80Q17 -94 0 -80Q-17 -94 -33 -80Z', lt(SEA, .4)) + C(0, -132, 6, GOLD),
    lantern: () => L('M0 0L0 14', INK, 4) + R(-20, 14, 40, 48, 10, GOLD) + R(-13, 20, 26, 36, 8, '#ffe9a3') + R(-22, 10, 44, 9, 4, INK) + R(-22, 58, 44, 8, 4, INK) + star(0, 38, 9, '#fff')
  };
  const BACK = {
    cape: () => P('M-32 -240C-90 -180 -124 -100 -128 -34Q0 0 128 -34C124 -100 90 -180 32 -240Z', '#b52a57') + P('M-128 -34Q0 0 128 -34L126 -48Q0 -14 -126 -48Z', CREAM) + [-100, -60, -20, 20, 60, 100].map(x => E(x, -38 + 14 * (1 - (x / 128) ** 2), 4, 6, INK)).join(''),
    butterfly: () => [-1, 1].map(k => `<g transform="scale(${k} 1)">` + P('M10 -210C60 -330 160 -320 158 -240C156 -190 80 -180 10 -200Z', '#f7a72c') + P('M10 -200C70 -190 130 -150 104 -104C80 -70 24 -120 10 -196Z', ROSE) + C(116, -254, 20, CREAM) + C(78, -138, 13, CREAM) + '</g>').join(''),
    dragon: () => [-1, 1].map(k => `<g transform="scale(${k} 1)">` + P('M16 -210L132 -310Q168 -240 158 -170Q134 -196 112 -172Q90 -196 68 -174Q44 -194 16 -190Z', '#5fae57') + L('M16 -206L130 -306M20 -200L112 -178M20 -202L70 -180', '#3f8743', 6) + '</g>').join(''),
    fairy: () => [-1, 1].map(k => `<g transform="scale(${k} 1)" opacity=".92">` + E(80, -262, 74, 30, '#bdeee4', 'transform="rotate(-32 80 -262)"') + E(70, -166, 58, 23, '#dff7ea', 'transform="rotate(24 70 -166)"') + star(110, -282, 8, '#fff') + star(84, -160, 6, '#fff') + '</g>').join('')
  };

  // ---------- small creatures (also the pets), about 100 wide and 110 tall ----------
  const CRIT = {
    frog: () => E(0, -36, 48, 38, '#6db84f') + C(-26, -76, 19, '#6db84f') + C(26, -76, 19, '#6db84f') + C(-26, -78, 12, '#fff') + C(26, -78, 12, '#fff') + `<g class="blink">${C(-24, -77, 7, INK) + C(24, -77, 7, INK)}</g>` + E(0, -18, 28, 17, '#cfe69a') + L('M-28 -46Q0 -20 28 -46', INK, 4) + E(-34, -4, 18, 7, '#559b3d') + E(34, -4, 18, 7, '#559b3d'),
    chick: () => L('M-12 -6V2M12 -6V2', '#e2802a', 6) + C(0, -44, 42, '#fcd34a') + P('M-8 -84Q-14 -104 -2 -100Q2 -112 8 -86Z', '#fcd34a') + P('M-40 -50Q-60 -34 -36 -24Z', '#f0b92e') + P('M40 -50Q60 -34 36 -24Z', '#f0b92e') + eyes(0, -54, 16, 6) + P('M-10 -44L0 -30L10 -44Q0 -50 -10 -44Z', '#ee7b30') + cheeks(0, -40, 26, '#f2788c', 7),
    mouse: () => C(-34, -78, 23, '#a99bb0') + C(34, -78, 23, '#a99bb0') + C(-34, -78, 13, '#f4a9b8') + C(34, -78, 13, '#f4a9b8') + E(0, -40, 42, 42, '#b9acc0') + E(0, -20, 24, 20, CREAM) + eyes(0, -52, 16, 6) + C(0, -40, 6, ROSE) + L('M-14 -38L-38 -42M-14 -33L-36 -28M14 -38L38 -42M14 -33L36 -28', '#7f7187', 2.5) + smile(0, -31, 8, INK, 3),
    kitten: () => P('M-42 -64L-38 -106L-10 -84ZM42 -64L38 -106L10 -84Z', '#f29a3f') + P('M-34 -76L-32 -94L-18 -84ZM34 -76L32 -94L18 -84Z', '#f9c3b1') + E(0, -44, 46, 44, '#f29a3f') + L('M-8 -86V-72M0 -88V-70M8 -86V-72', '#c96f22', 4) + E(0, -22, 26, 22, CREAM) + eyes(0, -52, 18, 6.5) + P('M-6 -42H6L0 -35Z', ROSE) + L('M0 -35Q-6 -27 -12 -33M0 -35Q6 -27 12 -33', INK, 3) + L('M-20 -36L-46 -40M20 -36L46 -40M-20 -31L-44 -26M20 -31L44 -26', '#fff', 2.5),
    hedgehog: () => P('M-56 -6L-64 -24L-52 -32L-62 -52L-44 -56L-46 -78L-26 -76L-20 -98L-2 -86L14 -100L22 -78L42 -82L42 -60L58 -54L50 -36L62 -22L54 -6Z', '#6a4637') + E(0, -30, 38, 32, '#f0cda4') + eyes(0, -40, 15, 6) + C(0, -27, 7, INK) + smile(0, -18, 8, INK, 3) + cheeks(0, -26, 24, '#f2788c', 7),
    ladybird: () => L('M-14 -82Q-18 -102 -30 -100M14 -82Q18 -102 30 -100', INK, 4) + C(-31, -100, 5, INK) + C(31, -100, 5, INK) + C(0, -66, 26, INK) + E(0, -32, 46, 36, '#e0373f') + L('M0 -66V2', INK, 4) + [[-24, -44], [24, -44], [-22, -18], [22, -18]].map(([x, y]) => C(x, y, 8, INK)).join('') + `<g class="blink">${C(-10, -70, 8, '#fff') + C(10, -70, 8, '#fff') + C(-9, -69, 4, INK) + C(11, -69, 4, INK)}</g>` + L('M-8 -56Q0 -50 8 -56', '#fff', 3)
  };
  const PET = {
    kitten: CRIT.kitten,
    chick: CRIT.chick,
    snail: () => P('M-52 0Q-58 -14 -40 -16H34Q40 -34 42 -56Q60 -66 66 -50Q66 0 40 0Z', '#e9b98a') + C(-6, -42, 38, '#8a5bc4') + L('M-6 -42a8 8 0 1 1 -12 -8a20 20 0 1 1 30 24a28 28 0 0 1 -38 -2', '#cdb2ee', 7) + L('M46 -58L42 -80M58 -58L64 -78', '#e9b98a', 5) + C(42, -82, 6, INK) + C(64, -80, 6, INK) + smile(56, -40, 6, INK, 3) + T(-6, 266, 1, 0, '') + `<g transform="translate(-6 148) scale(.62)">${HEAD.crown()}</g>`,
    baby: () => P('M24 -14C60 -10 66 -34 60 -50C48 -36 40 -40 24 -40Z', '#1f9e94') + P('M-26 -52L-62 -80L-52 -36ZM26 -52L62 -80L52 -36Z', '#f7a72c') + E(0, -28, 32, 30, '#1f9e94') + E(0, -22, 19, 22, '#bfe8d4') + C(0, -74, 33, '#25aea3') + P('M-20 -98L-14 -120L-6 -102ZM20 -98L14 -120L6 -102Z', GOLD) + eyes(0, -78, 14, 6.5) + smile(0, -64, 9, INK, 3) + cheeks(0, -66, 23, '#f2788c', 6) + E(-16, 0, 13, 7, '#17857d') + E(16, 0, 13, 7, '#17857d'),
    frog: () => CRIT.frog() + `<g transform="translate(0 182) scale(.7)">${HEAD.crown()}</g>`
  };

  function head(o) {
    const s = SKINS[o.skin], h = HAIRS[o.hairc], c = COLORS[o.color];
    return E(-60, -296, 9, 12, dk(s, .06)) + E(60, -296, 9, 12, dk(s, .06)) + C(-61, -280, 4, GOLD) + C(61, -280, 4, GOLD) + P('M-60 -306C-60 -378 60 -378 60 -306C60 -262 32 -240 0 -240C-32 -240 -60 -262 -60 -306Z', s)
      + eyes(0, -297, 25, 7.5) + L('M-34 -316Q-26 -322 -17 -317M34 -316Q26 -322 17 -317', dk(h, .1), 4) + E(0, -281, 4, 3, dk(s, .22)) + P('M-14 -272Q0 -252 14 -272Q0 -266 -14 -272Z', '#a5263f') + cheeks(0, -274, 38)
      + hairFront[o.hair](h) + (HEAD[o.head] ? HEAD[o.head]() : '');
  }
  const face = o => hairBack[o.hair](HAIRS[o.hairc]) + head({ ...o, head: '' });
  function princess(o, cls = '') {
    const s = SKINS[o.skin], h = HAIRS[o.hairc], c = COLORS[o.color], leg = o.dress === 'dino' ? '#5fae57' : s;
    const col = o.dress === 'dino' ? '#5fae57' : c;
    const sleeve = o.dress === 'dino' ? '#5fae57' : o.dress === 'knight' ? '#cfd7e1' : s;
    const arm = (k, extra) => `<g class="${k < 0 ? 'armL' : 'armR'}">${L(`M${k * 42} -222Q${k * 74} -206 ${k * 84} -168`, sleeve, 17)}${C(k * 85, -164, 11, s)}${extra}</g>`;
    const held = HOLD[o.hold] ? `<g transform="translate(88 -166) rotate(12)">${HOLD[o.hold]()}</g>` : '';
    const pet = PET[o.pet] ? G(-128, -4, .82, PET[o.pet](), 'bob slow') : '';
    return `<g class="princess ${cls}">` + shadow(110, -4) + `<g class="pbody">` + (BACK[o.back] ? `<g class="wings">${BACK[o.back]()}</g>` : '') + hairBack[o.hair](h)
      + [-20, 20].map(x => R(x - 9, -140, 18, 126, 9, leg) + P(`M${x - 13} -20h26q6 16 -2 18h-22q-8 -2 -2 -18Z`, o.dress === 'knight' ? '#98a5b6' : dk(c, .3))).join('')
      + R(-12, -258, 24, 34, 10, dk(s, .1)) + arm(-1, '') + DRESS[o.dress](col) + arm(1, held)
      + `<g class="phead">${head(o)}</g></g>` + pet + '</g>';
  }

  // ---------- the five friends ----------
  const FRIEND = {
    bunny: () => shadow(62) + [-1, 1].map(k => T(k * 20, -176, 1, k * 9, E(0, -48, 17, 54, '#f8e7d8') + E(0, -44, 8, 38, '#f4a0ae'))).join('') + E(-24, -5, 26, 11, '#ecd4c2') + E(24, -5, 26, 11, '#ecd4c2') + E(0, -58, 47, 56, '#f8e7d8') + P('M-45 -72Q0 -52 45 -72L47 -34Q0 -14 -47 -34Z', '#4c8fdc') + C(0, -46, 5, GOLD) + C(0, -30, 5, GOLD) + E(-42, -70, 12, 24, '#f8e7d8', 'transform="rotate(24 -42 -70)"') + E(42, -70, 12, 24, '#f8e7d8', 'transform="rotate(-24 42 -70)"') + E(0, -140, 48, 44, '#fdf0e4') + eyes(0, -146, 20) + P('M-7 -134H7L0 -126Z', ROSE) + L('M0 -126Q-7 -118 -13 -124M0 -126Q7 -118 13 -124', INK, 3) + R(-6, -119, 12, 11, 3, '#fff') + cheeks(0, -130, 33),
    dragon: () => shadow(88) + P('M46 -20C120 -10 140 -58 126 -96L112 -76C108 -48 70 -48 46 -60Z', '#1f9e94') + P('M126 -96L108 -120L146 -118Z', '#f7a72c') + [-1, 1].map(k => `<g transform="scale(${k} 1)">` + P('M44 -118L118 -168Q126 -128 112 -98Q96 -112 84 -94Q68 -104 44 -96Z', '#f7a72c') + '</g>').join('') + E(0, -74, 64, 74, '#1f9e94') + E(0, -62, 40, 56, '#c5ead6') + [-88, -64, -40].map(y => L(`M-28 ${y}Q0 ${y + 10} 28 ${y}`, '#97d3bb', 5)).join('') + E(-34, -4, 29, 13, '#17857d') + E(34, -4, 29, 13, '#17857d') + E(-58, -84, 13, 27, '#17857d', 'transform="rotate(26 -58 -84)"') + E(58, -84, 13, 27, '#17857d', 'transform="rotate(-26 58 -84)"') + P('M-34 -204L-30 -238L-12 -210ZM34 -204L30 -238L12 -210Z', GOLD) + E(0, -172, 58, 48, '#25aea3') + E(0, -152, 45, 27, '#5cc7b8') + C(-14, -162, 4, '#14756e') + C(14, -162, 4, '#14756e') + eyes(0, -186, 26, 8) + smile(0, -148, 20) + P('M-14 -140L-9 -129L-4 -138ZM14 -140L9 -129L4 -138Z', '#fff') + cheeks(0, -160, 44),
    giraffe: o => { const y = '#f8c14b', b = '#c4752f'; return shadow(96) + [-56, -22, 26, 60].map((x, i) => R(x - 10, -150, 20, 148, 9, i % 3 ? dk(y, .08) : y) + R(x - 11, -14, 22, 14, 5, b)).join('') + E(0, -180, 82, 54, y) + P('M12 -190C18 -260 20 -380 20 -500H76C76 -380 78 -260 74 -170Z', y) + [[-40, -196, 17], [-8, -168, 15], [-50, -160, 11], [28, -186, 14], [62, -192, 10]].map(([x, yy, r]) => E(x, yy, r, r * .84, b)).join('') + [[36, -250, 11], [60, -286, 10], [36, -322, 11], [60, -362, 10], [36, -400, 11], [60, -440, 10]].map(([x, yy, r]) => E(x, yy, r, r * 1.1, b)).join('') + L('M20 -490Q8 -350 10 -230', b, 11) + L('M-80 -190Q-104 -160 -94 -120', y, 8) + C(-94, -114, 11, b) + (o.beads || '') + L('M34 -556L30 -590M64 -556L68 -590', y, 9) + C(30, -594, 10, b) + C(68, -594, 10, b) + E(4, -544, 20, 11, y, 'transform="rotate(20 4 -544)"') + E(94, -544, 20, 11, y, 'transform="rotate(-20 94 -544)"') + E(49, -524, 44, 46, y) + E(49, -492, 38, 28, '#fbe0a6') + eyes(49, -532, 21, 7.5) + C(38, -500, 4, b) + C(60, -500, 4, b) + smile(49, -487, 14) + cheeks(49, -504, 34); },
    unicorn: () => shadow(92) + L('M-72 -118Q-122 -118 -112 -46', ROSE, 18) + L('M-72 -108Q-104 -96 -98 -40', GOLD, 14) + L('M-68 -102Q-88 -80 -84 -44', SEA, 11) + [-52, -26, 36, 60].map((x, i) => R(x - 10, -88, 20, 86, 9, i % 2 ? '#fff8f2' : '#ecdde2') + R(x - 11, -13, 22, 13, 5, GOLD)).join('') + E(4, -104, 80, 44, '#fff8f2') + P('M34 -124L52 -206L98 -196L78 -88Z', '#fff8f2') + L('M56 -216Q26 -196 32 -140', ROSE, 18) + L('M66 -222Q44 -190 48 -136', GOLD, 12) + L('M74 -222Q58 -190 62 -150', SEA, 9) + P('M58 -226L52 -256L78 -236Z', '#fff8f2') + E(86, -202, 40, 31, '#fff8f2') + E(112, -190, 23, 20, '#fbd9dc') + P('M84 -230L104 -288L102 -226Z', GOLD) + L('M89 -240L103 -246M94 -256L103 -260', '#e2932a', 4) + `<g class="blink">${E(88, -208, 7.5, 9.5, INK) + C(90, -212, 3, '#fff')}</g>` + C(120, -194, 3.5, '#c4697c') + L('M100 -178Q110 -172 120 -180', INK, 4) + C(80, -190, 9, '#f2788c', 'opacity=".5"') + L('M66 -230Q80 -240 92 -226', ROSE, 13),
    bear: () => shadow(86) + C(-40, -190, 21, '#8a5433') + C(40, -190, 21, '#8a5433') + C(-40, -190, 11, '#d99b6c') + C(40, -190, 11, '#d99b6c') + E(0, -68, 68, 72, '#8a5433') + E(0, -60, 42, 50, '#d9a877') + E(-40, -8, 30, 18, '#7a4729') + E(40, -8, 30, 18, '#7a4729') + E(-62, -84, 17, 36, '#7a4729', 'transform="rotate(24 -62 -84)"') + E(62, -84, 17, 36, '#7a4729', 'transform="rotate(-24 62 -84)"') + E(0, -156, 60, 52, '#9b6240') + E(0, -138, 31, 24, '#ecc79b') + E(0, -150, 11, 8, INK) + L('M0 -143V-134M-12 -132Q0 -122 12 -132', INK, 4) + eyes(0, -166, 26) + cheeks(0, -142, 43) + P('M-22 -104Q0 -92 22 -104L26 -88L0 -94L-26 -88Z', ROSE) + C(0, -98, 7, dk(ROSE))
  };
  const HATAT = { bunny: [0, -180, .8, 0], dragon: [0, -216, .95, 0], giraffe: [49, -566, .85, 0], unicorn: [70, -232, .7, -16], bear: [0, -204, 1, 0] };
  const friend = (n, o = {}) => FRIEND[n](o) + (o.hat ? hat(...HATAT[n]) : '');

  // ---------- pieces used in the puzzles ----------
  const CAKES = {
    berry: { c: '#f27a9c', w: 'pink' }, choc: { c: '#84492f', w: 'chocolate' }, mint: { c: '#6cc6a4', w: 'green' }, lemon: { c: '#fbd052', w: 'yellow' }, blue: { c: '#6d85da', w: 'blue' }
  };
  function layer(k, w) {           // one cake layer, 58 tall, standing on y=0
    const c = CAKES[k].c, a = -w / 2, n = Math.round(w / 34), q = w / n; let s = R(a, -58, w, 58, 13, c) + P(`M${a + 13} 0H${w / 2 - 13}Q${w / 2} 0 ${w / 2} -13V-20Q0 -2 ${a} -20V-13Q${a} 0 ${a + 13} 0Z`, dk(c, .14));
    if (k === 'choc') { let d = `M${a} -45Q${a} -58 ${a + 13} -58H${w / 2 - 13}Q${w / 2} -58 ${w / 2} -45`; for (let i = n; i > 0; i--) d += `V${i % 2 ? -26 : -36}Q${a + (i - .5) * q} ${i % 2 ? -14 : -24} ${a + (i - 1) * q} ${i % 2 ? -26 : -36}`; s += P(d + 'Z', CREAM); }
    for (let i = 0; i < n; i++) { const x = a + (i + .5) * q; if (k === 'berry') s += C(x, i % 2 ? -38 : -26, 7, '#fff3dc'); if (k === 'mint') s += R(x - 5, -52, 10, 42, 5, '#e6f8d8'); if (k === 'lemon') s += heart(x, -32, 9, ROSE); }
    if (k === 'blue') { let d = `M${a + 8} -26`; for (let i = 0; i < n * 2 - 1; i++) d += `L${a + 8 + (i + 1) * (w - 16) / (n * 2 - 1)} ${i % 2 ? -26 : -42}`; s += L(d, CREAM, 7); }
    return s;
  }
  const TOPS = {
    cherry: () => L('M0 -36Q6 -62 26 -66', '#5fa84a', 5) + C(0, -20, 22, '#d92b45') + C(-7, -28, 6, '#fff', 'opacity=".6"'),
    star: () => star(0, -32, 30, GOLD), heart: () => heart(0, -28, 30, ROSE), flower: () => flower(0, -30, 34, '#8a5bc4'),
    crown: () => `<g transform="translate(0 344) ">${HEAD.crown()}</g>`
  };
  const candle = (x, lit) => R(x - 7, -48, 14, 48, 4, '#4c8fdc') + L(`M${x - 5} -14L${x + 5} -22M${x - 5} -30L${x + 5} -38`, '#fff', 4) + (lit ? `<g class="flame">${P(`M${x} -84Q${x + 14} -62 ${x} -52Q${x - 14} -62 ${x} -84Z`, '#f7852c') + P(`M${x} -72Q${x + 7} -60 ${x} -54Q${x - 7} -60 ${x} -72Z`, '#ffe07a')}</g>` : L(`M${x} -48V-55`, INK, 3));
  const candles = (n, lit, gap = 30) => Array.from({ length: n }, (_, i) => candle((i - (n - 1) / 2) * gap, lit)).join('');
  function cake(k, lit) {          // {layers, top, candles}, on a stand whose plate is at y=0
    const w = i => 230 - i * 26; let s = '', y = 0;
    (k.layers || []).forEach((l, i) => { s += `<g transform="translate(0 ${y})">${layer(l, w(i))}</g>`; y -= 56; });
    if (k.candles) s += `<g transform="translate(0 ${y + 3})">${candles(k.candles, lit, k.candles > 3 ? 27 : 34)}</g>`;
    if (k.top) s += `<g transform="translate(0 ${y + (k.candles ? 46 : 2)}) scale(${k.candles ? .82 : 1})">${TOPS[k.top]()}</g>`;
    return s;
  }
  const stand = () => P('M-22 8L-14 50Q-50 54 -56 66H56Q50 54 14 50L22 8Z', '#e9d2b4') + E(0, 6, 140, 15, CREAM) + E(0, 10, 140, 13, '#e9d2b4') + E(0, 3, 140, 13, CREAM);

  const BEADS = {
    round: () => C(0, 0, 30, ROSE) + C(-9, -10, 7, '#fff', 'opacity=".6"'),
    star: () => star(0, 2, 31, GOLD), gem: () => P('M-30 -8L-16 -27H16L30 -8L0 31Z', '#24b0a5') + P('M-30 -8H30L0 31Z', '#178a81') + P('M-11 -8L0 -27L11 -8L0 31Z', '#7fdccf'),
    heart: () => heart(0, 1, 32, '#8a5bc4'), flower: () => flower(0, 0, 34, '#4c8fdc', CREAM),
    leaf: () => P('M0 -32C30 -20 30 20 0 32C-30 20 -30 -20 0 -32Z', '#7cb342') + L('M0 -18V20', '#558b2f', 4)
  };

  // stained-glass pictures: named pieces in a 460 square centred on 0,0
  const tri = (w, h) => `M${-w / 2} ${h / 2}L0 ${-h / 2}L${w / 2} ${h / 2}Z`, rec = (w, h) => `M${-w / 2} ${-h / 2}H${w / 2}V${h / 2}H${-w / 2}Z`, cir = r => `M${-r} 0A${r} ${r} 0 1 1 ${r} 0A${r} ${r} 0 1 1 ${-r} 0Z`;
  const HRT = 'M0 60C-104 -8 -62 -76 -20 -58C-8 -53 0 -40 0 -32C0 -40 8 -53 20 -58C62 -76 104 -8 0 60Z';
  const GLASS = [
    { w: 'an ice cream', p: [[tri(150, 190), '#e9a04a', 0, 125, 'cone', 180], [cir(80), '#f58aa8', 0, -45, 'big'], [cir(28), '#d92b45', 0, -158, 'small']] },
    { w: 'a house', p: [[rec(200, 170), '#f7b52c', -20, 115, 'box'], [tri(260, 130), '#e4406f', -20, -42, 'roof'], [cir(44), '#ffe07a', 150, -150, 'sun']] },
    { w: 'a boat', p: [['M-150 -50H150Q130 50 60 50H-60Q-130 50 -150 -50Z', '#c4562f', 0, 140, 'hull'], ['M-60 100L60 100L60 -120Z', '#f7f0e0', -68, -30, 'sail'], ['M50 80L-50 80L-50 -80Z', '#4cb8ac', 64, -8, 'jib'], [cir(38), '#ffd45e', 160, -165, 'sun']] },
    { w: 'a fish', p: [['M-130 0Q0 -130 130 0Q0 130 -130 0Z', '#f58a3c', -30, 20, 'body'], ['M-60 0L50 -85V85Z', '#e4406f', 146, 20, 'tail'], [cir(34), '#bfeaf5', -160, -110, 'big'], [cir(20), '#e8f8fc', -112, -172, 'small']] },
    { w: 'a butterfly', p: [['M-20 60C-150 40 -130 -110 -50 -100C0 -94 10 0 -20 60Z', '#f7a72c', -46, -58, 'wingL'], ['M20 60C150 40 130 -110 50 -100C0 -94 -10 0 20 60Z', '#f7a72c', 46, -58, 'wingR'], ['M50 -60C-90 -50 -80 70 -10 66C40 60 50 0 50 -60Z', '#e4406f', -74, 82, 'lowL'], ['M-50 -60C90 -50 80 70 10 66C-40 60 -50 0 -50 -60Z', '#e4406f', 74, 82, 'lowR'], ['M0 -105Q22 -100 18 0Q16 105 0 110Q-16 105 -18 0Q-22 -100 0 -105Z', '#5c3a80', 0, 14, 'body']] },
    { w: 'a rocket', p: [['M-60 60Q-60 -60 0 -110Q60 -60 60 60Z', '#f7f0e0', 0, -95, 'nose'], [rec(120, 110), '#4c8fdc', 0, 26, 'box'], ['M35 -60V60H-45Q-40 -20 35 -60Z', '#e4406f', -100, 52, 'finL'], ['M-35 -60V60H45Q40 -20 -35 -60Z', '#e4406f', 100, 52, 'finR'], ['M-45 -45H45Q30 30 0 70Q-30 30 -45 -45Z', '#f7a72c', 0, 132, 'fire'], [starD(38), '#ffe07a', -158, -150, 'star']] },
    { w: 'a castle', p: [[rec(80, 190), '#f3c6a5', -140, 90, 'tower'], [rec(80, 190), '#f3c6a5', 140, 90, 'tower'], [tri(120, 100), '#e4406f', -140, -60, 'roof'], [tri(120, 100), '#e4406f', 140, -60, 'roof'], ['M-95 80V-70H-55V-40H-20V-70H20V-40H55V-70H95V80H40V20Q0 -30 -40 20V80Z', '#e9a04a', 0, 105, 'wall'], [HRT, '#f58aa8', 0, -110, 'heart']] },
    { w: 'a tulip', p: [['M40 90C-70 80 -70 -30 -50 -80C10 -50 40 0 40 90Z', '#e4406f', -50, -75, 'petL'], ['M-40 90C70 80 70 -30 50 -80C-10 -50 -40 0 -40 90Z', '#e4406f', 50, -75, 'petR'], ['M0 -95C42 -50 42 40 0 85C-42 40 -42 -50 0 -95Z', '#f7a72c', 0, -92, 'mid'], [rec(26, 190), '#3f9a5a', 0, 122, 'stem'], ['M70 60C-20 70 -70 10 -80 -60C0 -50 60 -10 70 60Z', '#7cc05f', -92, 130, 'leafL'], ['M-70 60C20 70 70 10 80 -60C0 -50 -60 -10 -70 60Z', '#7cc05f', 92, 130, 'leafR']] }
  ];
  const glassPiece = (p, tint) => `<path d="${p[0]}" transform="rotate(${p[5] || 0})" fill="${tint || p[1]}" stroke="#2f2140" stroke-width="7" stroke-linejoin="round"/>` + (tint ? '' : `<path d="${p[0]}" transform="rotate(${p[5] || 0}) scale(.72)" fill="#fff" opacity=".16"/>`);
  function windowBack(lit) {       // the leaded background panes
    const a = lit ? ['#5aa9d8', '#7cc0e4', '#4a98cc', '#8accea'] : ['#33527f', '#3b5d8d', '#2c4972', '#41659a']; let s = '';
    const pts = [[-230, -230], [0, -230], [230, -230], [230, 0], [230, 230], [0, 230], [-230, 230], [-230, 0]];
    pts.forEach((p, i) => { const q = pts[(i + 1) % 8]; s += P(`M0 0L${p}L${q}Z`, a[i % 4], 'stroke="#2f2140" stroke-width="5"'); });
    return s;
  }
  const windowPic = i => windowBack(true) + GLASS[i].p.map(p => `<g transform="translate(${p[2]} ${p[3]})">${glassPiece(p)}</g>`).join('') + `<rect x="-230" y="-230" width="460" height="460" rx="24" fill="none" stroke="#2f2140" stroke-width="16"/>`;

  // ---------- scenery ----------
  const SKY = (a, b, y0 = -900, y1 = 620) => { const id = 'g' + (a + b).replace(/#/g, ''); return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect x="-1400" y="${y0}" width="4000" height="${y1 - y0}" fill="url(#${id})"/>`; };
  const cloud = (x, y, s, o = 1) => G(x, y, s, `<g opacity="${o}">` + C(-50, 0, 34, '#fff') + C(-10, -20, 46, '#fff') + C(40, -4, 38, '#fff') + R(-84, -4, 162, 38, 19, '#fff') + '</g>', 'drift');
  const hill = (y, h, f, ph = 0) => { let d = `M-1400 1900V${y}`; for (let i = 0; i < 8; i++) d += `Q${-1150 + i * 500 + ph} ${y - h * (i % 2 ? 1 : -.4)} ${-900 + i * 500 + ph} ${y}`; return P(d + 'V1900Z', f); };
  const tree = (x, y, s, f = '#3f9a5a') => G(x, y, s, R(-9, -70, 18, 70, 6, '#8a5433') + C(-30, -92, 36, dk(f, .1)) + C(30, -96, 38, dk(f, .06)) + C(0, -126, 46, f) + C(-14, -140, 12, lt(f, .2)), '');
  const bush = (x, y, s, f = '#3f9a5a', fl = '#f58aa8') => G(x, y, s, C(-54, -34, 38, dk(f, .1)) + C(54, -34, 38, dk(f, .1)) + C(0, -54, 54, f) + R(-90, -36, 180, 38, 18, f) + flower(-46, -36, 13, fl) + flower(12, -66, 14, fl) + flower(50, -28, 12, fl), '');
  const tower = (x, y, w, h, roof, win = 1) => R(x - w / 2, y - h, w, h, 4, '#fdeed6') + R(x + w * .16, y - h, w * .34, h, 4, '#efd6b8') + R(x - w / 2 - 7, y - h - 6, w + 14, 20, 6, '#e3c09c') + P(`M${x - w / 2 - 15} ${y - h}L${x} ${y - h - w * 1.35}L${x + w / 2 + 15} ${y - h}Z`, roof) + P(`M${x} ${y - h - w * 1.35}L${x + w / 2 + 15} ${y - h}H${x + w * .14}Z`, dk(roof, .16)) + L(`M${x} ${y - h - w * 1.35}V${y - h - w * 1.35 - 34}`, '#8a5433', 5) + `<g class="flag">${P(`M${x + 2} ${y - h - w * 1.35 - 34}L${x + 42} ${y - h - w * 1.35 - 22}L${x + 2} ${y - h - w * 1.35 - 8}Z`, GOLD)}</g>` + (win ? P(`M${x - 13} ${y - h + 88}V${y - h + 56}a13 13 0 0 1 26 0V${y - h + 88}Z`, '#7a4a78') : '');
  const castle = () => tower(410, 540, 88, 300, ROSE) + tower(790, 540, 88, 300, ROSE) + tower(505, 540, 78, 350, SEA) + tower(695, 540, 78, 350, SEA) + tower(600, 540, 118, 400, ROSE, 0) + C(600, 226, 30, '#7a4a78') + star(600, 227, 19, GOLD) + R(420, 372, 360, 186, 4, '#fdeed6') + [...Array(9)].map((_, i) => R(420 + i * 42, 350, 25, 30, 4, '#fdeed6')).join('') + R(420, 388, 360, 12, 0, '#efd6b8') + [466, 734].map(x => P(`M${x - 17} 478V440a17 17 0 0 1 34 0V478Z`, '#7a4a78') + R(x - 24, 476, 48, 9, 4, '#e3c09c') + flower(x - 12, 474, 9, '#f58aa8') + flower(x + 10, 474, 9, ROSE)).join('');
  const lights = (y, sag = 60) => { let s = ''; for (let k = -2; k < 4; k++) { const x = k * 400; s += L(`M${x} ${y}Q${x + 200} ${y + sag * 2} ${x + 400} ${y}`, '#8f76b0', 4); for (let i = 1; i < 6; i++) { const t = i / 6, yy = y + sag * 4 * t * (1 - t); s += `<g class="twinkle" style="animation-delay:${(i * .37 + k * .2).toFixed(2)}s">` + C(x + 400 * t, yy + 12, 11, ['#ffd45e', '#f58aa8', '#7fdccf'][(i + k + 6) % 3]) + '</g>'; } } return s; };
  const gift = (c = ROSE) => shadow(130, 4) + R(-100, -130, 200, 134, 14, c) + R(-20, -130, 40, 134, 0, GOLD) + `<g class="lid">` + R(-114, -168, 228, 50, 14, lt(c, .12)) + R(-22, -168, 44, 50, 0, lt(GOLD, .25)) + P('M0 -168C-90 -170 -80 -250 -34 -230C-10 -220 0 -190 0 -168C0 -190 10 -220 34 -230C80 -250 90 -170 0 -168Z', GOLD) + C(0, -174, 15, '#e2932a') + '</g>';
  const hand = () => P('M-14 6C-22 -2 -8 -16 0 -6L0 -6L0 40C8 34 14 36 16 40C24 34 32 38 33 43C42 40 48 46 47 54C48 84 40 104 14 104C-8 104 -18 86 -34 66C-40 56 -26 48 -14 60Z', '#fff', `stroke="${INK}" stroke-width="6" stroke-linejoin="round"`);
  const bubble = (w, h, tx, ty) => P(`M${tx > 0 ? w / 2 - 70 : -w / 2 + 34} ${h / 2 - 8}L${tx} ${ty}L${tx > 0 ? w / 2 - 30 : -w / 2 + 74} ${h / 2 - 8}Z`, '#fffaf0') + R(-w / 2, -h / 2, w, h, 34, '#fffaf0');

  return { INK, CREAM, GOLD, ROSE, SEA, mix, dk, lt, P, L, C, E, R, G, T, star, heart, flower, hat, SKINS, HAIRS, COLORS, hairBack, DRESS, HEAD, HOLD, BACK, PET, CRIT, face, princess, friend, CAKES, layer, TOPS, candles, cake, stand, BEADS, GLASS, glassPiece, windowBack, windowPic, SKY, cloud, hill, tree, bush, tower, castle, lights, gift, hand, bubble, shadow };
})();
