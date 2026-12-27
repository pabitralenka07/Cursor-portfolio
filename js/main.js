/* =====================================================================
   SETTINGS — edit these, nothing else needs touching.
   ===================================================================== */
const CFG = {
  links: {
    email:    'pabitralenka489@gmail.com',
    github:   'https://github.com/PabitraLenka',
    linkedin: ''              // paste your LinkedIn URL here; the button hides while this is empty
  },
  photo: '',                  // leave empty to use the built-in photo, or put a file name here (e.g. 'me.png')
  agents: 18,                 // how many cursors build the page
  accent: 'yellow',           // yellow | red | mint | violet  (also ?accent=red, or press C)
  finale: ['PABITRA', '♥', 'AI / ML'],   // what the swarm spells at the end
  autostart: false,           // true = start without pressing Space (also ?auto)
  sound: true
};
/* ===================================================================== */

const ACCENTS = { yellow:'#fff313', red:'#ff3348', mint:'#3dffb0', violet:'#a58bff' };
const HUES = ['#ff6b5e','#ffb02e','#ffe14d','#7dff8f','#35e0c2','#4db8ff','#8f93ff','#d07bff','#ff7ac8'];
const ROLES = ['layout','type','color','copy','motion','pixels'];
const Q = new URLSearchParams(location.search);
const $ = (s, r=document) => r.querySelector(s), $$ = (s, r=document) => [...r.querySelectorAll(s)];
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
const rnd = (a=1,b) => b===undefined ? Math.random()*a : a + Math.random()*(b-a);
const ease = k => k<.5 ? 4*k*k*k : 1 - Math.pow(-2*k+2,3)/2;
const root = document.documentElement;
history.scrollRestoration = 'manual';

/* ---------- links ---------- */
for (const a of $$('[data-link]')) {
  const k = a.dataset.link, v = CFG.links[k];
  if (!v) { if (a.closest('.contact')) a.remove(); continue; }
  a.href = k === 'email' ? 'mailto:' + v : v;
  if (k !== 'email') { a.target = '_blank'; a.rel = 'noopener'; }
}

/* ---------- accent ---------- */
const accentNames = Object.keys(ACCENTS);
let accentName = ACCENTS[Q.get('accent')] ? Q.get('accent') : (ACCENTS[CFG.accent] ? CFG.accent : 'yellow');
const setAccent = hex => root.style.setProperty('--acc', hex);

/* ---------- virtual clock: everything choreographed runs on this ---------- */
let speed = clamp(parseFloat(Q.get('speed')) || 1, .25, 4), paused = false, vt = 0;
const timers = new Set(), tweens = new Set();
const wait = ms => new Promise(res => timers.add({ t: vt + ms, res }));
const tween = (dur, fn) => new Promise(res => tweens.add({ t0: vt, dur: Math.max(1, dur), fn, res }));

/* ---------- sound ---------- */
const sfx = {
  ctx: null, on: CFG.sound && !Q.has('mute'), out: null,
  unlock() { if (this.ctx) { this.ctx.resume(); return; } try { const C = window.AudioContext || window.webkitAudioContext; this.ctx = new C(); this.out = this.ctx.createGain(); this.out.gain.value = .5; this.out.connect(this.ctx.destination); } catch (e) {} },
  tone(freq, dur=.13, type='triangle', vol=.07, when=0) {
    if (!this.on || !this.ctx || this.ctx.state !== 'running') return; const t = this.ctx.currentTime + when, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(this.out); o.start(t); o.stop(t + dur + .02);
  },
  lastTick: 0,
  tick() { const n = performance.now(); if (n - this.lastTick < 34) return; this.lastTick = n; this.tone(rnd(1700, 2300), .025, 'square', .012); },
  pop(progress) { const scale = [0,2,4,7,9]; const step = Math.floor(progress * 12) + Math.floor(rnd(3)); const semis = scale[step % 5] + 12 * Math.floor(step / 5); this.tone(220 * Math.pow(2, semis / 12), .16, 'triangle', .06); },
  chord() { [0,4,7,12,16].forEach((s, i) => this.tone(330 * Math.pow(2, s / 12), .9, 'triangle', .05, i * .07)); },
  whoosh() { this.tone(180, .5, 'sawtooth', .02); this.tone(90, .6, 'sine', .06); }
};

