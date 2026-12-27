// Puzzle levels. Each level is made from a fixed seed and solved by the computer first,
// so every one can be finished and the three-star target is the true best answer.
'use strict';
const PUZZLE_KINDS = {
  roads: { name: 'Road Maker', pic: 'turbine', blurb: 'Join every home to the windmill with as few bricks as you can.', levels: 14 },
  parks: { name: 'Park Planner', pic: 'park', blurb: 'Give every home a park nearby, using as few parks as you can.', levels: 14 },
  spots: { name: 'Perfect Spot', pic: 'school', blurb: 'Read the clues and find where each building belongs.', levels: 14 },
};
const PARK_R = 2.3;
const cellsOf = n => Array.from({ length: n * n }, (_, i) => [i % n, Math.floor(i / n)]);

// ---- Road Maker. A piece costs 1 brick, a bridge piece costs 3. The solver finds the cheapest network (Dreyfus-Wagner).
const brickCost = (w, i) => w.ter[i] === WATER ? 3 : w.ter[i] === GRASS ? 1 : Infinity;
function cheapest(w, placed, extra = -1) {
  const n = w.n, N = n * n, T = w.targets, K = T.length, full = (1 << K) - 1, cost = new Float64Array(N);
  for (let i = 0; i < N; i++) cost[i] = w.fixed[i] ? Infinity : placed[i] || i === extra ? 0 : brickCost(w, i);
  const dp = Array.from({ length: full + 1 }, () => new Float64Array(N).fill(Infinity));
  const near = i => { const x = i % n, y = i / n | 0, r = []; if (x) r.push(i - 1); if (x < n - 1) r.push(i + 1); if (y) r.push(i - n); if (y < n - 1) r.push(i + n); return r; };
  const nb = Array.from({ length: N }, (_, i) => near(i));
  T.forEach((t, k) => { for (const v of nb[t]) dp[1 << k][v] = cost[v]; });
  for (let S = 1; S <= full; S++) {
    const d = dp[S];
    for (let A = (S - 1) & S; A; A = (A - 1) & S) if (A >= (S ^ A)) { const p = dp[A], q = dp[S ^ A]; for (let v = 0; v < N; v++) { const c = p[v] + q[v] - cost[v]; if (c < d[v]) d[v] = c; } }
    const B = [[]]; for (let v = 0; v < N; v++) if (d[v] < 1e9) (B[d[v]] = B[d[v]] || []).push(v);   // bucket queue, costs are small whole numbers
    for (let c = 0; c < B.length; c++) { const q = B[c]; if (!q) continue; for (let h = 0; h < q.length; h++) { const v = q[h]; if (d[v] !== c) continue; for (const u of nb[v]) { const e = c + cost[u]; if (e < d[u]) { d[u] = e; (B[e] = B[e] || []).push(u); } } } }
  }
  return Math.min(...dp[full]);
}

// ---- Park Planner. Smallest number of parks that reaches every home.
function fewestParks(w, have) {
  const n = w.n, H = w.targets, full = (1 << H.length) - 1, masks = new Set(); let start = 0;
  for (let i = 0; i < n * n; i++) { let m = 0; H.forEach((h, k) => { if (Math.hypot(h % n - i % n, (h / n | 0) - (i / n | 0)) <= PARK_R) m |= 1 << k; }); if (have.has(i)) start |= m; else if (m && w.ter[i] === GRASS && !w.fixed[i]) masks.add(m); }
  let seen = new Set([start]), edge = [start], c = 0;
  while (edge.length) { if (edge.includes(full)) return c; const next = []; for (const s of edge) for (const m of masks) { const t = s | m; if (!seen.has(t)) { seen.add(t); next.push(t); } } edge = next; c++; }
  return Infinity;
}

