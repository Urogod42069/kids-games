// The town itself: the map, what each building needs, and how the town grows.
// Nothing in this file touches the screen, so the tests can run it on its own.
'use strict';
const GRASS = 0, WATER = 1, TREE = 2, ROCK = 3;

// kind: road | zone | service | nature.  cost in coins.  at = people needed before it unlocks.
const TYPES = {
  road:   { name: 'Road', cost: 10, tip: 'Drag to draw a road. Roads carry power and water too. Over water, a road becomes a bridge.' },
  home:   { name: 'Homes', cost: 20, zone: 1, pic: 'home1', tip: 'Drag next to a road. Families move in when a home has a road, power and water.' },
  shop:   { name: 'Shops', cost: 20, zone: 1, pic: 'shop1', tip: 'Drag next to a road, close to homes. Shops need customers.' },
  work:   { name: 'Work', cost: 20, zone: 1, pic: 'work2', tip: 'Drag next to a road. Workplaces give people jobs, but factories puff smoke, so keep them away from homes.' },
  turbine:{ name: 'Windmill', cost: 150, group: 'utility', power: 12, upkeep: 2, tip: 'Makes 12 power. It must touch a road.' },
  pump:   { name: 'Water pump', cost: 120, group: 'utility', water: 24, upkeep: 2, shore: 1, tip: 'Makes 24 water. It must sit beside a river or lake, and touch a road.' },
  tower:  { name: 'Water tower', cost: 220, group: 'utility', water: 12, upkeep: 2, at: 60, tip: 'Makes 12 water, and it can go anywhere next to a road.' },
  solar:  { name: 'Solar farm', cost: 520, size: 2, group: 'utility', power: 45, upkeep: 5, at: 250, tip: 'Makes 45 clean power. It is big, so save it some room.' },
  steam:  { name: 'Steam plant', cost: 450, size: 2, group: 'utility', power: 70, upkeep: 12, smoke: [1.7, 5.5], at: 120, tip: 'Makes 70 power, but it is very smoky. Keep it far from homes.' },
  park:   { name: 'Park', cost: 50, group: 'helper', cover: ['play', 3.6], upkeep: 1, clean: .35, free: 1, tip: 'People love parks nearby. Trees clean the air too.' },
  school: { name: 'School', cost: 300, group: 'helper', cover: ['school', 6.5], upkeep: 6, at: 40, tip: 'Helps every home and workplace inside its circle.' },
  fire:   { name: 'Fire station', cost: 260, group: 'helper', cover: ['fire', 7], upkeep: 6, at: 60, tip: 'Fire trucks rush to any fire inside the circle.' },
  clinic: { name: 'Clinic', cost: 320, group: 'helper', cover: ['clinic', 7], upkeep: 7, at: 110, tip: 'Keeps everyone inside its circle healthy.' },
  playground: { name: 'Playground', cost: 120, group: 'fun', cover: ['play', 4.6], upkeep: 2, free: 1, tip: 'A bigger circle of fun than a park.' },
  fountain:   { name: 'Fountain', cost: 90, group: 'fun', cover: ['play', 3.2], upkeep: 1, clean: .2, free: 1, at: 80, tip: 'Splashy and pretty.' },
  ferris:  { name: 'Ferris wheel', cost: 900, size: 2, group: 'fun', cover: ['play', 8], upkeep: 6, at: 200, tip: 'Everyone for blocks around wants a ride.' },
  museum:  { name: 'Dino museum', cost: 1400, size: 2, group: 'fun', cover: ['play', 9], upkeep: 8, at: 400, tip: 'Real dinosaur bones! Well, nearly.' },
  stadium: { name: 'Stadium', cost: 2200, size: 2, group: 'fun', cover: ['play', 10], upkeep: 10, at: 700, tip: 'The whole town comes to cheer.' },
  castle:  { name: 'Castle', cost: 3500, size: 2, group: 'fun', cover: ['play', 11], upkeep: 10, at: 1100, tip: 'Every great town deserves a castle.' },
  rocket:  { name: 'Rocket pad', cost: 5000, size: 2, group: 'fun', cover: ['play', 11], upkeep: 12, at: 1600, tip: 'Tap the rocket to launch it!' },
  tree:    { name: 'Trees', cost: 10, tip: 'Trees around a home help clear away smoke.' },
};
const PEOPLE = [0, 4, 12, 30], SHOPJOBS = [0, 3, 8, 20], WORKJOBS = [0, 5, 12, 25];