/* ---------- geometry ---------- */
const rectOf = el => { const r = el.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; };
const stage = $('#stage');

/* ---------- agents ---------- */
const ARROW = c => `<svg class="arrow" viewBox="0 0 17 22"><path d="M2 1.5v16l4.4-4 3 7 2.6-1.1-3-6.9h6z" fill="${c}" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/></svg>`;
const CROSS = `<svg class="cross" viewBox="0 0 18 18"><path d="M9 1v16M1 9h16" stroke="#050506" stroke-width="4.4" stroke-linecap="round"/><path d="M9 1v16M1 9h16" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>`;
const IBEAM = `<svg class="ibeam" viewBox="0 0 18 18"><path d="M5.5 1.5h7M5.5 16.5h7M9 1.5v15" stroke="#050506" stroke-width="4.2" stroke-linecap="round"/><path d="M5.5 1.5h7M5.5 16.5h7M9 1.5v15" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>`;
const agents = [];
let idleMode = 'orbit';                       // orbit | wander | ring
const orbitCenter = () => ({ x: scrollX + innerWidth / 2, y: scrollY + innerHeight / 2 });

class Agent {
  constructor(i, n) {
    this.i = i; this.n = n; this.color = HUES[i % HUES.length]; this.idle = true;
    this.x = innerWidth / 2 + rnd(-40, 40); this.y = innerHeight / 2 + rnd(-40, 40); this.vx = 0; this.vy = 0;
    this.phase = rnd(Math.PI * 2); this.rad = rnd(.75, 1.25); this.w = rnd(.9, 1.5) * (Math.random() < .5 ? 1 : -1); this.wt = null; this.wUntil = 0;
    const el = this.el = document.createElement('div'); el.className = 'agent'; el.style.color = this.color;
    el.innerHTML = ARROW(this.color) + CROSS + IBEAM + '<span class="ring"></span>' + (ROLES[i] ? `<label style="background:${this.color}">${ROLES[i]}</label>` : '');
    stage.appendChild(el);
  }
  mode(m) { this.el.dataset.mode = m; }
  click() { this.el.classList.remove('click'); void this.el.offsetWidth; this.el.classList.add('click'); }
  moveTo(x, y, o = {}) {
    const sx = this.x, sy = this.y, dx = x - sx, dy = y - sy, d = Math.hypot(dx, dy) || 1;
    const dur = o.dur ?? clamp(170 + d * .5, 210, 760);
    const bend = o.straight ? 0 : rnd(-1, 1) * Math.min(140, d * .3);
    const cx = (sx + x) / 2 - dy / d * bend, cy = (sy + y) / 2 + dx / d * bend;
    this.vx = this.vy = 0;
    return tween(dur, k => { const e = ease(k), u = 1 - e; this.x = u * u * sx + 2 * u * e * cx + e * e * x; this.y = u * u * sy + 2 * u * e * cy + e * e * y; });
  }
  drift(dt, t) {                               // free movement between jobs
    let tx, ty;
    if (idleMode === 'ring') {
      const b = $('.contact .btn.pri') || $('.contact h2'), r = rectOf(b), a = this.i / this.n * Math.PI * 2 + t * .00035;
      tx = r.x + r.w / 2 + Math.cos(a) * (r.w / 2 + 52) - 4; ty = r.y + r.h / 2 + Math.sin(a) * (r.h / 2 + 30) - 7;
    } else if (idleMode === 'orbit') {
      const c = orbitCenter(), R = Math.min(innerWidth, innerHeight) * .14 * this.rad + 26;
      const a = this.phase + t * .0011 * this.w; tx = c.x + Math.cos(a) * R * (1 + .18 * Math.sin(t * .002 + this.i)); ty = c.y + Math.sin(a) * R;
    } else {
      const out = !this.wt || this.wt.y < scrollY - 40 || this.wt.y > scrollY + innerHeight + 40;
      if (out || t > this.wUntil || Math.hypot(this.wt.x - this.x, this.wt.y - this.y) < 12) {
        this.wt = { x: scrollX + rnd(30, innerWidth - 40), y: scrollY + rnd(70, innerHeight - 110) }; this.wUntil = t + rnd(1400, 3600);
      }
      tx = this.wt.x; ty = this.wt.y;
    }
    const k = idleMode === 'wander' ? 1.5 : 5, max = idleMode === 'wander' ? 520 : idleMode === 'ring' ? 900 : 2200;
    let dvx = (tx - this.x) * k, dvy = (ty - this.y) * k; const m = Math.hypot(dvx, dvy); if (m > max) { dvx *= max / m; dvy *= max / m; }
    const s = Math.min(1, dt * .006); this.vx += (dvx - this.vx) * s; this.vy += (dvy - this.vy) * s;
    this.x += this.vx * dt / 1000; this.y += this.vy * dt / 1000;
  }
  render() { this.el.style.transform = `translate3d(${this.x.toFixed(1)}px,${this.y.toFixed(1)}px,0)`; }
}

