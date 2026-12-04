// Home page interactions (Webflow: Page settings > Custom code, or an Embed before </body>)
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reduced, lenis } from './main.js';
import './pricing.js';

gsap.registerPlugin(ScrollTrigger);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* =====================================================================
   1. HERO: interactive forecast chart with scenario morph
   ===================================================================== */
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const ACTUAL = [3.62, 3.71, 3.8, 3.86, 3.97, 4.08];
const PLAN = 4.7;
const SCENARIOS = {
  base: { label: 'Base', f: [4.17, 4.27, 4.38, 4.49, 4.61, 4.74], b: [0.035, 0.06, 0.092, 0.11, 0.13, 0.15] },
  hire: { label: 'Hire 4 AEs', f: [4.16, 4.28, 4.44, 4.62, 4.8, 4.99], b: [0.04, 0.07, 0.11, 0.14, 0.17, 0.2] },
  lose: { label: 'Lose top account', f: [4.17, 4.27, 4.03, 4.11, 4.21, 4.33], b: [0.035, 0.06, 0.1, 0.12, 0.14, 0.16] },
};
const X0 = 44, X1 = 618, Y_TOP = 24, Y_BOT = 244, V_MIN = 3.6, V_MAX = 5.2;
const xAt = (i) => X0 + (i * (X1 - X0)) / 11;
const yAt = (v) => Y_BOT - ((v - V_MIN) / (V_MAX - V_MIN)) * (Y_BOT - Y_TOP);
const fmt = (v) => `$${v.toFixed(2)}M`;