// ---- Perfect Spot. Clues are facts about where a piece may stand.
const PIECES = { school: 'School', park: 'Park', fire: 'Fire station', clinic: 'Clinic', pump: 'Water pump', work: 'Factory', shop: 'Shop', fountain: 'Fountain' };
const beside = (w, i, f) => { const n = w.n, x = i % n, y = i / n | 0; return DIR4.some(([a, b]) => inside(w, x + a, y + b) && f((y + b) * n + x + a)); };
const gap = (n, a, b) => Math.max(Math.abs(a % n - b % n), Math.abs((a / n | 0) - (b / n | 0)));
const CLUES = {
  water: { say: 'must touch water', ok: (w, i) => beside(w, i, j => w.ter[j] === WATER) },
  road: { say: 'must touch the road', ok: (w, i) => beside(w, i, j => w.fixed[j] === 'road') },
  noroad: { say: 'must not touch the road', ok: (w, i) => !beside(w, i, j => w.fixed[j] === 'road') },
  home: { say: 'must touch a home', ok: (w, i) => beside(w, i, j => w.fixed[j] === 'home') },
  far: { say: 'must be at least 3 squares from every home', ok: (w, i) => w.targets.every(h => gap(w.n, h, i) > 2) },
  tree: { say: 'must touch a tree', ok: (w, i) => beside(w, i, j => w.ter[j] === TREE) },
  notree: { say: 'must not touch a tree', ok: (w, i) => !beside(w, i, j => w.ter[j] === TREE) },
  edge: { say: 'must be on the edge of the map', ok: (w, i) => { const x = i % w.n, y = i / w.n | 0; return !x || !y || x === w.n - 1 || y === w.n - 1; } },
  next: { say: 'must touch the', two: 1, ok: (w, i, j) => Math.abs(i % w.n - j % w.n) + Math.abs((i / w.n | 0) - (j / w.n | 0)) === 1 },
  apart: { say: 'must be at least 3 squares from the', two: 1, ok: (w, i, j) => gap(w.n, i, j) > 2 },
};
const clueText = (piece, [c, other]) => `The ${PIECES[piece].toLowerCase()} ${CLUES[c].say}${other ? ' ' + PIECES[other].toLowerCase() : ''}.`;
function solveSpots(w, limit = 200) {
  const free = []; for (let i = 0; i < w.n * w.n; i++) if (w.ter[i] === GRASS && !w.fixed[i]) free.push(i);
  const P = w.pieces, spots = P.map(p => free.filter(i => w.clues[p].every(([c, o]) => o || CLUES[c].ok(w, i))));
  const sols = [], pos = {};
  (function go(k) {
    if (sols.length >= limit) return; if (k === P.length) { sols.push({ ...pos }); return; }
    for (const i of spots[k]) { if (Object.values(pos).includes(i)) continue; pos[P[k]] = i;
      let ok = true; for (let a = 0; ok && a <= k; a++) for (const [c, o] of w.clues[P[a]]) if (o && pos[o] !== undefined && !CLUES[c].ok(w, pos[P[a]], pos[o])) { ok = false; break; }
      if (ok) go(k + 1); delete pos[P[k]]; if (sols.length >= limit) return; }
  })(0);
  return sols;
}

function scatter(w, rand, share, what) { const n = w.n; for (let i = 0; i < n * n; i++) if (!w.fixed[i] && w.ter[i] === GRASS && rand() < share) w.ter[i] = what; }
function stream(w, rand, wide = 1) { const n = w.n, tall = rand() < .5; let p = 2 + Math.floor(rand() * (n - 4)); for (let k = 0; k < n; k++) { for (let q = 0; q < wide; q++) { const i = tall ? k * n + Math.min(n - 1, p + q) : Math.min(n - 1, p + q) * n + k; w.ter[i] = WATER; } if (rand() < .35) { const np = Math.max(1, Math.min(n - 2, p + (rand() < .5 ? -1 : 1))); w.ter[tall ? k * n + np : np * n + k] = WATER; p = np; } } }
function drop(w, rand, count, minGap) { const n = w.n, out = []; let tries = 0; while (out.length < count && tries++ < 400) { const i = Math.floor(rand() * n * n); if (w.ter[i] !== GRASS || w.fixed[i] || out.some(j => gap(n, i, j) < minGap)) continue; out.push(i); w.fixed[i] = 'home'; } return out.length === count ? out : null; }

