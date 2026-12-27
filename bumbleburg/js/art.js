// Bumbleburg artwork. Every building is drawn in code, so there are no image files to download.
// A sprite is drawn once in daylight and once at night, then reused.
'use strict';
const HW = 32, HH = 16;                       // half width and half height of one ground tile
const P = (u, v, z = 0) => [(u - v) * HW, (u + v) * HH - z];

function mulberry(a) {                         // small seeded random generator
  return () => {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

const Art = (() => {
  let c = null, lights = null, rnd = Math.random;
  const INK = '#2b2f55';

  function shade(hex, f) {                     // f<0 darker, f>0 lighter
    const n = parseInt(hex.slice(1), 16), t = f < 0 ? 0 : 255, p = Math.abs(f);
    const m = v => Math.round((t - v) * p + v);
    return `rgb(${m(n >> 16)},${m(n >> 8 & 255)},${m(n & 255)})`;
  }
  function poly(pts, fill, stroke, lw = 1) {
    c.beginPath();
    pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); }
  }
  const flat = (u0, v0, u1, v1, z, fill, stroke, lw) =>
    poly([P(u0, v0, z), P(u1, v0, z), P(u1, v1, z), P(u0, v1, z)], fill, stroke, lw);
  const wallL = (u0, u1, v, z0, z1, fill) => poly([P(u0, v, z0), P(u1, v, z0), P(u1, v, z1), P(u0, v, z1)], fill);
  const wallR = (v0, v1, u, z0, z1, fill) => poly([P(u, v0, z0), P(u, v1, z0), P(u, v1, z1), P(u, v0, z1)], fill);

  function shadow(u0, v0, u1, v1, h) {
    const d = Math.min(.38, h / 130);
    poly([P(u0, v0), P(u0 + d, v0 - d), P(u1 + d, v0 - d), P(u1 + d, v1 - d), P(u1, v1)], 'rgba(30,45,70,.17)');
  }
  function box(u0, v0, u1, v1, z0, z1, col, top) {
    wallL(u0, u1, v1, z0, z1, shade(col, -.06));
    wallR(v0, v1, u1, z0, z1, shade(col, -.24));
    flat(u0, v0, u1, v1, z1, top || shade(col, .22));
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = .8;   // light edge along the roof line
    c.beginPath(); c.moveTo(...P(u0, v1, z1)); c.lineTo(...P(u1, v1, z1)); c.lineTo(...P(u1, v0, z1)); c.stroke();
  }
  // windows on the left face (constant v) or the right face (constant u)
  function winL(u0, u1, v, z0, z1, cols, rows, col = '#bfe6f5', gap = .28) {
    const du = (u1 - u0) / cols, dz = (z1 - z0) / rows;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const a = u0 + du * (i + gap / 2), b = u0 + du * (i + 1 - gap / 2), p = z0 + dz * (j + gap / 2), q = z0 + dz * (j + 1 - gap / 2);
      const pts = [P(a, v, p), P(b, v, p), P(b, v, q), P(a, v, q)];
      poly(pts, col); if (rnd() < .72) lights.push(pts);
    }
  }
  function winR(v0, v1, u, z0, z1, cols, rows, col = '#8fc4dd', gap = .28) {
    const dv = (v1 - v0) / cols, dz = (z1 - z0) / rows;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const a = v0 + dv * (i + gap / 2), b = v0 + dv * (i + 1 - gap / 2), p = z0 + dz * (j + gap / 2), q = z0 + dz * (j + 1 - gap / 2);
      const pts = [P(u, a, p), P(u, b, p), P(u, b, q), P(u, a, q)];
      poly(pts, col); if (rnd() < .72) lights.push(pts);
    }
  }
  function gable(u0, v0, u1, v1, z, h, col, wall) {              // ridge runs along u
    const vm = (v0 + v1) / 2, o = .05;
    poly([P(u1, v0, z), P(u1, v1, z), P(u1, vm, z + h)], shade(wall, -.24));
    poly([P(u0 - o, v0 - o, z - 2), P(u1 + o, v0 - o, z - 2), P(u1 + o, vm, z + h), P(u0 - o, vm, z + h)], shade(col, -.25));
    poly([P(u0 - o, v1 + o, z - 2), P(u1 + o, v1 + o, z - 2), P(u1 + o, vm, z + h), P(u0 - o, vm, z + h)], col);
    poly([P(u0 - o, vm, z + h), P(u1 + o, vm, z + h), P(u1 + o, vm + .06, z + h - 2), P(u0 - o, vm + .06, z + h - 2)], shade(col, .3));
  }
  function hip(u0, v0, u1, v1, z, h, col) {
    const o = .05, m = P((u0 + u1) / 2, (v0 + v1) / 2, z + h);
    u0 -= o; v0 -= o; u1 += o; v1 += o;
    poly([P(u0, v0, z), P(u1, v0, z), m], shade(col, -.1));
    poly([P(u0, v0, z), P(u0, v1, z), m], shade(col, .1));
    poly([P(u0, v1, z), P(u1, v1, z), m], col);
    poly([P(u1, v0, z), P(u1, v1, z), m], shade(col, -.26));
  }
  function cyl(u, v, r, z0, z1, col, topCol, r2 = r) {           // upright cylinder or tapered tower
    const [x, y0] = P(u, v, z0), y1 = P(u, v, z1)[1], a = r * HW * 1.4, b = r2 * HW * 1.4;
    const g = c.createLinearGradient(x - a, 0, x + a, 0);
    g.addColorStop(0, shade(col, .12)); g.addColorStop(.45, col); g.addColorStop(1, shade(col, -.32));
    c.fillStyle = g; c.beginPath();
    c.moveTo(x - b, y1); c.lineTo(x - a, y0); c.ellipse(x, y0, a, a / 2, 0, Math.PI, 0, true); c.lineTo(x + b, y1); c.closePath(); c.fill();
    c.fillStyle = topCol || shade(col, .25); c.beginPath(); c.ellipse(x, y1, b, b / 2, 0, 0, 7); c.fill();
  }
  function cone(u, v, r, z0, h, col) {
    const [x, y] = P(u, v, z0), a = r * HW * 1.4;
    const g = c.createLinearGradient(x - a, 0, x + a, 0);
    g.addColorStop(0, shade(col, .2)); g.addColorStop(.5, col); g.addColorStop(1, shade(col, -.35));
    c.fillStyle = g; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x - a, y); c.ellipse(x, y, a, a / 2, 0, Math.PI, 0, true); c.closePath(); c.fill();
  }
  function dome(u, v, r, z, col, k = 1) {
    const [x, y] = P(u, v, z), a = r * HW * 1.4;
    const g = c.createRadialGradient(x - a * .4, y - a * .6 * k, a * .1, x, y - a * .3, a * 1.3);
    g.addColorStop(0, shade(col, .55)); g.addColorStop(.5, col); g.addColorStop(1, shade(col, -.35));
    c.fillStyle = g; c.beginPath(); c.ellipse(x, y, a, a * k, 0, Math.PI, 0); c.ellipse(x, y, a, a / 2, 0, 0, Math.PI); c.fill();
  }
  function blob(x, y, r, col) {
    const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .15, x, y, r);
    g.addColorStop(0, shade(col, .3)); g.addColorStop(.65, col); g.addColorStop(1, shade(col, -.2));
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  }
  function tree(u, v, s = 1, kind = 0) {
    const [x, y] = P(u, v);
    c.fillStyle = 'rgba(30,45,70,.17)'; c.beginPath(); c.ellipse(x + 4 * s, y, 9 * s, 4 * s, 0, 0, 7); c.fill();
    c.fillStyle = '#8a5a3c'; c.fillRect(x - 1.5 * s, y - 9 * s, 3 * s, 9 * s);
    if (kind === 1) {                                            // pine
      for (let i = 0; i < 3; i++) {
        const w = (9 - i * 2) * s, yy = y - (6 + i * 7) * s;
        c.fillStyle = ['#2f8f5b', '#38a067', '#48b375'][i];
        c.beginPath(); c.moveTo(x, yy - 12 * s); c.lineTo(x - w, yy); c.quadraticCurveTo(x, yy + 4 * s, x + w, yy); c.fill();
      }
    } else {
      const col = kind === 2 ? '#f29bb7' : kind === 3 ? '#7cbf45' : '#4cab55';
      blob(x - 5 * s, y - 13 * s, 6.5 * s, col); blob(x + 5 * s, y - 13 * s, 6.5 * s, col); blob(x, y - 19 * s, 8 * s, col);
    }
  }
  const person = (u, v, col, z = 0) => {
    const [x, y] = P(u, v, z);
    c.fillStyle = col; c.beginPath(); c.roundRect(x - 1.8, y - 6, 3.6, 6, 1.6); c.fill();
    c.fillStyle = '#e8b48c'; c.beginPath(); c.arc(x, y - 7.6, 2, 0, 7); c.fill();
  };
  function flag(u, v, z, col, h = 14) {
    const [x, y] = P(u, v, z);
    c.strokeStyle = '#e9ecf5'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke();
    poly([[x, y - h], [x + 10, y - h + 3.2], [x, y - h + 6.5]], col);
  }
  function awning(u0, u1, v, z, col) {
    const n = 5, d = (u1 - u0) / n;
    for (let i = 0; i < n; i++)
      poly([P(u0 + d * i, v, z), P(u0 + d * (i + 1), v, z), P(u0 + d * (i + 1), v + .14, z - 5), P(u0 + d * i, v + .14, z - 5)], i % 2 ? '#fff6e6' : col);
  }
  const lawn = (n, col = '#a5d977') => flat(.04, .04, n - .04, n - .04, 0, col);
  const paving = (n, col = '#e4dccb') => flat(.04, .04, n - .04, n - .04, 0, col);
  function hedge(u0, v0, u1, v1) { box(u0, v0, u1, v1, 0, 4, '#4fa956', '#6bc06c'); }

  // ---------------------------------------------------------------- ground
  const DIRT = '#c08a5c', WET = '#3fa9d6';
  const ground = {
    grass(v) {
      flat(0, 0, 1, 1, 0, ['#92d36e', '#8ccf69', '#96d673', '#8fd16c'][v & 3]);
      flat(0, 0, 1, 1, 0, null, 'rgba(60,130,60,.09)', .6);
      if (v > 3) { c.strokeStyle = '#6db653'; c.lineWidth = 1.1; for (let i = 0; i < 3; i++) { const [x, y] = P(.25 + rnd() * .5, .25 + rnd() * .5); c.beginPath(); c.moveTo(x - 2, y - 3); c.lineTo(x, y); c.lineTo(x + 2, y - 4); c.stroke(); } }
      if (v === 5) for (let i = 0; i < 3; i++) { const [x, y] = P(.2 + rnd() * .6, .2 + rnd() * .6); c.fillStyle = ['#fff', '#ffd84a', '#ff9db8'][i]; c.beginPath(); c.arc(x, y, 1.5, 0, 7); c.fill(); }
    },
    water(m) {                                                   // m: 1 = land behind on the left side, 2 = land behind on the right
      const d = -5;
      flat(-.01, -.01, 1.01, 1.01, d, WET);
      if (m & 1) { poly([P(0, 0, 0), P(0, 1, 0), P(0, 1, d), P(0, 0, d)], '#a9774d'); poly([P(0, 0, d), P(0, 1, d), P(.12, 1, d), P(.12, 0, d)], 'rgba(255,255,255,.35)'); }
      if (m & 2) { poly([P(0, 0, 0), P(1, 0, 0), P(1, 0, d), P(0, 0, d)], '#94653f'); poly([P(0, 0, d), P(1, 0, d), P(1, .12, d), P(0, .12, d)], 'rgba(255,255,255,.35)'); }
    },
    edgeL(w) { const t = w ? -5 : 0; poly([P(0, 1, t), P(1, 1, t), P(1, 1, -34), P(0, 1, -34)], w ? '#3796c4' : DIRT); if (!w) poly([P(0, 1, 0), P(1, 1, 0), P(1, 1, -5), P(0, 1, -5)], '#7cc05b'); },
    edgeR(w) { const t = w ? -5 : 0; poly([P(1, 0, t), P(1, 1, t), P(1, 1, -34), P(1, 0, -34)], w ? '#2c7fae' : shade(DIRT, -.2)); if (!w) poly([P(1, 0, 0), P(1, 1, 0), P(1, 1, -5), P(1, 0, -5)], '#69ab4c'); },
    road(m) {                                                    // m bits: 1 = u-1, 2 = u+1, 4 = v-1, 8 = v+1
      const e = .16, A = '#68708c', K = '#d9d4c8';
      flat(0, 0, 1, 1, 0, K);
      flat(e, e, 1 - e, 1 - e, 0, A);
      if (m & 1) flat(0, e, .5, 1 - e, 0, A); if (m & 2) flat(.5, e, 1, 1 - e, 0, A);
      if (m & 4) flat(e, 0, 1 - e, .5, 0, A); if (m & 8) flat(e, .5, 1 - e, 1, 0, A);
      const Y = '#ffe08a', w = .025;
      const u = m & 3, v = m & 12, n = (m & 1) + (m >> 1 & 1) + (m >> 2 & 1) + (m >> 3 & 1);
      if (n > 2) {
        const s = 'rgba(255,255,255,.75)';
        for (let i = 0; i < 4; i++) { const k = .22 + i * .15;
          if (m & 1) flat(.03, k, .12, k + .08, 0, s); if (m & 2) flat(.88, k, .97, k + .08, 0, s);
          if (m & 4) flat(k, .03, k + .08, .12, 0, s); if (m & 8) flat(k, .88, k + .08, .97, 0, s); }
      } else {
        const du = (a, b) => flat(a, .5 - w, b, .5 + w, 0, Y), dv = (a, b) => flat(.5 - w, a, .5 + w, b, 0, Y);
        if (m & 1) du(.08, .3); if (m & 2) du(.7, .92); if (m & 4) dv(.08, .3); if (m & 8) dv(.7, .92);
        if (u === 3) du(.4, .6); if (v === 12) dv(.4, .6);
      }
    },
  };

  // ---------------------------------------------------------------- buildings (origin = back corner of the plot)
  const ROOFS = ['#e8604c', '#4f8fd8', '#f0a53a'], WALLS = ['#fff1d6', '#ffe1cf', '#e6f1f7'];
  const lot = col => () => {
    flat(.05, .05, .95, .95, 0, shade(col, .62));
    c.setLineDash([5, 4]); flat(.1, .1, .9, .9, 0, null, col, 2); c.setLineDash([]);
    flag(.5, .5, 0, col, 17);
  };
  const B = {
    lotH: [1, 24, lot('#39a55c')], lotS: [1, 24, lot('#2f86d6')], lotW: [1, 24, lot('#e2a21b')],
    home1: [1, 42, k => {
      lawn(1); shadow(.24, .2, .8, .72, 26);
      box(.24, .2, .8, .72, 0, 15, WALLS[k]);
      poly([P(.45, .72, 0), P(.58, .72, 0), P(.58, .72, 9), P(.45, .72, 9)], '#8a5a3c');
      winL(.26, .42, .72, 4, 12, 1, 1); winL(.62, .78, .72, 4, 12, 1, 1); winR(.3, .62, .8, 4, 12, 1, 1);
      box(.34, .3, .42, .38, 18, 34, '#b96b52');
      gable(.24, .2, .8, .72, 15, 14, ROOFS[k], WALLS[k]);
      poly([P(.45, .74), P(.58, .74), P(.6, .98), P(.47, .98)], '#e9dcc0');
      hedge(.06, .86, .4, .93); hedge(.68, .86, .94, .93); tree(.12, .55, .55, k === 1 ? 2 : 0);
    }],
    home2: [1, 66, k => {
      const w = ['#ffd9b8', '#cfe7f3', '#f7e6a8'][k];
      lawn(1); shadow(.16, .14, .84, .78, 46);
      box(.16, .14, .84, .78, 0, 38, w);
      winL(.18, .82, .78, 14, 36, 3, 2); winR(.18, .74, .84, 3, 36, 3, 3);
      winL(.18, .4, .78, 3, 12, 1, 1); winL(.6, .82, .78, 3, 12, 1, 1);
      poly([P(.44, .78, 0), P(.57, .78, 0), P(.57, .78, 11), P(.44, .78, 11)], '#c2503f');
      box(.3, .3, .38, .38, 40, 56, '#a65f4b'); hip(.16, .14, .84, .78, 38, 16, ROOFS[k]);
      hedge(.06, .88, .4, .95); hedge(.62, .88, .94, .95);
    }],
    home3: [1, 112, k => {
      const w = ['#ff9f80', '#7fc8c2', '#b9a5e6'][k];
      paving(1, '#d9e6c3'); shadow(.12, .12, .88, .84, 90);
      box(.12, .12, .88, .84, 0, 80, w);
      winL(.15, .85, .84, 14, 78, 3, 6, '#d5f0fa'); winR(.15, .81, .88, 4, 78, 3, 7, '#9acde3');
      for (let z = 24; z < 78; z += 21) { box(.4, .84, .62, .9, z, z + 3, '#ffffff'); }
      poly([P(.4, .84, 0), P(.6, .84, 0), P(.6, .84, 12), P(.4, .84, 12)], '#5b4a6e'); awning(.36, .64, .84, 15, '#ffc933');
      flat(.18, .18, .82, .78, 80, '#8fd07a'); box(.52, .22, .74, .44, 80, 91, '#f4efe2');
      { const [x, y] = P(.32, .6, 80); blob(x, y - 5, 6, '#4cab55'); const q = P(.62, .66, 80); blob(q[0], q[1] - 4, 4.5, '#5dba5c'); }
    }],
    shop1: [1, 38, k => {
      const a = ['#ef5f6b', '#3fa7dd', '#f08c2e'][k];
      paving(1); shadow(.2, .22, .8, .66, 24);
      box(.2, .22, .8, .66, 0, 21, '#fff3dc'); winL(.24, .76, .66, 3, 13, 2, 1, '#ffdf9a', .16); winR(.28, .6, .8, 4, 14, 1, 1);
      awning(.17, .83, .66, 20, a);
      box(.36, .5, .64, .56, 21, 31, a); box(.12, .8, .28, .9, 0, 5, '#c98f55', '#f27d5a'); box(.4, .82, .56, .92, 0, 5, '#c98f55', '#8bcf5b');
      person(.8, .86, '#5876d6');
    }],
    shop2: [1, 62, k => {
      const w = ['#7bb7f0', '#ffb5c5', '#ffd56b'][k], a = ['#ff7a59', '#8e63ce', '#2f9e83'][k];
      paving(1); shadow(.12, .14, .88, .8, 42);
      box(.12, .14, .88, .8, 0, 40, w); winL(.15, .85, .8, 20, 38, 4, 1); winL(.15, .85, .8, 2, 14, 2, 1, '#ffe9b0', .14); winR(.18, .76, .88, 3, 38, 2, 2);
      awning(.1, .9, .8, 19, a);
      const [x, y] = P(.5, .5, 41); c.strokeStyle = '#777fa0'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 7); c.stroke();
      blob(x, y - 15, 9, a); c.fillStyle = '#fff';
      if (k === 0) { c.beginPath(); c.arc(x, y - 17, 4, Math.PI, 0); c.fill(); poly([[x - 4, y - 16], [x + 4, y - 16], [x + 2.5, y - 10], [x - 2.5, y - 10]], '#ffe7a8'); }
      else if (k === 1) { poly([[x - 5, y - 19], [x, y - 17.5], [x + 5, y - 19], [x + 5, y - 12], [x, y - 10.5], [x - 5, y - 12]], '#fff'); c.strokeStyle = a; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y - 17); c.lineTo(x, y - 11); c.stroke(); }
      else { c.beginPath(); c.ellipse(x - 1, y - 15, 4.5, 2.8, 0, 0, 7); c.fill(); poly([[x + 2, y - 15], [x + 7, y - 18], [x + 7, y - 12]], '#fff'); }
    }],
    shop3: [1, 122, k => {
      const w = ['#3f8fe0', '#e0669b', '#2ab0a0'][k];
      paving(1, '#dfe4ec'); shadow(.1, .1, .9, .9, 100);
      box(.1, .1, .9, .86, 0, 22, '#f5efe4'); winL(.13, .87, .86, 3, 17, 3, 1, '#ffe9b0', .12); winR(.13, .83, .9, 3, 17, 3, 1, '#e8cf8e', .12);
      box(.2, .18, .82, .76, 22, 96, w); winL(.22, .8, .76, 26, 94, 4, 7, '#cdeefb', .16); winR(.2, .74, .82, 26, 94, 4, 7, '#93cbe6', .16);
      box(.34, .32, .66, .6, 96, 106, shade(w, 0).startsWith('rgb') ? '#f5efe4' : w); awning(.1, .9, .86, 23, '#ffc933'); flag(.5, .46, 106, '#ffc933', 14);
    }],
    work1: [1, 40, k => {
      paving(1, '#e6d3ae'); shadow(.14, .16, .84, .72, 24);
      const w = ['#c9774f', '#a8855d', '#cf9540'][k]; box(.14, .16, .84, .72, 0, 18, w);
      poly([P(.36, .72, 0), P(.64, .72, 0), P(.64, .72, 13), P(.36, .72, 13)], '#fbe6bd'); c.strokeStyle = w; c.lineWidth = 1.5; c.beginPath(); c.moveTo(...P(.36, .72, 0)); c.lineTo(...P(.64, .72, 13)); c.moveTo(...P(.64, .72, 0)); c.lineTo(...P(.36, .72, 13)); c.stroke();
      winR(.26, .62, .84, 5, 14, 2, 1); gable(.14, .16, .84, .72, 18, 13, '#7d8fb3', w);
      box(.1, .82, .26, .94, 0, 7, '#d8a35e'); box(.72, .82, .86, .92, 0, 5, '#b98350'); box(.74, .84, .84, .9, 5, 9, '#d8a35e');
    }],
    work2: [1, 80, k => {
      const w = ['#d98a6a', '#8fa1c7', '#d1b06b'][k];
      paving(1, '#cfcabf'); shadow(.08, .1, .92, .84, 40);
      cyl(.24, .24, .1, 0, 66, '#ece7de', '#5a5f78', .075); cyl(.5, .2, .1, 0, 58, '#ece7de', '#5a5f78', .075);
      box(.08, .34, .92, .84, 0, 26, w); winL(.12, .88, .84, 9, 22, 4, 1, '#ffe9b0'); winR(.38, .8, .92, 6, 22, 2, 1);
      for (let i = 0; i < 3; i++) { const a = .08 + i * .28; poly([P(a, .84, 26), P(a + .28, .84, 26), P(a, .84, 38)], shade(w, -.12)); poly([P(a, .84, 38), P(a + .28, .84, 26), P(a + .28, .34, 26), P(a, .34, 38)], '#aee0f0'); }
      wallL(.08, .92, .84, 4, 7, '#ffc933');
    }],
    work3: [1, 92, k => {
      const a = ['#38b48b', '#6c7ff0', '#ff8f6b'][k];
      lawn(1, '#b7e08d'); shadow(.12, .12, .88, .8, 60);
      box(.12, .12, .88, .8, 0, 46, '#f6fafc'); winL(.14, .86, .8, 4, 44, 5, 3, '#a9e6e0', .14); winR(.14, .78, .88, 4, 44, 4, 3, '#7cc8c6', .14);
      wallL(.12, .88, .8, 44, 48, a); wallR(.12, .8, .88, 44, 48, shade(a, -.2)); flat(.12, .12, .88, .8, 48, '#e4edf2');
      dome(.42, .46, .22, 48, a, 1); box(.66, .2, .8, .34, 48, 58, '#d7e2ea');
      const [x, y] = P(.73, .27, 58); c.strokeStyle = '#8b95b3'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 14); c.stroke(); blob(x, y - 15, 2.6, '#ff6b6b');
      tree(.12, .93, .45, 0); tree(.88, .93, .45, 3);
    }],
    turbine: [1, 92, () => {
      lawn(1); hedge(.1, .8, .34, .88); const [x] = P(.5, .5); c.fillStyle = 'rgba(30,45,70,.17)'; c.beginPath(); c.ellipse(x + 8, 17, 14, 5, 0, 0, 7); c.fill();
      cyl(.5, .5, .12, 0, 6, '#c9cfdd'); cyl(.5, .5, .075, 5, 74, '#f8fafc', '#fff', .04); tree(.84, .84, .42, 3);
    }],
    solar: [2, 40, () => {
      lawn(2, '#b4dd84');
      for (let r = 0; r < 3; r++) { const v = .22 + r * .6; for (let q = 0; q < 2; q++) { const u = .16 + q * .88;
        poly([P(u, v + .42), P(u + .8 + .06, v + .36), P(u + .8 + .06, v)], 'rgba(30,45,70,.17)');
        poly([P(u, v, 17), P(u + .8, v, 17), P(u + .8, v + .4, 3), P(u, v + .4, 3)], '#2f5fc4', '#dfe7f5', 2);
        c.strokeStyle = 'rgba(190,220,255,.7)'; c.lineWidth = .8; c.beginPath();
        for (let i = 1; i < 5; i++) { c.moveTo(...P(u + .16 * i, v, 17)); c.lineTo(...P(u + .16 * i, v + .4, 3)); } c.moveTo(...P(u, v + .2, 10)); c.lineTo(...P(u + .8, v + .2, 10)); c.stroke();
        poly([P(u + .1, v, 17), P(u + .26, v, 17), P(u + .1, v + .4, 3), P(u, v + .4, 3)], 'rgba(255,255,255,.18)'); } }
    }],
    steam: [2, 104, () => {
      paving(2, '#c9c5bd'); shadow(.2, .2, 1.8, 1.8, 40);
      cyl(.55, .5, .34, 0, 78, '#efeae0', '#6a6f86', .24); cyl(1.32, .46, .34, 0, 78, '#efeae0', '#6a6f86', .24);
      box(.2, 1.02, 1.8, 1.72, 0, 34, '#c4705c'); winL(.26, 1.74, 1.72, 10, 28, 7, 1, '#ffe39c'); winR(1.08, 1.66, 1.8, 10, 28, 3, 1);
      box(.36, 1.16, .9, 1.5, 34, 44, '#9aa3bd'); wallL(.2, 1.8, 1.72, 3, 6, '#ffc933'); box(1.2, 1.2, 1.34, 1.34, 34, 62, '#a55a49');
    }],
    pump: [1, 44, () => {
      lawn(1); shadow(.24, .24, .76, .76, 22); box(.22, .22, .78, .76, 0, 18, '#e9f4fa'); winR(.34, .64, .78, 5, 14, 1, 1);
      wallL(.22, .78, .76, 0, 5, '#2f9bd6'); wallR(.22, .76, .78, 0, 5, '#2680b3'); hip(.22, .22, .78, .76, 18, 12, '#2f9bd6');
      const [x, y] = P(.5, .77, 11); c.strokeStyle = '#2f9bd6'; c.lineWidth = 3.4; c.beginPath(); c.arc(x, y, 5, 0, 7); c.stroke(); c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - 5, y); c.lineTo(x + 5, y); c.moveTo(x, y - 5); c.lineTo(x, y + 5); c.stroke();
      box(.08, .84, .92, .92, 1, 6, '#7f8cae');
    }],
    tower: [1, 84, () => {
      lawn(1); const [x] = P(.5, .5); c.fillStyle = 'rgba(30,45,70,.17)'; c.beginPath(); c.ellipse(x + 9, 17, 18, 7, 0, 0, 7); c.fill();
      c.strokeStyle = '#8d96b5'; c.lineWidth = 2.4; for (const [u, v] of [[.3, .3], [.7, .3], [.3, .7], [.7, .7]]) { c.beginPath(); c.moveTo(...P(u, v)); c.lineTo(...P(.5 + (u - .5) * .7, .5 + (v - .5) * .7, 44)); c.stroke(); }
      c.lineWidth = 1.2; c.beginPath(); c.moveTo(...P(.33, .67, 14)); c.lineTo(...P(.66, .66, 32)); c.moveTo(...P(.67, .67, 14)); c.lineTo(...P(.35, .65, 32)); c.stroke();
      cyl(.5, .5, .34, 40, 64, '#49b1e6'); cone(.5, .5, .38, 64, 15, '#ef6a5a'); const p = P(.5, .5, 50); poly([[p[0], p[1] - 4], [p[0] + 4.5, p[1] + 5], [p[0], p[1] + 9], [p[0] - 4.5, p[1] + 5]], '#fff');
    }],
    park: [1, 34, () => {
      lawn(1, '#a9dd7c'); poly([P(.0, .42), P(1, .62), P(1, .76), P(0, .56)], '#f0dfb8'); flat(.08, .12, .4, .34, 0, '#ffb3c6'); for (let i = 0; i < 7; i++) { const [x, y] = P(.11 + rnd() * .26, .15 + rnd() * .16); c.fillStyle = ['#ff5f7e', '#fff', '#ffd23f'][i % 3]; c.beginPath(); c.arc(x, y, 1.6, 0, 7); c.fill(); }
      tree(.72, .28, .85); tree(.22, .82, .72, 2); box(.56, .82, .82, .9, 0, 4, '#b5774a'); person(.66, .86, '#e8604c', 3);
    }],
    playground: [1, 40, () => {
      flat(.04, .04, .96, .96, 0, '#f6dc9c');
      box(.16, .18, .4, .42, 0, 20, '#ff7a59', '#ffc933'); hip(.16, .18, .4, .42, 26, 10, '#8e63ce'); poly([P(.4, .2, 20), P(.4, .4, 20), P(.86, .4, 1), P(.86, .2, 1)], '#39b6e8', '#1f8fc0', 1);
      c.strokeStyle = '#38b48b'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(...P(.14, .74)); c.lineTo(...P(.18, .74, 22)); c.lineTo(...P(.62, .74, 22)); c.lineTo(...P(.66, .74)); c.stroke();
      c.strokeStyle = '#69708c'; c.lineWidth = 1; for (const u of [.3, .48]) { c.beginPath(); c.moveTo(...P(u, .74, 22)); c.lineTo(...P(u, .8, 6)); c.stroke(); person(u, .8, '#ef5f6b', 4); } person(.82, .82, '#5876d6');
    }],
    fountain: [1, 40, () => {
      paving(1, '#efe6d3'); cyl(.5, .5, .4, 0, 6, '#d5cfc3', '#4fb9e3'); cyl(.5, .5, .09, 5, 20, '#e9e3d6'); cyl(.5, .5, .18, 18, 21, '#d5cfc3', '#7fd2f0');
      hedge(.05, .05, .2, .2); hedge(.8, .8, .95, .95); hedge(.8, .05, .95, .2); hedge(.05, .8, .2, .95);
    }],
    school: [1, 66, () => {
      lawn(1, '#cfe0a0'); shadow(.1, .14, .9, .74, 34); box(.1, .14, .9, .74, 0, 28, '#f7c35a'); winL(.13, .4, .74, 5, 24, 2, 2); winL(.62, .88, .74, 5, 24, 2, 2); winR(.18, .7, .9, 5, 24, 3, 2);
      gable(.1, .14, .9, .74, 28, 10, '#d9503f', '#f7c35a'); box(.4, .5, .62, .8, 0, 40, '#ffe3a1'); poly([P(.45, .8, 0), P(.57, .8, 0), P(.57, .8, 12), P(.45, .8, 12)], '#7a4a34');
      const [x, y] = P(.51, .8, 29); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y - 3.4); c.lineTo(x, y); c.lineTo(x + 2.6, y + 1); c.stroke();
      hip(.4, .5, .62, .8, 40, 12, '#d9503f'); person(.2, .9, '#3fa7dd'); person(.32, .92, '#e0669b'); person(.78, .9, '#38b48b');
    }],
    fire: [1, 62, () => {
      paving(1); shadow(.1, .16, .9, .76, 40); box(.1, .16, .9, .76, 0, 30, '#e2513f'); 
      for (const u of [.15, .44]) { poly([P(u, .76, 0), P(u + .25, .76, 0), P(u + .25, .76, 16), P(u, .76, 16)], '#fbeedd'); c.strokeStyle = '#d5c4ad'; c.lineWidth = 1; for (let z = 4; z < 16; z += 4) { c.beginPath(); c.moveTo(...P(u, .76, z)); c.lineTo(...P(u + .25, .76, z)); c.stroke(); } }
      winL(.12, .7, .76, 19, 28, 4, 1); winR(.22, .7, .9, 5, 26, 2, 2); box(.72, .5, .9, .76, 30, 52, '#f2dfc9'); winL(.75, .87, .76, 36, 48, 1, 1); hip(.72, .5, .9, .76, 52, 8, '#e2513f');
      box(.2, .82, .5, .95, 2, 9, '#ff3f34', '#ffd9d2'); const w = P(.27, .95, 2), q = P(.44, .95, 2); c.fillStyle = INK; for (const p of [w, q]) { c.beginPath(); c.arc(p[0], p[1], 2.4, 0, 7); c.fill(); }
    }],
    clinic: [1, 60, () => {
      lawn(1, '#c6e6a1'); shadow(.12, .14, .88, .78, 40); box(.12, .14, .88, .78, 0, 40, '#fbfdff'); winL(.15, .85, .78, 5, 18, 3, 1); winR(.18, .74, .88, 5, 36, 3, 2); wallL(.12, .88, .78, 38, 41, '#ff7d92'); wallR(.14, .78, .88, 38, 41, '#d9617a');
      c.save(); const [x, y] = P(.5, .78, 28); c.transform(1, .5, 0, 1, x, y); c.fillStyle = '#ff4f6d'; c.fillRect(-2.4, -7, 4.8, 14); c.fillRect(-7, -2.4, 14, 4.8); c.restore();
      flat(.26, .26, .74, .66, 40, '#8fd8e8'); c.strokeStyle = '#fff'; c.lineWidth = 2; const p = P(.5, .46, 40); c.beginPath(); c.ellipse(p[0], p[1], 9, 4.5, 0, 0, 7); c.stroke(); tree(.1, .92, .42); tree(.9, .92, .42);
    }],
    ferris: [2, 128, () => {
      paving(2, '#ffe3b5'); box(.7, 1.1, 1.3, 1.34, 0, 8, '#8e63ce');
      for (const [u, k] of [[.2, '#ef5f6b'], [1.5, '#3fa7dd']]) { box(u, 1.5, u + .3, 1.78, 0, 12, '#fff3dc'); hip(u, 1.5, u + .3, 1.78, 14, 12, k); }
      person(.8, 1.7, '#38b48b'); person(1, 1.8, '#f0a53a'); person(1.18, 1.66, '#e0669b'); tree(.2, .3, .7); tree(1.7, .3, .7, 3);
    }],
    museum: [2, 92, () => {
      lawn(2); shadow(.2, .2, 1.8, 1.3, 50); box(.2, .2, 1.8, 1.3, 0, 40, '#f3e3c3'); winR(.3, 1.2, 1.8, 6, 34, 4, 1);
      for (let i = 0; i < 6; i++) { const u = .3 + i * .27; box(u, 1.3, u + .09, 1.38, 0, 34, '#fffaf0'); } box(.2, 1.26, 1.8, 1.42, 34, 41, '#e8d3a8'); hip(.2, .2, 1.8, 1.42, 41, 24, '#4aa8a0');
      // skeleton dinosaur out front
      const [x, y] = P(1.05, 1.72); c.strokeStyle = '#fffdf5'; c.lineCap = 'round'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(x - 24, y - 9); c.quadraticCurveTo(x - 8, y - 22, x + 6, y - 15); c.quadraticCurveTo(x + 14, y - 16, x + 17, y - 32); c.lineTo(x + 25, y - 32); c.stroke();
      c.lineWidth = 2.4; c.beginPath(); for (const d of [-8, -3, 4, 8]) { c.moveTo(x + d, y - 15); c.lineTo(x + d + 1, y); } c.stroke(); c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(x - 5 + i * 3.5, y - 16); c.lineTo(x - 6 + i * 3.5, y - 9); } c.stroke(); c.lineCap = 'butt';
      c.fillStyle = INK; c.beginPath(); c.arc(x + 20, y - 33, 1.2, 0, 7); c.fill();
    }],
    stadium: [2, 66, () => {
      paving(2); const [x, y] = P(1, 1); const e = (r, k, z, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y - z, r, r * k, 0, 0, 7); c.fill(); };
      c.fillStyle = 'rgba(30,45,70,.17)'; c.beginPath(); c.ellipse(x + 9, y, 56, 26, 0, 0, 7); c.fill();
      const g = c.createLinearGradient(x - 56, 0, x + 56, 0); g.addColorStop(0, '#f5f7fb'); g.addColorStop(1, '#aab4cc'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, 54, 26, 0, 0, Math.PI); c.lineTo(x - 56, y - 26); c.ellipse(x, y - 26, 56, 27, 0, Math.PI, 0, true); c.closePath(); c.fill();
      e(56, .48, 26, '#fff'); e(51, .46, 24, '#ef5f6b'); e(44, .45, 20, '#ffc933'); e(37, .44, 15, '#3fa7dd'); e(30, .44, 10, '#5dbd59');
      c.strokeStyle = '#fff'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(x, y - 10, 7, 3.4, 0, 0, 7); c.moveTo(x - 13, y - 16.5); c.lineTo(x + 13, y - 3.5); c.stroke();
      for (const [a, k] of [[-50, '#ef5f6b'], [48, '#3fa7dd']]) { c.strokeStyle = '#8b95b3'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + a, y - 26); c.lineTo(x + a, y - 52); c.stroke(); poly([[x + a, y - 52], [x + a + 11, y - 48], [x + a, y - 44]], k); }
    }],
    castle: [2, 126, () => {
      lawn(2); shadow(.3, .3, 1.7, 1.7, 60); const S = '#dcd6ea', R = '#7a5fd0', tw = (u, v, h, r = .17) => { cyl(u, v, r, 0, h, S); cone(u, v, r * 1.25, h, 26, R); const [x, y] = P(u, v, h + 25); poly([[x, y - 8], [x + 8, y - 5], [x, y - 2]], '#ffc933'); };
      tw(.42, .42, 62); box(.45, .42, 1.55, 1.5, 0, 32, S); box(.74, .7, 1.26, 1.2, 32, 66, '#e9e4f3'); winL(.8, 1.2, 1.2, 42, 60, 2, 1); winR(.76, 1.14, 1.26, 42, 60, 2, 1); hip(.74, .7, 1.26, 1.2, 66, 34, R);
      tw(1.6, .42, 48); tw(.42, 1.58, 48); for (let i = 0; i < 6; i++) box(.56 + i * .16, 1.44, .64 + i * .16, 1.5, 32, 37, S);
      const [x, y] = P(1.0, 1.5); c.save(); c.transform(1, .5, 0, 1, x, y); c.fillStyle = '#7a4a34'; c.beginPath(); c.moveTo(-8, 0); c.lineTo(-8, -12); c.arc(0, -12, 8, Math.PI, 0); c.lineTo(8, 0); c.fill(); c.restore();
      winL(.58, .84, 1.5, 12, 24, 1, 1); winL(1.18, 1.42, 1.5, 12, 24, 1, 1); winR(.6, 1.4, 1.55, 10, 24, 4, 1); tw(1.6, 1.58, 48); poly([P(.86, 1.52), P(1.14, 1.52), P(1.16, 1.98), P(.84, 1.98)], '#e9dcc0');
    }],
    rocket: [2, 60, () => {
      paving(2, '#c8ccd8'); const [x, y] = P(1, 1); c.fillStyle = '#7f88a6'; c.beginPath(); c.ellipse(x, y, 40, 20, 0, 0, 7); c.fill(); c.strokeStyle = '#ffc933'; c.lineWidth = 3; c.stroke();
      box(.24, .5, .42, .68, 0, 56, '#ef7a5a'); box(.42, .56, .6, .62, 44, 48, '#ef7a5a'); box(1.4, 1.5, 1.86, 1.86, 0, 16, '#f6fafc'); winL(1.44, 1.82, 1.86, 4, 13, 3, 1); dome(1.63, 1.68, .13, 16, '#6c7ff0');
    }],
    rocketShip: [2, 120, () => {
      const [x, y] = P(1, 1, 6); poly([[x - 9, y - 22], [x - 21, y + 2], [x - 8, y - 4]], '#ef5f6b'); poly([[x + 9, y - 22], [x + 21, y + 2], [x + 8, y - 4]], '#c43f4d');
      const g = c.createLinearGradient(x - 13, 0, x + 13, 0); g.addColorStop(0, '#fff'); g.addColorStop(.5, '#f2f5fa'); g.addColorStop(1, '#a9b4cc'); c.fillStyle = g; c.beginPath(); c.moveTo(x, y - 92); c.bezierCurveTo(x + 18, y - 66, x + 15, y - 26, x + 9, y); c.lineTo(x - 9, y); c.bezierCurveTo(x - 15, y - 26, x - 18, y - 66, x, y - 92); c.fill();
      c.save(); c.clip(); c.fillStyle = '#ef5f6b'; c.fillRect(x - 20, y - 95, 40, 24); c.fillRect(x - 20, y - 18, 40, 6); c.restore();
      c.fillStyle = '#ffc933'; c.beginPath(); c.arc(x, y - 52, 7.4, 0, 7); c.fill(); c.fillStyle = '#4fb9e3'; c.beginPath(); c.arc(x, y - 52, 5, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(x - 1.8, y - 54, 1.6, 0, 7); c.fill();
    }],
    tree: [1, 44, k => { if (k === 0) { tree(.35, .35, .9); tree(.68, .62, 1.05, 3); } else if (k === 1) { tree(.32, .4, 1, 1); tree(.7, .5, .85, 1); tree(.45, .78, 1.05, 1); } else if (k === 2) { tree(.5, .5, 1.3); } else { tree(.36, .42, .95, 1); tree(.66, .66, .95, 2); } }],
    rock: [1, 30, () => { shadow(.25, .25, .75, .75, 16); const a = (x, y, r, s) => { poly([[x - r, y], [x - r * .8, y - r * .7], [x - r * .1, y - r * 1.15], [x + r * .7, y - r * .75], [x + r, y], [x, y + r * .4]], s ? '#b9bfd0' : '#a4abc0'); poly([[x - r * .1, y - r * 1.15], [x + r * .7, y - r * .75], [x + r, y], [x + r * .1, y - r * .1]], s ? '#959db6' : '#858da8'); }; a(-6, 15, 12, 1); a(9, 20, 9, 0); }],
    rubble: [1, 20, () => { flat(.08, .08, .92, .92, 0, '#cbb89a'); for (let i = 0; i < 6; i++) { const u = .15 + rnd() * .55, v = .15 + rnd() * .55; box(u, v, u + .14, v + .14, 0, 4 + rnd() * 5, ['#c4705c', '#e4dccb', '#9aa3bd'][i % 3]); } }],
    bridge0: [1, 24, () => bridge(1)], bridge1: [1, 24, () => bridge(0)],
    car: [1, 16, k => car(k % 6, k >= 6)],
    boat: [1, 34, () => { const [x, y] = P(.5, .5, -4); poly([[x - 14, y - 5], [x + 14, y - 5], [x + 8, y + 3], [x - 9, y + 3]], '#e8604c'); c.fillStyle = '#fff'; c.fillRect(x - 14, y - 6.5, 28, 2.2); poly([[x + 1, y - 30], [x + 1, y - 8], [x + 13, y - 8]], '#fff'); poly([[x - 1, y - 27], [x - 1, y - 8], [x - 10, y - 8]], '#ffd23f'); }],
  };
  function bridge(alongU) {
    const e = .1, z = 3;
    for (const k of [.2, .8]) alongU ? cyl(k, .85, .05, -5, 2, '#c4a27a') : cyl(.85, k, .05, -5, 2, '#c4a27a');
    if (alongU) { box(0, e, 1, 1 - e, 0, z, '#d9b98c', '#68708c'); wallL(0, 1, e + .06, z, z + 6, '#ef6a5a'); flat(.1, .48, .4, .52, z, '#ffe08a'); flat(.6, .48, .9, .52, z, '#ffe08a'); wallL(0, 1, 1 - e, z, z + 6, '#ef6a5a'); }
    else { box(e, 0, 1 - e, 1, 0, z, '#d9b98c', '#68708c'); wallR(0, 1, e + .06, z, z + 6, '#c9503f'); flat(.48, .1, .52, .4, z, '#ffe08a'); flat(.48, .6, .52, .9, z, '#ffe08a'); wallR(0, 1, 1 - e, z, z + 6, '#c9503f'); }
  }
  function car(k, alongV) {
    const col = ['#ef5f6b', '#3f8fe0', '#ffc933', '#38b48b', '#f6fafc', '#8e63ce'][k], a = .17, b = .085;
    const [u0, v0, u1, v1] = alongV ? [.5 - b, .5 - a, .5 + b, .5 + a] : [.5 - a, .5 - b, .5 + a, .5 + b];
    box(u0, v0, u1, v1, 1.5, 6, col); const m = .055;
    alongV ? box(u0 + .015, v0 + m, u1 - .015, v1 - m, 6, 10, '#bfe6f5', shade(col, .2)) : box(u0 + m, v0 + .015, u1 - m, v1 - .015, 6, 10, '#bfe6f5', shade(col, .2));
    c.fillStyle = '#333a5c'; const w = alongV ? [P(u1, v0 + .07, 1.5), P(u1, v1 - .07, 1.5)] : [P(u0 + .07, v1, 1.5), P(u1 - .07, v1, 1.5)]; for (const p of w) { c.beginPath(); c.arc(p[0], p[1], 1.9, 0, 7); c.fill(); }
  }

  // ---------------------------------------------------------------- sprite cache
  const cache = new Map(); let SCALE = 2;
  function make(key, fp, h, fn, arg, depth = 6) {
    const pad = 14, w = fp * 64 + pad * 2, H = h + fp * 32 + depth, day = document.createElement('canvas');
    day.width = Math.ceil(w * SCALE); day.height = Math.ceil(H * SCALE);
    const ox = fp * 32 + pad, oy = h; let hash = 7; for (const ch of key) hash = hash * 31 + ch.charCodeAt(0) | 0;
    c = day.getContext('2d'); c.scale(SCALE, SCALE); c.translate(ox, oy); lights = []; rnd = mulberry(hash); fn(arg);
    const night = document.createElement('canvas'); night.width = day.width; night.height = day.height;
    c = night.getContext('2d'); c.drawImage(day, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(24,26,84,.58)'; c.fillRect(0, 0, day.width, day.height); c.globalCompositeOperation = 'source-over';
    c.scale(SCALE, SCALE); c.translate(ox, oy); for (const p of lights) poly(p, '#ffdf7e');
    return { day, night, ox, oy, w, h: H };
  }
  function get(name, arg = 0) {
    const key = name + ':' + arg; let s = cache.get(key);
    if (!s) { s = ground[name] ? make(key, 1, 8, ground[name], arg, 40) : make(key, B[name][0], B[name][1], B[name][2], arg); cache.set(key, s); }
    return s;
  }
  function draw(g, s, x, y, night, sx = 1, sy = 1) {
    const dx = x - s.ox * sx, dy = y - s.oy * sy, w = s.w * sx, h = s.h * sy;
    if (night < 1) g.drawImage(s.day, dx, dy, w, h);
    if (night > 0) { const a = g.globalAlpha; g.globalAlpha = a * night; g.drawImage(s.night, dx, dy, w, h); g.globalAlpha = a; }
  }

  // ---------------------------------------------------------------- icons, drawn in a 24 x 24 box
  const ICON = {
    power() { poly([[14, 2], [5, 14], [11, 14], [9, 22], [19, 9], [13, 9]], '#ffb400', INK, 1.4); },
    water() { c.beginPath(); c.moveTo(12, 2.5); c.bezierCurveTo(16, 8, 19, 11.5, 19, 15); c.arc(12, 15, 7, 0, Math.PI); c.bezierCurveTo(5, 11.5, 8, 8, 12, 2.5); c.fillStyle = '#33a7e8'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.4; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 1.8; c.beginPath(); c.arc(12, 15, 4, 1.7, 3); c.stroke(); },
    road() { poly([[8, 3], [16, 3], [21, 21], [3, 21]], '#68708c', INK, 1.4); c.strokeStyle = '#ffe08a'; c.lineWidth = 2; c.setLineDash([4, 3]); c.beginPath(); c.moveTo(12, 4); c.lineTo(12, 21); c.stroke(); c.setLineDash([]); },
    play() { c.fillStyle = '#8a5a3c'; c.fillRect(10.5, 14, 3, 8); blob(8, 12, 5, '#4cab55'); blob(16, 12, 5, '#4cab55'); blob(12, 8, 6, '#4cab55'); },
    shop() { box2(5, 10, 14, 11, '#fff3dc'); for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#fff' : '#ef5f6b'; c.fillRect(3 + i * 4.5, 4, 4.5, 7); } c.strokeStyle = INK; c.lineWidth = 1.4; c.strokeRect(3, 4, 18, 7); c.fillStyle = '#8a5a3c'; c.fillRect(10, 14, 4, 7); },
    clean() { c.fillStyle = '#aab2c8'; for (const [x, y, r] of [[8, 14, 5], [14, 11, 6], [17, 16, 4.4]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.strokeStyle = '#ef4b4b'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(4, 4); c.lineTo(20, 21); c.stroke(); },
    smoke() { c.fillStyle = '#8e96b0'; for (const [x, y, r] of [[8, 14, 5], [14, 10, 6], [17, 16, 4.4]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } },
    school() { poly([[12, 5], [23, 10], [12, 15], [1, 10]], '#5a6fe0', INK, 1.4); poly([[6, 13], [12, 16], [18, 13], [18, 18], [12, 20.5], [6, 18]], '#8a9bf2', INK, 1.4); c.strokeStyle = '#ffb400'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(21, 11); c.lineTo(21, 18); c.stroke(); },
    fire() { c.beginPath(); c.moveTo(12, 2); c.bezierCurveTo(14, 7, 20, 9, 19, 15.5); c.bezierCurveTo(18, 24, 6, 24, 5, 15.5); c.bezierCurveTo(5, 12, 8, 11, 8, 7); c.bezierCurveTo(10, 8, 11, 9, 11, 10); c.bezierCurveTo(12.5, 8, 12.5, 5, 12, 2); c.fillStyle = '#ff6a3a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.4; c.stroke(); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(12, 17, 3.4, 0, 7); c.fill(); },
    clinic() { c.fillStyle = '#ff4f6d'; c.beginPath(); c.moveTo(12, 21); c.bezierCurveTo(0, 13, 3, 3, 9, 4); c.quadraticCurveTo(11.4, 4.4, 12, 7); c.quadraticCurveTo(12.6, 4.4, 15, 4); c.bezierCurveTo(21, 3, 24, 13, 12, 21); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.4; c.stroke(); c.fillStyle = '#fff'; c.fillRect(10.8, 8, 2.4, 8); c.fillRect(8, 10.8, 8, 2.4); },
    customers() { ICON.people(); },
    people() { for (const [x, y, k] of [[7, 9, '#3f8fe0'], [17, 9, '#38b48b'], [12, 11, '#ef5f6b']]) { c.fillStyle = k; c.beginPath(); c.roundRect(x - 4, y + 3, 8, 10, 4); c.fill(); c.fillStyle = '#e8b48c'; c.beginPath(); c.arc(x, y, 3.4, 0, 7); c.fill(); } },
    coin() { c.fillStyle = '#e39a12'; c.beginPath(); c.arc(12, 13, 9.4, 0, 7); c.fill(); c.fillStyle = '#ffc933'; c.beginPath(); c.arc(12, 11.6, 9.4, 0, 7); c.fill(); c.strokeStyle = '#e39a12'; c.lineWidth = 1.6; c.beginPath(); c.arc(12, 11.6, 6.6, 0, 7); c.stroke(); c.fillStyle = '#e39a12'; star(12, 11.6, 4.2); },
    star() { c.fillStyle = '#ffc933'; star(12, 12.5, 10); c.strokeStyle = '#c98a0c'; c.lineWidth = 1.4; c.lineJoin = 'round'; c.stroke(); },
    starOff() { c.fillStyle = '#d6d3dd'; star(12, 12.5, 10); },
    lock() { c.strokeStyle = '#7c83a3'; c.lineWidth = 2.6; c.beginPath(); c.arc(12, 9, 5, Math.PI, 0); c.stroke(); c.fillStyle = '#7c83a3'; c.beginPath(); c.roundRect(4.5, 9, 15, 12, 3); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(12, 14.5, 2, 0, 7); c.fill(); },
    brick() { c.fillStyle = '#e07a56'; c.beginPath(); c.roundRect(2, 6, 20, 13, 2.5); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(2, 12.5); c.lineTo(22, 12.5); c.moveTo(12, 6); c.lineTo(12, 12.5); c.moveTo(7, 12.5); c.lineTo(7, 19); c.moveTo(17, 12.5); c.lineTo(17, 19); c.stroke(); },
    look() { c.strokeStyle = INK; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(15.5, 15.5); c.lineTo(21, 21); c.stroke(); c.fillStyle = '#d5f0fa'; c.beginPath(); c.arc(10, 10, 7, 0, 7); c.fill(); c.lineWidth = 2.4; c.stroke(); c.lineCap = 'butt'; },
    dozer() { c.fillStyle = '#ffb400'; c.beginPath(); c.roundRect(7, 8, 11, 8, 2); c.fill(); c.fillStyle = '#bfe6f5'; c.fillRect(9, 3, 6, 6); c.strokeStyle = INK; c.lineWidth = 1.4; c.strokeRect(9, 3, 6, 6); c.fillStyle = '#4a5070'; c.beginPath(); c.roundRect(6, 16, 13, 5.5, 2.7); c.fill(); poly([[1, 9], [4, 9], [4, 18], [1, 21]], '#8b95b3', INK, 1.2); c.fillRect(4, 12, 4, 2); },
    home() { poly([[12, 3], [22, 12], [2, 12]], '#e8604c', INK, 1.4); box2(5, 12, 14, 9, '#fff1d6'); c.fillStyle = '#8a5a3c'; c.fillRect(10, 15, 4, 6); },
    work() { c.fillStyle = '#e2a21b'; poly([[3, 21], [3, 10], [9, 14], [9, 10], [15, 14], [15, 4], [20, 4], [21, 21]], '#e2a21b', INK, 1.4); c.fillStyle = '#fff3c4'; c.fillRect(6, 16, 3, 3); c.fillRect(11, 16, 3, 3); },
    happy() { face('#ffd23f', 1); }, okay() { face('#ffd23f', 0); }, sad() { face('#f5a26b', -1); },
    check() { c.strokeStyle = '#26a65b'; c.lineWidth = 4; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(4, 13); c.lineTo(10, 19); c.lineTo(20, 6); c.stroke(); c.lineCap = 'butt'; },
    no() { c.strokeStyle = '#d6d3dd'; c.lineWidth = 3; c.beginPath(); c.arc(12, 12, 8, 0, 7); c.stroke(); },
    undo() { c.strokeStyle = INK; c.lineWidth = 2.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(8, 9); c.lineTo(15, 9); c.arc(15, 14, 5, -1.57, 1.57); c.lineTo(9, 19); c.stroke(); poly([[9, 3.6], [9, 14.4], [2.5, 9]], INK, INK, 1.4); c.lineCap = 'butt'; },
    go() { poly([[6, 4], [20, 12], [6, 20]], '#26a65b', '#26a65b', 2); },
    fast() { poly([[3, 5], [12, 12], [3, 19]], '#ef7a2e', '#ef7a2e', 2); poly([[12, 5], [21, 12], [12, 19]], '#ef7a2e', '#ef7a2e', 2); },
    pause() { c.fillStyle = INK; c.beginPath(); c.roundRect(5, 4, 5, 16, 2); c.roundRect(14, 4, 5, 16, 2); c.fill(); },
    menu() { c.fillStyle = INK; for (const y of [4.5, 10.5, 16.5]) { c.beginPath(); c.roundRect(3, y, 18, 3.4, 1.7); c.fill(); } },
    lens() { c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath(); c.moveTo(1.5, 12); c.quadraticCurveTo(12, 1, 22.5, 12); c.quadraticCurveTo(12, 23, 1.5, 12); c.fill(); c.stroke(); c.fillStyle = '#33a7e8'; c.beginPath(); c.arc(12, 12, 4.6, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(12, 12, 2.2, 0, 7); c.fill(); },
    gift() { box2(3, 10, 18, 11, '#ef5f6b'); box2(2, 6.5, 20, 4.5, '#ff8d96'); c.fillStyle = '#ffc933'; c.fillRect(10.2, 6.5, 3.6, 14.5); c.strokeStyle = '#ffc933'; c.lineWidth = 2; c.beginPath(); c.ellipse(8.4, 4.6, 3, 2, .5, 0, 7); c.moveTo(18.6, 4); c.ellipse(15.6, 4.6, 3, 2, -.5, 0, 7); c.stroke(); },
    sound() { poly([[2, 9], [7, 9], [13, 4], [13, 20], [7, 15], [2, 15]], INK); c.strokeStyle = INK; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.arc(13, 12, 4.4, -.8, .8); c.moveTo(18.8, 6.4); c.arc(13, 12, 8.2, -.75, .75); c.stroke(); c.lineCap = 'butt'; },
    mute() { poly([[2, 9], [7, 9], [13, 4], [13, 20], [7, 15], [2, 15]], '#9aa0ba'); c.strokeStyle = '#ef4b4b'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(15.5, 8.5); c.lineTo(22, 15.5); c.moveTo(22, 8.5); c.lineTo(15.5, 15.5); c.stroke(); },
    bulb() { c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(12, 9.5, 7, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.4; c.stroke(); c.fillStyle = '#8b95b3'; c.beginPath(); c.roundRect(8.5, 16, 7, 5.5, 2); c.fill(); },
    dino() { c.save(); c.translate(11, 21); c.scale(.36, .36); dino(0, true); c.restore(); },
    ufo() { c.save(); c.translate(12, 15); c.scale(.42, .42); ufo(0); c.restore(); },
    firework() { c.lineWidth = 2; c.lineCap = 'round'; for (let i = 0; i < 10; i++) { const a = i * .628; c.strokeStyle = ['#ef5f6b', '#ffc933', '#3fa7dd', '#8e63ce', '#38b48b'][i % 5]; c.beginPath(); c.moveTo(12 + Math.cos(a) * 4, 12 + Math.sin(a) * 4); c.lineTo(12 + Math.cos(a) * 10, 12 + Math.sin(a) * 10); c.stroke(); } c.lineCap = 'butt'; },
    snow() { c.strokeStyle = '#5bb8e6'; c.lineWidth = 2; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, x = Math.cos(a), y = Math.sin(a); c.beginPath(); c.moveTo(12, 12); c.lineTo(12 + x * 10, 12 + y * 10); for (const s of [.5, -.5]) { c.moveTo(12 + x * 6, 12 + y * 6); c.lineTo(12 + x * 6 + Math.cos(a + s) * 3.6, 12 + y * 6 + Math.sin(a + s) * 3.6); } c.stroke(); } c.lineCap = 'butt'; },
    moon() { c.fillStyle = '#6c7ff0'; c.beginPath(); c.arc(12, 12, 9.5, 0, 7); c.arc(16, 9, 7.6, 0, 7, true); c.fill('evenodd'); },
    puzzle() { c.fillStyle = '#38b48b'; c.strokeStyle = INK; c.lineWidth = 1.4; c.beginPath(); c.moveTo(3, 8); c.lineTo(8, 8); c.arc(10.5, 6, 3, 2.4, .7); c.lineTo(17, 8); c.lineTo(17, 12); c.arc(19, 14.5, 2.8, -2.2, 2.2); c.lineTo(17, 21); c.lineTo(3, 21); c.closePath(); c.fill(); c.stroke(); },
  };
  function box2(x, y, w, h, f) { c.fillStyle = f; c.fillRect(x, y, w, h); c.strokeStyle = INK; c.lineWidth = 1.4; c.strokeRect(x, y, w, h); }
  function star(x, y, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .5 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); }
  function face(col, m) { blob(12, 12, 10, col); c.fillStyle = INK; c.beginPath(); c.arc(8.4, 10, 1.6, 0, 7); c.arc(15.6, 10, 1.6, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.9; c.lineCap = 'round'; c.beginPath(); if (m > 0) c.arc(12, 12, 5.4, .45, 2.7); else if (!m) { c.moveTo(8.5, 16); c.lineTo(15.5, 16); } else c.arc(12, 19.5, 4.6, 3.7, 5.7); c.stroke(); c.lineCap = 'butt'; }

  const icons = new Map(), urls = new Map();
  function icon(name) { let k = icons.get(name); if (!k) { k = document.createElement('canvas'); k.width = k.height = 96; const keep = c; c = k.getContext('2d'); c.scale(4, 4); ICON[name](); c = keep; icons.set(name, k); } return k; }
  function iconURL(name) { if (!urls.has(name)) urls.set(name, icon(name).toDataURL()); return urls.get(name); }
  function spriteURL(name, arg = 0) {                             // toolbar picture of a building, trimmed to its edges
    const key = name + '/' + arg; if (urls.has(key)) return urls.get(key);
    const s = get(name, arg), D = 300, z = 1.6, big = document.createElement('canvas'), g = big.getContext('2d', { willReadFrequently: true }); big.width = big.height = D;
    g.translate(D / 2, D - 80 * z); g.scale(z, z); g.drawImage(s.day, -s.ox, -s.oy, s.w, s.h);
    if (name === 'turbine') withCtx(g, () => blades(0, 16 - 76, .4, 0)); if (name === 'ferris') withCtx(g, () => wheel(0, 32 - 62, .2, 0)); if (name === 'rocket') { const r = get('rocketShip'); g.drawImage(r.day, -r.ox, -r.oy, r.w, r.h); }
    const px = g.getImageData(0, 0, D, D).data; let x0 = D, y0 = D, x1 = 0, y1 = 0; for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) if (px[(y * D + x) * 4 + 3] > 90) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, q = 140 / Math.max(w, h), k = document.createElement('canvas'); k.width = k.height = 144; k.getContext('2d').drawImage(big, x0, y0, w, h, 72 - w * q / 2, 72 - h * q / 2, w * q, h * q); urls.set(key, k.toDataURL()); return urls.get(key);
  }
  function withCtx(g, fn) { const keep = c; c = g; g.save(); fn(); g.restore(); c = keep; }

  // ---------------------------------------------------------------- things that move
  const dim = (hex, n) => n > 0 ? shade(hex, -.5 * n) : hex;
  function blades(x, y, a, n) { for (let i = 0; i < 3; i++) { const t = a + i * 2.094, px = Math.cos(t), py = Math.sin(t); poly([[x, y], [x + px * 9 - py * 2.6, y + py * 9 + px * 2.6], [x + px * 27, y + py * 27], [x + px * 7 + py * 1, y + py * 7 - px * 1]], dim('#ffffff', n), 'rgba(80,95,130,.35)', .6); } c.fillStyle = dim('#ef6a5a', n); c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); }
  function wheel(x, y, a, n) {
    c.strokeStyle = dim('#8e63ce', n); c.lineWidth = 3.4; c.beginPath(); c.moveTo(x - 16, y + 48); c.lineTo(x, y); c.lineTo(x + 16, y + 48); c.stroke();
    c.strokeStyle = dim('#ffffff', n * .6); c.lineWidth = 3; c.beginPath(); c.arc(x, y, 40, 0, 7); c.stroke(); c.lineWidth = 1.3; c.beginPath(); for (let i = 0; i < 8; i++) { const t = a + i * Math.PI / 4; c.moveTo(x, y); c.lineTo(x + Math.cos(t) * 40, y + Math.sin(t) * 40); } c.stroke();
    for (let i = 0; i < 8; i++) { const t = a + i * Math.PI / 4, px = x + Math.cos(t) * 40, py = y + Math.sin(t) * 40; c.fillStyle = ['#ef5f6b', '#ffc933', '#3fa7dd', '#38b48b'][i % 4]; c.beginPath(); c.roundRect(px - 5.5, py, 11, 9, 3); c.fill(); c.fillStyle = n > .5 ? '#ffdf7e' : '#eaf7fc'; c.fillRect(px - 3.5, py + 2, 7, 3); }
    c.fillStyle = '#ffc933'; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill();
  }
  function dino(t, happy) {                                       // feet at 0,0, about 56 tall, looking right
    const b = Math.sin(t * 6) * 1.5, G = '#5bc27e', D = '#3f9f63', L = '#d8f2c0', s = Math.sin(t * 6) * 5;
    c.fillStyle = D; c.beginPath(); c.moveTo(-10, -20 + b); c.quadraticCurveTo(-32, -10, -38, -20 + s * .6); c.quadraticCurveTo(-28, -1, -4, -6); c.fill();
    c.fillStyle = D; c.beginPath(); c.roundRect(-9 - s, -12, 9, 12, 4); c.fill(); c.fillStyle = G; c.beginPath(); c.roundRect(2 + s, -12, 10, 12, 4); c.fill();
    c.fillStyle = '#ffc933'; for (const [x, y] of [[-15, -26], [-14, -36], [-9, -46], [-4, -56]]) { c.beginPath(); c.moveTo(x - 5, y + 3 + b); c.lineTo(x + 3, y - 5 + b); c.lineTo(x + 5, y + 6 + b); c.fill(); }
    blob(0, -22 + b, 17, G); c.fillStyle = L; c.beginPath(); c.ellipse(6, -19 + b, 9, 12, 0, 0, 7); c.fill();
    c.fillStyle = G; c.beginPath(); c.roundRect(-7, -58 + b, 32, 22, 10); c.fill(); c.fillStyle = shade(G, .25); c.beginPath(); c.roundRect(-3, -57 + b, 20, 5, 3); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(8, -50 + b, 5, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(9.6, -50 + b, 2.4, 0, 7); c.arc(22, -51 + b, 1, 0, 7); c.fill();
    c.strokeStyle = INK; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath(); happy ? c.arc(16, -45 + b, 5, .2, 2.4) : (c.moveTo(12, -41 + b), c.lineTo(21, -42 + b)); c.stroke();
    c.strokeStyle = G; c.lineWidth = 4; c.beginPath(); c.moveTo(12, -28 + b); c.lineTo(19, -26 + b - s * .5); c.stroke(); c.lineCap = 'butt';
  }
  function ufo(t) { c.fillStyle = '#bfeaf7'; c.beginPath(); c.arc(0, -6, 14, Math.PI, 0); c.fill(); blob(0, -11, 6, '#7bd86a'); c.fillStyle = INK; c.beginPath(); c.arc(-2, -12, 1.4, 0, 7); c.arc(2.5, -12, 1.4, 0, 7); c.fill(); c.fillStyle = '#a99be8'; c.beginPath(); c.ellipse(0, -3, 28, 9, 0, 0, 7); c.fill(); c.fillStyle = '#7f6fd0'; c.beginPath(); c.ellipse(0, 0, 20, 5, 0, 0, 7); c.fill(); for (let i = 0; i < 5; i++) { c.fillStyle = Math.floor(t * 4 + i) % 2 ? '#ffd23f' : '#ff8fb0'; c.beginPath(); c.arc(-20 + i * 10, -2 + (i % 4 ? 2 : 0), 2.2, 0, 7); c.fill(); } }
  function plane(t) { c.fillStyle = '#ef5f6b'; c.beginPath(); c.ellipse(0, 0, 18, 6, 0, 0, 7); c.fill(); poly([[-16, -2], [-22, -13], [-13, -5]], '#c43f4d'); poly([[-4, -4], [6, -4], [4, -14], [-6, -14]], '#ffc933'); poly([[-6, 3], [6, 3], [10, 9], [-4, 9]], '#ffc933'); c.fillStyle = '#bfe6f5'; c.beginPath(); c.arc(7, -4, 4, Math.PI, 0); c.fill(); c.fillStyle = 'rgba(60,70,110,.5)'; c.beginPath(); c.ellipse(19, 0, 1.6, 9 * Math.abs(Math.sin(t * 40)), 0, 0, 7); c.fill(); }

  return { get, draw, icon, iconURL, spriteURL, shade, withCtx, poly, blades, wheel, dino, ufo, plane, blob, star: (g, x, y, r) => withCtx(g, () => star(x, y, r)), setScale(s) { SCALE = s; cache.clear(); }, names: Object.keys(B), INK };
})();
