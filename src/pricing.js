// Monthly / annual pricing switch (home + pricing page, shared partials/plans.html)
import { gsap } from 'gsap';
import { reduced } from './main.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* =====================================================================
   7. PRICING: segmented billing switch with a sliding thumb; prices roll
   ===================================================================== */
export function initPricing() {
  const group = $('[data-billing]');
  if (!group) return;
  const live = $('[data-billing-live]');
  const thumb = $('.billing_thumb', group);
  const opts = $$('.billing_option', group);
  const place = () => {
    const on = opts.find((o) => o.getAttribute('aria-pressed') === 'true');
    thumb.style.width = `${on.offsetWidth}px`;
    thumb.style.transform = `translateX(${on.offsetLeft}px)`;
  };
  place();
  document.fonts?.ready.then(place);
  window.addEventListener('resize', place);

  const roll = (wrap, text, up) => {
    gsap.killTweensOf([wrap, ...wrap.children]);
    while (wrap.children.length > 1) wrap.lastElementChild.remove();
    const old = wrap.firstElementChild;
    gsap.set(old, { clearProps: 'all' });
    if (reduced) { old.textContent = text; return; }
    const next = document.createElement('span');
    next.textContent = text;
    next.style.cssText = 'position:absolute;left:0;top:0';
    wrap.style.position = 'relative';
    wrap.appendChild(next);
    const from = old.offsetWidth, to = next.offsetWidth;
    gsap.fromTo(wrap, { width: from }, { width: to, duration: 0.55, ease: 'power3.out' });
    // Old figure leaves fast and fades; the new one arrives once it is mostly gone, so they never overprint
    gsap.to(old, { yPercent: up ? -100 : 100, opacity: 0, duration: 0.22, ease: 'power2.in' });
    gsap.fromTo(next, { yPercent: up ? 100 : -100, opacity: 0 }, {
      yPercent: 0, opacity: 1, duration: 0.55, delay: 0.16, ease: 'back.out(1.4)',
      onComplete: () => { old.remove(); next.style.cssText = ''; gsap.set([wrap, next], { clearProps: 'all' }); },
    });
  };

  opts.forEach((o) => o.addEventListener('click', () => {
    if (o.getAttribute('aria-pressed') === 'true') return;
    const annual = o.dataset.period === 'annual';
    opts.forEach((x) => x.setAttribute('aria-pressed', String(x === o)));
    place();
    $$('[data-price]').forEach((p) => roll(p, annual ? p.dataset.annual : p.dataset.monthly, annual));
    $$('[data-price-note]').forEach((n) => (n.textContent = annual ? n.dataset.annualNote : n.dataset.monthlyNote));
    live.textContent = annual ? 'Annual billing: Starter $600 a month, Growth $1,440 a month.' : 'Monthly billing: Starter $750 a month, Growth $1,800 a month.';
  }));
}

initPricing();
