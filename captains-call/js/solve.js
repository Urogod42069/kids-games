// The rules of each puzzle, and solvers that prove a level can be finished and power the hints.
'use strict';
const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];

// ---- Gus: slide the boats. A boat is [x, y, length, 'h' or 'v']; boat 0 is ours and leaves through the right side of its row.
const Harbour = {
  N: 6,
  grid(b) { const g = new Int8Array(36).fill(-1); b.forEach(([x, y, l, d], i) => { for (let k = 0; k < l; k++) g[(y + (d === 'v' ? k : 0)) * 6 + x + (d === 'h' ? k : 0)] = i; }); return g; },
  range(b, i) {                                                  // how far boat i can slide each way
    const g = this.grid(b), [x, y, l, d] = b[i], free = (px, py) => px >= 0 && py >= 0 && px < 6 && py < 6 && g[py * 6 + px] < 0; let lo = 0, hi = 0;
    if (d === 'h') { while (free(x + lo - 1, y)) lo--; while (free(x + l + hi, y)) hi++; } else { while (free(x, y + lo - 1)) lo--; while (free(x, y + l + hi)) hi++; }
    return [lo, hi];
  },
  won: b => b[0][0] + b[0][2] === 6,
  solve(b, cap = 60000) {                                        // fewest slides, as a list of [boat, distance]
    const pos = s => b.map((q, i) => q[3] === 'h' ? [s[i], q[1], q[2], 'h'] : [q[0], s[i], q[2], 'v']);
    const s0 = b.map(q => q[3] === 'h' ? q[0] : q[1]), seen = new Map([[s0.join(''), null]]), q = [s0];
    for (let h = 0; h < q.length && h < cap; h++) {
      const s = q[h], p = pos(s), key = s.join('');
      if (this.won(p)) { const out = []; let k = key; while (seen.get(k)) { const [pk, i, d] = seen.get(k); out.unshift([i, d]); k = pk; } return out; }
      const g = this.grid(p);
      p.forEach(([x, y, l, d], i) => {
        for (const dir of [-1, 1]) for (let n = 1; ; n++) {
          const c = dir < 0 ? -n : l - 1 + n, cx = d === 'h' ? x + c : x, cy = d === 'v' ? y + c : y;
          if (cx < 0 || cy < 0 || cx > 5 || cy > 5 || g[cy * 6 + cx] >= 0) break;
          const t = s.slice(); t[i] += dir * n; const tk = t.join(''); if (!seen.has(tk)) { seen.set(tk, [key, i, dir * n]); q.push(t); }
        }
      });
    }
    return null;
  }
};

// ---- Odette: bend the light. Colours are bits: 1 red, 2 blue, 4 yellow. Pieces: '/' and '\' mirrors, 'x' and 'y' are half-mirrors the same two ways.
const Light = {
  trace(lv, put) {
    const { w, h } = lv, at = {}, got = lv.lanterns.map(() => 0), rays = [], seen = new Set();
    lv.rocks.forEach(c => at[c] = '#'); (lv.fixed || []).forEach(([c, p]) => at[c] = p); for (const c in put) at[c] = put[c];
    lv.lanterns.forEach(([c], i) => at[c] = i); lv.lamps.forEach(([c]) => at[c] = '#');
    const q = lv.lamps.map(([c, d, col]) => [c % w, c / w | 0, d, col]);
    while (q.length) {
      let [x, y, d, col] = q.pop(); const k0 = `${x},${y},${d},${col}`; if (seen.has(k0)) continue; seen.add(k0);
      const sx = x, sy = y; let end = .5;
      for (;;) {
        x += DX[d]; y += DY[d]; if (x < 0 || y < 0 || x >= w || y >= h) break;
        const p = at[y * w + x]; if (p === undefined) continue;
        if (p === '#') break; end = 0;
        if (typeof p === 'number') { got[p] |= col; break; }
        const r = p === '/' || p === 'x' ? [3, 2, 1, 0][d] : [1, 0, 3, 2][d];
        q.push([x, y, r, col]); if (p === 'x' || p === 'y') q.push([x, y, d, col]); break;
      }
      rays.push([sx, sy, x - DX[d] * end, y - DY[d] * end, col]);
    }
    return { rays, got, won: lv.lanterns.every(([, c], i) => got[i] === c) };
  },
  cells(lv, put) { const out = new Set(), bad = new Set([...lv.rocks, ...(lv.fixed || []).map(f => f[0]), ...lv.lanterns.map(f => f[0]), ...lv.lamps.map(f => f[0])]);
    for (const [a, b, c, d] of this.trace(lv, put).rays) { const n = Math.floor(Math.max(Math.abs(c - a), Math.abs(d - b))); for (let i = 1; i <= n; i++) { const k = (b + Math.sign(d - b) * i) * lv.w + a + Math.sign(c - a) * i; if (!bad.has(k) && !(k in put)) out.add(k); } } return [...out]; },
  solve(lv, mirrors, halves) {                                    // any answer using at most this many pieces
    const seen = new Set();
    const go = (put, m, s) => {
      if (this.trace(lv, put).won) return put; if (!m && !s) return null;
      const k = Object.keys(put).map(c => c + put[c]).join(); if (seen.has(k)) return null; seen.add(k);
      for (const c of this.cells(lv, put)) for (const p of (m ? '/\\' : '') + (s ? 'xy' : '')) { const r = go({ ...put, [c]: p }, m - ('/\\'.includes(p) ? 1 : 0), s - ('xy'.includes(p) ? 1 : 0)); if (r) return r; }
      return null;
    };
    return go({}, mirrors, halves);
  }
};

