// Home page, below the fold: lazy-loaded chunk (pinned story, metrics, quotes, connections register)
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { reduced, lenis } from './main.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* =====================================================================
   3. STORY (signature): follow one invoice. Four sources connect, the
   Brightwater invoice, deal and bank line travel into one matched row,
   matched rows become ARR bars, the forecast draws, and the chart becomes
   page 6 of the board pack. One timeline: scrubbed by a pin on desktop,
   played chapter by chapter on a timer (tap, swipe, hold) on smaller screens.
   ===================================================================== */
const CH = [[0.6, 2.6], [2.6, 5.2], [5.2, 7.6], [7.6, 10]]; // chapter windows on the timeline
const SC = { w: 440, h: 268, x0: 46, x1: 426, y0: 18, y1: 230, vmin: 3.4, vmax: 5.2 };
const scX = (i) => SC.x0 + (i * (SC.x1 - SC.x0)) / 11;
const scY = (v) => SC.y1 - ((v - SC.vmin) / (SC.vmax - SC.vmin)) * (SC.y1 - SC.y0);
const ARR_ACT = [3.62, 3.71, 3.8, 3.86, 3.97, 4.08];
const ARR_FC = [4.17, 4.27, 4.38, 4.49, 4.61, 4.74];
const ARR_B = [0.035, 0.06, 0.092, 0.11, 0.13, 0.15];
const line = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');

function drawStoryChart(svg, { h: vbH = 268, big = false } = {}) {
  const M = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  SC.h = vbH; SC.y1 = vbH - 38; SC.x0 = big ? 64 : 46; SC.y0 = big ? 26 : 18;
  svg.setAttribute('viewBox', `0 0 ${SC.w} ${vbH}`);
  svg.classList.toggle('is-big', big);
  let h = '';
  [3.6, 4.0, 4.4, 4.8].forEach((v) => { h += `<line class="sc-grid" x1="${SC.x0}" x2="${SC.x1}" y1="${scY(v)}" y2="${scY(v)}"/><text x="0" y="${scY(v) + (big ? 6 : 4)}">$${v.toFixed(1)}M</text>`; });
  M.forEach((m, i) => { h += `<text x="${scX(i)}" y="${SC.h - 14}" text-anchor="middle">${m}</text>`; });
  h += `<line class="sc-today" x1="${scX(5)}" x2="${scX(5)}" y1="${SC.y0}" y2="${SC.y1}"/>`;
  ARR_ACT.forEach((v, i) => { h += `<rect class="sc-bar" data-bar x="${scX(i) - 9}" y="${scY(v)}" width="18" height="${SC.y1 - scY(v)}" rx="2"/>`; });
  const f = [ARR_ACT[5], ...ARR_FC], b = [0, ...ARR_B];
  const hi = f.map((v, i) => [scX(i + 5), scY(v + b[i])]), lo = f.map((v, i) => [scX(i + 5), scY(v - b[i])]);
  h += `<path class="sc-band" data-sc-band d="${line(hi)} ${line([...lo].reverse()).replace('M', 'L')} Z"/>`;
  h += `<path class="sc-actual" data-sc-actual pathLength="1" d="${line(ARR_ACT.map((v, i) => [scX(i), scY(v)]))}"/>`;
  h += `<path class="sc-fc" data-sc-fc pathLength="1" d="${line(f.map((v, i) => [scX(i + 5), scY(v)]))}"/>`;
  h += `<g class="sc-ghost" data-sc-empty><path d="M ${scX(0)} ${scY(3.62)} L ${scX(11)} ${scY(4.95)}"/><circle cx="${scX(11)}" cy="${scY(4.95)}" r="3"/><text x="${scX(11) - 8}" y="${scY(4.95) - 10}" text-anchor="end">Spreadsheet: one number, $4.95M</text></g>`;
  svg.innerHTML = h;
}

