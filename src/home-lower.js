// Home page, below the fold: lazy-loaded chunk (pinned story, metrics, quotes, orbit)
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { reduced } from './main.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* =====================================================================
   3. PINNED STORY (signature): the dashboard builds itself in 4 steps
   ===================================================================== */
function initStory() {
  const section = $('[data-story]');
  if (!section) return;
  const pin = $('[data-story-pin]', section);
  const steps = $$('.story_step', section);
  const fill = $('[data-story-fill]', section);
  const tiles = $$('[data-src]', section);
  const rows = $$('[data-recon]', section);
  const count = $('[data-recon-count]', section);
  const line = $('[data-mc-line]', section);
  const band = $('[data-mc-band]', section);
  const pill = $('[data-mc-pill]', section);
  const pack = $('[data-boardpack]', section);

  // scale the fixed-size dashboard to its column
  const browser = $('[data-browser]', section);
  const scaleBox = $('[data-browser-scale]', section);
  new ResizeObserver(([e]) => scaleBox.style.setProperty('--s', e.contentRect.width / scaleBox.offsetWidth)).observe(browser);

  const setRows = (n) => rows.forEach((r, i) => {
    const ok = i < n;
    r.classList.toggle('is-ok', ok);
    r.querySelector('.recon-status span').textContent = ok ? 'Match' : '—';
  });

  let activeStep = -1;
  const splits = new Map();
  function setStep(i, animate = true) {
    if (i === activeStep) return;
    activeStep = i;
    steps.forEach((s, j) => s.classList.toggle('is-active', j === i));
    if (!animate || reduced) return;
    const p = $('[data-split]', steps[i]);
    splits.get(p)?.revert();
    const split = SplitText.create(p, { type: 'lines', mask: 'lines' });
    splits.set(p, split);
    gsap.from(split.lines, { yPercent: 100, duration: 0.7, ease: 'power3.out', stagger: 0.07, onComplete: () => { split.revert(); splits.delete(p); } });
  }

  // Reduced motion: no pin, no scrub. Show the finished dashboard and every step.
  if (reduced) {
    setRows(rows.length); count.textContent = '1,204';
    steps.forEach((s) => s.classList.add('is-active'));
    gsap.set(fill, { scaleY: 1 });
    return;
  }

  // initial (pre-build) state
  // Tiles drop straight into their grid slots (no scatter), so the row is always aligned
  gsap.set(tiles, { opacity: 0, y: 10 });
  setRows(0);
  gsap.set(line, { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set([band, pill], { opacity: 0 });
  gsap.set(pack, { opacity: 0, x: 80, y: 60, rotation: 6 });

  const counter = { n: 0, rows: 0 };
  const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
  // 01 Connect
  tl.to(tiles, { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: 'power3.out' }, 0.1);
  tl.call(() => tiles.forEach((t) => t.classList.add('is-live')), null, 0.95);
  // 02 Reconcile
  tl.to(counter, {
    n: 1204, rows: rows.length, duration: 0.85, ease: 'none',
    onUpdate: () => { count.textContent = Math.round(counter.n).toLocaleString('en-US'); setRows(Math.floor(counter.rows + 0.001)); },
  }, 1.1);
  // 03 Forecast
  tl.to(line, { strokeDashoffset: 0, duration: 0.7, ease: 'power1.inOut' }, 2.1);
  tl.to(band, { opacity: 1, duration: 0.35 }, 2.5);
  tl.to(pill, { opacity: 1, duration: 0.25 }, 2.7);
  // 04 Share
  tl.to(pack, { opacity: 1, x: 0, y: 0, rotation: -2, duration: 0.7, ease: 'power3.out' }, 3.1);
  tl.to({}, { duration: 0.2 }); // hold the finished frame

  ScrollTrigger.create({
    trigger: pin,
    start: 'top top',
    end: '+=300%',
    pin: true,
    scrub: 0.6,
    animation: tl,
    onUpdate: (self) => {
      gsap.set(fill, { scaleY: self.progress });
      setStep(Math.min(3, Math.floor(self.progress * 4)));
    },
  });
  setStep(0, false);
}

/* =====================================================================
   4. METRICS: the final figures settle into focus (never count through wrong values)
   ===================================================================== */
function initMetrics() {
  const values = $$('.metric_value');
  if (reduced || !values.length) return;
  gsap.set(values, { opacity: 0, y: 16, filter: 'blur(10px)' });
  ScrollTrigger.create({
    trigger: values[0], start: 'top 85%', once: true,
    onEnter: () => gsap.to(values, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1, ease: 'power3.out', stagger: 0.12, clearProps: 'filter' }),
  });
}

/* =====================================================================
   5. QUOTES: layout switcher. Cards stay in flow; only flex-grow springs,
   so the active card squeezes its neighbours and bounces into place.
   Autoplays in view (paused on hover/focus), stops for good on any input.
   ===================================================================== */
function initQuotes() {
  const wrap = $('[data-quotes]');
  if (!wrap) return;
  const list = $('[data-quotes-list]', wrap);
  const cards = $$('[data-quote]', wrap);
  const live = $('[data-quotes-live]', wrap);
  const counter = $('[data-quotes-index]', wrap);
  const wide = window.matchMedia('(min-width: 768px)');
  const GROW = 2.2;
  let idx = 0;

  // The quote keeps the width it has when its card is open, and is clipped (not reflowed) while squeezing
  const setWidth = () => {
    if (!wide.matches) { wrap.style.removeProperty('--qw'); return; }
    const gap = parseFloat(getComputedStyle(list).columnGap) || 16;
    const total = list.clientWidth - gap * (cards.length - 1);
    wrap.style.setProperty('--qw', `${Math.floor((total * GROW) / (GROW + cards.length - 1)) - 50}px`);
  };
  setWidth();
  new ResizeObserver(setWidth).observe(list);
  wide.addEventListener('change', () => cards.forEach((c) => gsap.set(c, { clearProps: 'flexGrow' })));

  // autoplay
  // Autoplay only where cards sit side by side; on phones the accordion would move the page under the reader
  let auto = !reduced && wide.matches, inView = false, held = false, prog = null;
  const bar = (i) => $('.quote-card_progress i', cards[i]);
  const sync = () => prog && (inView && !held ? prog.resume() : prog.pause());
  function run() {
    prog?.kill(); prog = null;
    cards.forEach((_, i) => gsap.set(bar(i), { scaleX: 0 }));
    if (!auto) return;
    prog = gsap.to(bar(idx), { scaleX: 1, duration: 7, ease: 'none', paused: true, onComplete: () => show(idx + 1, false, true) });
    sync();
  }
  const stop = () => { auto = false; run(); };

  function show(i, focus, fromAuto) {
    if (!fromAuto) stop();
    i = (i + cards.length) % cards.length;
    if (i === idx) return;
    idx = i;
    cards.forEach((c, j) => {
      c.classList.toggle('is-active', j === i);
      c.querySelector('button').setAttribute('aria-expanded', String(j === i));
    });
    counter.textContent = String(i + 1).padStart(2, '0');
    if (wide.matches && !reduced) {
      cards.forEach((c, j) => gsap.to(c, { flexGrow: j === i ? GROW : 1, duration: 0.85, ease: 'back.out(1.25)', overwrite: true }));
      gsap.fromTo(cards[i].querySelector('.quote-card_text'), { x: 14 }, { x: 0, duration: 0.8, ease: 'power3.out' });
      gsap.fromTo(cards[i].querySelector('.quote-card_figure'), { y: 8 }, { y: 0, duration: 0.7, ease: 'power3.out' });
    }
    if (!fromAuto) {
      const who = cards[i].querySelector('.quote-card_who b').textContent;
      live.textContent = `Quote ${i + 1} of ${cards.length}, ${who}: ${cards[i].querySelector('.quote-card_text').textContent}`;
    }
    if (focus) cards[i].querySelector('button').focus();
    run();
  }
  cards.forEach((c, j) => {
    const b = c.querySelector('button');
    b.addEventListener('click', () => show(j));
    b.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); show(idx + 1, true); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); show(idx - 1, true); }
    });
  });
  $('[data-quotes-prev]', wrap).addEventListener('click', () => show(idx - 1));
  $('[data-quotes-next]', wrap).addEventListener('click', () => show(idx + 1));
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); }, { threshold: 0.4 }).observe(list);
  list.addEventListener('pointerenter', () => { held = true; sync(); });
  list.addEventListener('pointerleave', () => { held = false; sync(); });
  wrap.addEventListener('focusin', () => { held = true; sync(); });
  wrap.addEventListener('focusout', () => { held = false; sync(); });
  run();
}

