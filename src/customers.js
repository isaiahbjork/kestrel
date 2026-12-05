// Customers list: filter chips (segment tags from the CMS). Rows that stay keep their place; the rest fold away.
const chips = [...document.querySelectorAll('[data-chip]')];
const rows = [...document.querySelectorAll('[data-case-list] .case-row')];
const count = document.querySelector('[data-case-count]');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
chips.forEach((chip) => chip.addEventListener('click', () => {
  const key = chip.dataset.chip;
  chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
  let n = 0;
  rows.forEach((r) => {
    const on = key === 'all' || r.dataset.tags.split(' ').includes(key);
    if (on) n++;
    if (on && r.hidden) { r.hidden = false; if (!reduced) r.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.7,.2,1)' }); }
    else if (!on) r.hidden = true;
  });
  count.textContent = n;
}));