function initStory() {
  const section = $('[data-story]');
  if (!section) return;
  const pin = $('[data-story-pin]', section);
  const stage = $('[data-stage]', section), clip = $('[data-stage-clip]', section);
  const caps = $$('[data-cap]', section);
  const ticks = $$('[data-tick]', section);
  const segs = $$('[data-seg] b', section);
  const sources = $$('[data-src]', stage);
  const slots = Object.fromEntries($$('[data-slot]', stage).map((n) => [n.dataset.slot, n]));
  const match = $('[data-match]', stage), stamp = $('[data-stamp]', stage);
  const lgRows = $$('[data-lg]', stage), tray = $('[data-tray]', stage);
  const matched = $('[data-matched]', stage), liveCount = $('[data-live-count]', stage);
  const chartcard = $('[data-chartcard]', stage), chrome = $('[data-chrome]', stage), badge = $('[data-badge]', stage), capChip = $('[data-cap-chip]', stage), legend = $('[data-sc-legend]', stage);
  const film = $$('[data-film-page]', stage), file = $('[data-file]', stage), after = $('[data-after]', stage), out = $('[data-out]', stage);
  const outLabel = $('[data-out-label]', stage), outMeta = $('[data-out-meta]', stage);
  const guidesSvg = $('[data-guides]', stage);
  const sc = $('[data-sc]', stage);
  let bars, act, fc, band, empty;
  const drawChart = (opts) => {
    drawStoryChart(sc, opts);
    bars = $$('[data-bar]', sc); act = $('[data-sc-actual]', sc); fc = $('[data-sc-fc]', sc); band = $('[data-sc-band]', sc); empty = $('[data-sc-empty]', sc);
  };
  drawChart();

  const STATUS = ['Not connected', 'Connecting…', 'Read-only · 09:38'];
  let chapter = -1, chapterLock = null; // the timer-driven card names its own chapter
  let capShown = -2;
  let deskLock = null; // desktop: the chapter scroll asked for
  function setChapter(i, cap = i) {
    if (i !== chapter) { chapter = i; ticks.forEach((t, j) => t.classList.toggle('is-on', j === i)); }
    if (cap === capShown) return;
    capShown = cap;
    caps.forEach((c, j) => { const on = j === cap + 1; c.classList.toggle('is-on', on); if (j) c.setAttribute('aria-hidden', String(!on)); });
  }
  // a caption claims a result only once it is on screen: "1,198 matched" waits for the count, and so on
  const PAYOFF = [CH[0][0] + 0.2, CH[1][0] + 2.3, CH[2][0] + 0.4, CH[3][0] + 0.3];
  const capAt = (t) => PAYOFF.filter((p) => t >= p).length - 1;
  const chapterAt = (t) => CH.findIndex(([a, b], i) => t < b || i === CH.length - 1) - (t < CH[0][0] ? 1 : 0);

  let tl = null, extras = [], st = null;
  function build() {
    extras.forEach((n) => n.remove()); extras = [];
    tl?.kill(); st?.kill(); st = null;
    gsap.set([stage, chartcard, chrome, badge, capChip, legend, file, after, ...film, tray, match, ...lgRows, stamp], { clearProps: 'all' });
    const CLS = ['is-hot', 'is-filled', 'is-done', 'is-live', 'is-pending', 'is-page'];
    $$(CLS.map((c) => '.' + c).join(','), stage).forEach((n) => n.classList.remove(...CLS));
    clip.classList.remove('is-cam'); clip.style.height = ''; out.style.height = '';
    const wide = getComputedStyle(stage).gridTemplateColumns.split(' ').length > 1;
    drawChart(wide && innerHeight > 860 ? { h: 316 } : undefined); // tall screens: the plot fills the column
    // the page header that joins the card in chapter 4 (26 + 6 px) is reserved now, so the rail below never jumps
    out.style.minHeight = '';
    if (wide) out.style.minHeight = `${out.offsetHeight + 32}px`;
    // Stacked layouts: the card is a fixed frame with two scenes. Scene one is the sources and the ledger; in scene
    // two the camera glides down to the forecast, which is drawn as tall as the frame allows.
    let cam = 0;
    if (!wide && !reduced) {
      const S0 = stage.getBoundingClientRect(), cs = getComputedStyle(stage);
      const frame = Math.round($('.stage_col.is-ledger', stage).getBoundingClientRect().bottom - S0.top + parseFloat(cs.paddingBottom));
      const scR = sc.getBoundingClientRect();
      const rest = S0.bottom - $('.stage_col.is-out', stage).getBoundingClientRect().top - scR.height; // label, card padding, legend
      const svgH = Math.max(scR.height, frame - parseFloat(cs.paddingTop) - rest);
      drawChart({ h: Math.min(420, Math.round((svgH / scR.width) * SC.w)), big: true });
      out.style.height = `${out.offsetHeight}px`; // the page header added in the last chapter must not push the file tile down
      clip.style.height = `${frame}px`; clip.classList.add('is-cam');
      cam = Math.max(0, Math.round(stage.getBoundingClientRect().height - frame));
    }
    const S = stage.getBoundingClientRect();
    const rel = (el) => { const r = el.getBoundingClientRect(); return { x: r.left - S.left, y: r.top - S.top, w: r.width, h: r.height }; };
    const ns = 'http://www.w3.org/2000/svg';
    guidesSvg.setAttribute('viewBox', `0 0 ${S.width} ${S.height}`);
    guidesSvg.innerHTML = '';

    // class/text switches keyed to timeline time, so scrubbing backwards undoes them
    const marks = [];
    const at = (time, fn) => marks.push([time, fn]);

    tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' }, onUpdate: () => sync(tl.time()) });
    tl.to({}, { duration: 10 }, 0); // fixed length

    /* 01 Connect */
    const every = []; // per-frame updaters, written only when their value changes
    sources.forEach((src, i) => {
      const t = CH[0][0] + 0.15 + i * 0.32;
      const label = $('[data-status-text]', src);
      let was = -1;
      every.push((now) => {
        const st8 = now < t ? 0 : now < t + 0.45 ? 1 : 2;
        if (st8 === was) return; was = st8;
        src.classList.toggle('is-pending', st8 === 1); src.classList.toggle('is-live', st8 === 2);
        label.textContent = STATUS[st8];
      });
      const n = $('[data-count-to]', src), to = +n.dataset.countTo, o = { v: 0 };
      n.textContent = '0';
      tl.to(o, { v: to, duration: 0.6, ease: 'power2.out', onUpdate: () => (n.textContent = Math.round(o.v).toLocaleString('en-US')) }, t + 0.2);
    });
    let liveWas = -1;
    every.push((now) => {
      const k = sources.filter((_, i) => now >= CH[0][0] + 0.6 + i * 0.32).length;
      if (k !== liveWas) { liveWas = k; liveCount.textContent = k; }
    });

    // guides: key row → its slot (desktop only; stacked layouts read top to bottom)
    const hot = [];
    if (wide) {
      ['billing', 'crm', 'bank'].forEach((k, i) => {
        const row = rel($(`[data-src="${k}"] [data-key-row]`, stage)), slot = rel(slots[k]);
        const x1 = row.x + row.w + 6, y1 = row.y + row.h / 2, x2 = slot.x - 6, y2 = slot.y + slot.h / 2, mx = (x1 + x2) / 2;
        const d = `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
        const g = document.createElementNS(ns, 'path'); g.setAttribute('d', d); guidesSvg.appendChild(g);
        const hp = document.createElementNS(ns, 'path'); hp.setAttribute('d', d); hp.setAttribute('class', 'is-hot'); hp.setAttribute('pathLength', '1'); guidesSvg.appendChild(hp);
        gsap.set(g, { opacity: 0 }); gsap.set(hp, { strokeDasharray: 1, strokeDashoffset: 1 });
        tl.to(g, { opacity: 1, duration: 0.5 }, CH[0][0] + 1.2 + i * 0.2);
        hot.push(hp);
      });
    }

    /* 02 Reconcile: three records travel into one matched row */
    const keyRows = ['billing', 'crm', 'bank'].map((k) => $(`[data-src="${k}"] [data-key-row]`, stage));
    at(CH[1][0] + 0.05, (on) => keyRows.forEach((r) => r.classList.toggle('is-hot', on)));
    ['billing', 'crm', 'bank'].forEach((k, i) => {
      const srcEl = wide ? keyRows[i] : $(`[data-src="${k}"]`, stage);
      const from = rel(srcEl), to = rel(slots[k]);
      const tr = document.createElement('div'); tr.className = 'traveler is-slot'; tr.setAttribute('aria-hidden', 'true');
      tr.innerHTML = slots[k].innerHTML;
      stage.appendChild(tr); extras.push(tr);
      gsap.set(tr, { left: 0, top: 0, x: from.x, y: from.y, width: from.w, height: from.h, opacity: 0 });
      const t = CH[1][0] + 0.25 + i * 0.16;
      tl.set(tr, { opacity: 1 }, t);
      // across first, then up or down: a record never crosses the rows of the other sources on its way
      tl.to(tr, { x: to.x, width: to.w, duration: 0.9, ease: 'power2.inOut' }, t);
      tl.to(tr, { y: to.y, height: to.h, duration: 0.9, ease: 'power4.inOut' }, t);
      if (hot[i]) tl.to(hot[i], { strokeDashoffset: 0, duration: 0.9, ease: 'power3.inOut' }, t);
      at(t + 0.9, (on) => slots[k].classList.toggle('is-filled', on));
      tl.set(tr, { opacity: 0 }, t + 0.91);
    });
    const tDone = CH[1][0] + 1.5;
    at(tDone, (on) => match.classList.toggle('is-done', on));
    tl.fromTo(stamp, { scale: 0 }, { scale: 1, duration: 0.3, ease: 'back.out(2.2)', immediateRender: false }, tDone);
    if (hot.length) tl.to(hot, { opacity: 0.35, duration: 0.4 }, tDone + 0.3);
    const m = { v: 0 };
    tl.to(m, { v: 1198, duration: 0.75, ease: 'power2.out', onUpdate: () => (matched.textContent = Math.round(m.v).toLocaleString('en-US')) }, tDone);
    tl.fromTo(lgRows, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.08, ease: 'power2.out', immediateRender: false }, tDone + 0.1);
    tl.fromTo(tray, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out', immediateRender: false }, CH[1][1] - 0.35);

    /* 03 Forecast: matched rows become the Jan–Jun bars, then the line, then the range */
    const t3 = CH[2][0];
    if (cam) { tl.to(stage, { y: -cam, duration: 0.75, ease: 'power3.inOut' }, t3); tl.to([tray, match], { opacity: 0, duration: 0.3 }, t3); }
    const ghostLabel = $('text', empty);
    tl.to($$('path, circle', empty), { opacity: 0.45, duration: 0.4 }, t3 + 1.5); // the line fades, its label stays readable
    at(t3 + 1.7, (on) => { ghostLabel.textContent = on ? 'Spreadsheet $4.95M · range $4.59–4.89M' : 'Spreadsheet: one number, $4.95M'; });
    tl.fromTo(legend, { opacity: 0 }, { opacity: 1, duration: 0.4, immediateRender: true }, t3 + 0.4);
    gsap.set(bars, { opacity: 0 });
    const visRows = lgRows.filter((r) => r.offsetParent !== null);
    // stacked layouts hide the ledger rows: the bars simply rise from the baseline
    if (!visRows.length) bars.forEach((bar, i) => {
      tl.fromTo(bar, { opacity: 1, scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.5, ease: 'power3.out', immediateRender: false }, t3 + 0.15 + i * 0.09);
    });
    else bars.forEach((bar, i) => {
      const srcR = rel(visRows.length ? visRows[Math.min(i, visRows.length - 1)] : tray), dst = rel(bar);
      const px = document.createElement('div'); px.className = 'proxy'; stage.appendChild(px); extras.push(px);
      gsap.set(px, { left: 0, top: 0, x: srcR.x, y: srcR.y + srcR.h / 2 - 1, width: srcR.w, height: 2, opacity: 0 });
      // a matched row narrows to a sliver, travels to its month, then rises into the bar
      const t = t3 + 0.1 + i * 0.07;
      tl.set(px, { opacity: 0.3 }, t);
      tl.to(px, { x: dst.x, width: dst.w, duration: 0.5, ease: 'power3.inOut' }, t);
      tl.to(px, { y: dst.y + dst.h - 2, duration: 0.5, ease: 'power2.inOut' }, t);
      tl.to(px, { y: dst.y, height: dst.h, duration: 0.4, ease: 'power3.out' }, t + 0.5);
      tl.set(px, { opacity: 0 }, t + 0.91);
      tl.set(bar, { opacity: 1 }, t + 0.91);
    });
    tl.to(lgRows, { opacity: 0.4, duration: 0.4 }, t3 + 0.1);
    tl.fromTo(act, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6, ease: 'power1.inOut', immediateRender: true }, t3 + 1.05);
    tl.to(bars, { opacity: 0.5, duration: 0.4 }, t3 + 1.45);
    tl.fromTo(fc, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.7, ease: 'power1.inOut', immediateRender: true }, t3 + 1.5);
    tl.fromTo(band, { opacity: 0 }, { opacity: 1, duration: 0.5, immediateRender: true }, t3 + 1.75);
    gsap.set(badge, { opacity: 0 });
    // payroll's capacity row joins the model as a driver
    const payRow = $('[data-src="payroll"] [data-key-row]', stage);
    const pFrom = rel(wide ? payRow : $('[data-src="payroll"]', stage)), pTo = rel(capChip);
    const pt = document.createElement('div'); pt.className = 'traveler'; pt.setAttribute('aria-hidden', 'true'); pt.textContent = capChip.textContent;
    stage.appendChild(pt); extras.push(pt);
    gsap.set(pt, { left: 0, top: 0, x: pFrom.x, y: pFrom.y, width: pFrom.w, height: pFrom.h, opacity: 0, borderRadius: 999, fontSize: 12 });
    at(t3 + 0.9, (on) => payRow.classList.toggle('is-hot', on));
    tl.set(pt, { opacity: 1 }, t3 + 1.0);
    tl.to(pt, { x: pTo.x, width: pTo.w, duration: 0.9, ease: 'power3.inOut' }, t3 + 1.0);
    tl.to(pt, { y: pTo.y, height: pTo.h, duration: 0.9, ease: 'power2.inOut' }, t3 + 1.0);
    tl.set(pt, { opacity: 0 }, t3 + 1.92);
    tl.fromTo(capChip, { opacity: 0 }, { opacity: 1, duration: 0.01, immediateRender: true }, t3 + 1.9);

    /* 04 Share: the chart becomes page 6 of 14, then a shared file */
    const t4 = CH[3][0];
    at(t4 + 0.05, (on) => { outLabel.textContent = on ? 'Board pack · Q3 FY26' : 'ARR forecast · FY26'; outMeta.textContent = on ? '14 pages' : 'Halyard'; chartcard.classList.toggle('is-page', on); });
    tl.fromTo(chrome, { height: 0, opacity: 0, marginBottom: 0 }, { height: 26, opacity: 1, marginBottom: 6, duration: 0.45, immediateRender: true }, t4 + 0.1);
    tl.to([badge, capChip], { opacity: 0, duration: 0.25 }, t4 + 0.1);
    if (!wide) tl.to(legend, { opacity: 0, duration: 0.25 }, t4 + 0.1);
    const k4 = wide ? (innerHeight > 860 ? 1 : 0.9) : 0.66, H4 = chartcard.offsetHeight + 32; // chrome adds 26 + 6
    tl.to(chartcard, { scale: k4, duration: 0.7, ease: 'power3.inOut' }, t4 + 0.2); // .is-page stacks the paper edges under it
    if (wide) tl.to(after, { y: -H4 * (1 - k4) + 4, duration: 0.7, ease: 'power3.inOut' }, t4 + 0.2);
    if (film.length && getComputedStyle(film[0].parentElement).display !== 'none') {
      tl.fromTo(film, { opacity: 0, y: 10, rotationX: -70 }, { opacity: 1, y: 0, rotationX: 0, duration: 0.35, stagger: 0.05, ease: 'power2.out', immediateRender: true, transformPerspective: 300 }, t4 + 0.5);
    }
    tl.fromTo(file, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', immediateRender: true }, t4 + 1.4);

    marks.sort((x, y) => x[0] - y[0]);
    let last = -1;
    function sync(t) {
      marks.forEach(([time, fn]) => { const on = t >= time; const was = last >= time; if (on !== was || last < 0) fn(on); });
      every.forEach((fn) => fn(t));
      last = t;
      setChapter(deskLock ?? capAt(t), capAt(t)); // the caption follows what the panel shows
      ticks.forEach((tk, j) => gsap.set($('i', tk), { scaleX: Math.min(1, Math.max(0, (t - CH[j][0]) / (CH[j][1] - CH[j][0]))) }));
    }
    sync(0);
    return wide;
  }

  // Reduced motion: no pin, no timer: the finished story, every step shown at once.
  if (reduced) {
    build(); tl.progress(1);
    caps.forEach((c, i) => c.classList.toggle('is-on', i === 0));
    return;
  }

  const desktop = window.matchMedia('(min-width: 1100px)');
  let player = null;
  function setup() {
    player?.stop(); player = null; deskLock = null;
    if (desktop.matches) {
      build();
      // scroll progress → chapter: before 0.06 the sources wait unconnected, then four equal bands
      const BANDS = [0.06, 0.3, 0.54, 0.78];
      const targetOf = (p) => BANDS.filter((b) => p >= b).length - 1;
      let want = -2, play = null;
      const goTo = (k) => {
        if (k === want) return;
        want = k; deskLock = k;
        const end = k < 0 ? 0 : CH[k][1] - 0.02; // rest just inside the chapter, so its own tab stays lit
        const dist = Math.abs(end - tl.time());
        // the tab lights at once; the caption follows the panel, so a headline never claims a state not yet drawn
        const follow = () => setChapter(k, capAt(tl.time()));
        follow();
        play?.kill();
        play = tl.tweenTo(end, { duration: Math.min(1.6, Math.max(0.45, dist * 0.42)), ease: dist > 3 ? 'power2.inOut' : 'none', onUpdate: follow, onComplete: () => setChapter(k, k) });
      };
      st = ScrollTrigger.create({
        trigger: pin, start: 'top top', end: '+=200%', pin: true,
        onUpdate: (self) => goTo(targetOf(self.progress)),
        onRefresh: (self) => { want = -2; goTo(targetOf(self.progress)); },
      });
      ticks.forEach((tk, j) => (tk.onclick = () => {
        const y = st.start + ((BANDS[j] + (BANDS[j + 1] ?? 1)) / 2) * (st.end - st.start);
        lenis ? lenis.scrollTo(y, { duration: 1.1 }) : window.scrollTo({ top: y, behavior: 'smooth' });
      }));
    } else {
      build();
      player = storyPlayer();
    }
  }

  // Smaller screens: a story card that plays chapter by chapter once 60% of it is in view.
  // Tap the right third for the next chapter, the left third for the previous one; swipe works too; hold to pause.
  function storyPlayer() {
    let i = 0, loops = 0, run = null, inView = false, held = false, done = false;
    const segFill = (k, v) => segs[k] && gsap.set(segs[k], { scaleX: v });
    const replay = document.createElement('button');
    replay.type = 'button'; replay.className = 'stage_replay'; replay.textContent = 'Replay';
    replay.hidden = true; clip.after(replay); extras.push(replay);
    function play(k) {
      run?.kill(); i = k; done = false; replay.hidden = true;
      chapterLock = k; setChapter(capAt(tl.time()), capAt(tl.time()));
      segs.forEach((_, j) => segFill(j, j < k ? 1 : 0));
      tl.time(CH[k][0]);
      run = gsap.timeline({ paused: !inView || held, onComplete: next });
      run.add(tl.tweenFromTo(CH[k][0], CH[k][1], { duration: (CH[k][1] - CH[k][0]) * 0.95, ease: 'none' }), 0);
      run.fromTo(segs[k], { scaleX: 0 }, { scaleX: 1, duration: 4.2, ease: 'none' }, 0);
    }
    function next() {
      if (i === CH.length - 1) {
        loops++;
        if (loops >= 2) { done = true; run = null; replay.hidden = false; return; }
        play(0); return;
      }
      play(i + 1);
    }
    const sync = () => run && (inView && !held ? run.resume() : run.pause());
    const io = new IntersectionObserver(([e]) => { inView = e.intersectionRatio >= 0.6; sync(); }, { threshold: [0, 0.6] });
    io.observe(clip);
    replay.addEventListener('click', (e) => { e.stopPropagation(); loops = 0; play(0); sync(); });
    let down = null;
    const onDown = (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; down.hold = setTimeout(() => { held = true; sync(); }, 280); };
    const onUp = (e) => {
      if (!down) return; clearTimeout(down.hold);
      const dx = e.clientX - down.x, dy = e.clientY - down.y, wasHeld = held;
      held = false; down = null;
      if (wasHeld) { sync(); return; }
      if (Math.abs(dy) > 24 && Math.abs(dy) > Math.abs(dx)) { sync(); return; } // a scroll, not a tap
      const r = clip.getBoundingClientRect();
      const dir = Math.abs(dx) > 40 ? (dx < 0 ? 1 : -1) : e.clientX < r.left + r.width / 3 ? -1 : e.clientX > r.right - r.width / 3 ? 1 : 0;
      if (!dir) { sync(); return; }
      loops = 0;
      play(Math.min(CH.length - 1, Math.max(0, i + dir))); sync();
    };
    const onCancel = () => { if (down) clearTimeout(down.hold); down = null; held = false; sync(); };
    clip.addEventListener('pointerdown', onDown);
    clip.addEventListener('pointerup', onUp);
    clip.addEventListener('pointercancel', onCancel);
    play(0);
    return { stop: () => { run?.kill(); io.disconnect(); chapterLock = null; clip.removeEventListener('pointerdown', onDown); clip.removeEventListener('pointerup', onUp); clip.removeEventListener('pointercancel', onCancel); } };
  }

  setup();
  let lastW = innerWidth;
  const rebuild = () => { if (innerWidth === lastW) return; lastW = innerWidth; setup(); ScrollTrigger.refresh(); };
  let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(rebuild, 250); });
  document.fonts?.ready.then(() => { if (!desktop.matches || !st || st.progress === 0) { lastW = -1; rebuild(); } });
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
   6. INTEGRATIONS: the connections register. Twelve hairline cells; the
   filter never takes one away. Matches sort to the front (GSAP Flip) and the
   others dim, so the grid keeps its height and the page below never jumps.
   ===================================================================== */
function initRegister() {
  const root = $('[data-reg]');
  if (!root) return;
  const list = $('[data-reg-list]', root), cells = $$('.conn', list), btns = $$('[data-filter]', root);
  const thumb = $('.reg_thumb', root), count = $('[data-reg-count]', root), note = $('[data-reg-note]', root), live = $('[data-reg-live]', root);
  const NOTE = { all: 'last sync 09:38', in: 'read-only, narrowest scope', out: 'to places you choose', access: 'sign-in and API' };
  const SAY = { all: 'All 12 connections', in: '6 read-only sources', out: '4 places Kestrel sends to', access: '2 access connections' };
  const place = () => { const on = btns.find((b) => b.getAttribute('aria-pressed') === 'true'); thumb.style.width = `${on.offsetWidth}px`; thumb.style.transform = `translateX(${on.offsetLeft}px)`; };
  place();
  document.fonts?.ready.then(place);
  window.addEventListener('resize', place);

  // Only cells that stay in the selection travel (Flip); the others fade out, take their new slot and fade
  // back, so nothing ever crosses over anything else.
  let kind = 'all', FlipP = null, flip = null;
  async function apply(next) {
    if (next === kind) return;
    kind = next;
    btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === next)));
    place();
    let Flip = null;
    if (!reduced) {
      FlipP ??= import('gsap/Flip').then((m) => { gsap.registerPlugin(m.Flip); return m.Flip; });
      Flip = await FlipP;
      if (next !== kind) return; // a newer choice won while Flip loaded
    }
    flip?.progress(1); flip = null;
    gsap.killTweensOf(cells); gsap.set(cells, { clearProps: 'opacity,transform' });
    const on = cells.filter((c) => next === 'all' || c.dataset.kind === next), off = cells.filter((c) => !on.includes(c));
    const movers = Flip ? on.filter((c) => !c.classList.contains('is-off')) : [];
    const faders = cells.filter((c) => !movers.includes(c));
    const commit = () => {
      if (next !== kind) return;
      const state = movers.length ? Flip.getState(movers) : null;
      [...on, ...off].forEach((c) => list.appendChild(c));
      cells.forEach((c) => c.classList.toggle('is-off', off.includes(c)));
      count.textContent = `${on.length} of ${cells.length}`;
      note.textContent = NOTE[next];
      live.textContent = `${SAY[next]} shown first.`;
      if (state) flip = Flip.from(state, { duration: 0.6, ease: 'power3.inOut', stagger: 0.018, zIndex: 2 });
      if (Flip && faders.length) {
        const shown = [...on, ...off].filter((c) => faders.includes(c));
        gsap.fromTo(shown, { opacity: 0, y: 10 }, { opacity: (i, el) => (off.includes(el) ? 0.34 : 1), y: 0, duration: 0.45, ease: 'power2.out', delay: state ? 0.36 : 0.04, stagger: 0.022, clearProps: 'opacity,transform' });
      }
    };
    if (Flip && faders.length) gsap.to(faders, { opacity: 0, duration: 0.16, ease: 'power1.in', onComplete: commit });
    else commit();
  }
  btns.forEach((b) => b.addEventListener('click', () => apply(b.dataset.filter)));

  if (reduced) return;
  gsap.set(cells, { opacity: 0, y: 14 });
  ScrollTrigger.create({
    trigger: list, start: 'top 84%', once: true,
    onEnter: () => gsap.to(cells, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.035, clearProps: 'opacity,transform' }),
  });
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
  const strikes = $$('.sec_cant s');
  if (reduced || !strikes.length) return;
  strikes.forEach((n) => n.style.setProperty('--strike', '0%'));
  ScrollTrigger.create({
    trigger: strikes[0].closest('p'), start: 'top 78%', once: true,
    onEnter: () => strikes.forEach((n, i) => setTimeout(() => n.style.setProperty('--strike', '100%'), 300 + i * 260)),
  });
}

initStory();
initMetrics();
initQuotes();
initRegister();
initFeatures();
initSecurity();
ScrollTrigger.refresh();
