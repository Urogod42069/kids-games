// Menus, tools, touch and mouse, saving, and the main loop.
'use strict';
{
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const ico = n => `<img src="${Art.iconURL(n)}" alt="">`, pic = (n, k) => `<img src="${Art.spriteURL(n, k)}" alt="">`, BEE = $('bee').innerHTML;
const show = (id, on) => { $(id).hidden = !on; };
let w = null, slot = -1, tool = 'look', group = '', trayOpen = false, speed = 1, clock = 0, acc = 0, saveIn = 8, undo = [], stroke = null, mode = 'title', nightOverride = null, newThings = new Set(), questPause = 0;

// ---------------------------------------------------------------- saving on this device
const KEY = 'bumbleburg.v1'; let store = { towns: [null, null, null, null], stars: {}, gift: 0, sound: true, music: true };
try { store = Object.assign(store, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* a private window still plays, it just cannot save */ }
function keep() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* ignored on purpose */ } }
function saveTown() { if (mode === 'town' && slot >= 0) { store.towns[slot] = packTown(w); keep(); } }
Sound.state.on = store.sound; Sound.state.music = store.music;
addEventListener('pagehide', saveTown); document.addEventListener('visibilitychange', () => { if (document.hidden) { saveTown(); Sound.hush(); } });
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

// ---------------------------------------------------------------- small helpers
function toast(html, ms = 3200) { const d = document.createElement('div'); d.className = 'toast'; d.innerHTML = html; $('toasts').append(d); while ($('toasts').children.length > 2) $('toasts').firstChild.remove(); setTimeout(() => d.remove(), ms); }
let tipTimer = 0; function tip(text, bad) { const t = $('tip'); t.textContent = text; t.classList.toggle('bad', !!bad); clearTimeout(tipTimer); if (text) tipTimer = setTimeout(() => { t.textContent = ''; }, bad ? 3500 : 7000); if (bad) Sound.play('no'); }
function modal(html, wide) { $('modal').innerHTML = `<div class="sheet${wide ? ' wide' : ''}" role="dialog">${html}</div>`; show('modal', true); return $('modal').firstChild; }
function closeModal() { show('modal', false); $('modal').innerHTML = ''; }
const on = (root, sel, fn) => root.querySelectorAll(sel).forEach(b => b.addEventListener('click', e => { Sound.wake(); fn(b, e); }));
$('modal').addEventListener('click', e => { if (e.target === $('modal') && $('modal').dataset.lock !== '1') closeModal(); });
const touched = () => { w.dirty = true; w.stamp = (w.stamp || 0) + 1; };

// ---------------------------------------------------------------- title screen
function demoTown() {
  const d = makeMap('river', 5), [sx, sy] = d.start, X = sx - 7, Y = sy - 7;
  const put = (t, x, y, lvl) => { if (!whyNot(d, t, x, y)) addObj(d, t, x, y, { lvl: lvl || 0 }); };
  for (let i = 0; i < 19; i++) { for (const r of [0, 4, 8, 12]) put('road', X + i, Y + r); if (i < 13) for (const c of [0, 5, 10, 18]) put('road', X + c, Y + i); }
  [['castle', 6, 5], ['ferris', 1, 9], ['museum', 11, 1], ['rocket', 14, 9], ['stadium', 7, 9], ['school', 3, 5], ['fire', 9, 3], ['clinic', 1, 3], ['fountain', 8, 5], ['park', 4, 2], ['park', 9, 6], ['playground', 4, 10], ['solar', -2, 2]].forEach(([t, x, y]) => put(t, X + x, Y + y));
  for (let i = 0; i < 6; i++) put('turbine', X - 1 + (i % 2) * -1, Y + 5 + i);
  let q = 3; for (let y = 0; y < 14; y++) for (let x = -1; x < 19; x++) { q = (q * 7 + 5) % 31; if (![0, 1, 2, 3].some(k => isRoad(d, X + x + DIR4[k][0], Y + y + DIR4[k][1]))) continue; put(x < 5 ? 'home' : x < 11 ? (q % 3 ? 'shop' : 'home') : (q % 3 ? 'work' : 'shop'), X + x, Y + y, 1 + (q % 3)); }
  for (const o of d.objs) o.net = null; analyse(d); census(d); for (const o of d.objs) { o.power = o.water = o.on = true; } return d;
}
let demo = null;
function goTitle() {
  saveTown(); mode = 'title'; slot = -1; Sound.hush(); w = demo = demo || demoTown(); View.setWorld(w); View.title = true; View.paused = false; touched(); w.dirty = false; frameTitle();
  for (const k of ['hud', 'quest', 'readit', 'clues', 'card', 'bottom']) show(k, false); closeModal(); drawTitle(); show('title', true);
}
function mini(cv, t) { const n = t.n, k = document.createElement('canvas'); k.width = k.height = n; const g = k.getContext('2d'); for (let i = 0; i < n * n; i++) { g.fillStyle = ['#92d36e', '#3fa9d6', '#4cab55', '#a4abc0'][+t.ter[i]]; g.fillRect(i % n, i / n | 0, 1, 1); } for (const o of t.objs || []) { const [ty, x, y] = o, s = sizeOf(ty); g.fillStyle = { road: '#68708c', home: '#e8604c', shop: '#2f86d6', work: '#ffc933' }[ty] || '#fff'; g.fillRect(x, y, s, s); } cv.width = 240; cv.height = 140; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.translate(120, 4); c.transform(1, .5, -1, .5, 0, 0); c.scale(132 / n * .97, 132 / n * .97); c.drawImage(k, 0, 0); }
const starSum = () => Object.values(store.stars).flat().reduce((a, b) => a + (b || 0), 0);
function drawTitle() {
  $('title').innerHTML = `<div class="logo">${BEE}<h1>Bumbleburg</h1></div><div class="panel"><div class="towns">${store.towns.map((t, i) => t ? `<button data-i="${i}"><canvas></canvas><b>${esc(t.name)}</b><small>${t.people.toLocaleString()} people</small></button>` : `<button class="new" data-i="${i}"><i>+</i><b>New town</b></button>`).join('')}</div>
  <div class="acts"><button class="btn" id="goPuzzles">${ico('puzzle')}Puzzles <span style="display:flex;align-items:center;gap:3px">${ico('star')}${starSum()}</span></button><button class="btn plain" id="goSettings">${ico('menu')}Settings</button></div></div>`;
  $('title').querySelectorAll('[data-i]').forEach(b => { const i = +b.dataset.i, t = store.towns[i]; if (t) mini(b.querySelector('canvas'), t); b.addEventListener('click', () => { Sound.wake(); Sound.play('tap'); t ? openTown(i) : newTown(i); }); });
  $('goPuzzles').onclick = () => { Sound.wake(); Sound.play('tap'); puzzleMenu(); }; $('goSettings').onclick = () => { Sound.wake(); settings(); };
}
const NAMES = ['Sunny Hollow', 'Pebble Bay', 'Maple Hill', 'Pickle Town', 'Otter Creek', 'Moonbeam', 'Biscuit Bay', 'Foxglove', 'Puddle Port', 'Thunder Ridge', 'Marble Falls', 'Dragon Bend', 'Waffle Woods', 'Comet City'];
function newTown(i) {
  const o = { kind: 'river', free: false, seed: Math.floor(Math.random() * 1e6) };
  const s = modal(`<h2>Start a new town</h2><div class="name"><input id="townName" maxlength="18" aria-label="Town name" autocomplete="off" autocorrect="off" spellcheck="false"><button class="btn plain" id="roll">Surprise me</button></div>
   <div class="pick" id="maps">${[['river', 'River'], ['lake', 'Big lake'], ['islands', 'Islands']].map(([k, n]) => `<button data-k="${k}"><canvas></canvas>${n}</button>`).join('')}</div>
   <div class="pick two" id="modes"><button data-f="0">${ico('coin')}Mayor<small>Earn coins and finish goals</small></button><button data-f="1">${ico('star')}Free build<small>Everything is free and open</small></button></div>
   <div class="acts"><button class="btn plain" id="nope">Back</button><button class="btn go" id="start">Build it!</button></div>`);
  const roll = () => { $('townName').value = NAMES[Math.floor(Math.random() * NAMES.length)]; o.seed = Math.floor(Math.random() * 1e6); s.querySelectorAll('#maps button').forEach(b => { const m = makeMap(b.dataset.k, o.seed); mini(b.querySelector('canvas'), { n: m.n, ter: m.ter }); }); };
  const mark = () => { s.querySelectorAll('#maps button').forEach(b => b.classList.toggle('on', b.dataset.k === o.kind)); s.querySelectorAll('#modes button').forEach(b => b.classList.toggle('on', (b.dataset.f === '1') === o.free)); };
  roll(); mark(); on(s, '#roll', roll); on(s, '#maps button', b => { o.kind = b.dataset.k; mark(); }); on(s, '#modes button', b => { o.free = b.dataset.f === '1'; mark(); }); on(s, '#nope', closeModal);
  on(s, '#start', () => { const m = makeMap(o.kind, o.seed); m.name = $('townName').value.trim() || 'Bumbleburg'; m.free = o.free; store.towns[i] = packTown(m); keep(); openTown(i); });
}

