// Shared site script (Webflow: Site settings > Custom code > Footer)
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// ---------- Smooth scroll (Lenis, lerp 0.1), off for reduced motion ----------
export let lenis = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  // In-page anchors go through Lenis so they respect the fixed nav
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href*="#"]');
    if (!a || a.origin !== location.origin || a.pathname !== location.pathname) return;
    const target = a.hash && document.querySelector(a.hash);
    if (!target) return;
    e.preventDefault();
    lenis.scrollTo(target, { offset: -96 });
    history.replaceState(null, '', a.hash);
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });
}

// Pause the ticker when the tab is hidden
document.addEventListener('visibilitychange', () => {
  if (document.hidden) gsap.ticker.sleep(); else gsap.ticker.wake();
});

// ---------- Navbar: pill on scroll + mobile menu ----------
const navbar = document.querySelector('[data-navbar]');
const setPill = () => navbar && navbar.classList.toggle('is-pill', window.scrollY > 40);
setPill();
window.addEventListener('scroll', setPill, { passive: true });

const toggle = document.querySelector('[data-nav-toggle]');
const menu = document.getElementById('nav-menu');
// While the menu is open the page behind it stays put: Lenis stops, the root stops overflowing, and wheel and
// touch moves outside the menu are swallowed (iOS ignores overflow alone). scrollY never changes, so the pinned
// story and the pill nav don't jump, and the reader is exactly where they were when it closes.
const blockOutside = (e) => { if (!e.target.closest('#nav-menu')) e.preventDefault(); };
function lockPage(on) {
  document.documentElement.classList.toggle('is-locked', on);
  if (on) { lenis?.stop(); addEventListener('wheel', blockOutside, { passive: false }); addEventListener('touchmove', blockOutside, { passive: false }); }
  else { removeEventListener('wheel', blockOutside); removeEventListener('touchmove', blockOutside); lenis?.start(); }
}
if (toggle && menu) {
  menu.setAttribute('data-lenis-prevent', '');
  const close = () => {
    if (toggle.getAttribute('aria-expanded') !== 'true') return;
    toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-label', 'Open menu'); menu.classList.remove('is-open');
    lockPage(false);
  };
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('is-open', open);
    lockPage(open);
    if (open) menu.querySelector('a')?.focus({ preventScroll: true });
  });
  window.matchMedia('(min-width: 861px)').addEventListener('change', (e) => e.matches && close());
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('is-open')) { close(); toggle.focus(); } });
  document.addEventListener('click', (e) => { if (!e.target.closest('[data-navbar]') || e.target === navbar) close(); });
}

// ---------- Reveal on enter ----------
const reveals = document.querySelectorAll('[data-reveal]');
if (reveals.length) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -10% 0px' });
  reveals.forEach((el) => io.observe(el));
}

// ---------- Magnetic buttons (fine pointers only) ----------
if (finePointer && !reduced) {
  document.querySelectorAll('[data-magnetic]').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      btn.style.setProperty('--mx', `${((e.clientX - r.left) / r.width - 0.5) * 8}px`);
      btn.style.setProperty('--my', `${((e.clientY - r.top) / r.height - 0.5) * 6}px`);
    });
    btn.addEventListener('pointerleave', () => { btn.style.setProperty('--mx', '0px'); btn.style.setProperty('--my', '0px'); });
  });
}

// ---------- Single-line spot illustrations draw on enter ----------
const draws = document.querySelectorAll('[data-draw]');
if (draws.length && !reduced) {
  draws.forEach((el) => {
    const paths = el.querySelectorAll('svg path, svg circle:not(.f)');
    paths.forEach((p) => { p.setAttribute('pathLength', '1'); p.style.strokeDasharray = '1'; p.style.strokeDashoffset = '1'; });
    const fills = el.querySelectorAll('svg .f');
    gsap.set(fills, { scale: 0, transformOrigin: '50% 50%' });
    ScrollTrigger.create({
      trigger: el, start: 'top 82%', once: true,
      onEnter: () => {
        gsap.to(paths, {
          strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut', stagger: 0.06,
          onComplete: () => paths.forEach((p) => { p.removeAttribute('pathLength'); p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; }),
        });
        gsap.to(fills, { scale: 1, duration: 0.4, ease: 'back.out(2)', delay: 0.8 });
      },
    });
  });
}