/* ---------- job queue: idle agents grab the nearest job ---------- */
const queue = [], waiters = [];
function enqueue(job, at, prefer) {
  if (waiters.length) {
    let bi = 0, bd = Infinity;
    waiters.forEach((w, i) => { const d = prefer === w.a ? -1 : at ? Math.hypot(w.a.x - at.x, w.a.y - at.y) : 0; if (d < bd) { bd = d; bi = i; } });
    waiters.splice(bi, 1)[0].res(job);
  } else queue.push(job);
}
const dispatch = (fn, at, prefer) => new Promise(res => enqueue(async a => { try { await fn(a); } catch (e) { console.error(e); } res(); }, at, prefer));
async function live(a) {
  for (;;) { const job = queue.shift() || await new Promise(res => waiters.push({ a, res })); a.idle = false; await job(a); a.mode('arrow'); a.idle = true; }
}

/* ---------- blocks and layers ---------- */
const itemOf = new Map();
const blocks = $$('[data-block]').map(el => {
  const els = [el, ...$$('[data-b]', el)].filter(x => x.hasAttribute('data-b') && x.closest('[data-block]') === el);
  const items = els.map(e => { const it = { el: e, wire: null }; it.done = new Promise(r => it.finish = r); itemOf.set(e, it); return it; });
  return { el, items, promise: null };
});
for (const it of itemOf.values()) { const p = it.el.parentElement && it.el.parentElement.closest('[data-b]'); it.parent = p ? itemOf.get(p) : null; }
const total = itemOf.size; let done = 0;
$('#nAll').textContent = total;
const hudCount = () => { $('#nDone').textContent = done; $('#bar').style.width = (done / total * 100) + '%'; };
const status = s => $('#st').textContent = s;