/* =====================================================================
   6. INTEGRATIONS: beams of light run from each source into the hub
   ===================================================================== */
function initBeams() {
  const root = $('[data-beams]');
  if (!root) return;
  const svg = $('[data-beams-svg]', root);
  const srcs = $$('[data-beam-src]', root);
  const core = $('[data-hub]', root);
  const rings = $$('[data-hub-ring]', root);
  const countEl = $('[data-hub-count]', root);
  const NS = 'http://www.w3.org/2000/svg';
  const beams = srcs.map((el) => ({ el, p: { v: 0 } }));
  const mk = (cls, d) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('class', cls); p.setAttribute('d', d); p.setAttribute('pathLength', '100'); svg.appendChild(p); return p; };

  function layout() {
    const rb = root.getBoundingClientRect(), cb = core.getBoundingClientRect();
    if (!rb.width) return;
    const hy = cb.top + cb.height / 2 - rb.top;
    svg.setAttribute('viewBox', `0 0 ${rb.width} ${rb.height}`);
    svg.textContent = '';
    beams.forEach((b) => {
      const r = b.el.getBoundingClientRect();
      const left = !!b.el.closest('.is-left');
      const x1 = (left ? r.right : r.left) - rb.left, y1 = r.top + r.height / 2 - rb.top;
      const x2 = (left ? cb.left : cb.right) - rb.left, y2 = hy + (y1 - hy) * 0.16;
      const dx = (x2 - x1) * 0.6;
      const d = `M${x1.toFixed(1)} ${y1.toFixed(1)} C ${(x1 + dx).toFixed(1)} ${y1.toFixed(1)}, ${(x2 - dx).toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      b.base = mk('b-base', d);
      b.tail = mk('b-tail', d); b.tail.style.strokeDasharray = '22 300';
      b.head = mk('b-head', d); b.head.style.strokeDasharray = '3 300';
      draw(b);
    });
  }
  function draw(b) {
    if (!b.tail) return;
    const t = b.p.v * 122;
    b.tail.style.strokeDashoffset = 22 - t;
    b.head.style.strokeDashoffset = 3 - t;
    const on = b.p.v > 0 && b.p.v < 1;
    b.tail.style.opacity = on ? 1 : 0;
    b.head.style.opacity = on ? 1 : 0;
  }
  let lastWidth = 0;
  new ResizeObserver(() => { if (root.offsetWidth !== lastWidth) { lastWidth = root.offsetWidth; layout(); } }).observe(root);
  document.fonts?.ready.then(layout);
  if (reduced) return;

  let rows = 2184, lastPulse = 0;
  function arrive() {
    const now = performance.now();
    rows += 7;
    countEl.textContent = rows.toLocaleString('en-US');
    if (now - lastPulse < 260) return;
    lastPulse = now;
    const ring = rings[(now / 260 | 0) % rings.length];
    gsap.fromTo(ring, { scale: 1, opacity: 0.5 }, { scale: 1.4, opacity: 0, duration: 1.2, ease: 'power2.out' });
    gsap.fromTo(core, { scale: 1.03 }, { scale: 1, duration: 0.5, ease: 'power2.out' });
  }
  // One steady cadence: a beam leaves every 0.5 s, alternating sides, each source once per 6 s
  const DUR = 1.6, GAP = 0.5, CYCLE = GAP * beams.length;
  const order = beams.map((_, i) => (i % 2 ? 6 + (i >> 1) : i >> 1));
  const tls = beams.map((b, i) => {
    const slot = order.indexOf(i);
    const tl = gsap.timeline({ repeat: -1, repeatDelay: CYCLE - DUR, delay: slot * GAP, paused: true });
    tl.call(() => { b.el.classList.add('is-hot'); b.base?.classList.add('is-hot'); });
    tl.fromTo(b.p, { v: 0 }, { v: 1, duration: DUR, ease: 'power1.in', onUpdate: () => draw(b) });
    tl.call(() => { b.el.classList.remove('is-hot'); b.base?.classList.remove('is-hot'); arrive(); });
    return tl;
  });
  ScrollTrigger.create({ trigger: root, start: 'top bottom', end: 'bottom top', onToggle: (self) => tls.forEach((t) => (self.isActive ? t.play() : t.pause())) });
}

/* =====================================================================
   9. WHAT'S INSIDE: six product crops, each a small scene that plays once
   on enter and rests on its finished frame (shown directly for reduced motion)
   ===================================================================== */
const SCENES = {
  scenario(svg) {
    const typeEl = $('[data-type]', svg), caret = $('[data-caret]', svg), band = $('[data-band]', svg);
    const fc = $('[data-fc]', svg), dot = $('[data-dot]', svg), val = $('[data-val]', svg);
    const st = { e: 88 };
    const render = () => {
      const e = st.e, c1 = 120 + (e - 120) * 0.3, c2 = 120 + (e - 120) * 0.66;
      fc.setAttribute('d', `M150 120 C 200 ${c1.toFixed(1)}, 250 ${c2.toFixed(1)}, 304 ${e.toFixed(1)}`);
      band.setAttribute('d', `M150 120 C 200 ${(c1 - 4).toFixed(1)}, 250 ${(c2 - 9).toFixed(1)}, 304 ${(e - 14).toFixed(1)} L 304 ${(e + 14).toFixed(1)} C 250 ${(c2 + 9).toFixed(1)}, 200 ${(c1 + 4).toFixed(1)}, 150 120 Z`);
      dot.setAttribute('cy', e.toFixed(1)); val.setAttribute('y', (e - 12).toFixed(1));
    };
    const setText = (t) => { typeEl.textContent = t; caret.setAttribute('x', 40 + typeEl.getComputedTextLength() + 2); };
    // Two prompts, ending on "hire 4 AEs in Q3": the resting frame is always a finished scenario
    const A = 'lose our largest account', B = 'hire 4 AEs in Q3';
    const n = { c: 0 };
    const tl = gsap.timeline({ paused: true });
    const type = (t, from, to, dur, pos) => tl.fromTo(n, { c: from }, { c: to, duration: dur, ease: 'none', immediateRender: false, onUpdate: () => setText(t.slice(0, Math.round(n.c))) }, pos);
    const morph = (e, v) => { tl.call(() => (val.textContent = v)); tl.to(st, { e, duration: 0.9, ease: 'power3.inOut', onUpdate: render }, '+=0.1'); };
    tl.call(() => { setText(''); val.textContent = '$4.74M'; st.e = 88; render(); });
    type(A, 0, A.length, A.length * 0.04);
    morph(110, '$4.33M');
    type(A, A.length, 0, 0.3, '+=1.1');
    type(B, 0, B.length, B.length * 0.045);
    morph(66, '$4.99M');
    return tl;
  },
  cohort(svg) {
    const cells = $$('.vg-cell', svg), ring = $('[data-ring]', svg), flag = $('[data-flag]', svg);
    const tl = gsap.timeline({ paused: true });
    tl.fromTo(cells, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'power2.out', stagger: (i, el) => +el.dataset.c * 0.07 });
    tl.fromTo(ring, { opacity: 0 }, { opacity: 1, duration: 0.4 }, '+=0.1');
    tl.fromTo(flag, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }, '<0.1');
    return tl;
  },
  cash(svg) {
    const links = $$('[data-link]', svg), checks = $$('[data-check]', svg), n = $('[data-n]', svg);
    links.forEach((l) => l.setAttribute('pathLength', '1'));
    const tl = gsap.timeline({ paused: true });
    tl.fromTo(links, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6, ease: 'power2.inOut', stagger: 0.55 });
    tl.fromTo(checks, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.35, ease: 'power3.out', stagger: 0.55 }, 0.45);
    [0, 1, 2].forEach((i) => tl.call(() => (n.textContent = String(i + 1)), null, 0.5 + i * 0.55));
    tl.call(() => (n.textContent = '0'), null, 0.01);
    return tl;
  },
  pack(svg) {
    const bars = $$('[data-bar]', svg), back = $('[data-back]', svg), mid = $('[data-mid]', svg), lead = $('[data-lead]', svg);
    const src = $('[data-src]', svg), src2 = $('[data-src2]', svg), cursor = $('[data-cursor]', svg);
    bars.forEach((b) => b.removeAttribute('style'));
    lead.setAttribute('pathLength', '1');
    const tl = gsap.timeline({ paused: true });
    tl.fromTo([back, mid], { rotation: 0, svgOrigin: '136 150' }, { rotation: (i) => (i ? -2 : -5), svgOrigin: '136 150', duration: 0.7, ease: 'power3.out' });
    tl.fromTo(bars, { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.6, ease: 'power3.out', stagger: 0.07 }, '<0.1');
    tl.fromTo(cursor, { x: 262, y: 150, opacity: 0 }, { x: 166, y: 74, opacity: 1, duration: 0.8, ease: 'power3.inOut' }, '+=0.1');
    tl.fromTo(lead, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.4, ease: 'power2.out' }, '+=0.1');
    tl.fromTo([src, src2], { opacity: 0, x: -6 }, { opacity: 1, x: 0, duration: 0.4, ease: 'power3.out', stagger: 0.12 }, '-=0.1');
    return tl;
  },
  variance(svg) {
    const drift = $('[data-drift]', svg), alert = $('[data-alert]', svg), pulse = $('[data-pulse]', svg), note = $('[data-note]', svg);
    drift.setAttribute('pathLength', '1');
    const tl = gsap.timeline({ paused: true });
    tl.fromTo(drift, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.8, ease: 'power1.inOut' });
    tl.fromTo(alert, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.35, ease: 'power3.out' });
    tl.fromTo(pulse, { scale: 1, opacity: 0.8, transformOrigin: '50% 50%' }, { scale: 3.5, opacity: 0, duration: 1, ease: 'power2.out', repeat: 1 }, '<');
    tl.fromTo(note, { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }, '<0.1');
    return tl;
  },
  audit(svg) {
    const trail = $('[data-trail]', svg), nodes = $$('[data-node]', svg);
    trail.setAttribute('pathLength', '1');
    const tl = gsap.timeline({ paused: true });
    tl.set(trail, { strokeDasharray: 1, strokeDashoffset: 1 }).call(() => nodes.forEach((n) => n.classList.remove('is-on')));
    nodes.forEach((n, i) => {
      if (i) tl.to(trail, { strokeDashoffset: 1 - i / 3, duration: 0.5, ease: 'power2.inOut' });
      tl.call(() => n.classList.add('is-on'));
    });
    return tl;
  },
};
// Each scene plays once when it scrolls in and rests on its finished frame; hovering replays it.
function initFeatures() {
  const items = $$('[data-feature]');
  if (!items.length) return;
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  items.forEach((item, i) => {
    item.style.setProperty('--d', `${(i % 2) * 0.12}s`);
    io.observe(item);
    const svg = $('[data-vg]', item);
    const tl = SCENES[svg?.dataset.vg]?.(svg);
    if (!tl) return;
    if (reduced) { tl.progress(1, false).kill(); return; }
    tl.progress(0);
    ScrollTrigger.create({ trigger: item, start: 'top 78%', once: true, onEnter: () => tl.delay((i % 2) * 0.15).play() });
    item.addEventListener('pointerenter', () => { if (!tl.isActive() && tl.progress() === 1) tl.delay(0).restart(); });
  });
}

/* =====================================================================
   10. SECURITY: the access scopes tick in, the "can't" column strikes through
   ===================================================================== */
function initSecurity() {
  const rows = $$('[data-access-row]');
  if (reduced || !rows.length) return;
  const ticks = rows.map((r) => $('.a-tick', r)), xs = rows.map((r) => $$('.a-x', r)), nevers = rows.map((r) => $('.access_never', r));
  [...ticks, ...xs.flat()].forEach((p) => p.setAttribute('pathLength', '1'));
  gsap.set([...ticks, ...xs.flat()], { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set(nevers, { x: -6 });
  ScrollTrigger.create({
    trigger: rows[0].closest('table'), start: 'top 80%', once: true,
    onEnter: () => {
      const tl = gsap.timeline();
      rows.forEach((r, i) => {
        const t = i * 0.22;
        tl.to(ticks[i], { strokeDashoffset: 0, duration: 0.4, ease: 'power2.out' }, t + 0.1);
        tl.to(xs[i], { strokeDashoffset: 0, duration: 0.25, ease: 'power2.out', stagger: 0.1 }, t + 0.3);
        tl.to(nevers[i], { x: 0, duration: 0.6, ease: 'power3.out' }, t + 0.3);
      });
    },
  });
}

initStory();
initMetrics();
initQuotes();
initBeams();
initFeatures();
initSecurity();
ScrollTrigger.refresh();