// ---------------------------------------------------------------- playing a town
const DOCK = [['look', 'Look', ico('look')], ['road', 'Road'], ['home', 'Homes'], ['shop', 'Shops'], ['work', 'Work'], ['utility', 'Power'], ['helper', 'Helpers'], ['fun', 'Fun'], ['tree', 'Trees'], ['dozer', 'Clear', ico('dozer')]];
const dockPic = { road: () => ico('road'), home: () => pic('home1'), shop: () => pic('shop2'), work: () => pic('work2'), utility: () => ico('power'), helper: () => pic('school'), fun: () => pic('ferris'), tree: () => pic('tree', 1) };
const GROUPS = {}; for (const [k, T] of Object.entries(TYPES)) if (T.group) (GROUPS[T.group] = GROUPS[T.group] || []).push(k);
function openTown(i) {
  slot = i; mode = 'town'; w = unpackTown(store.towns[i]); undo = []; speed = 1; clock = (w.time % 150); nightOverride = null; newThings.clear(); View.title = false; View.setWorld(w); touched(); analyse(w); census(w);
  View.lookAt(w.start[0], w.start[1], innerWidth < 700 ? 1.1 : 1.5); closeModal(); show('title', false); show('hud', true); show('bottom', true); show('clues', false); show('card', false); setTool('look', true); townBars(); drawQuest();
  if (store.gift && !w.free) { const g = store.gift; store.gift = 0; w.coins += g; toast(`${ico('coin')}Puzzle prize: ${g} coins!`, 4500); setTimeout(() => Sound.play('coin'), 300); }
  saveTown(); if (w.quest === 0 && !w.free && !w.objs.length) hello(); else if (w.free && !w.objs.length) tip('Everything is free here. Build whatever you like!');
}
function hello() { const s = modal(`<span class="bee">${BEE}</span><h2>Hello, Mayor!</h2><p>I'm Bumble. This meadow would make a lovely town, and you get to plan it. I'll give you goals as we go.</p><p>Use <b>two fingers</b> to move and zoom the map.<br>On a laptop, <b>scroll</b>, or drag with the right button.</p><div class="acts"><button class="btn plain" id="rd">${ico('sound')}Read it to me</button><button class="btn go" id="ok">Let's build!</button></div>`); on(s, '#ok', () => { Sound.hush(); closeModal(); }); on(s, '#rd', () => Sound.say("Hello, Mayor! I'm Bumble. This meadow would make a lovely town, and you get to plan it. I'll give you goals as we go. Use two fingers to move and zoom the map.")); }