function mkWire(r) {
  const w = document.createElement('div'); w.className = 'wire' + (r.w < 46 ? ' sm' : '');
  w.innerHTML = '<u></u><u></u><u></u><u></u><em></em>'; w.style.cssText = `left:${r.x}px;top:${r.y}px;width:0;height:0`; stage.appendChild(w); return w;
}
async function wireJob(a, it) {
  const r = rectOf(it.el);
  await a.moveTo(r.x, r.y); a.mode('cross');
  const w = it.wire = mkWire(r), dim = w.lastChild, sx = a.x, sy = a.y;
  await tween(clamp(150 + Math.hypot(r.w, r.h) * .3, 190, 560), k => {
    const e = ease(k); a.x = sx + r.w * e; a.y = sy + r.h * e;
    w.style.width = r.w * e + 'px'; w.style.height = r.h * e + 'px'; dim.textContent = Math.round(r.w * e) + ' × ' + Math.round(r.h * e);
  });
  sfx.tick(); a.mode('arrow');
}
function splitChars(el) {
  const orig = el.innerHTML, spans = [], tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [];
  while (tw.nextNode()) nodes.push(tw.currentNode);
  for (const n of nodes) { const f = document.createDocumentFragment(); for (const ch of n.textContent) { const s = document.createElement('span'); s.className = 'ch'; s.textContent = ch; f.appendChild(s); spans.push(s); } n.replaceWith(f); }
  return { orig, spans };
}
async function typeIn(el, a) {
  const { orig, spans } = splitChars(el), n = spans.length; el.classList.add('on'); let shown = 0;
  await tween(clamp(n * 15, 170, 980), k => {
    const upto = Math.round(k * n); if (upto <= shown) return;
    for (let i = shown; i < upto; i++) spans[i].classList.add('v'); shown = upto;
    const r = spans[upto - 1].getBoundingClientRect(); if (r.height) { a.x = r.right + scrollX + 2; a.y = r.top + r.height / 2 + scrollY; }
    sfx.tick();
  });
  el.innerHTML = orig;
}
async function resolveJob(a, it) {
  if (it.parent) await it.parent.done;
  const el = it.el, kind = el.dataset.b, r = rectOf(el);
  if (kind === 'text') {
    await a.moveTo(r.x + 3, r.y + Math.min(r.h / 2, 14)); a.mode('ibeam'); it.wire && it.wire.classList.add('edit');
    await typeIn(el, a);
  } else if (kind === 'mega') {
    await a.moveTo(r.x + r.w * rnd(.2, .8), r.y + r.h * .5); a.click(); el.classList.add('on'); sfx.whoosh();
    const t = $('text', el); it.wire && it.wire.classList.add('edit');
    tween(1500, k => t.style.strokeDashoffset = 2400 * (1 - ease(k)));
    await wait(260);
  } else {
    await a.moveTo(r.x + r.w * rnd(.25, .75), r.y + r.h * rnd(.3, .7)); a.click(); el.classList.add('on'); await wait(110);
  }
  if (it.wire) { const w = it.wire; w.classList.add('out'); setTimeout(() => w.remove(), 200); it.wire = null; }
  done++; hudCount(); sfx.pop(done / total); it.finish();
}
function buildBlock(b) {
  if (b.promise) return b.promise;
  return b.promise = (async () => {
    const at = it => { const r = rectOf(it.el); return { x: r.x, y: r.y }; };
    const p1 = []; for (const it of b.items) { p1.push(dispatch(a => wireJob(a, it), at(it))); await wait(42); }
    await Promise.all(p1); await wait(240);
    const p2 = []; for (const it of b.items) { p2.push(dispatch(a => resolveJob(a, it), at(it))); await wait(64); }
    await Promise.all(p2); b.fin = true;
    if (heroBlocks.every(x => x.fin)) ensurePick();
    if (b.el.hasAttribute('data-finale')) finale();
    if (!autoOn && blocks.every(x => x.fin)) { finished = true; status('Done'); setPlayIcon(); }
  })();
}

/* ---------- colour pick: an agent chooses the brand colour ---------- */
async function pickColour() {
  const anchor = rectOf($('.name')), final = accentName, order = accentNames.filter(n => n !== final).slice(0, 2).concat(final);
  const p = document.createElement('div'); p.className = 'picker';
  p.innerHTML = accentNames.map(n => `<i data-n="${n}" style="background:${ACCENTS[n]}"></i>`).join('');
  p.style.left = anchor.x + anchor.w + 18 + 'px'; p.style.top = anchor.y + 6 + 'px'; stage.appendChild(p);
  if (anchor.x + anchor.w + 18 + 160 > innerWidth) { p.style.left = anchor.x + 'px'; p.style.top = anchor.y + anchor.h + 12 + 'px'; }
  await wait(60); p.classList.add('show');
  await dispatch(async a => {
    for (const n of order) {
      const sw = $(`[data-n="${n}"]`, p), r = rectOf(sw);
      await a.moveTo(r.x + r.w / 2, r.y + r.h / 2, { dur: 300 });
      $$('i', p).forEach(i => i.classList.toggle('sel', i === sw)); setAccent(ACCENTS[n]); if (n === final) root.classList.add('inked'); sfx.pop(n === final ? .9 : .4);
      await wait(n === final ? 120 : 330);
    }
    a.click(); sfx.chord(); await wait(420);
  }, { x: anchor.x + anchor.w, y: anchor.y }, agents[2]);
  p.classList.remove('show'); setTimeout(() => p.remove(), 260);
}