// Smooth path through points (Catmull-Rom → cubic Bézier, gentle tension)
function smooth(pts, t = 0.18) {
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) * t, p1[1] + (p2[1] - p0[1]) * t];
    const c2 = [p2[0] - (p3[0] - p1[0]) * t, p2[1] - (p3[1] - p1[1]) * t];
    d += ` C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)}, ${c2[0].toFixed(1)} ${c2[1].toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

function initChart() {
  const root = $('[data-fc]');
  if (!root) return;
  const svg = $('[data-fc-svg]', root);
  const el = {
    band: $('[data-fc-band]', svg), hi: $('[data-fc-band-hi]', svg), lo: $('[data-fc-band-lo]', svg),
    actual: $('[data-fc-actual]', svg), fc: $('[data-fc-forecast]', svg), plan: $('[data-fc-plan]', svg), planLabel: $('[data-fc-plan-label]', svg),
    today: $('[data-fc-today]', svg), todayLabel: $('[data-fc-today-label]', svg), cross: $('[data-fc-cross]', svg), hit: $('[data-fc-hit]', svg),
    tip: $('[data-fc-tip]', root), value: $('[data-fc-value]'), delta: $('[data-fc-delta]'), q3: $('[data-fc-q3]'), live: $('[data-fc-live]'), title: $('#fc-title'),
  };
  const ns = 'http://www.w3.org/2000/svg';
  const months = $('[data-fc-months]', svg);
  MONTHS.forEach((m, i) => {
    const t = document.createElementNS(ns, 'text');
    t.setAttribute('x', xAt(i)); t.setAttribute('y', 270); t.setAttribute('text-anchor', 'middle'); t.textContent = m;
    months.appendChild(t);
  });

  // static layers
  el.actual.setAttribute('d', smooth(ACTUAL.map((v, i) => [xAt(i), yAt(v)])));
  el.plan.setAttribute('d', `M ${X0} ${yAt(PLAN)} H ${X1}`);
  el.planLabel.setAttribute('y', yAt(PLAN) - 8);
  el.today.setAttribute('x1', xAt(5)); el.today.setAttribute('x2', xAt(5));
  el.todayLabel.setAttribute('x', xAt(5) - 20);

  // animated state: f0..f5, b0..b5
  const state = {};
  const load = (key) => { SCENARIOS[key].f.forEach((v, i) => (state[`f${i}`] = v)); SCENARIOS[key].b.forEach((v, i) => (state[`b${i}`] = v)); };
  load('base');
  const series = () => [ACTUAL[5], ...[0, 1, 2, 3, 4, 5].map((i) => state[`f${i}`])];
  const bands = () => [0, ...[0, 1, 2, 3, 4, 5].map((i) => state[`b${i}`])];

  function render() {
    const f = series(), b = bands();
    const mid = f.map((v, i) => [xAt(i + 5), yAt(v)]);
    const hi = f.map((v, i) => [xAt(i + 5), yAt(v + b[i])]);
    const lo = f.map((v, i) => [xAt(i + 5), yAt(v - b[i])]);
    el.fc.setAttribute('d', smooth(mid));
    const hiD = smooth(hi), loRev = smooth([...lo].reverse());
    el.hi.setAttribute('d', hiD); el.lo.setAttribute('d', smooth(lo));
    el.band.setAttribute('d', `${hiD} L ${loRev.slice(2)} Z`);
    if (active != null) placeCross(active, false);
  }

  // value readout
  let current = 'base';
  const readout = { v: SCENARIOS.base.f[5] };
  function setReadout(key, animate) {
    const target = SCENARIOS[key].f[5];
    const pct = ((target - PLAN) / PLAN) * 100;
    el.delta.textContent = `${pct >= 0 ? '+' : '−'}${Math.abs(pct).toFixed(1)}% vs plan`;
    el.delta.classList.toggle('is-up', pct >= 0); el.delta.classList.toggle('is-down', pct < 0);
    el.q3.textContent = `±${((SCENARIOS[key].b[2] / SCENARIOS[key].f[2]) * 100).toFixed(1)}%`;
    if (animate) gsap.to(readout, { v: target, duration: 0.9, ease: 'power3.out', onUpdate: () => (el.value.textContent = fmt(readout.v)) });
    else { readout.v = target; el.value.textContent = fmt(target); }
  }

  // scenario buttons + sliding thumb
  const group = $('[data-scenario]');
  const buttons = $$('.scenario_button', group);
  const thumb = $('.scenario_thumb', group);
  const moveThumb = () => {
    const btn = buttons.find((b) => b.getAttribute('aria-pressed') === 'true');
    thumb.style.width = `${btn.offsetWidth}px`;
    thumb.style.transform = `translateX(${btn.offsetLeft - 3}px)`;
  };
  moveThumb();
  window.addEventListener('resize', moveThumb);
  document.fonts?.ready.then(moveThumb);

  function setScenario(key) {
    if (key === current) return;
    current = key;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.key === key)));
    moveThumb();
    const target = {};
    SCENARIOS[key].f.forEach((v, i) => (target[`f${i}`] = v));
    SCENARIOS[key].b.forEach((v, i) => (target[`b${i}`] = v));
    if (reduced) { Object.assign(state, target); render(); }
    else gsap.to(state, { ...target, duration: 0.9, ease: 'power3.inOut', onUpdate: render });
    setReadout(key, !reduced);
    const s = SCENARIOS[key];
    el.title.textContent = `FY26 ARR forecast, ${s.label.toLowerCase()} scenario`;
    el.live.textContent = `${s.label} scenario: December exit ARR ${fmt(s.f[5])}, ${el.delta.textContent}. Q3 range ${el.q3.textContent}.`;
  }
  buttons.forEach((b) => b.addEventListener('click', () => setScenario(b.dataset.key)));

  // crosshair + tooltip
  let active = null;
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
      html = `<span class="fc-tip-k">${MONTHS[i]} 2026 · FORECAST</span><br><b>${fmt(v)}</b> <span class="fc-tip-k">±${((band / v) * 100).toFixed(1)}%</span><br><span class="fc-tip-k">${fmt(v - band)} – ${fmt(v + band)}</span>`;
    }
    el.tip.innerHTML = html;
    const sr = svg.getBoundingClientRect(), rr = root.getBoundingClientRect();
    const scale = sr.width / 640;
    const left = sr.left - rr.left + x * scale;
    const top = sr.top - rr.top + y * scale;
    const tipW = el.tip.offsetWidth;
    const cw = root.offsetWidth;
    const clamped = Math.min(Math.max(left, tipW / 2 + 4), cw - tipW / 2 - 4);
    el.tip.style.transform = `translate(${clamped - tipW / 2}px, ${Math.max(0, top - el.tip.offsetHeight - 16)}px)`;
    el.tip.classList.add('is-on');
    if (announce) el.live.textContent = el.tip.textContent.replace(/·/g, ',');
  }
  function hideCross() { active = null; el.cross.classList.remove('is-on'); el.tip.classList.remove('is-on'); }
  const indexFromEvent = (e) => {
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return Math.min(11, Math.max(0, Math.round(((pt.x - X0) / (X1 - X0)) * 11)));
  };
  svg.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.buttons) placeCross(indexFromEvent(e)); });
  svg.addEventListener('pointerdown', (e) => placeCross(indexFromEvent(e)));
  svg.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hideCross(); });
  svg.addEventListener('focus', () => placeCross(active ?? 8, true));
  svg.addEventListener('blur', hideCross);
  svg.addEventListener('keydown', (e) => {
    const map = { ArrowRight: 1, ArrowLeft: -1, Home: -99, End: 99 };
    if (e.key in map) { e.preventDefault(); placeCross(Math.min(11, Math.max(0, (active ?? 8) + map[e.key])), true); }
    if (e.key === 'Escape') hideCross();
  });

  render();
  setReadout('base', false);

  // First-load intro: the forecast draws from "today" (CSS-free: the static SVG is already the full first frame)
  if (!reduced) {
    const len = el.fc.getTotalLength();
    gsap.fromTo(el.fc, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.2, delay: 0.25, ease: 'power2.inOut', clearProps: 'strokeDasharray,strokeDashoffset' });
    gsap.from([el.band, el.hi, el.lo], { opacity: 0, duration: 0.8, delay: 0.9 });
  }

  // "See a live forecast" soft CTA: bring the chart into view, focus it, show a scenario
  $('[data-live-forecast]')?.addEventListener('click', () => {
    const card = $('#live-forecast');
    const go = () => { svg.focus({ preventScroll: true }); setTimeout(() => { setScenario('hire'); placeCross(9, true); }, reduced ? 0 : 350); };
    const rect = card.getBoundingClientRect();
    if (rect.top < 80 || rect.bottom > innerHeight) {
      if (lenis) lenis.scrollTo(card, { offset: -110, duration: 1, onComplete: go });
      else { card.scrollIntoView({ block: 'center' }); go(); }
    } else go();
  });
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

/* =====================================================================
   8. STICKY MOBILE DEMO BAR: after the hero, hidden over the final CTA
   ===================================================================== */
function initStickyCta() {
  const bar = $('[data-sticky-cta]');
  if (!bar) return;
  const link = bar.querySelector('a');
  let pastHero = false, atEnd = false, atPlans = false;
  const update = () => {
    const on = pastHero && !atEnd && !atPlans;
    bar.classList.toggle('is-visible', on);
    bar.toggleAttribute('inert', !on);
    link.tabIndex = on ? 0 : -1;
  };
  bar.toggleAttribute('inert', true);
  new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting && e.boundingClientRect.top < 0; update(); }).observe($('.section_hero'));
  new IntersectionObserver(([e]) => { atEnd = e.isIntersecting; update(); }, { rootMargin: '0px 0px 0px 0px' }).observe($('[data-final-cta]'));
  // Pricing has its own buttons; the bar would only cover them
  const plans = $('[data-plans]');
  if (plans) new IntersectionObserver(([e]) => { atPlans = e.isIntersecting; update(); }).observe(plans);
}

initChart();
initMarquee();
initStickyCta();

// Everything below the fold (pinned story, quote switcher, integration beams, feature scenes) loads once the
// main thread is idle, so it never competes with the hero for first paint or input.
const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 200));
idle(() => import('./home-lower.js'), { timeout: 1500 });