const NEEDS = {
  road:   { name: 'A road next door', fix: 'Draw a road that touches it.' },
  power:  { name: 'Power', fix: 'Join it by road to a windmill with power to spare.' },
  water:  { name: 'Water', fix: 'Join it by road to a pump with water to spare.' },
  play:   { name: 'Somewhere to play', fix: 'Put a park or a fun place close by.' },
  shop:   { name: 'A shop nearby', fix: 'Add shops within a few steps.' },
  clean:  { name: 'Clean air', fix: 'Too smoky here! Plant trees around it, or move the smoke away.' },
  school: { name: 'A school', fix: 'Build a school whose circle reaches here.' },
  fire:   { name: 'A fire station', fix: 'Build a fire station whose circle reaches here.' },
  clinic: { name: 'A clinic', fix: 'Build a clinic whose circle reaches here.' },
  customers: { name: 'Customers nearby', fix: 'Shops need more people living close by.' },
};
const LADDER = {                                    // what each building needs to reach level 1, 2 and 3
  home: [['road', 'power', 'water'], ['play', 'shop', 'clean'], ['school', 'fire', 'clinic']],
  shop: [['road', 'power'], ['water', 'customers'], ['play', 'fire']],
  work: [['road', 'power'], ['water', 'fire'], ['school', 'clinic']],
};
const LEVELS = [[0, 'Meadow'], [20, 'Hamlet'], [80, 'Village'], [250, 'Town'], [600, 'Big town'], [1200, 'City'], [2500, 'Mega city']];

const DIR4 = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const newWorld = (n, extra) => Object.assign({ n, ter: new Uint8Array(n * n), g: new Array(n * n).fill(null), objs: [], coins: 2500, time: 0, people: 0, jobs: 0, happy: 100, demand: { home: 1, shop: 0, work: 0 }, quest: 0, free: false, best: 0, dirty: true, nets: {} }, extra);
const inside = (w, x, y) => x >= 0 && y >= 0 && x < w.n && y < w.n;
const at = (w, x, y) => inside(w, x, y) ? w.g[y * w.n + x] : null;
const terAt = (w, x, y) => inside(w, x, y) ? w.ter[y * w.n + x] : -1;
const sizeOf = t => TYPES[t].size || 1;
const isRoad = (w, x, y) => { const o = at(w, x, y); return !!o && o.t === 'road'; };

function eachCell(o, fn) { const s = sizeOf(o.t); for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) fn(o.x + i, o.y + j); }
function eachSide(x, y, s, fn) { for (let k = 0; k < s; k++) { fn(x + k, y - 1); fn(x + k, y + s); fn(x - 1, y + k); fn(x + s, y + k); } }

function costAt(w, t, x, y) { return t === 'road' && terAt(w, x, y) === WATER ? 40 : TYPES[t].cost; }
// returns '' when it fits, or a short reason a child can act on
function whyNot(w, t, x, y) {
  const s = sizeOf(t);
  for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
    if (!inside(w, x + i, y + j)) return 'That is off the edge of the map.';
    if (at(w, x + i, y + j)) return s > 1 ? `This needs a clear space, ${s} by ${s}.` : 'Something is already there.';
    const T = terAt(w, x + i, y + j);
    if (T === WATER && t !== 'road') return t === 'pump' ? 'Pumps go on the land beside the water.' : 'That would get very wet!';
    if (T === ROCK) return 'A big rock is in the way.';
    if (T === TREE && t === 'tree') return 'There are already trees here.';
  }
  if (TYPES[t].shore) { let ok = false; eachSide(x, y, s, (a, b) => { if (terAt(w, a, b) === WATER) ok = true; }); if (!ok) return 'A pump must sit right beside water.'; }
  return '';
}
function addObj(w, t, x, y, extra) {
  const o = Object.assign({ t, x, y, k: (x + y * 2 + (x * y % 5 > 2 ? 1 : 0)) % 3, lvl: 0, sad: 0 }, extra);
  eachCell(o, (a, b) => { const i = b * w.n + a; w.g[i] = o; if (w.ter[i] === TREE) w.ter[i] = GRASS; });
  w.objs.push(o); w.dirty = true; return o;
}
function removeObj(w, o) { eachCell(o, (a, b) => { w.g[b * w.n + a] = null; }); w.objs.splice(w.objs.indexOf(o), 1); w.dirty = true; }