// ---- Tick: give the orders. An order is [what, times]: F forward, L and R turn, T do my trick.
const Orders = {
  read(rows) { const w = rows[0].length, h = rows.length, o = { w, h, rocks: new Set(), pearls: [] }; rows.forEach((r, y) => [...r].forEach((c, x) => { const i = y * w + x; if (c === '#') o.rocks.add(i); if (c === 'o') o.pearls.push(i); if (c === 'G') o.goal = i; if ('>v<^'.includes(c)) { o.start = i; o.dir = '>v<^'.indexOf(c); } })); return o; },
  *run(b, main, trick) {                                          // gives each step: where Tick is and which orders are being followed
    let x = b.start % b.w, y = b.start / b.w | 0, d = b.dir, got = 0, n = 0; const full = (1 << b.pearls.length) - 1;
    const steps = function* () { for (let i = 0; i < main.length; i++) for (let r = 0; r < main[i][1]; r++) { if (main[i][0] === 'T') { for (let j = 0; j < trick.length; j++) for (let s = 0; s < trick[j][1]; s++) yield [trick[j][0], i, j]; } else yield [main[i][0], i, -1]; } };
    for (const [c, i, j] of steps()) {
      if (++n > 400) return; let bonk = false;
      if (c === 'L') d = (d + 3) % 4; else if (c === 'R') d = (d + 1) % 4; else { const nx = x + DX[d], ny = y + DY[d]; if (nx < 0 || ny < 0 || nx >= b.w || ny >= b.h || b.rocks.has(ny * b.w + nx)) bonk = true; else { x = nx; y = ny; const p = b.pearls.indexOf(y * b.w + x); if (p >= 0) got |= 1 << p; } }
      const won = got === full && y * b.w + x === b.goal; yield { x, y, d, c, i, j, got, bonk, won }; if (bonk || won) return;
    }
  },
  wins(b, main, trick) { let l; for (l of this.run(b, main, trick)); return !!(l && l.won); },
  solve(b, slots, trickSlots, reps) {                             // fewest slots, trying every possible trick
    const N = b.w * b.h, full = (1 << b.pearls.length) - 1, R = reps ? 4 : 1, atoms = []; for (const c of 'FLR') for (let r = 1; r <= (c === 'F' ? R : Math.min(R, 2)); r++) atoms.push([c, r]);
    const step = (s, c) => { let [p, d, g] = s; if (c === 'L') return [p, (d + 3) % 4, g]; if (c === 'R') return [p, (d + 1) % 4, g]; const x = p % b.w + DX[d], y = (p / b.w | 0) + DY[d]; if (x < 0 || y < 0 || x >= b.w || y >= b.h || b.rocks.has(y * b.w + x)) return null; p = y * b.w + x; const k = b.pearls.indexOf(p); return [p, d, k >= 0 ? g | 1 << k : g]; };
    const doAtom = (s, a, trick) => { for (let r = 0; r < a[1]; r++) { if (a[0] === 'T') { for (const t of trick) { s = doAtom(s, t); if (!s || s.won) return s; } } else { s = step(s, a[0]); if (!s) return null; if (s[0] === b.goal && s[2] === full) { s.won = true; return s; } } } return s; };
    let best = null, lim = slots;
    const bfs = trick => {
      const A = trick.length ? [...atoms, ...Array.from({ length: R }, (_, r) => ['T', r + 1])] : atoms, id = s => (s[2] * N + s[0]) * 4 + s[1], s0 = [b.start, b.dir, 0], seen = new Map([[id(s0), []]]); let q = [s0];
      for (let n = 1; n <= lim; n++) { const nx = []; for (const s of q) for (const a of A) { const t = doAtom(s, a, trick); if (!t) continue; const p = seen.get(id(s)); if (t.won) { best = { main: [...p, a], trick, n }; lim = n - 1; return; } if (!seen.has(id(t))) { seen.set(id(t), [...p, a]); nx.push(t); } } q = nx; }
    };
    bfs([]); const plain = best && best.n;
    const build = (t, k) => { if (t.length > 1) bfs(t); if (k) for (const a of atoms) if (!t.length || t[t.length - 1][0] !== a[0]) build([...t, a], k - 1); };
    if (trickSlots) build([], trickSlots);
    return best && { ...best, plain };
  }
};