const chip = (id, icon, cls = '') => `<div class="chip ${cls}" id="${id}">${ico(icon)}<span></span></div>`, round = (id, icon, label) => `<button class="round" id="${id}" aria-label="${label}">${ico(icon)}</button>`;
function townBars() {
  $('leftbar').innerHTML = round('bMenu', 'menu', 'Menu') + `<div class="chip place"><b>${esc(w.name)}</b><span id="lvl"></span></div>` + (w.free ? '' : `<div class="chip" id="coins">${ico('coin')}<span></span><small></small></div>`) + chip('folk', 'people') + chip('joy', 'happy') + `<button class="chip need" id="wants" aria-label="What the town wants">${[['home', 'home', '#26a65b'], ['shop', 'shop', '#2f86d6'], ['work', 'work', '#e2a21b']].map(([k, i, c]) => `<i>${ico(i)}<u data-d="${k}" style="--c:${c};--h:10%"></u></i>`).join('')}</button>`;
  $('rightbar').innerHTML = round('bUndo', 'undo', 'Undo') + round('bSpeed', 'go', 'Speed') + round('bLens', 'lens', 'Map views') + round('bGift', 'gift', 'Surprises') + round('bSound', store.sound ? 'sound' : 'mute', 'Sound');
  $('bMenu').onclick = pauseMenu; $('bUndo').onclick = undoLast; $('bLens').onclick = lensMenu; $('bGift').onclick = giftMenu; $('bSound').onclick = flipSound;
  $('bSpeed').onclick = () => { speed = speed === 1 ? 3 : speed === 3 ? 0 : 1; Sound.play('tap'); $('bSpeed').innerHTML = ico(['pause', 'go', '', 'fast'][speed]); tip(['Paused. You can still build.', 'Normal speed.', '', 'Zoom! Time is going fast.'][speed]); };
  $('wants').onclick = () => { Sound.play('tap'); const d = w.demand, k = Object.keys(d).sort((a, b) => d[b] - d[a])[0]; tip(d[k] < .05 ? 'Everyone has what they need just now. Fun places make people even happier.' : { home: 'Lots of families want to move in. The town needs more homes!', shop: 'People want more shops.', work: 'People need more jobs. The town needs more places to work.' }[k]); };
  bars();
}
function flipSound() { store.sound = Sound.state.on = !store.sound; Sound.wake(); Sound.apply(); keep(); const b = $('bSound'); if (b) b.innerHTML = ico(store.sound ? 'sound' : 'mute'); if (!store.sound) Sound.hush(); }
function bars() {
  if (mode !== 'town') return; const set = (q, t) => { const e = document.querySelector(q); if (e && e.textContent !== t) e.textContent = t; };
  set('#lvl', levelName(w.people)); set('#coins span', Math.floor(w.coins).toLocaleString()); set('#coins small', `+${w.income} a day`);
  set('#folk span', w.people.toLocaleString()); set('#joy span', w.happy + '%'); const f = w.happy > 66 ? 'happy' : w.happy > 40 ? 'okay' : 'sad', j = $('joy').firstChild; if (j.dataset.f !== f) { j.dataset.f = f; j.src = Art.iconURL(f); }
  document.querySelectorAll('#wants u').forEach(u => u.style.setProperty('--h', Math.max(6, Math.round(w.demand[u.dataset.d] * 100)) + '%')); $('bUndo').disabled = !undo.length;
  document.querySelectorAll('#tray button[data-t]').forEach(b => b.classList.toggle('poor', !w.free && TYPES[b.dataset.t].cost > w.coins));
}
function drawDock() {
  const q = !w.free && QUESTS[w.quest], want = q && q.tool, wantDock = want && (TYPES[want] && TYPES[want].group || want);
  $('dock').innerHTML = DOCK.map(([k, n, p]) => `<button data-k="${k}" class="${(group || tool) === k ? 'on' : ''}${wantDock === k && (group || tool) !== k && k !== 'look' ? ' wanted' : ''}">${GROUPS[k] && TYPES[tool]?.group === k ? pic(tool) : p || dockPic[k]()}${k === 'utility' ? 'Power & water' : n}${GROUPS[k] && GROUPS[k].some(t => newThings.has(t)) ? '<span class="dot"></span>' : ''}</button>`).join('');
  $('dock').querySelectorAll('button').forEach(b => b.onclick = () => { Sound.wake(); Sound.play('tap'); const k = b.dataset.k; if (GROUPS[k]) { const shut = group === k && !$('tray').hidden; if (TYPES[tool]?.group !== k) { tool = 'look'; View.lens = ''; View.ghost = null; } group = shut && tool === 'look' ? '' : k; trayOpen = !shut; tip(''); drawDock(); } else setTool(k); });
  drawTray();
}
function drawTray() {
  show('tray', !!group && trayOpen); if (!group || !trayOpen) return; const q = !w.free && QUESTS[w.quest];
  $('tray').innerHTML = GROUPS[group].map(t => { const T = TYPES[t], open = unlocked(w, t); return `<button data-t="${t}" class="${tool === t ? 'on' : ''} ${open ? '' : 'locked'} ${q && q.tool === t && tool !== t ? 'wanted' : ''}">${pic(t)}${T.name}<span class="cost">${open ? (w.free ? 'Free' : ico('coin') + T.cost) : ico('lock') + T.at + ' people'}</span></button>`; }).join('');
  for (const t of GROUPS[group]) newThings.delete(t);
  $('tray').querySelectorAll('button').forEach(b => b.onclick = () => { const t = b.dataset.t; Sound.wake(); if (!unlocked(w, t)) { tip(`The ${TYPES[t].name.toLowerCase()} opens when ${TYPES[t].at} people live here.`, true); return; } Sound.play('tap'); setTool(t); }); bars();
}
function setTool(t, quiet) {
  tool = t; group = TYPES[t] && TYPES[t].group || ''; trayOpen = false; View.ghost = null; closeCard(); const T = TYPES[t]; View.lens = T && T.cover ? T.cover[0] : t === 'home' && w.time > 60 ? 'clean' : t === 'tree' ? 'clean' : ''; View.softLens = true; drawDock();
  if (!quiet) tip(t === 'look' ? 'Drag to move the map. Tap anything to see how it is doing.' : t === 'dozer' ? 'Tap or drag to clear things away. You get half the coins back.' : T.tip);
}

// ---------------------------------------------------------------- building
const mult = () => w.free ? 0 : 1;
function doOp(op) { stroke.ops.push(op); }
function build(t, x, y, silent) {
  const why = whyNot(w, t, x, y); if (why) { if (!silent) tip(why, true); return false; }
  const cost = costAt(w, t, x, y) * mult(); if (cost > w.coins) { if (!stroke.poor) { stroke.poor = true; tip('Not enough coins yet. More people means more coins!', true); } return false; }
  w.coins -= cost; const i = y * w.n + x;
  if (t === 'tree') { doOp({ k: 'ter', i, from: w.ter[i], cost }); w.ter[i] = TREE; }
  else { const s = sizeOf(t), was = []; for (let b = 0; b < s; b++) for (let a = 0; a < s; a++) { const j = (y + b) * w.n + x + a; was.push([j, w.ter[j]]); } const o = addObj(w, t, x, y); o.pop = View.t; o.fresh = true; doOp({ k: 'add', o, was, cost }); }
  touched(); return true;
}
function clear(x, y) {
  const o = at(w, x, y), i = y * w.n + x; if (o) { const back = Math.floor(costAt(w, o.t, o.x, o.y) / 2) * mult(); removeObj(w, o); w.coins += back; doOp({ k: 'del', o, cost: -back }); View.poof(o.x, o.y, sizeOf(o.t)); touched(); Sound.play('dig'); if (back) View.rise(o.x + .5, o.y + .5, 20, 'text', '+' + back, '#26a65b'); }
  else if (inside(w, x, y) && w.ter[i] === TREE) { doOp({ k: 'ter', i, from: TREE, cost: 0 }); w.ter[i] = GRASS; View.poof(x, y, 1, '#7cc05b'); touched(); Sound.play('dig'); }
}
function undoLast() {
  if (mode === 'puzzle') { const s = undo.pop(); if (s) { w.put = s; refresh(); Sound.play('tap'); } return; }
  const s = undo.pop(); if (!s) return;
  for (const p of s.reverse()) { if (p.k === 'add') { if (w.objs.includes(p.o)) removeObj(w, p.o); for (const [j, v] of p.was) if (!w.g[j]) w.ter[j] = v; } else if (p.k === 'del') { let ok = true; eachCell(p.o, (a, b) => { if (at(w, a, b)) ok = false; }); if (ok) { eachCell(p.o, (a, b) => { w.g[b * w.n + a] = p.o; }); w.objs.push(p.o); } } else w.ter[p.i] = p.from; w.coins = Math.max(0, w.coins + p.cost); }
  touched(); analyse(w); Sound.play('tap'); bars();
}
const PAINT = t => t === 'road' || t === 'tree' || t === 'dozer' || (TYPES[t] && TYPES[t].zone);
function paintTo(x, y) {
  let [a, b] = stroke.at; const go = (p, q, first) => { if (tool === 'dozer') clear(p, q); else if (!(at(w, p, q) && at(w, p, q).t === tool)) { const ok = build(tool, p, q, !first); if (ok) Sound.play(tool === 'road' ? 'road' : 'place'); } };
  if (stroke.fresh) { stroke.fresh = false; go(x, y, true); stroke.at = [x, y]; return; }
  while (a !== x || b !== y) { if (Math.abs(x - a) >= Math.abs(y - b)) a += Math.sign(x - a); else b += Math.sign(y - b); go(a, b, false); } stroke.at = [x, y];
}
function endStroke() { if (stroke && stroke.ops && stroke.ops.length) { undo.push(stroke.ops); if (undo.length > 40) undo.shift(); analyse(w); census(w); checkQuest(); bars(); } stroke = null; }