/* ---------- tour: autopilot scroll, building what comes into view ----------
   The page scrolls itself. Touching the trackpad hands control over for a moment;
   as soon as it is left alone the autopilot carries on from the next unbuilt part. */
let started = false, touring = false, finished = false, autoOn = true, resumable = false, tourGen = 0, manualUntil = 0, startedAt = 0, pickP = null;
const heroBlocks = blocks.filter(b => b.el.closest('.hero'));
const ensurePick = () => pickP || (pickP = pickColour());
const maxScroll = () => Math.max(0, root.scrollHeight - innerHeight);
function scrollToY(y, dur, gen) {
  const from = scrollY, to = clamp(y, 0, maxScroll()); if (Math.abs(to - from) < 2) return Promise.resolve();
  return tween(dur, k => { if (gen === tourGen) scrollTo(0, from + (to - from) * ease(k)); });
}
async function tour() {
  const my = ++tourGen, alive = () => my === tourGen; touring = true; setPlayIcon();
  for (let i = 0; i < blocks.length;) {
    const vh = innerHeight, top = rectOf(blocks[i].el).y; let j = i, bottom = top + rectOf(blocks[i].el).h;
    while (j + 1 < blocks.length) { const r = rectOf(blocks[j + 1].el); if (r.y + r.h > top + vh - 62) break; j++; bottom = Math.max(bottom, r.y + r.h); }
    const gh = bottom - top, first = i === 0;
    const target = first ? 0 : gh < vh - 120 ? top - Math.min((vh - 96 - gh) / 2, vh * .16) : top - 24;
    const group = blocks.slice(i, j + 1).filter(b => !b.fin);
    if (group.length) {
      status(first ? 'Building' : 'Touring');
      const dist = Math.abs(target - scrollY), sc = scrollToY(target, clamp(dist * 1.5, 500, 1500), my);
      await wait(first ? 0 : 320); if (!alive()) return;
      const builds = group.map((b, k) => wait(k * 130).then(() => buildBlock(b)));
      const tall = gh > vh - 40 ? sc.then(() => wait(900)).then(() => scrollToY(bottom - vh + 110, 2600, my)) : null;
      await Promise.all([sc, tall, ...builds]); if (!alive()) return;
      if (first) { await ensurePick(); if (!alive()) return; }
      await wait(first ? 950 : 620); if (!alive()) return;
    }
    i = j + 1;
  }
  if (scrollY < maxScroll() - 60) { await scrollToY(maxScroll(), 1300, my); if (!alive()) return; }
  touring = false; finished = true; status('Done'); setPlayIcon();
}
function handsOn(e) {                      // the person scrolled: step aside, then pick the tour back up
  if (!started || paused) return;
  if (finished) { if (cruising) { cruising = false; tourGen++; status('Done'); } return; }
  if (e && e.type === 'wheel' && (Math.abs(e.deltaY) < 4 || performance.now() - startedAt < 1200)) return;
  manualUntil = performance.now() + 1700;
  if (touring) { touring = false; tourGen++; status('Manual'); for (const b of visible) buildBlock(b); }
}
function toggleAuto() {
  if (finished) return cruise();
  autoOn = !autoOn; $('#bAuto').classList.toggle('on', autoOn); manualUntil = 0;
  if (!autoOn && touring) { touring = false; tourGen++; for (const b of visible) buildBlock(b); }
  if (started) status(autoOn ? 'Touring' : 'Auto-scroll off');
}
let cruising = false;
async function cruise() {                  // once built: one slow glide from the top to the bottom
  const my = ++tourGen; cruising = true; status('Gliding');
  await scrollToY(0, 900, my); await wait(450); if (my !== tourGen) return;
  const d = maxScroll(); await tween(d / .17, k => { if (my === tourGen) scrollTo(0, d * k); });
  if (my === tourGen) { cruising = false; status('Done'); }
}
const visible = new Set();
const io = new IntersectionObserver(es => { for (const e of es) { const b = blocks.find(x => x.el === e.target); e.isIntersecting ? visible.add(b) : visible.delete(b); if (e.isIntersecting && started && !touring) buildBlock(b); } }, { threshold: .12 });
blocks.forEach(b => io.observe(b.el));
addEventListener('wheel', handsOn, { passive: true }); addEventListener('touchmove', handsOn, { passive: true });