function makePuzzle(kind, level) {
  for (let salt = 0; salt < 4000; salt++) {
    const rand = mulberry(({ roads: 11, parks: 23, spots: 37 })[kind] * 100003 + level * 7919 + salt * 31), L = level;
    const n = kind === 'roads' ? Math.min(10, 6 + Math.floor(L / 3)) : kind === 'parks' ? Math.min(11, 6 + Math.floor(L / 2.6)) : Math.min(8, 5 + Math.floor(L / 4));
    const w = newWorld(n, { puzzle: kind, level, fixed: new Array(n * n).fill(0), targets: [] });
    if (kind === 'roads') {
      const homes = Math.min(6, 2 + Math.floor(L / 2.6)); if (L > 2 && L % 3 !== 0) stream(w, rand, L > 9 ? 2 : 1); if (L > 1) scatter(w, rand, .04 + Math.min(.12, L * .01), ROCK);
      const t = drop(w, rand, homes + 1, 2); if (!t) continue; w.targets = t; w.fixed[t[0]] = 'turbine';
      const best = cheapest(w, {}); if (!(best < 60) || best < 3 + L * .9) continue; w.best = best; w.budget = best + Math.max(3, Math.ceil(best * .4)); return w;
    }
    if (kind === 'parks') {
      const homes = Math.min(11, 3 + Math.floor(L * .65)); if (L > 1) scatter(w, rand, Math.min(.38, .08 + L * .025), TREE); if (L > 3 && L % 2) stream(w, rand);
      const t = drop(w, rand, homes, L < 5 ? 1 : 2) || null; if (!t) continue; w.targets = t; const best = fewestParks(w, new Set()), goal = Math.min(5, 1 + Math.ceil(L / 3.5));
      if (best !== goal) continue; w.best = best; w.budget = best + 2; return w;
    }
    const count = Math.min(5, 2 + Math.floor(L / 3.4)); if (L % 2 || L > 3) stream(w, rand); 
    { const row = 1 + Math.floor(rand() * (n - 2)), tall = rand() < .5; for (let k = 0; k < n; k++) { const i = tall ? k * n + row : row * n + k; if (w.ter[i] === GRASS || w.ter[i] === WATER) w.fixed[i] = 'road'; } }
    const t = drop(w, rand, Math.min(4, 2 + Math.floor(L / 5)), 2); if (!t) continue; w.targets = t; scatter(w, rand, .14, TREE);
    const names = Object.keys(PIECES); for (let k = names.length; k-- > 1;) { const j = Math.floor(rand() * (k + 1)); [names[k], names[j]] = [names[j], names[k]]; } names.length = count; w.pieces = names; w.clues = {};
    const wet = w.ter.some(v => v === WATER);
    names.forEach((p, k) => {
      const pool = ['road', 'noroad', 'home', 'far', 'tree', 'notree', 'edge']; if (wet) pool.push('water', 'water'); if (p === 'pump' && wet) pool.push('water', 'water', 'water');
      const own = p === 'work' ? ['far'] : p === 'pump' && wet ? ['water'] : [pool[Math.floor(rand() * pool.length)]];
      const clash = { road: 'noroad', noroad: 'road', home: 'far', far: 'home', tree: 'notree', notree: 'tree' };
      if (L > 2 || k === 0) { const e = pool[Math.floor(rand() * pool.length)]; if (!own.includes(e) && !own.includes(clash[e])) own.push(e); }
      const cl = own.map(c => [c]); if (k && L > 0 && rand() < .75) { if (cl.length > 1) cl.pop(); cl.push([rand() < .55 ? 'next' : 'apart', names[Math.floor(rand() * k)]]); } w.clues[p] = cl;
    });
    const sols = solveSpots(w, 40), cap = Math.max(1, 14 - L); if (!sols.length || sols.length > cap) continue;
    w.sols = sols; w.best = count; w.budget = count; return w;
  }
  return null;
}