// ---------------------------------------------------------------- the "how is it doing" card
const KIND = { home: ['Empty plot', 'Cottage', 'Town house', 'Tall apartments'], shop: ['Empty plot', 'Little shop', 'Store', 'Shopping tower'], work: ['Empty plot', 'Workshop', 'Factory', 'Science lab'] };
function openCard(o) {
  View.sel = o; const T = TYPES[o.t]; let body = '', head, sub, say;
  if (T.zone) {
    head = KIND[o.t][o.lvl]; sub = o.lvl ? (o.t === 'home' ? `${PEOPLE[o.lvl]} people live here` : `${(o.t === 'shop' ? SHOPJOBS : WORKJOBS)[o.lvl]} people work here`) : { home: 'Waiting for a family', shop: 'Waiting for a shopkeeper', work: 'Waiting for a business' }[o.t];
    const need = wants(w, o), title = ['To get started', 'To grow bigger', 'To reach the top size'];
    body = `<ul class="steps">${LADDER[o.t].map((s, i) => (i <= o.lvl ? `<li class="lv" style="display:block">${title[i]}</li>` + s.map(k => `<li>${ico(k)}<span>${NEEDS[k].name}</span>${ico(met(w, o, k) ? 'check' : 'no')}</li>`).join('') : '')).join('')}</ul>`;
    const d = w.demand[o.t]; say = need ? NEEDS[need].fix + (need === 'power' && o.net ? ` This road makes ${o.net.ps} power, and ${o.net.pd} is wanted.` : need === 'water' && o.net ? ` This road carries ${o.net.ws} water, and ${o.net.wd} is wanted.` : '') : o.lvl === 3 ? 'It has everything. This one is thriving!' : d <= .02 ? { home: 'It has what it needs. Families will come when there are more jobs.', shop: 'It is ready. Shops will open when more people live in town.', work: 'It is ready. It will open when more people need jobs.' }[o.t] : 'It has all it needs. Wait a moment and watch it grow!';
    body += `<p class="fix${need ? '' : ' good'}">${esc(say)}</p>`;
  } else {
    head = T.name; sub = o.t === 'road' ? (terAt(w, o.x, o.y) === WATER ? 'A sturdy bridge' : 'Carries cars, power and water') : T.power ? `Makes ${T.power} power` : T.water ? `Makes ${T.water} water` : T.cover ? 'Helps everything in the circle' : '';
    const m = o.net; say = !T.free && !o.road ? 'It is not joined up yet. Put a road next to it.' : !o.power ? 'It has no power, so it cannot open.' : T.power || o.t === 'road' && m && m.ps ? `This road has ${m.ps} power, and ${m.pd} is being used.` + (m.pd > m.ps ? ' Not enough! Some lights are out.' : m.ps - m.pd < 4 ? ' Nearly full. Build more soon.' : '') : T.water ? `This road has ${m.ws} water, and ${m.wd} is being used.` + (m.wd > m.ws ? ' Not enough!' : '') : T.tip; if (o.t === 'rocket' && o.on) say = 'Five, four, three, two, one...'; body = `<p class="fix">${esc(say)}</p>`;
  }
  const [s, k] = T.zone ? [o.lvl ? o.t + o.lvl : { home: 'lotH', shop: 'lotS', work: 'lotW' }[o.t], o.lvl ? o.k : 0] : [o.t, 0];
  $('card').innerHTML = `<header>${o.t === 'road' ? ico('road') : pic(s, k)}<div><h2>${head}</h2><p>${sub}</p></div><button class="round" id="cSay" aria-label="Read it to me">${ico('sound')}</button></header>${body}`; $('cSay').onclick = () => { Sound.wake(); Sound.say(head + '. ' + say); }; show('card', true);
}
function closeCard() { View.sel = null; show('card', false); }
function tapLook(x, y) {
  const o = at(w, x, y); if (!o) { closeCard(); return; } o.pop = View.t; o.fresh = false; openCard(o);
  if (o.t === 'ferris') { o.spin = View.t + 6; Sound.play('win'); } else if (o.t === 'rocket' && o.on) View.launch(o); else if (o.t === 'museum') Sound.play('roar'); else if (o.t === 'fire' || o.t === 'school') Sound.play('bell'); else Sound.play('tap');
}

// ---------------------------------------------------------------- goals
let questShown = -2;
function drawQuest() {
  const q = !w.free && QUESTS[w.quest]; show('quest', !!q); show('readit', !!q); if (!q) { if (w.quest >= QUESTS.length && !w.free) tip('Every goal is done. This town is all yours, Mayor!'); return; } const v = Math.max(0, Math.min(q.n, q.v(w)));
  if (questShown !== w.quest || !$('quest').firstChild) { questShown = w.quest; $('quest').className = ''; $('quest').innerHTML = `${BEE}<div><p>${esc(q.t)}</p><div class="meter"><i></i></div><div class="prize"><span id="qn"></span><span>${ico('coin')}${q.g}</span></div></div>`; $('readit').innerHTML = ico('sound'); }
  $('quest').querySelector('.meter i').style.width = v / q.n * 100 + '%'; $('qn').textContent = `${v.toLocaleString()} of ${q.n.toLocaleString()}`;
}
$('quest').onclick = () => { const q = QUESTS[w.quest]; if (!q) return; Sound.wake(); Sound.play('tap'); if (unlocked(w, q.tool)) setTool(q.tool); else { group = TYPES[q.tool].group; trayOpen = true; drawDock(); tip(`The ${TYPES[q.tool].name.toLowerCase()} opens at ${TYPES[q.tool].at} people. Keep growing!`); } };
$('readit').onclick = () => { Sound.wake(); const q = QUESTS[w.quest]; if (q) Sound.say(q.t); };
function checkQuest() {
  if (mode !== 'town' || w.free || questPause > 0) return; const q = QUESTS[w.quest]; if (!q) return; if (q.v(w) >= q.n) { w.coins += q.g; $('quest').classList.add('done'); $('quest').querySelector('p').textContent = ['Well done!', 'Brilliant!', 'You did it!', 'Buzz-tastic!'][w.quest % 4]; $('quest').querySelector('.meter i').style.width = '100%'; Sound.play('win'); toast(`${ico('coin')}Goal done! ${q.g} coins`); questPause = 2.2; w.quest++; } else drawQuest();
}
let lastBest = 0;
function milestones() {
  if (w.free) return; const now = w.best, before = lastBest; lastBest = now; if (now <= before) return;
  for (const [k, T] of Object.entries(TYPES)) if (T.at && before < T.at && now >= T.at) { newThings.add(k); toast(`${pic(k)}New: ${T.name}!`, 4000); drawDock(); }
  for (const [p, n] of LEVELS) if (p && before < p && now >= p) { View.confetti(); View.invite('fireworks'); Sound.play('win'); toast(`${ico('star')}${esc(w.name)} is now a ${n}!`, 5000); }
}