/* ---------- finale: a swarm of cursors spells things out ---------- */
const swarm = {
  cv: $('#swarm'), ps: [], on: false, mouse: { x: -999, y: -999, t: -9999 }, path: new Path2D('M0 0v15l4.2-3.8 2.8 6.6 2.4-1-2.8-6.5h5.6z'),
  size() { const d = Math.min(2, devicePixelRatio || 1); this.cv.width = innerWidth * d; this.cv.height = innerHeight * d; this.d = d; },
  points(word, n) {
    const r = $('#swarmStage').getBoundingClientRect(), W = Math.round(r.width), H = Math.round(r.height), c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff';
    if (word === '♥') {
      const s = H * .42; x.translate(W / 2, H * .5); x.beginPath();
      for (let t = 0; t <= Math.PI * 2 + .01; t += .05) { const px = 16 * Math.pow(Math.sin(t), 3), py = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)); x.lineTo(px * s / 16, py * s / 16); }
      x.fill();
    } else {
      let fs = H * 1.04; x.font = `900 ${fs}px "Big Shoulders Display"`; const m = x.measureText(word); if (m.width > W * .9) { fs *= W * .9 / m.width; x.font = `900 ${fs}px "Big Shoulders Display"`; }
      x.textAlign = 'center'; x.textBaseline = 'alphabetic'; const mm = x.measureText(word); x.fillText(word, W / 2, H / 2 + mm.actualBoundingBoxAscent / 2 - 6);
    }
    const data = x.getImageData(0, 0, W, H).data, pts = []; let area = 0;
    for (let py = 0; py < H; py += 2) for (let px = 0; px < W; px += 2) if (data[(py * W + px) * 4 + 3] > 128) area += 4;
    const step = Math.max(2, Math.sqrt(area / n) * .98);
    for (let py = step / 2, row = 0; py < H; py += step, row++) for (let px = row % 2 ? step / 2 : 0; px < W; px += step) if (data[((py | 0) * W + (px | 0)) * 4 + 3] > 128) pts.push([px, py]);
    for (let i = pts.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [pts[i], pts[k]] = [pts[k], pts[i]]; }
    const outp = []; for (let i = 0; i < n; i++) { const p = pts[i % Math.max(1, pts.length)] || [W / 2, H / 2]; outp.push([p[0] - 3 + (i >= pts.length ? rnd(-3, 3) : 0), p[1] - 5 + (i >= pts.length ? rnd(-3, 3) : 0)]); } return outp;
  },
  shape(word) { const pts = this.points(word, this.ps.length); this.ps.forEach((p, i) => { p.tx = pts[i][0]; p.ty = pts[i][1]; p.vx += rnd(-420, 420); p.vy += rnd(-420, 420); }); },
  async play(words) {
    this.size(); const n = innerWidth < 700 ? 380 : 760, W = innerWidth, H = innerHeight; this.ps = [];
    for (let i = 0; i < n; i++) {
      const side = Math.floor(rnd(4)), x = side === 0 ? -30 : side === 1 ? W + 30 : rnd(W), y = side === 2 ? -30 : side === 3 ? H + 30 : rnd(H);
      this.ps.push({ x, y, vx: 0, vy: 0, tx: 0, ty: 0, k: rnd(20, 46), c: HUES[i % HUES.length], s: innerWidth < 700 ? rnd(.36, .5) : rnd(.46, .64), ph: rnd(6.28) });
    }
    this.on = true;
    for (let i = 0; i < words.length; i++) { this.shape(words[i]); sfx.whoosh(); if (i === words.length - 1) { await wait(700); sfx.chord(); idleMode = 'ring'; stage.classList.add('ring'); break; } await wait(i === 0 ? 2300 : 1700); }
  },
  step(dt, t) {
    if (!this.on) return; const x = this.cv.getContext('2d'), d = this.d, r = $('#swarmStage').getBoundingClientRect(), h = Math.min(.032, dt / 1000 * Math.max(1, speed * .8));
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, this.cv.width, this.cv.height);
    for (const p of this.ps) {
      const tx = r.left + p.tx + Math.sin(t * .002 + p.ph) * 1.6, ty = r.top + p.ty + Math.cos(t * .0017 + p.ph) * 1.6;
      let ax = (tx - p.x) * p.k - p.vx * 8.2, ay = (ty - p.y) * p.k - p.vy * 8.2;
      const mx = p.x - this.mouse.x, my = p.y - this.mouse.y, md = mx * mx + my * my; if (md < 9000 && t - this.mouse.t < 2200) { const f = (9000 - md) * .9 / (Math.sqrt(md) + 1); ax += mx * f; ay += my * f; }
      p.vx += ax * h; p.vy += ay * h; p.x += p.vx * h; p.y += p.vy * h;
      x.setTransform(d * p.s, 0, 0, d * p.s, p.x * d, p.y * d); x.fillStyle = p.c; x.fill(this.path); x.lineWidth = 1.1; x.strokeStyle = 'rgba(255,255,255,.85)'; x.stroke(this.path);
    }
  }
};
let hideT;
addEventListener('pointermove', e => {
  swarm.mouse.x = e.clientX; swarm.mouse.y = e.clientY; swarm.mouse.t = performance.now();
  root.classList.remove('nocursor'); clearTimeout(hideT); if (started) hideT = setTimeout(() => root.classList.add('nocursor'), 1300);   // keeps your own pointer out of the shot
});
addEventListener('resize', () => swarm.size());
let finaleRan = false;
async function finale() { if (finaleRan) return; finaleRan = true; await wait(350); swarm.play(CFG.finale); }