// ---- Marigold: ferry everyone across. State: who is on the far side (bits), which side the boat is on, time used.
const Ferry = {
  trouble(lv, far, side) {                                        // returns what goes wrong, or null
    for (const s of [0, 1]) {
      const here = lv.who.filter((_, i) => (far >> i & 1) === s);
      if (lv.rule === 'pirates') { const p = here.filter(k => k.startsWith('pirate')).length, m = here.length - p; if (m && p > m) return { side: s, pirates: true }; }
      else if (s !== side) for (const [a, b] of lv.eats || []) if (here.includes(a) && here.includes(b)) return { side: s, a, b };
    }
    return null;
  },
  size: (lv, i) => (lv.size && lv.size[lv.who[i]]) || 1,
  rows: (lv, load) => lv.keeper || load.length > 0,
  *loads(lv, far, side) { const on = lv.who.map((_, i) => i).filter(i => (far >> i & 1) === side); for (let m = 0; m < 1 << on.length; m++) { const l = on.filter((_, k) => m >> k & 1); if (l.reduce((a, i) => a + this.size(lv, i), 0) <= lv.cap && this.rows(lv, l)) yield l; } },
  cost: (lv, load) => lv.time ? Math.max(...load.map(i => lv.time[i])) : 1,
  solve(lv, far = 0, side = 0) {                                  // fewest crossings, or least time
    const full = (1 << lv.who.length) - 1, D = new Map([[far * 2 + side, 0]]), P = new Map(), B = [[[far, side]]];
    for (let c = 0; c < B.length && c < 200; c++) for (const [f, s] of B[c] || []) {
      const k = f * 2 + s; if (D.get(k) !== c) continue;
      if (f === full) { const path = []; let j = k; while (P.has(j)) { const [pj, l] = P.get(j); path.unshift(l); j = pj; } return { path, cost: c }; }
      for (const l of this.loads(lv, f, s)) { const g = l.reduce((a, i) => a ^ 1 << i, f), t = 1 - s; if (this.trouble(lv, g, t)) continue; const e = c + this.cost(lv, l), j = g * 2 + t; if (!(D.get(j) <= e)) { D.set(j, e); P.set(j, [k, l]); (B[e] = B[e] || []).push([g, t]); } }
    }
    return null;
  }
};

// ---- Plume: work out who goes where. A clue is [kind, a, b, c]; seats count from 0 at the left (or the bottom, or first in a race).
const Mystery = {
  test: {
    at: (p, a, i) => p[a] === i, not: (p, a, i) => p[a] !== i, next: (p, a, b) => Math.abs(p[a] - p[b]) === 1, apart: (p, a, b) => Math.abs(p[a] - p[b]) !== 1, before: (p, a, b) => p[a] < p[b], just: (p, a, b) => p[a] + 1 === p[b],
    end: (p, a, n) => p[a] === 0 || p[a] === n - 1, mid: (p, a, n) => p[a] > 0 && p[a] < n - 1, same: (p, a, b) => p[a] === p[b], diff: (p, a, b) => p[a] !== p[b], gap: (p, a, b, k) => Math.abs(p[a] - p[b]) === k + 1, between: (p, a, b, c) => (p[b] - p[a]) * (p[c] - p[a]) < 0,
    none: (p, a, b, c) => p[a] !== p[c] && p[b] !== p[c]
  },
  ok(clue, p) { return this.test[clue[0]](p, ...clue.slice(1)); },
  answers(lv, stop = 2) {                                         // every arrangement that fits (with a fib, exactly one clue is false)
    const n = lv.seats, out = [], perms = []; (function go(a, r) { r.length ? r.forEach((x, i) => go([...a, x], r.filter((_, j) => j !== i))) : perms.push(a); })([], [...Array(n).keys()]);
    const walk = (k, p) => { if (out.length >= stop) return; if (k === lv.sets.length) { const bad = lv.clues.filter(([, c]) => !this.ok(c, p)).length; if (bad === (lv.fib ? 1 : 0)) out.push({ ...p }); return; } for (const q of perms) { const t = { ...p }; lv.sets[k].forEach((x, i) => t[x] = q[i]); if (!lv.fib && lv.clues.some(([, c]) => c.slice(1).every(v => typeof v === 'number' || v in t) && !this.ok(c, t))) continue; walk(k + 1, t); } };
    walk(0, {}); return out;
  }
};
if (typeof module !== 'undefined') module.exports = { Harbour, Light, Orders, Ferry, Mystery, DX, DY };