// ---------------------------------------------------------------- menus
function lensMenu() { Sound.play('tap'); const L = [['power', 'Power'], ['water', 'Water'], ['clean', 'Smoke', 'smoke'], ['happy', 'Happy homes'], ['play', 'Parks and fun'], ['shop', 'Shops'], ['school', 'Schools'], ['fire', 'Fire trucks'], ['clinic', 'Clinics']]; const s = modal(`<h2>X-ray views</h2><p>See the hidden side of your town.</p><div class="lenses">${L.map(([k, n, i]) => `<button data-l="${k}" class="${View.lens === k && !View.softLens ? 'on' : ''}">${ico(i || k)}${n}</button>`).join('')}</div><div class="acts"><button class="btn" id="off">Normal view</button></div>`); on(s, '[data-l]', b => { setTool('look', true); View.lens = b.dataset.l; View.softLens = false; closeModal(); $('bLens').classList.add('on'); tip({ power: 'Yellow has power. Red needs more.', water: 'Blue has water. Red needs more.', clean: 'Dark patches are smoky. Homes there will not grow.', happy: 'Green homes are happy. Red homes are missing a lot. Tap one to see what.' }[b.dataset.l] || 'Coloured ground is inside the circle. Which homes are left out?'); }); on(s, '#off', () => { View.lens = ''; closeModal(); }); }
function giftMenu() { Sound.play('tap'); const s = modal(`<h2>Surprises</h2><p>What should happen in ${esc(w.name)}?</p><div class="lenses">${[['dino', 'Dinosaur visit'], ['ufo', 'Flying saucer'], ['firework', 'Fireworks'], ['snow', View.snow ? 'Stop the snow' : 'Snow day'], ['moon', View.night > .5 ? 'Make it day' : 'Make it night']].map(([k, n]) => `<button data-g="${k}">${ico(k)}${n}</button>`).join('')}</div>`); on(s, '[data-g]', b => { closeModal(); const k = b.dataset.g; if (k === 'snow') View.snowGoal = View.snow ? 0 : 1; else if (k === 'moon') { nightOverride = View.night > .5 ? 0 : 1; if (!nightOverride) clock = 10; } else if (k === 'firework') View.invite('fireworks'); else if (View.busy()) tip('One visitor at a time!'); else { View.invite(k); if (k === 'dino') { Sound.play('roar'); toast(`${ico('dino')}A dinosaur! Tap it 3 times to give it snacks.`, 5000); setTool('look', true); } else { Sound.play('ufo'); toast(`${ico('ufo')}Something is up in the sky...`); } } }); }
View.on.stomp = o => { if (!w.objs.includes(o) || !o.lvl) return; o.lvl--; o.pop = View.t; View.poof(o.x, o.y, 1.4); Sound.play('roar'); touched(); };
View.on.friendGone = () => { if (mode === 'town') { const g = w.free ? 0 : 100; w.coins += g; toast(`${ico('dino')}The dinosaur is full and happy!${g ? ' It left you 100 coins.' : ''}`, 4000); Sound.play('yum'); } };
View.on.ufoGift = f => { const i = f.goal; const spots = []; for (let y = i.y - 3; y <= i.y + 3; y++) for (let x = i.x - 3; x <= i.x + 3; x++) if (inside(w, x, y) && !whyNot(w, 'fountain', x, y)) spots.push([x, y]); if (spots.length) { const [x, y] = spots[Math.floor(Math.random() * spots.length)], t = Math.random() < .5 ? 'fountain' : 'park', o = addObj(w, t, x, y); o.pop = View.t; o.fresh = true; touched(); View.poof(x, y, 1, '#fff3a8'); toast(`${pic(t)}The saucer left you a free ${TYPES[t].name.toLowerCase()}!`, 4500); Sound.play('big'); } };
const togg = (id, label, v) => `<button class="btn plain" id="${id}">${ico(v ? 'check' : 'no')}${label}</button>`;
function settings() {
  const s = modal(`<h2>Settings</h2><div class="acts">${togg('sSound', 'Sound', store.sound)}${togg('sMusic', 'Music', store.music)}</div><p style="margin-top:20px"><b>For grown-ups.</b> The game saves on this device only. On an iPad, tap Share, then Add to Home Screen, and open it from that icon. That keeps saved towns safe and lets it play with no internet.</p>${store.towns.some(Boolean) ? `<p>Remove a town:</p><div class="acts" style="margin-top:0">${store.towns.map((t, i) => t ? `<button class="btn red" data-d="${i}">${esc(t.name)}</button>` : '').join('')}</div>` : ''}<div class="acts"><button class="btn go" id="ok">Done</button></div>`);
  on(s, '#sSound', () => { flipSound(); settings(); }); on(s, '#sMusic', () => { store.music = Sound.state.music = !store.music; Sound.apply(); keep(); settings(); }); on(s, '#ok', () => { closeModal(); if (mode === 'title') drawTitle(); });
  on(s, '[data-d]', b => { const i = +b.dataset.d, m = modal(`<h2>Remove ${esc(store.towns[i].name)}?</h2><p>The whole town will be gone for good.</p><div class="acts"><button class="btn go" id="keepit">Keep it</button><button class="btn red" id="bye">Remove it</button></div>`); on(m, '#keepit', settings); on(m, '#bye', () => { store.towns[i] = null; keep(); drawTitle(); settings(); }); });
}
function pauseMenu() { Sound.play('tap'); saveTown(); const s = modal(`<h2>${esc(w.name)}</h2><p>${esc(levelName(w.people))}, ${w.people.toLocaleString()} people, day ${Math.floor(w.time / 10) + 1}</p><div class="acts" style="flex-direction:column;align-items:stretch"><button class="btn go" id="k">Keep building</button><button class="btn plain" id="m">${ico(store.music ? 'check' : 'no')}Music</button><button class="btn" id="h">Save and go to my towns</button></div>`); on(s, '#k', closeModal); on(s, '#m', () => { store.music = Sound.state.music = !store.music; Sound.apply(); keep(); pauseMenu(); }); on(s, '#h', goTitle); }