if (CFG.photo) $('#photo').src = CFG.photo;

/* ---------- main loop ---------- */
let last = performance.now();
function frame(now) {
  const dt = Math.min(50, now - last); last = now;
  if (!paused) {
    vt += dt * speed;
    for (const tm of [...timers]) if (vt >= tm.t) { timers.delete(tm); tm.res(); }
    for (const tw of [...tweens]) { const k = Math.min(1, (vt - tw.t0) / tw.dur); tw.fn(k); if (k >= 1) { tweens.delete(tw); tw.res(); } }
    for (const a of agents) if (a.idle) a.drift(dt * Math.min(2, speed), now);
  }
  for (const a of agents) a.render();
  swarm.step(paused ? 0 : dt, now);
  if (resumable && !touring && !finished && !paused && autoOn && now > manualUntil) tour();
  requestAnimationFrame(frame);
}

/* ---------- start / controls ---------- */
const setPlayIcon = () => { const running = started && !paused && !finished; $('#icoPlay').innerHTML = finished ? '<path d="M6 1.5A4.5 4.5 0 1010.5 6H9a3 3 0 11-3-3v2l3.5-2.75L6 0z"/>' : running ? '<path d="M2 1h3v10H2zM7 1h3v10H7z"/>' : '<path d="M2 1l9 5-9 5z"/>'; };
async function start() {
  if (started) return; started = true; startedAt = performance.now(); root.classList.add('nocursor'); sfx.unlock(); root.classList.remove('locked'); scrollTo(0, 0); setPlayIcon();
  status('Scanning page…'); $('#hint').style.opacity = 0; sfx.whoosh();
  const scan = $('.scan'); scan.style.opacity = 1; await tween(820, k => scan.style.transform = `translateY(${ease(k) * innerHeight}px)`); scan.style.opacity = 0;
  idleMode = 'wander'; $('#boot').classList.add('off'); await wait(260);
  resumable = true; if (autoOn) tour(); else for (const b of visible) buildBlock(b);
}
function toggle() { if (finished) return replay(); if (!started) return start(); paused = !paused; if (!paused) sfx.unlock(); status(paused ? 'Paused' : touring ? 'Touring' : autoOn ? 'Manual' : 'Auto-scroll off'); setPlayIcon(); }
function replay() { scrollTo(0, 0); try { sessionStorage.setItem('rp-replay', '1'); } catch (e) {} location.reload(); }
function setSpeed(s) { speed = s; $('#bSpeed').textContent = s + 'x'; }
function toggleSound() { sfx.on = !sfx.on; if (sfx.on) sfx.unlock(); $('#bSound').classList.toggle('off', !sfx.on); }
$('#bTour').onclick = e => { e.stopPropagation(); toggle(); };
$('#bAuto').onclick = e => { e.stopPropagation(); toggleAuto(); };
$('#bSpeed').onclick = e => { e.stopPropagation(); setSpeed(speed >= 2 ? .5 : speed >= 1 ? 2 : 1); };
$('#bSound').onclick = e => { e.stopPropagation(); toggleSound(); };
$('#bReplay').onclick = e => { e.stopPropagation(); replay(); };
addEventListener('click', e => { if (!started && !e.target.closest('.hud')) start(); });
addEventListener('pointerdown', () => sfx.ctx && sfx.unlock(), true); addEventListener('keydown', () => sfx.ctx && sfx.unlock(), true);
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key.toLowerCase();
  if (k === ' ') { e.preventDefault(); toggle(); }
  else if (k === 'r') replay();
  else if (k === 'm') toggleSound();
  else if (k === 'a') toggleAuto();
  else if (k === 'h') root.classList.toggle('clean');
  else if (k === '1') setSpeed(1); else if (k === '2') setSpeed(2); else if (k === '3') setSpeed(.5);
  else if (k === 'c') { accentName = accentNames[(accentNames.indexOf(accentName) + 1) % accentNames.length]; setAccent(ACCENTS[accentName]); root.classList.add('inked'); }
  else if (['arrowdown', 'arrowup', 'pagedown', 'pageup', 'home', 'end'].includes(k)) handsOn();
});

