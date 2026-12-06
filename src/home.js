// Home page interactions (Webflow: Page settings > Custom code, or an Embed before </body>)
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reduced, lenis } from './main.js';
import './pricing.js';

gsap.registerPlugin(ScrollTrigger);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* =====================================================================
   1. HERO: a forecast workspace that flips through five scenarios.
   Each beat types the prompt, morphs the line and band, rolls the
   December number, resizes the Jun→Dec bridge and filters the accounts
   behind the number (GSAP Flip). Autoplays two loops, then rests.
   ===================================================================== */
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const ACTUAL = [3.62, 3.71, 3.8, 3.86, 3.97, 4.08];
const PLAN = 4.7;
// f: Jul–Dec forecast ($M), b: half-width of the 90% range, d: Jun→Dec bridge ($M), acc: accounts view
const SCENARIOS = {
  base: {
    label: 'Base case', prompt: 'base case, FY26',
    f: [4.17, 4.27, 4.38, 4.49, 4.61, 4.74], b: [0.035, 0.06, 0.092, 0.11, 0.13, 0.15],
    d: { new: 0.42, exp: 0.34, churn: -0.1, price: 0 },
    acc: { title: 'Largest movers', count: '6 of 412', rows: [['kittering', '+$40k', 'up'], ['fenwick', '+$22k', 'up'], ['lowmoor', '+$18k', 'up'], ['moss', '+$9k', 'up'], ['pellam', '−$14k', 'down'], ['sable', '−$30k', 'down']] },
  },
  hire: {
    label: 'Hire 4 AEs in Q3', prompt: 'hire 4 AEs in Q3',
    f: [4.16, 4.28, 4.44, 4.62, 4.8, 4.99], b: [0.04, 0.07, 0.11, 0.14, 0.17, 0.2],
    d: { new: 0.65, exp: 0.36, churn: -0.1, price: 0 },
    acc: { title: 'AE ramp, new logos', count: '+4 quotas', rows: [['ae1', '+$58k', 'up', 'new'], ['ae2', '+$58k', 'up', 'new'], ['ae3', '+$57k', 'up', 'new'], ['ae4', '+$57k', 'up', 'new'], ['kittering', '+$40k', 'up', 'dim'], ['fenwick', '+$22k', 'up', 'dim']] },
  },
  lose: {
    label: 'Lose top account', prompt: 'lose our largest account',
    f: [4.17, 4.27, 4.00, 4.11, 4.21, 4.33], b: [0.035, 0.06, 0.1, 0.12, 0.14, 0.16], drop: 0.384, // Sep: $384k leaves at renewal
    d: { new: 0.42, exp: 0.3, churn: -0.47, price: 0 },
    acc: { title: 'Lost at Sep renewal', count: '1 of 412', rows: [['brightwater', '−$384k', 'down', 'strike'], ['kittering', '+$40k', 'up', 'dim'], ['fenwick', '+$22k', 'up', 'dim'], ['lowmoor', '+$18k', 'up', 'dim'], ['moss', '+$9k', 'up', 'dim'], ['sable', '−$30k', 'down', 'dim']] },
  },
  price: {
    label: 'Price +6% at Q4 renewals', prompt: 'raise prices 6% at Q4 renewals',
    f: [4.17, 4.27, 4.38, 4.53, 4.69, 4.86], b: [0.035, 0.06, 0.092, 0.12, 0.15, 0.18],
    d: { new: 0.42, exp: 0.34, churn: -0.13, price: 0.15 },
    acc: { title: 'Q4 renewals at +6%', count: '38 renewals', rows: [['kittering', '+$12k', 'up'], ['fenwick', '+$8k', 'up'], ['lowmoor', '+$5k', 'up'], ['moss', '+$3k', 'up'], ['pellam', '−$14k', 'down'], ['tidewell', 'At risk', 'down']] },
  },
  smb: {
    label: 'SMB churn +2 pts', prompt: 'smb churn up 2 points',
    f: [4.16, 4.24, 4.33, 4.42, 4.51, 4.61], b: [0.04, 0.07, 0.1, 0.12, 0.14, 0.16],
    d: { new: 0.42, exp: 0.34, churn: -0.23, price: 0 },
    acc: { title: 'SMB, first to churn', count: '4 of 233', rows: [['sable', '−$30k', 'down'], ['tidewell', '−$22k', 'down'], ['orla', '−$18k', 'down'], ['pellam', '−$14k', 'down'], ['kittering', '+$40k', 'up', 'dim'], ['fenwick', '+$22k', 'up', 'dim']] },
  },
};
const ORDER = ['base', 'hire', 'lose', 'price', 'smb'];
const BEAT = 4; // seconds per scenario
const X0 = 44, X1 = 618, Y_TOP = 24, Y_BOT = 244, V_MIN = 3.6, V_MAX = 5.2;
const xAt = (i) => X0 + (i * (X1 - X0)) / 11;
const yAt = (v) => Y_BOT - ((v - V_MIN) / (V_MAX - V_MIN)) * (Y_BOT - Y_TOP);
const fmt = (v) => `$${v.toFixed(2)}M`;
const money = (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}$${Math.abs(v).toFixed(2)}M`;

// Monotone cubic (Fritsch–Carlson): smooth, but never overshoots a month's value, so a line can't rise before a loss
function smooth(pts) {
  const n = pts.length, dx = [], m = [], t = [];
  for (let i = 0; i < n - 1; i++) { dx[i] = pts[i + 1][0] - pts[i][0]; m[i] = (pts[i + 1][1] - pts[i][1]) / dx[i]; }
  t[0] = m[0]; t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (m[i - 1] * m[i] <= 0) t[i] = 0;
    else { const w1 = 2 * dx[i] + dx[i - 1], w2 = dx[i] + 2 * dx[i - 1]; t[i] = (w1 + w2) / (w1 / m[i - 1] + w2 / m[i]); }
  }
  // drawn right to left (the band's lower edge) the slopes still hold: dx is negative, so the thirds flip sign with it
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d += ` C ${(pts[i][0] + h).toFixed(1)} ${(pts[i][1] + t[i] * h).toFixed(1)}, ${(pts[i + 1][0] - h).toFixed(1)} ${(pts[i + 1][1] - t[i + 1] * h).toFixed(1)}, ${pts[i + 1][0].toFixed(1)} ${pts[i + 1][1].toFixed(1)}`;
  }
  return d;
}

// Rolling digits: each digit is a 0–9 column that slides; tabular figures keep every width fixed
function roller(el, sr) {
  const cols = [];
  const build = (text) => {
    el.textContent = '';
    for (const ch of text) {
      if (/\d/.test(ch)) {
        const w = document.createElement('span'); w.className = 'rl'; w.setAttribute('aria-hidden', 'true');
        const col = document.createElement('span'); col.className = 'rl_col';
        for (let n = 0; n < 10; n++) { const d = document.createElement('span'); d.textContent = n; col.appendChild(d); }
        gsap.set(col, { yPercent: -ch * 10 });
        w.appendChild(col); el.appendChild(w); cols.push(col);
      } else { const c = document.createElement('span'); c.textContent = ch; c.setAttribute('aria-hidden', 'true'); el.appendChild(c); }
    }
  };
  build(el.textContent.trim());
  return (text, animate) => {
    if (sr) sr.textContent = text;
    const digits = [...text].filter((c) => /\d/.test(c)).map(Number);
    digits.forEach((d, i) => {
      if (!cols[i]) return;
      if (animate) gsap.to(cols[i], { yPercent: -d * 10, y: 0, duration: 0.75, ease: 'power3.inOut', delay: i * 0.05, overwrite: true });
      else gsap.set(cols[i], { yPercent: -d * 10 });
    });
  };
}

async function initHero() {
  const panel = $('[data-hero]');
  if (!panel) return;
  const root = $('[data-fc]', panel);
  const svg = $('[data-fc-svg]', root);
  const el = {
    band: $('[data-fc-band]', svg), hi: $('[data-fc-band-hi]', svg), lo: $('[data-fc-band-lo]', svg),
    actual: $('[data-fc-actual]', svg), fc: $('[data-fc-forecast]', svg), plan: $('[data-fc-plan]', svg), planLabel: $('[data-fc-plan-label]', svg),
    today: $('[data-fc-today]', svg), todayLabel: $('[data-fc-today-label]', svg), cross: $('[data-fc-cross]', svg),
    tip: $('[data-fc-tip]', root), value: $('[data-fc-value]', panel), delta: $('[data-fc-delta]', panel), q3: $('[data-fc-q3]', panel),
    live: $('[data-fc-live]', panel), title: $('#fc-title'),
  };
  const tabs = $$('.scn', panel);
  const cmd = $('[data-hp-cmd]', panel), cmdKey = $('.hp_cmd-key', panel), cmdBox = cmd.closest('.hp_cmd');
  const caret = (n) => { cmdBox.style.setProperty('--n', n); cmdBox.classList.toggle('is-typing', n > 0 && document.activeElement !== cmd); };
  const playBtn = $('[data-hp-play]', panel), playLabel = $('[data-hp-play-label]', panel);
  const idxOut = $('[data-hp-index]', panel);
  const drivers = Object.fromEntries($$('[data-drv]', panel).map((n) => [n.dataset.drv, n]));
  const bridgeEnd = $('[data-bridge-end]', panel);
  const acctList = $('[data-accts]', panel), acctTitle = $('[data-acct-title]', panel), acctCount = $('[data-acct-count]', panel);
  const accts = Object.fromEntries($$('[data-acct]', panel).map((n) => [n.dataset.acct, n]));
  const phone = window.matchMedia('(max-width: 767px)');
  const ns = 'http://www.w3.org/2000/svg';

  const months = $('[data-fc-months]', svg);
  months.textContent = '';
  MONTHS.forEach((m, i) => {
    const t = document.createElementNS(ns, 'text');
    t.setAttribute('x', xAt(i)); t.setAttribute('y', 270); t.setAttribute('text-anchor', 'middle'); t.textContent = m;
    months.appendChild(t);
  });
  el.actual.setAttribute('d', smooth(ACTUAL.map((v, i) => [xAt(i), yAt(v)])));
  el.plan.setAttribute('d', `M ${X0} ${yAt(PLAN)} H ${X1}`);
  el.planLabel.setAttribute('y', yAt(PLAN) + 16);

  // animated chart state: f0..f5, b0..b5
  const state = {};
  const load = (key) => { SCENARIOS[key].f.forEach((v, i) => (state[`f${i}`] = v)); SCENARIOS[key].b.forEach((v, i) => (state[`b${i}`] = v)); state.drop = SCENARIOS[key].drop || 0; Object.entries(SCENARIOS[key].d).forEach(([k, v]) => (state[`d_${k}`] = v)); };
  load('base');
  let active = null;
  // A lost renewal is a step, not a curve: the series runs smooth up to September at its pre-loss value, drops
  // straight down by the renewal's ARR, then runs smooth again. vals: Jun..Dec, September already net of the loss.
  const tail = (d) => d.replace(/^M [-\d.]+ [-\d.]+/, '');
  function stepped(vals) {
    const P = vals.map((v, i) => [xAt(i + 5), yAt(v)]);
    if (state.drop < 0.0005) return { fwd: smooth(P), rev: smooth([...P].reverse()) };
    const pre = P.slice(0, 4); pre[3] = [P[3][0], yAt(vals[3] + state.drop)];
    const post = P.slice(3), at = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
    return {
      fwd: `${smooth(pre)} L ${at(post[0])}${tail(smooth(post))}`,
      rev: `${smooth([...post].reverse())} L ${at(pre[3])}${tail(smooth([...pre].reverse()))}`,
    };
  }
  function render() {
    const f = [ACTUAL[5], ...[0, 1, 2, 3, 4, 5].map((i) => state[`f${i}`])];
    const b = [0, ...[0, 1, 2, 3, 4, 5].map((i) => state[`b${i}`])];
    const hi = stepped(f.map((v, i) => v + b[i])), lo = stepped(f.map((v, i) => v - b[i]));
    el.fc.setAttribute('d', stepped(f).fwd);
    el.hi.setAttribute('d', hi.fwd); el.lo.setAttribute('d', lo.fwd);
    el.band.setAttribute('d', `${hi.fwd} L ${lo.rev.slice(2)} Z`);
    drawReadouts();
    const nx = xAt(8), ny = yAt(state.f2);
    note.setAttribute('transform', `translate(${nx.toFixed(1)} ${ny.toFixed(1)})`);
    if (active != null) placeCross(active, false);
  }
  const note = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  note.setAttribute('class', 'fc-note'); note.setAttribute('aria-hidden', 'true');
  note.innerHTML = '<line x1="0" x2="0" y1="6" y2="22"/><circle r="3.5"/><text x="0" y="36" text-anchor="middle">BRIGHTWATER −$384K · SEP</text>';
  el.cross.before(note);

  const valueSr = $('[data-fc-value-sr]', panel);
  let current = 'base';
  // the board pack beside the title: its own chunk, loaded once the main thread is idle (the cover is static HTML)
  let pack = null;
  const packRoot = $('[data-pack]');
  if (packRoot) (window.requestIdleCallback || ((cb) => setTimeout(cb, 300)))(() => import('./pack.js').then(({ createPack }) => {
    pack = createPack(packRoot, { S: SCENARIOS, ACTUAL, PLAN, reduced, onInput: () => manual() });
    if (current !== 'base') pack.show(current);
  }), { timeout: 2000 });

  // Which rows moved is a property of the scenario chosen; the values themselves are drawn every frame from state
  function markDrivers(key) {
    const d = SCENARIOS[key].d, base = SCENARIOS.base.d;
    Object.entries(drivers).forEach(([k, row]) => {
      const diff = +(d[k] - base[k]).toFixed(2);
      row.classList.toggle('is-moved', !!diff);
      row.title = diff ? `${money(diff)} against the base case` : '';
    });
  }
  // Number, vs-plan delta, December range, bridge bars and total: all read the same tweened state as the chart,
  // so every panel shows the same moment of the same scenario.
  function drawReadouts() {
    const v = state.f5, b = state.b5, pct = ((v - PLAN) / PLAN) * 100;
    el.value.textContent = fmt(v);
    el.delta.textContent = `${pct >= 0 ? '+' : '−'}${Math.abs(pct).toFixed(1)}% vs plan`;
    el.delta.classList.toggle('is-up', pct >= 0); el.delta.classList.toggle('is-down', pct < 0);
    el.q3.textContent = `$${(v - b).toFixed(2)}–${(v + b).toFixed(2)}M`;
    Object.entries(drivers).forEach(([k, row]) => {
      const dv = state[`d_${k}`] ?? 0;
      const bar = $('.drv_bar i', row);
      bar.classList.toggle('is-down', dv < -0.004);
      bar.style.width = `${Math.min(100, (Math.abs(dv) / 0.7) * 100)}%`;
      $('.drv_val', row).textContent = money(Math.abs(dv) < 0.005 ? 0 : dv);
    });
    bridgeEnd.textContent = fmt(v);
  }

  const FlipP = reduced ? null : import('gsap/Flip').then(({ Flip }) => { gsap.registerPlugin(Flip); return Flip; });
  // Rows that stay in view glide to their new line (Flip, transforms only, so the list never loses its height);
  // rows that arrive fade in on their own line once the movers have passed. Nothing is ever stacked.
  let acctFlip = null;
  async function setAccounts(key, animate) {
    const view = SCENARIOS[key].acc;
    const rows = phone.matches ? view.rows.slice(0, 3) : view.rows;
    const Flip = animate && FlipP ? await FlipP : null;
    if (key !== current) return; // a newer scenario won while Flip loaded
    const all = Object.values(accts);
    acctFlip?.progress(1); acctFlip = null;
    gsap.killTweensOf(all); gsap.set(all, { clearProps: 'opacity,transform' });
    const shown = new Set(rows.map((r) => r[0]));
    const stay = all.filter((n) => !n.hidden && shown.has(n.dataset.acct));
    const state = Flip && stay.length ? Flip.getState(stay) : null;
    all.forEach((n) => { n.hidden = !shown.has(n.dataset.acct); n.className = 'acct'; });
    rows.forEach(([id, eff, tone = '', mod = '']) => {
      const n = accts[id];
      acctList.appendChild(n); // DOM order = view order
      const e = $('[data-eff]', n); e.textContent = eff; e.className = `acct_eff${tone ? ` is-${tone}` : ''}`;
      if (mod) n.classList.add(`is-${mod}`);
    });
    acctTitle.textContent = view.title; acctCount.textContent = view.count;
    if (!Flip) return;
    if (state) acctFlip = Flip.from(state, { duration: 0.6, ease: 'power3.inOut', stagger: 0.03, zIndex: 2 });
    const enter = rows.map((r) => accts[r[0]]).filter((n) => !stay.includes(n));
    if (enter.length) gsap.fromTo(enter, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out', delay: state ? 0.12 : 0, stagger: 0.04, clearProps: 'opacity,transform' });
  }

  function setReadout(key) { valueSr.textContent = fmt(SCENARIOS[key].f[5]); }

  function select(key, { animate = !reduced, focus = false, tour = false } = {}) {
    const i = ORDER.indexOf(key);
    if (!tour) pack?.show(key); // a scenario picked by hand: the pack turns straight to its page 6
    tabs.forEach((t, j) => { const on = j === i; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
    if (focus) tabs[i].focus();
    idxOut.textContent = i + 1;
    root.setAttribute('aria-labelledby', tabs[i].id);
    // keep the active chip in view inside its own row (phones), never moving the page
    const row = tabs[i].parentElement;
    if (row.scrollWidth > row.clientWidth) row.scrollTo({ left: tabs[i].offsetLeft - 14, behavior: animate ? 'smooth' : 'auto' });
    if (key === current) return;
    current = key;
    note.classList.toggle('is-on', key === 'lose');
    const target = {};
    SCENARIOS[key].f.forEach((v, k) => (target[`f${k}`] = v));
    SCENARIOS[key].b.forEach((v, k) => (target[`b${k}`] = v));
    target.drop = SCENARIOS[key].drop || 0;
    Object.entries(SCENARIOS[key].d).forEach(([k, v]) => (target[`d_${k}`] = v));
    markDrivers(key);
    setReadout(key);
    setAccounts(key, animate);
    if (animate) gsap.to(state, { ...target, duration: 0.9, ease: 'power3.inOut', onUpdate: render, overwrite: true });
    else { Object.assign(state, target); render(); }
    const s = SCENARIOS[key];
    el.title.textContent = `FY26 ARR forecast, ${s.label.toLowerCase()} scenario`;
    const pct = ((s.f[5] - PLAN) / PLAN) * 100;
    el.live.textContent = `${s.label}: December exit ARR ${fmt(s.f[5])}, ${pct >= 0 ? '+' : '−'}${Math.abs(pct).toFixed(1)}% vs plan. ${acctTitle.textContent}.`;
  }

  /* ---- crosshair + tooltip ---- */
  const circle = $('circle', el.cross), vline = $('line', el.cross);
  function placeCross(i, announce) {
    active = i;
    const isActual = i <= 5;
    const v = isActual ? ACTUAL[i] : state[`f${i - 6}`];
    const x = xAt(i), y = yAt(v);
    vline.setAttribute('x1', x); vline.setAttribute('x2', x);
    circle.setAttribute('cx', x); circle.setAttribute('cy', y);
    circle.classList.toggle('is-actual', isActual);
    el.cross.classList.add('is-on');
    let html;
    if (isActual) html = `<span class="fc-tip-k">${MONTHS[i]} 2026 · ACTUAL</span><br>${fmt(v)} <span class="fc-tip-k">booked</span>`;
    else {
      const band = state[`b${i - 6}`];
      html = `<span class="fc-tip-k">${MONTHS[i]} 2026 · FORECAST</span><br><b>${fmt(v)}</b> <span class="fc-tip-k">±${((band / v) * 100).toFixed(1)}%</span><span class="fc-tip-r"><br><span class="fc-tip-k">${fmt(v - band)} – ${fmt(v + band)}</span></span>`;
    }
    el.tip.innerHTML = html;
    const host = el.tip.offsetParent || root;
    const sr = svg.getBoundingClientRect(), hr = host.getBoundingClientRect();
    const scale = sr.width / 640;
    const left = sr.left - hr.left + x * scale, top = sr.top - hr.top + y * scale;
    const tipW = el.tip.offsetWidth, tipH = el.tip.offsetHeight, cw = host.offsetWidth;
    const clamped = Math.min(Math.max(left, tipW / 2 + 2), cw - tipW / 2 - 2);
    const above = top - tipH - 12; // sits above the point; drops below it only when there is no room
    el.tip.style.transform = `translate(${Math.round(clamped - tipW / 2)}px, ${Math.round(above >= -6 ? Math.max(0, above) : top + 16)}px)`;
    el.tip.classList.add('is-on');
    if (announce) el.live.textContent = el.tip.textContent.replace(/·/g, ',');
  }
  function hideCross() { active = null; el.cross.classList.remove('is-on'); el.tip.classList.remove('is-on'); }
  const indexFromX = (cx, cy) => {
    const pt = new DOMPoint(cx, cy).matrixTransform(svg.getScreenCTM().inverse());
    return Math.min(11, Math.max(0, Math.round(((pt.x - X0) / (X1 - X0)) * 11)));
  };

  /* ---- autoplay ---- */
  let auto = !reduced, beatTl = null, beatIdx = 0, beats = 0, hovering = false, inView = false, resumeT = 0, taught = false;
  const MAX_BEATS = ORDER.length * 2;
  const prog = (key) => $('.scn_prog i', tabs[ORDER.indexOf(key)]);
  function setPlayUi(mode) { // 'playing' | 'paused' | 'replay'
    playBtn.classList.toggle('is-paused', mode !== 'playing');
    playLabel.textContent = mode === 'playing' ? 'Pause tour' : mode === 'replay' ? 'Replay tour' : 'Play tour';
    panel.classList.toggle('is-manual', mode !== 'playing');
  }
  const typeInto = (text) => {
    const o = { n: 0 };
    return gsap.to(o, { n: text.length, duration: text.length * 0.024, ease: 'none', onUpdate: () => { if (document.activeElement === cmd) return; const n = Math.round(o.n); cmd.value = text.slice(0, n); caret(n); } });
  };
  const flashKey = () => { cmdKey.classList.add('is-hit'); setTimeout(() => cmdKey.classList.remove('is-hit'), 180); };
  function runBeat() {
    beatTl?.kill();
    if (beats >= MAX_BEATS) { // rest on Base after two loops
      auto = false; select('base', { tour: true }); pack?.rest(); cmd.value = ''; caret(0); setPlayUi('replay'); tabs.forEach((t) => gsap.set($('.scn_prog i', t), { scaleX: 0 }));
      return;
    }
    const key = ORDER[beatIdx % ORDER.length];
    tabs.forEach((t) => gsap.set($('.scn_prog i', t), { scaleX: 0 }));
    const first = !taught && key === 'base';
    const tl = gsap.timeline({ paused: !(inView && !hovering), onComplete: () => { beats++; beatIdx++; runBeat(); } });
    const typed = key !== current || beats > 0;
    const selAt = typed ? 0.15 + SCENARIOS[key].prompt.length * 0.024 : 0;
    // the progress line belongs to the tab on screen: it starts when its scenario is selected, not while the prompt types
    tl.fromTo(prog(key), { scaleX: 0 }, { scaleX: 1, duration: (first ? 2.9 : BEAT) - selAt, ease: 'none', immediateRender: false }, selAt);
    if (typed) {
      tl.call(() => { cmd.value = ''; caret(0); }, null, 0);
      tl.add(typeInto(SCENARIOS[key].prompt), 0.05);
      tl.call(flashKey, null, 0.05 + SCENARIOS[key].prompt.length * 0.024 + 0.05);
      tl.call(() => select(key, { tour: true }), null, selAt);
    } else tl.call(() => select(key, { animate: false, tour: true }), null, 0);
    // the board pack follows the beat: a riffle to the cover between loops, page 6 at +1.5 s, the page that explains it at +2.7 s
    if (key === 'base' && beats > 0) tl.call(() => pack?.riffle(), null, 0);
    tl.call(() => pack?.beat(key, 1), null, first ? 1.3 : 1.5);
    tl.call(() => pack?.beat(key, 2), null, first ? 2.5 : 2.7);
    // first loop only: one sweep of the crosshair across the forecast, to show the chart can be read
    if (!taught && key === 'base' && !phone.matches) {
      taught = true;
      const sweep = { i: 6 };
      tl.to(sweep, { i: 11, duration: 1.5, ease: 'power1.inOut', onUpdate: () => placeCross(Math.round(sweep.i), false) }, 0.35);
      tl.call(hideCross, null, 2.5);
    }
    beatTl = tl;
  }
  const sync = () => { if (!beatTl || !auto) return; inView && !hovering ? beatTl.resume() : beatTl.pause(); };
  function stopAuto(mode = 'paused') {
    auto = false; beatTl?.kill(); beatTl = null; hideCrossIfIdle(); caret(0);
    tabs.forEach((t) => gsap.set($('.scn_prog i', t), { scaleX: 0 }));
    setPlayUi(mode);
  }
  const hideCrossIfIdle = () => { if (!svg.matches(':hover') && document.activeElement !== svg) hideCross(); };
  function startAuto(fromStart) {
    if (fromStart) { beats = 0; beatIdx = 0; }
    else beatIdx = ORDER.indexOf(current) + 1; // continue after the scenario on screen
    auto = true; setPlayUi('playing'); runBeat(); sync();
  }
  playBtn.addEventListener('click', () => {
    if (auto) stopAuto('paused');
    else startAuto(playLabel.textContent.startsWith('Replay'));
  });

  /* ---- user control ---- */
  const manual = () => { if (auto) stopAuto('paused'); };
  tabs.forEach((t) => t.addEventListener('click', () => { manual(); cmd.value = ''; select(t.dataset.key); }));
  $('[data-hp-tabs]', panel).addEventListener('keydown', (e) => {
    const map = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    let i = ORDER.indexOf(current);
    if (e.key in map) i = (i + map[e.key] + ORDER.length) % ORDER.length;
    else if (e.key === 'Home') i = 0; else if (e.key === 'End') i = ORDER.length - 1; else return;
    e.preventDefault(); manual(); select(ORDER[i], { focus: true });
  });
  // The command bar understands plain words: each scenario has a handful of keywords, the best score wins, and
  // anything it can't place opens a short "try one of these" list instead of failing silently.
  const KEYS = {
    base: ['base', 'baseline', 'reset', 'default', 'current', 'plan'],
    hire: ['hire', 'hiring', 'hires', 'ae', 'aes', 'rep', 'reps', 'sales', 'headcount', 'quota', 'seller', 'sellers'],
    lose: ['lose', 'losing', 'lost', 'largest', 'biggest', 'top', 'brightwater', 'whale', 'customer', 'account', 'accounts', 'client'],
    price: ['price', 'prices', 'pricing', 'raise', 'increase', 'uplift', 'renewal', 'renewals', '%'],
    smb: ['smb', 'small', 'churn', 'churns', 'retention', 'logos'],
  };
  const words = (q) => q.toLowerCase().replace(/[^a-z0-9% ]/g, ' ').split(/\s+/).filter(Boolean);
  const scoreOf = (q, k) => words(q).reduce((n, w) => n + (KEYS[k].some((kw) => kw === w || (w.length >= 3 && kw.startsWith(w)) || (w.endsWith('%') && kw === '%')) ? 1 : 0), 0);
  const matches = (q) => ORDER.map((k) => [k, scoreOf(q, k)]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).map(([k]) => k);
  // A query only runs a scenario when most of what it says is something that scenario models: "hire 10 engineers"
  // is not "Hire 4 AEs", so it gets the list of the five saved scenarios instead and the chart stays as it is.
  const STOP = new Set(['a', 'an', 'the', 'our', 'we', 'in', 'at', 'by', 'of', 'to', 'up', 'down', 'if', 'what', 'about', 'and', 'for', 'on', 'with', 'is', 'points', 'point', 'pts', 'pt', 'q1', 'q2', 'q3', 'q4', 'fy26', 'next', 'this', 'year', 'quarter', 'scenario', 'case']);
  const fits = (q, k) => {
    const c = words(q).filter((w) => !STOP.has(w) && !/^\d+$/.test(w));
    if (!c.length) return k === 'base' && /base/.test(q.toLowerCase());
    return scoreOf(c.join(' '), k) / c.length >= 0.6;
  };
  const suggest = document.createElement('div');
  suggest.className = 'hp_suggest'; suggest.hidden = true; suggest.setAttribute('role', 'group'); suggest.setAttribute('aria-label', 'Suggested scenarios');
  suggest.innerHTML = '<p data-suggest-msg>Try one of these</p>' + ORDER.map((k) => `<button type="button" data-suggest="${k}">${SCENARIOS[k].prompt}</button>`).join('');
  cmd.closest('.hp_cmd').after(suggest);
  const hint = document.createElement('p');
  hint.className = 'hp_hint'; hint.hidden = true; hint.setAttribute('aria-hidden', 'true');
  cmd.closest('.hp_cmd').after(hint);
  let hintT = 0;
  const showHint = (text) => { hint.textContent = text; hint.hidden = false; clearTimeout(hintT); hintT = setTimeout(() => (hint.hidden = true), 4200); };
  const showSuggest = (on, msg) => { suggest.hidden = !on; if (msg) $('[data-suggest-msg]', suggest).textContent = msg; panel.classList.toggle('has-nomatch', on); };
  suggest.addEventListener('mousedown', (e) => e.preventDefault()); // keep focus in the bar
  suggest.addEventListener('click', (e) => {
    const b = e.target.closest('[data-suggest]'); if (!b) return;
    cmd.value = SCENARIOS[b.dataset.suggest].prompt; showSuggest(false); flashKey(); select(b.dataset.suggest);
  });
  cmd.addEventListener('focus', manual);
  cmd.addEventListener('input', () => {
    hint.hidden = true; // a new query clears the last mapping note
    const q = cmd.value.trim(), m = q ? matches(q) : ORDER;
    tabs.forEach((t) => t.classList.toggle('is-filtered', !m.includes(t.dataset.key)));
    if (!m.length && q.length > 2) showSuggest(true, 'This demo has 5 scenarios. Try one:'); else showSuggest(false);
  });
  cmd.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { showSuggest(false); return; }
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const q = cmd.value.trim(), m = q ? matches(q).filter((k) => fits(q, k)) : [];
    flashKey();
    tabs.forEach((t) => t.classList.remove('is-filtered'));
    if (m.length) {
      showSuggest(false); select(m[0]);
      const exact = q.toLowerCase() === SCENARIOS[m[0]].prompt.toLowerCase();
      if (!exact) showHint(`Closest of the 5 saved scenarios: ${SCENARIOS[m[0]].label}`);
      el.live.textContent = `${exact ? '' : `Closest of 5 saved scenarios: ${SCENARIOS[m[0]].label}. `}${el.live.textContent}`;
    }
    else showSuggest(true, q ? 'This demo has 5 scenarios. Try one:' : 'Try one of these:');
  });
  cmd.addEventListener('blur', () => { tabs.forEach((t) => t.classList.remove('is-filtered')); showSuggest(false); });

  // Pointer: mouse hover pauses the tour (resumes 1.5 s after leaving); touch swipes change scenario, press-and-hold scrubs
  panel.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; hovering = true; clearTimeout(resumeT); sync(); });
  panel.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'mouse') return; resumeT = setTimeout(() => { hovering = false; sync(); }, 1500); });
  let touch = null;
  svg.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') { placeCross(indexFromX(e.clientX, e.clientY)); return; }
    touch = { x: e.clientX, y: e.clientY, scrub: false, done: false };
    touch.t = setTimeout(() => { if (touch && !touch.done) { touch.scrub = true; manual(); placeCross(indexFromX(touch.x, touch.y)); } }, 260);
  });
  svg.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') { placeCross(indexFromX(e.clientX, e.clientY)); return; }
    if (!touch) return;
    if (touch.scrub) { placeCross(indexFromX(e.clientX, e.clientY)); return; }
    const dx = e.clientX - touch.x, dy = e.clientY - touch.y;
    if (!touch.done && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      touch.done = true; clearTimeout(touch.t); manual();
      const i = ORDER.indexOf(current);
      select(ORDER[(i + (dx < 0 ? 1 : -1) + ORDER.length) % ORDER.length]);
    } else if (Math.abs(dx) > 8 || Math.abs(dy) > 8) clearTimeout(touch.t);
  });
  const endTouch = () => { if (!touch) return; clearTimeout(touch.t); if (touch.scrub) setTimeout(hideCross, 1600); touch = null; };
  svg.addEventListener('pointerup', endTouch); svg.addEventListener('pointercancel', endTouch);
  svg.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hideCross(); });
  svg.addEventListener('focus', () => { manual(); placeCross(active ?? 8, true); });
  svg.addEventListener('blur', hideCross);
  svg.addEventListener('keydown', (e) => {
    const map = { ArrowRight: 1, ArrowLeft: -1, Home: -99, End: 99 };
    if (e.key in map) { e.preventDefault(); placeCross(Math.min(11, Math.max(0, (active ?? 8) + map[e.key])), true); }
    if (e.key === 'Escape') hideCross();
  });
  phone.addEventListener('change', () => setAccounts(current, false));

  /* ---- first frame ---- */
  render();
  setReadout('base');
  markDrivers('base');
  setAccounts('base', false);
  if (reduced) { setPlayUi('paused'); return; }
  setPlayUi('playing');
  // the forecast draws from "today" once; the static SVG is already the full first frame
  const len = el.fc.getTotalLength();
  gsap.fromTo(el.fc, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.2, delay: 0.5, ease: 'power2.inOut', clearProps: 'strokeDasharray,strokeDashoffset' });
  gsap.from([el.band, el.hi, el.lo], { opacity: 0, duration: 0.8, delay: 1.1 });
  new IntersectionObserver(([e]) => { inView = e.intersectionRatio >= 0.3; sync(); }, { threshold: [0, 0.3, 0.6] }).observe(panel);
  gsap.delayedCall(1.9, () => { if (auto) runBeat(); sync(); });
}

/* =====================================================================
   2. LOGO MARQUEE: duplicate the group for a seamless loop
   ===================================================================== */
function initMarquee() {
  const clone = $('[data-marquee-clone]');
  if (!clone) return;
  const src = clone.previousElementSibling;
  clone.innerHTML = src.innerHTML;
  $$('[role="img"]', clone).forEach((n) => n.removeAttribute('aria-label'));
}

initHero();
initMarquee();

// Everything below the fold (pinned story, quote switcher, integration beams, feature scenes) loads once the
// main thread is idle, so it never competes with the hero for first paint or input.
const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 200));
idle(() => import('./home-lower.js'), { timeout: 1500 });