// ---------------------------------------------------------------- puzzles
let kind = 'roads', shelf = '';
const tallScreen = () => innerHeight > innerWidth;
function framePuzzle() {                                          // fit the island into the space the panels leave free
  const n = w.n, c = $('clues'), tall = tallScreen(); document.body.classList.toggle('tall', tall); const side = w.puzzle === 'spots' && !tall ? c.offsetWidth + 24 : 0, top = 80 + (w.puzzle === 'spots' && tall ? c.offsetHeight + 10 : 0), low = $('bottom').offsetHeight + 20, H = innerHeight - top - low;
  View.lookAt(n / 2, n / 2, Math.min(2.6, (innerWidth - side - 24) / (n * 64), H / (n * 32 + 84))); cam.x += side / 2 / cam.z; cam.y -= ((top - low) / 2) / cam.z; cam.y -= 6;
}
const got = (k, i) => (store.stars[k] || [])[i] || 0;
function puzzleMenu(k = kind) {
  kind = k; const D = PUZZLE_KINDS[k]; if (mode !== 'title') goTitle();
  const s = modal(`<h2>Puzzles</h2><div class="pick">${Object.entries(PUZZLE_KINDS).map(([q, v]) => `<button data-k="${q}" class="${q === k ? 'on' : ''}">${q === 'roads' ? ico('road') : pic(v.pic)}${v.name}</button>`).join('')}</div><p>${D.blurb}</p><div class="levels">${Array.from({ length: D.levels }, (_, i) => { const open = i < 3 || got(k, i - 1) || got(k, i - 2); return `<button data-i="${i}" ${open ? '' : 'disabled'}>${open ? i + 1 : ico('lock').replace('<img', '<img style="width:30px;height:36px;margin:auto"')}<span>${[1, 2, 3].map(n => ico(got(k, i) >= n ? 'star' : 'starOff')).join('')}</span></button>`; }).join('')}</div><p style="margin:16px 0 0">Every new star is worth 30 coins for your towns.</p><div class="acts"><button class="btn plain" id="b">Back</button></div>`, true);
  on(s, '[data-k]', b => { Sound.play('tap'); puzzleMenu(b.dataset.k); }); on(s, '[data-i]', b => { Sound.play('place'); openPuzzle(k, +b.dataset.i); }); on(s, '#b', closeModal);
}
function openPuzzle(k, i) {
  mode = 'puzzle'; kind = k; w = makePuzzle(k, i); w.put = {}; w.hints = 0; undo = []; View.title = false; View.setWorld(w); View.night = 0; closeModal(); show('title', false); show('hud', true); show('bottom', true); show('quest', false); show('readit', false); show('card', false); show('tray', false); show('clues', k === 'spots');
document.body.classList.toggle('tall', tallScreen());
  $('leftbar').innerHTML = round('bBack', 'menu', 'All puzzles') + `<div class="chip place" style="display:flex"><b>${PUZZLE_KINDS[k].name}</b><span>Level ${i + 1}</span></div>` + (k === 'spots' ? '' : `<div class="chip" id="left">${ico(k === 'roads' ? 'brick' : 'play')}<span></span></div><div class="chip" id="aim"><span style="display:flex">${ico('star').repeat(3)}</span><b></b></div>`);
  $('rightbar').innerHTML = round('bUndo', 'undo', 'Undo') + round('bHint', 'bulb', 'Hint') + round('bSay', 'sound', 'Read it to me');
  $('bBack').onclick = () => { Sound.hush(); puzzleMenu(k); }; $('bUndo').onclick = undoLast; $('bHint').onclick = hint; $('bSay').onclick = () => { Sound.wake(); Sound.say(k === 'spots' ? w.read.rules.map(r => r.text).join(' ') : k === 'roads' ? 'Join every home to the windmill with roads. A bridge uses 3 bricks. Can you do it with fewer?' : 'Every home needs a park close by. Where can one park help lots of homes?'); };
  shelf = k === 'spots' ? w.pieces[0] : k === 'roads' ? 'road' : 'park'; tool = shelf; refresh(); framePuzzle();
  setTimeout(() => tip(k === 'roads' ? 'Drag to lay road. Tap a piece to pick it up again. Bridges use 3 bricks.' : k === 'parks' ? 'Tap to place a park. Tap it again to pick it up. Trees are in the way!' : 'Choose a building below, then tap where it belongs.'), 50);
}
const near = { roads: 'road', parks: 'park' };
function refresh() {
  w.read = readPuzzle(w); View.hint = null; touched(); const r = w.read, left = w.budget - r.used; $('bUndo').disabled = !undo.length;
  if (w.puzzle !== 'spots') { $('left').lastElementChild.textContent = `${left} left`; $('aim').lastElementChild.textContent = `use ${w.best}`; }
  else { $('clues').innerHTML = w.pieces.map(p => `<div class="clue">${pic(p === 'work' ? 'work2' : p === 'shop' ? 'shop2' : p)}<div><b>${PIECES[p]}</b>${r.rules.filter(q => q.p === p).map(q => `<p>${ico(q.ok ? 'check' : 'no')}${q.short}</p>`).join('')}</div></div>`).join(''); }
  $('dock').innerHTML = w.puzzle === 'spots' ? w.pieces.map(p => `<button data-p="${p}" class="${p === shelf ? 'on' : ''}" style="width:96px;${r.pos[p] !== undefined ? 'opacity:.5' : ''}">${pic(p === 'work' ? 'work2' : p === 'shop' ? 'shop2' : p)}${PIECES[p]}</button>`).join('') : `<button class="on" style="width:100px">${w.puzzle === 'roads' ? ico('road') : pic('park')}${w.puzzle === 'roads' ? 'Road' : 'Park'}</button><button id="wipe" style="width:100px">${ico('dozer')}Start over</button>`;
  $('dock').querySelectorAll('[data-p]').forEach(b => b.onclick = () => { Sound.wake(); Sound.play('tap'); shelf = tool = b.dataset.p; refresh(); }); if ($('wipe')) $('wipe').onclick = () => { if (!Object.keys(w.put).length) return; undo.push({ ...w.put }); w.put = {}; Sound.play('dig'); refresh(); };
}
function putPiece(i, isTap) {
  const free = !w.fixed[i] && w.ter[i] !== ROCK; if (w.puzzle === 'roads') {
    if (w.put[i]) { if (isTap) { delete w.put[i]; Sound.play('dig'); } return; } if (!free) { if (isTap) tip(w.ter[i] === ROCK ? 'A big rock is in the way.' : 'Something is already there.', true); return; }
    if (w.read.used + brickCost(w, i) > w.budget) { tip('Out of bricks! Tap some road to pick it up, and look for a shorter way.', true); return; } w.put[i] = 'road'; Sound.play('road'); w.read = readPuzzle(w); touched(); return;
  }
  if (w.put[i]) { shelf = tool = w.put[i]; delete w.put[i]; Sound.play('dig'); return; } if (!free || w.ter[i] !== GRASS) { tip(w.ter[i] === WATER ? 'That would get very wet!' : w.ter[i] === TREE ? 'Those trees are staying. Try another spot.' : 'Something is already there.', true); return; }
  if (w.puzzle === 'parks') { if (w.read.used >= w.budget) { tip('No parks left. Tap one to pick it up and move it.', true); return; } w.put[i] = 'park'; }
  else { for (const j in w.put) if (w.put[j] === shelf) delete w.put[j]; w.put[i] = shelf; const nextP = w.pieces.find(p => !Object.values(w.put).includes(p)); if (nextP) shelf = tool = nextP; }
  Sound.play('place'); View.poof(i % w.n, i / w.n | 0, .8, '#fff');
}
function hint() { const h = hintFor(w); Sound.wake(); Sound.play('tap'); if (!h) { tip(w.puzzle === 'spots' ? 'It looks right to me!' : 'You have a few extra pieces. Try picking some up.'); return; } w.hints++; if (h.piece) { shelf = tool = h.piece; refresh(); } View.hint = h; tip(h.piece ? `Try the ${PIECES[h.piece].toLowerCase()} on the glowing square.` : 'The glowing square is a good place.'); }
function checkWin() {
  const r = w.read; if (!r.won) return; const lv = w.level, k = w.puzzle, old = got(k, lv), best = Math.max(old, r.stars), a = store.stars[k] = store.stars[k] || []; a[lv] = best; const prize = (best - old) * 30; store.gift += prize; keep(); View.confetti(); Sound.play('win'); const here = w;
  setTimeout(() => { if (w !== here || mode !== 'puzzle') return; const more = r.stars < 3, last = lv + 1 >= PUZZLE_KINDS[k].levels; const s = modal(`<h2>${['', 'You did it!', 'So clever!', 'Perfect!'][r.stars]}</h2><div class="stars">${[1, 2, 3].map(n => r.stars >= n ? ico('star').replace('<img', `<img class="lit" style="animation-delay:${n * .25}s"`) : ico('starOff')).join('')}</div><p>${k === 'spots' ? (more ? 'Solved with a little help. Can you do it with no hints?' : 'Every building is in its perfect spot.') : more ? `You used ${r.used}. It can be done with ${w.best}. Can you find how?` : `You used just ${r.used}. Nobody can do better!`}</p>${prize ? `<p style="display:flex;gap:6px;justify-content:center;align-items:center;color:var(--green)">${ico('coin').replace('<img', '<img width="26"')}${prize} coins for your towns</p>` : ''}<div class="acts"><button class="btn plain" id="a">All puzzles</button><button class="btn ${more ? 'go' : 'plain'}" id="r">${more ? 'Try for 3 stars' : 'Play again'}</button>${last ? '' : `<button class="btn ${more ? '' : 'go'}" id="n">Next level</button>`}</div>`); for (let i = 1; i <= r.stars; i++) setTimeout(() => Sound.play('star'), i * 250); on(s, '#a', () => puzzleMenu(k)); on(s, '#r', () => { closeModal(); if (k === 'spots') openPuzzle(k, lv); else if (!more) openPuzzle(k, lv); }); on(s, '#n', () => openPuzzle(k, lv + 1)); }, 900);
}