/* ---------- boot ---------- */
(async function boot() {
  try { await Promise.all([document.fonts.load('900 100px "Big Shoulders Display"'), document.fonts.load('400 16px "Bricolage Grotesque"')]); await document.fonts.ready; } catch (e) {}
  // fit the outlined word to its own glyph box so it runs edge to edge
  const svg = $('.mega'), tx = $('text', svg), c = document.createElement('canvas').getContext('2d'); c.font = '900 300px "Big Shoulders Display"';
  const m = c.measureText(tx.textContent), asc = m.actualBoundingBoxAscent || 215, wd = m.width || 1300;
  svg.setAttribute('viewBox', `-3 -3 ${wd + 6} ${asc + 6}`); tx.setAttribute('x', 0); tx.setAttribute('y', asc);

  const n = clamp(parseInt(Q.get('agents')) || CFG.agents, 4, 60); $('#nAgents').textContent = n;
  for (let i = 0; i < n; i++) { const a = new Agent(i, n); agents.push(a); live(a); }
  $('#avs').innerHTML = HUES.slice(0, 5).map(c => `<i style="background:${c}"></i>`).join('');
  $('#bSound').classList.toggle('off', !sfx.on); setSpeed(speed); hudCount(); swarm.size();
  if (matchMedia('(pointer:coarse)').matches) $('#hint').innerHTML = 'Tap and 18 agents will build this page';
  $('#hint').innerHTML = $('#hint').innerHTML.replace('18', n);

  let again = false; try { again = sessionStorage.getItem('rp-replay') === '1'; sessionStorage.removeItem('rp-replay'); } catch (e) {}
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches && !again && !Q.has('auto') && !Q.has('play');
  if (still) {            // reduced motion: show the finished page, keep the tour one click away
    started = finished = true; blocks.forEach(b => b.promise = Promise.resolve()); root.classList.remove('locked'); $('#boot').classList.add('off'); setAccent(ACCENTS[accentName]); root.classList.add('inked'); blocks.forEach(b => b.fin = true);
    $$('[data-b]').forEach(e => e.classList.add('on')); tx.style.strokeDashoffset = 0; done = total; hudCount(); status('Built'); idleMode = 'wander'; setPlayIcon();
  }
  requestAnimationFrame(t => { last = t; frame(t); });
  if (!still && (CFG.autostart || again || Q.has('auto') || Q.has('play'))) setTimeout(start, 900);
})();