const powerUse = o => { const T = TYPES[o.t]; if (T.zone) return Math.max(1, o.lvl); if (T.free || T.power || T.water || o.t === 'road') return 0; return sizeOf(o.t); };
const waterUse = o => o.t === 'home' ? Math.max(1, o.lvl) : TYPES[o.t].zone && o.lvl > 1 ? o.lvl - 1 : 0;

// Work out which road networks exist, who gets power and water, and what every service reaches.
function analyse(w) {
  const n = w.n, N = n * n, up = new Int32Array(N); for (let i = 0; i < N; i++) up[i] = i;
  const find = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, join = (a, b) => { up[find(a)] = find(b); };
  for (const o of w.objs) {
    const i = o.y * n + o.x; o.road = o.t === 'road';
    if (o.road) { if (isRoad(w, o.x + 1, o.y)) join(i, i + 1); if (isRoad(w, o.x, o.y + 1)) join(i, i + n); }
    else eachSide(o.x, o.y, sizeOf(o.t), (a, b) => { if (isRoad(w, a, b)) { o.road = true; join(i, b * n + a); } });
  }
  const nets = {}, net = o => { const r = find(o.y * n + o.x); return nets[r] || (nets[r] = { ps: 0, pd: 0, ws: 0, wd: 0, pu: 0, wu: 0 }); };
  for (const o of w.objs) { o.net = o.road ? net(o) : null; if (!o.net) continue; const T = TYPES[o.t]; o.net.ps += T.power || 0; o.net.ws += T.water || 0; o.net.pd += powerUse(o); o.net.wd += waterUse(o); }
  for (const pass of [0, 1]) for (const o of w.objs) {           // helpers first, then the oldest buildings
    if (!!TYPES[o.t].zone !== !!pass) continue;
    const p = powerUse(o), q = waterUse(o), m = o.net;
    o.power = p === 0 ? true : !!m && m.pu + p <= m.ps; if (o.power && p) m.pu += p;
    o.water = q === 0 ? !!m && m.ws > 0 : !!m && m.wu + q <= m.ws; if (o.water && q) m.wu += q;
  }
  w.nets = nets;
  const cover = w.cover = {}; for (const k of ['play', 'school', 'fire', 'clinic', 'shop']) cover[k] = new Uint8Array(N);
  const smoke = w.smoke = new Float32Array(N), crowd = w.crowd = new Float32Array(N);
  const spread = (o, r, fn) => { const h = (sizeOf(o.t) - 1) / 2, cx = o.x + h, cy = o.y + h, R = Math.ceil(r + h); for (let y = Math.max(0, Math.floor(cy - R)); y <= Math.min(n - 1, cy + R); y++) for (let x = Math.max(0, Math.floor(cx - R)); x <= Math.min(n - 1, cx + R); x++) { const d = Math.hypot(x - cx, y - cy); if (d <= r) fn(y * n + x, d); } };
  for (const o of w.objs) {
    const T = TYPES[o.t]; o.on = T.free ? true : o.road && o.power;
    if (T.cover && o.on) spread(o, T.cover[1], i => { cover[T.cover[0]][i] = 1; });
    if (o.t === 'shop' && o.lvl && o.power) spread(o, 5.2, i => { cover.shop[i] = 1; });
    if (o.t === 'home' && o.lvl) spread(o, 5.2, i => { crowd[i] += PEOPLE[o.lvl]; });
    const S = T.smoke && o.road ? T.smoke : o.t === 'work' && o.lvl === 1 ? [.5, 2.6] : o.t === 'work' && o.lvl === 2 ? [1.05, 3.8] : null;
    if (S) spread(o, S[1], (i, d) => { smoke[i] += S[0] * (1 - d / (S[1] + .4)); });
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {        // trees and parks clean the air next to them
    let f = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { if (terAt(w, x + i, y + j) === TREE) f += .15; const o = at(w, x + i, y + j); if (o && TYPES[o.t].clean) f += TYPES[o.t].clean; }
    smoke[y * n + x] = Math.max(0, smoke[y * n + x] - f);
  }
  w.dirty = false;
}
function met(w, o, need) {
  const i = o.y * w.n + o.x;
  switch (need) {
    case 'road': return !!o.road; case 'power': return !!o.power; case 'water': return !!o.water;
    case 'clean': return w.smoke[i] < .35; case 'customers': return w.crowd[i] >= 16;
    default: return !!w.cover[need][i];
  }
}
const earned = (w, o) => { const L = LADDER[o.t]; let l = 0; while (l < 3 && L[l].every(k => met(w, o, k))) l++; return l; };
const room = o => !!o.net && o.net.ps - o.net.pu >= (o.lvl ? 1 : 0) && (o.t === 'home' ? o.net.ws - o.net.wu >= (o.lvl ? 1 : 0) : o.lvl < 1 || o.net.ws - o.net.wu >= 1);
// first thing stopping this building from growing, or '' if nothing is
function wants(w, o) {
  const L = LADDER[o.t]; if (!L) return '';
  for (let l = 0; l < 3; l++) for (const k of L[l]) if (!met(w, o, k)) return k;
  if (o.lvl < 3 && !room(o)) return o.net.ps - o.net.pu < 1 ? 'power' : 'water';
  return '';
}

function census(w) {
  let people = 0, shopJobs = 0, workJobs = 0, joy = 0, homes = 0, upkeep = 0; const c = w.count = {};
  for (const o of w.objs) {
    c[o.t] = (c[o.t] || 0) + 1; if (o.lvl) c[o.t + o.lvl] = (c[o.t + o.lvl] || 0) + 1; upkeep += TYPES[o.t].upkeep || 0;
    if (o.t === 'home') { people += PEOPLE[o.lvl]; if (o.lvl) { homes++; let g = 0; for (const s of LADDER.home) for (const k of s) if (met(w, o, k)) g++; joy += g / 9; } }
    else if (o.t === 'shop') shopJobs += o.power ? SHOPJOBS[o.lvl] : 0; else if (o.t === 'work') workJobs += o.power ? WORKJOBS[o.lvl] : 0;
  }
  const workers = people * .6, jobs = shopJobs + workJobs, D = v => Math.max(-1, Math.min(1, v));
  w.people = people; w.jobs = jobs; w.happy = homes ? Math.round(joy / homes * 100) : 100; w.best = Math.max(w.best, people);
  w.income = w.free ? 0 : Math.max(3, Math.round(3.8 * Math.pow(people, .62) + 4 - upkeep))   // gentle on purpose: a town never loses money;
  w.demand = { home: D((jobs + 24 - workers) / (14 + jobs * .3)), shop: D((people * .25 + 3 - shopJobs) / (6 + people * .06)), work: D((people * .35 + 6 - workJobs) / (8 + people * .08)) };
}

// One step of town life, about once a second. Returns things worth showing on screen.
function tick(w, rand = Math.random) {
  if (w.dirty) analyse(w); census(w);
  const news = [], left = { home: Math.ceil(w.objs.length / 40), shop: 2, work: 2 }; let grew = false;
  const zones = w.objs.filter(o => TYPES[o.t].zone), off = Math.floor(rand() * zones.length);
  for (let q = 0; q < zones.length; q++) {
    const o = zones[(q + off) % zones.length];
    if (o.burn) { o.burn += 1; const helped = w.cover.fire[o.y * w.n + o.x];
      if (helped && o.burn > 7) { o.burn = 0; news.push({ what: 'fireout', o }); } else if (o.burn > 50) { o.burn = 0; o.lvl = Math.max(0, o.lvl - 1); grew = true; news.push({ what: 'down', o }); } continue; }
    const goal = earned(w, o), d = w.demand[o.t];
    if (o.lvl < goal && d > .02 && left[o.t] > 0 && room(o) && rand() < (o.lvl ? .1 : .22) + .22 * d) {
      o.lvl++; o.sad = 0; left[o.t]--; grew = true; if (o.net) { o.net.pu++; o.net.wu++; } news.push({ what: 'up', o });
    } else if (o.lvl > goal) { if (++o.sad > 50) { o.lvl--; o.sad = 20; grew = true; news.push({ what: 'down', o }); } } else o.sad = 0;
  }
  if (!w.free) { w.coins += w.income / 10; if (w.coins < 0) w.coins = 0;
    w.broke = w.coins < 100 && w.income < 25 ? (w.broke || 0) + 1 : 0; if (w.broke > 15) { w.broke = 0; w.coins += 300; news.push({ what: 'help' }); } }   // nobody gets stuck
  if (w.people > 150 && rand() < .008 && !zones.some(o => o.burn)) { const z = zones.filter(o => o.lvl); const o = z[Math.floor(rand() * z.length)]; if (o) { o.burn = 1; news.push({ what: 'burn', o }); } }
  if (grew) { analyse(w); census(w); }
  w.time++; return news;
}
const unlocked = (w, t) => w.free || w.best >= (TYPES[t].at || 0);
const levelName = p => LEVELS.filter(l => p >= l[0]).pop()[1];

// ------------------------------------------------------------------ maps
function noise(rand, n, cell) {
  const m = Math.ceil(n / cell) + 2, v = Array.from({ length: m * m }, rand), s = t => t * t * (3 - 2 * t);
  return (x, y) => { const a = x / cell, b = y / cell, i = Math.floor(a), j = Math.floor(b), f = s(a - i), g = s(b - j), q = (p, r) => v[r * m + p]; return (q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - g) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * g; };
}
function makeMap(kind, seed, n = 36) {
  const rand = mulberry(seed), w = newWorld(n), big = noise(rand, n, 7), small = noise(rand, n, 3), a = rand() * 6, b = rand() * 6, mid = n / 2;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let wet = false;
    if (kind === 'river') { const c = mid + 4 + Math.sin(y / 5.2 + a) * 3.4 + Math.sin(y / 2.7 + b) * 1; wet = Math.abs(x - c) < 1.3; }
    else if (kind === 'lake') { const d = Math.hypot(x - mid - 5, (y - mid) * 1.15); wet = d < 5.4 + big(x, y) * 4; }
    else { const d = Math.abs(x - mid - 3 + Math.sin(y / 4 + a) * 2.4), e = Math.abs(y - mid + 6 + Math.sin(x / 4 + b) * 2); wet = d < 1.6 || (e < 1.5 && x > mid - 14) || (big(x, y) > .82); }
    const i = y * n + x; if (wet) w.ter[i] = WATER; else if (big(x + 0.5, y) * .6 + small(x, y) * .55 > .7) w.ter[i] = TREE;
  }
  // keep a clear meadow beside the water to start in
  let sx = Math.floor(mid) - 2; const sy = Math.floor(mid); while (sx < n - 2 && terAt(w, sx + 1, sy) !== WATER) sx++;
  sx = Math.max(6, sx - 4); for (let y = sy - 4; y <= sy + 4; y++) for (let x = sx - 5; x <= sx + 5; x++) if (terAt(w, x, y) === TREE) w.ter[y * n + x] = GRASS;
  w.start = [sx, sy]; w.kind = kind; w.seed = seed; return w;
}