// ---------------------------------------------------------------- touch, mouse and keys
const cv = $('world'), fingers = new Map(); let pan = null, pinch = null, space = false;
const spot = e => { let [x, y] = View.toTile(e.clientX, e.clientY); return [x, y]; };
function ghostAt(x, y) { const t = tool; if (mode === 'puzzle') { const i = y * w.n + x, ok = inside(w, x, y) && !w.fixed[i] && w.ter[i] === GRASS && !w.put[i]; View.ghost = inside(w, x, y) ? { t, x, y, s: 1, ok: ok || (w.puzzle === 'roads' && w.ter[i] === WATER), r: w.puzzle === 'parks' ? PARK_R : 0 } : null; return; } if (t === 'look' || !inside(w, x, y)) { View.ghost = null; return; } View.ghost = { t, x, y, s: t === 'dozer' ? 1 : sizeOf(t), ok: t === 'dozer' ? true : !whyNot(w, t, x, y) }; }
function rollback() { if (!stroke) return; if (mode === 'puzzle') { if (stroke.before) { w.put = stroke.before; refresh(); } } else if (stroke.ops && stroke.ops.length) { undo.push(stroke.ops); undoLast(); } stroke = null; View.ghost = null; }
cv.addEventListener('pointerdown', e => {
  Sound.wake(); if (mode === 'title') return; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* pointer already gone */ } fingers.set(e.pointerId, [e.clientX, e.clientY]);
  if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  if (fingers.size === 2) { if (stroke && (performance.now() - stroke.t0 < 350)) rollback(); else endStroke(); const [a, b] = [...fingers.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }; pan = null; View.ghost = null; return; }
  if (fingers.size > 2) return; const [x, y] = spot(e);
  if (mode === 'town' && View.tapFriend(e.clientX, e.clientY)) { Sound.play('yum'); return; }
  if (e.button === 1 || e.button === 2 || space) { pan = { x: e.clientX, y: e.clientY, moved: 9 }; return; }
  if (mode === 'town') { const o = at(w, x, y); if (o && o.burn) { o.hose = (o.hose || 0) + 1; Sound.play('splash'); for (let i = 0; i < 8; i++) View.rise(x + Math.random(), y + Math.random(), 24, 'icon', 'water'); if (o.hose >= 3) { o.burn = o.hose = 0; View.rise(x + .5, y + .5, 40, 'icon', 'happy'); toast(`${ico('happy')}You put the fire out!`); } return; } }
  if (mode === 'town' && tool === 'look') { pan = { x: e.clientX, y: e.clientY, moved: 0, tap: [x, y] }; return; }
  if (!inside(w, x, y)) { pan = { x: e.clientX, y: e.clientY, moved: 0 }; return; }
  if (mode === 'puzzle') { stroke = { t0: performance.now(), before: { ...w.put }, from: [x, y], at: [x, y], moved: false }; ghostAt(x, y); if (w.puzzle === 'roads' && !w.put[y * w.n + x]) { putPiece(y * w.n + x, true); stroke.laid = true; } return; }
  stroke = { ops: [], fresh: true, at: [x, y], t0: performance.now() }; if (PAINT(tool)) paintTo(x, y); else ghostAt(x, y);
});
cv.addEventListener('pointermove', e => {
  if (mode === 'title') return; if (!fingers.has(e.pointerId)) { if (e.pointerType === 'mouse') ghostAt(...spot(e)); return; } fingers.set(e.pointerId, [e.clientX, e.clientY]);
  if (pinch && fingers.size >= 2) { const [a, b] = [...fingers.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; cam.x -= (x - pinch.x) / cam.z; cam.y -= (y - pinch.y) / cam.z; if (pinch.d > 20) View.zoomAt(x, y, d / pinch.d); View.clampCam(); pinch = { d, x, y }; return; }
  if (pan) { const dx = e.clientX - pan.x, dy = e.clientY - pan.y; pan.moved += Math.abs(dx) + Math.abs(dy); if (pan.moved > 8) { cam.x -= dx / cam.z; cam.y -= dy / cam.z; View.clampCam(); } pan.x = e.clientX; pan.y = e.clientY; return; }
  if (!stroke) return; const [x, y] = spot(e); if (!inside(w, x, y)) return;
  if (mode === 'puzzle') { if (w.puzzle === 'roads') { let [a, b] = stroke.at; while (a !== x || b !== y) { stroke.moved = true; if (Math.abs(x - a) >= Math.abs(y - b)) a += Math.sign(x - a); else b += Math.sign(y - b); putPiece(b * w.n + a, false); } stroke.at = [x, y]; } else stroke.at = [x, y]; ghostAt(x, y); return; }
  if (PAINT(tool)) paintTo(x, y); else { stroke.at = [x, y]; ghostAt(x, y); }
});
function lift(e) {
  if (!fingers.has(e.pointerId)) return; fingers.delete(e.pointerId); if (pinch) { if (!fingers.size) pinch = null; return; }
  if (pan) { if (pan.tap && pan.moved <= 8 && e.type === 'pointerup') tapLook(...pan.tap); pan = null; return; } if (!stroke) return; if (e.type === 'pointercancel') { rollback(); return; }
  if (mode === 'puzzle') { const i = stroke.at[1] * w.n + stroke.at[0]; if (w.puzzle === 'roads') { if (!stroke.moved && !stroke.laid) putPiece(i, true); } else putPiece(i, true); if (JSON.stringify(stroke.before) !== JSON.stringify(w.put)) undo.push(stroke.before); stroke = null; View.ghost = null; refresh(); checkWin(); return; }
  if (!PAINT(tool)) { const [x, y] = stroke.at; if (build(tool, x, y)) { Sound.play(sizeOf(tool) > 1 ? 'big' : 'place'); View.poof(x, y, sizeOf(tool)); const o = at(w, x, y); if (sizeOf(tool) > 1) View.burst(x + 1, y + 1, 60); analyse(w); if (!o.road && !TYPES[tool].free) tip('Good spot! Now join it to a road.'); } } if (e.pointerType !== 'mouse') View.ghost = null; endStroke();
}
cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift); cv.addEventListener('pointerleave', () => { if (!fingers.size) View.ghost = null; });
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => { e.preventDefault(); if (mode === 'title') return; const wheel = e.deltaMode || (!e.deltaX && Math.abs(e.deltaY) >= 90); if (e.ctrlKey || wheel) View.zoomAt(e.clientX, e.clientY, Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * (e.ctrlKey ? .012 : .004))); else { cam.x += e.deltaX / cam.z; cam.y += e.deltaY / cam.z; View.clampCam(); } }, { passive: false });
for (const k of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(k, e => e.preventDefault());
document.addEventListener('touchmove', e => { if (!e.target.closest || !e.target.closest('#dock,#tray,#modal,#card,#clues')) e.preventDefault(); }, { passive: false });
const held = new Set();
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (e.key === ' ') { space = true; e.preventDefault(); } if (!$('modal').hidden) { if (e.key === 'Escape') closeModal(); return; } held.add(e.key); if (mode === 'title') return; if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undoLast(); } else if (mode === 'town' && e.key === 'Escape') setTool('look'); else if (mode === 'town' && /^[0-9]$/.test(e.key) && !e.metaKey && !e.ctrlKey) { const k = DOCK[(+e.key + 9) % 10][0]; if (GROUPS[k]) { group = k; trayOpen = true; drawDock(); } else setTool(k); } });
addEventListener('keyup', e => { held.delete(e.key); if (e.key === ' ') space = false; }); addEventListener('blur', () => { held.clear(); space = false; });