// ---- playing a level.  w.put maps a cell to the piece the child placed there.
function readPuzzle(w) {
  const n = w.n, put = w.put, spots = Object.keys(put).map(Number);
  if (w.puzzle === 'roads') {
    const seen = new Set(), q = []; const push = i => { if (put[i] && !seen.has(i)) { seen.add(i); q.push(i); } }, around = (i, f) => DIR4.forEach(([a, b]) => { const x = i % n + a, y = (i / n | 0) + b; if (inside(w, x, y)) f(y * n + x); });
    around(w.targets[0], push); while (q.length) around(q.pop(), push);
    const joined = w.targets.map((t, k) => { if (!k) return true; let ok = false; around(t, i => { if (seen.has(i)) ok = true; }); return ok; });
    const used = spots.reduce((s, i) => s + brickCost(w, i), 0), won = joined.every(Boolean);
    return { good: joined, used, won, stars: !won ? 0 : used <= w.best ? 3 : used <= w.best + 2 ? 2 : 1, live: seen };
  }
  if (w.puzzle === 'parks') {
    const good = w.targets.map(h => spots.some(i => Math.hypot(h % n - i % n, (h / n | 0) - (i / n | 0)) <= PARK_R)), won = good.every(Boolean), used = spots.length;
    return { good, used, won, stars: !won ? 0 : used <= w.best ? 3 : used === w.best + 1 ? 2 : 1 };
  }
  const pos = {}; for (const i of spots) pos[put[i]] = i;
  const rules = []; for (const p of w.pieces) for (const cl of w.clues[p]) { const [c, o] = cl, a = pos[p], b = o && pos[o]; rules.push({ p, text: clueText(p, cl), short: clueText(p, cl).replace(/^The .*? must (not )?(\w)/, (m, no, c) => no ? 'Must not ' + c : c.toUpperCase()+ '').replace(/^Be at/, 'At').replace(/^Be on/, 'On').replace(/^Touch/, 'Touches'), ok: a !== undefined && (!o || b !== undefined) && CLUES[c].ok(w, a, b) }); }
  const won = w.pieces.every(p => pos[p] !== undefined) && rules.every(r => r.ok);
  return { rules, pos, used: spots.length, won, stars: won ? Math.max(1, 3 - (w.hints || 0)) : 0, good: w.targets.map(() => true) };
}
// a square that is part of a best answer from here, or -1
function hintFor(w) {
  const n = w.n, N = n * n, put = w.put;
  if (w.puzzle === 'roads') { const base = cheapest(w, put); const order = []; for (let i = 0; i < N; i++) if (!put[i] && !w.fixed[i] && brickCost(w, i) < 9) order.push(i); const near = i => beside(w, i, j => put[j] || w.fixed[j]) ? 0 : 1; order.sort((a, b) => near(a) - near(b)); for (const i of order) if (cheapest(w, put, i) === base - brickCost(w, i)) return { i }; return null; }
  if (w.puzzle === 'parks') { const have = new Set(Object.keys(put).map(Number)), base = fewestParks(w, have); for (let i = 0; i < N; i++) if (!have.has(i) && w.ter[i] === GRASS && !w.fixed[i] && base > 0) { have.add(i); const b = fewestParks(w, have); have.delete(i); if (b === base - 1) return { i }; } return null; }
  const { pos } = readPuzzle(w); let best = null, score = -1; for (const s of w.sols) { const k = w.pieces.filter(p => pos[p] === s[p]).length; if (k > score) { score = k; best = s; } }
  const p = w.pieces.find(q => pos[q] !== best[q]); return p ? { i: best[p], piece: p } : null;
}