// ------------------------------------------------------------------ saving
const packTown = w => ({ v: 1, n: w.n, name: w.name, kind: w.kind, free: w.free, coins: Math.round(w.coins), time: w.time, quest: w.quest, best: w.best, people: w.people, start: w.start, ter: Array.from(w.ter).join(''), objs: w.objs.map(o => [o.t, o.x, o.y, o.k, o.lvl]) });
function unpackTown(d) {
  const w = newWorld(d.n, { name: d.name, kind: d.kind, free: !!d.free, coins: d.coins, time: d.time, quest: d.quest || 0, best: d.best || 0, start: d.start });
  for (let i = 0; i < d.ter.length; i++) w.ter[i] = +d.ter[i];
  for (const [t, x, y, k, lvl] of d.objs) if (TYPES[t]) addObj(w, t, x, y, { k, lvl });
  analyse(w); census(w); return w;
}

// ------------------------------------------------------------------ goals from Bumble the bee
const C = (w, k) => (w.count && w.count[k]) || 0;
const zoneTotal = (w, t) => C(w, t);
const has = (w, t, f) => w.objs.some(o => o.t === t && f(o));
const QUESTS = [
  { t: 'Every town starts with a road. Draw one with at least 6 pieces.', tool: 'road', n: 6, v: w => C(w, 'road'), g: 60 },
  { t: 'Now mark out 4 plots for homes, right beside your road.', tool: 'home', n: 4, v: w => w.objs.filter(o => o.t === 'home' && o.road).length, g: 60 },
  { t: 'Homes need power! Build a windmill that touches the road.', tool: 'turbine', n: 1, v: w => w.objs.filter(o => o.t === 'turbine' && o.road).length, g: 80 },
  { t: 'And water. A pump must sit beside the water AND touch your road. Can you make the road reach?', tool: 'pump', n: 1, v: w => w.objs.filter(o => o.t === 'pump' && o.road).length, g: 120 },
  { t: 'Watch the families move in. Get to 16 people.', tool: 'home', n: 16, v: w => w.people, g: 80 },
  { t: 'People want somewhere to shop. Add 2 shops close to the homes.', tool: 'shop', n: 2, v: w => C(w, 'shop'), g: 80 },
  { t: 'Everyone needs a job. Add 3 workplaces, but not too close to homes. Some get smoky!', tool: 'work', n: 3, v: w => C(w, 'work'), g: 100 },
  { t: 'Put a park where lots of homes can reach it. The circle shows how far it helps.', tool: 'park', n: 3, v: w => w.objs.filter(o => o.t === 'home' && met(w, o, 'play')).length, g: 100 },
  { t: 'Make a home grow bigger. Pick the magnifying glass and tap a home to see what it is missing.', tool: 'look', n: 1, v: w => C(w, 'home2') + C(w, 'home3'), g: 150 },
  { t: 'You are doing great. Can you reach 60 people?', tool: 'home', n: 60, v: w => w.people, g: 200 },
  { t: 'Time for a school! Where will its circle reach the most homes?', tool: 'school', n: 6, v: w => w.objs.filter(o => o.t === 'home' && met(w, o, 'school')).length, g: 200 },
  { t: 'Build a fire station so the trucks can reach your homes.', tool: 'fire', n: 6, v: w => w.objs.filter(o => o.t === 'home' && met(w, o, 'fire')).length, g: 200 },
  { t: 'Grow to 150 people. If the lights go out, you need more power.', tool: 'home', n: 150, v: w => w.people, g: 300 },
  { t: 'A clinic will keep everyone healthy.', tool: 'clinic', n: 6, v: w => w.objs.filter(o => o.t === 'home' && met(w, o, 'clinic')).length, g: 250 },
  { t: 'Make a home reach its tallest size, level 3. It needs nearly everything close by.', tool: 'look', n: 1, v: w => C(w, 'home3'), g: 300 },
  { t: 'Blue skies day! Have 20 homes, and none of them in the smoke.', tool: 'tree', n: 20, v: w => { const h = w.objs.filter(o => o.t === 'home' && o.lvl); return h.length ? h.filter(o => met(w, o, 'clean')).length - h.filter(o => !met(w, o, 'clean')).length : 0; }, g: 350 },
  { t: 'Let\'s have some fun. Build the Ferris wheel!', tool: 'ferris', n: 1, v: w => C(w, 'ferris'), g: 400 },
  { t: 'Turn a smoky factory into a clean science lab. Tap a workplace to find out how.', tool: 'look', n: 1, v: w => C(w, 'work3'), g: 400 },
  { t: 'Build a bridge at least 2 pieces long and explore the other side.', tool: 'road', n: 2, v: w => w.objs.filter(o => o.t === 'road' && terAt(w, o.x, o.y) === WATER).length, g: 300 },
  { t: 'Reach 400 people.', tool: 'home', n: 400, v: w => w.people, g: 500 },
  { t: 'Can you get the town to 85% happy with 400 people living there?', tool: 'look', n: 85, v: w => w.people >= 400 ? w.happy : Math.min(w.happy, 84), g: 600 },
  { t: 'Someone found dinosaur bones! Build a museum for them.', tool: 'museum', n: 1, v: w => C(w, 'museum'), g: 700 },
  { t: 'Keep 5 buildings running on clean solar power. Build a solar farm.', tool: 'solar', n: 1, v: w => w.objs.filter(o => o.t === 'solar' && o.road).length, g: 700 },
  { t: 'Reach 1,000 people.', tool: 'home', n: 1000, v: w => w.people, g: 1000 },
  { t: 'Your town is so big it needs a stadium.', tool: 'stadium', n: 1, v: w => C(w, 'stadium'), g: 1200 },
  { t: 'Build a castle fit for the mayor. That\'s you!', tool: 'castle', n: 1, v: w => C(w, 'castle'), g: 1500 },
  { t: 'One last dream: a rocket pad. Then tap the rocket!', tool: 'rocket', n: 1, v: w => C(w, 'rocket'), g: 2000 },
];
QUESTS[22].t = 'Try clean power from the sun. Build a solar farm and join it to a road.';