// ---------------------------------------------------------------- the main loop
let prev = 0, lensWas = '';
function step(dt) {
  if (mode === 'town') {
    if (questPause > 0 && (questPause -= dt) <= 0) { drawQuest(); drawDock(); }
    const open = $('modal').hidden, run = open ? speed : 0; View.paused = !run; acc += dt * run; clock += dt * Math.min(run, 1.5);
    while (acc > 1) { acc--; const news = tick(w); for (const n of news) { if (n.what === 'help') { toast(`${ico('coin')}Bumble shook the piggy bank. Here are 300 coins!`, 5000); Sound.play('coin'); continue; } const o = n.o; o.pop = View.t; o.fresh = n.what === 'up' && o.lvl === 1; if (n.what === 'up') { View.rise(o.x + .5, o.y + .5, 40, 'icon', o.t === 'home' ? 'clinic' : 'star'); if (Math.random() < .6) Sound.play('up'); } if (n.what === 'burn') { toast(`${ico('fire')}Fire! Tap it 3 times to splash water.`, 5000); Sound.play('bell'); } if (n.what === 'fireout') toast(`${pic('fire')}The fire station put the fire out!`); } if (news.length) w.stamp++; milestones(); checkQuest(); bars(); if (View.sel && w.objs.includes(View.sel)) openCard(View.sel); }
    if (w.dirty) analyse(w); if ((saveIn -= dt) < 0) { saveIn = 10; saveTown(); }
    const p = (clock % 150) / 150, e = x => Math.max(0, Math.min(1, x)), nat = Math.min(e((p - .66) / .07), e((1 - p) / .05)); if (nightOverride === 0 && nat === 0) nightOverride = null; const goal = nightOverride === null ? nat : nightOverride; View.night += (goal - View.night) * Math.min(1, dt * 1.5); if (Math.abs(goal - View.night) < .01) View.night = goal;
    View.snow += ((View.snowGoal || 0) - View.snow) * Math.min(1, dt * .8); if (View.snow < .01 && !View.snowGoal) View.snow = 0; const lensOn = !!View.lens && !View.softLens; if (lensOn !== lensWas) { lensWas = lensOn; $('bLens') && $('bLens').classList.toggle('on', lensOn); }
  } else { View.night += (0 - View.night) * Math.min(1, dt * 2); if (View.night < .01) View.night = 0; if (mode === 'title') { View.t += 0; if (!View.calm) cam.x += Math.sin(View.t * .12) * dt * 5; } }
  const v = 480 * dt / cam.z; if (mode !== 'title') { if (held.has('ArrowLeft')) cam.x -= v; if (held.has('ArrowRight')) cam.x += v; if (held.has('ArrowUp')) cam.y -= v; if (held.has('ArrowDown')) cam.y += v; if (held.has('+') || held.has('=')) View.zoomAt(innerWidth / 2, innerHeight / 2, 1 + dt); if (held.has('-')) View.zoomAt(innerWidth / 2, innerHeight / 2, 1 - dt); View.clampCam(); }
  View.frame(dt);
}
function loop(now) { const dt = Math.min(.1, (now - prev) / 1000); prev = now; step(dt); requestAnimationFrame(loop); }
const frameTitle = () => View.lookAt(w.start[0] + 1, w.start[1] - .5, Math.max(.7, Math.min(innerWidth / 1000, innerHeight / 620)));
addEventListener('resize', () => { if (mode === 'title') frameTitle(); else if (mode === 'puzzle') framePuzzle(); });
// the goal card and pop-ups sit below whatever height the top bar takes up
if (window.ResizeObserver) { const ro = new ResizeObserver(() => { const s = document.documentElement.style; s.setProperty('--hud', $('hud').offsetHeight + 20 + 'px'); s.setProperty('--goal', $('quest').offsetHeight ? $('quest').offsetHeight + 10 + 'px' : '0px'); }); ro.observe($('hud')); ro.observe($('quest')); }
const openWas = openTown; openTown = function (i) { openWas(i); lastBest = w.best; }; // milestones only celebrate new growth
goTitle(); requestAnimationFrame(t => { prev = t; loop(t); });

if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { /* still plays online */ }));
window.Bumble = { step, get w() { return w; }, get mode() { return mode; }, openTown, openPuzzle, store, setTool, View, cam };   // handy for testing
}
