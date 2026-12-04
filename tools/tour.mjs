// Scroll through the page like a visitor and screenshot each section. Usage: node tools/tour.mjs <url> <outdir> <width>
import { launch } from './shoot.mjs';
import { mkdirSync } from 'node:fs';
const [url, out, w = '1440'] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const width = +w, mobile = width < 600;
const b = await launch();
const page = await b.newPage({ viewport: { width, height: mobile ? 844 : 900 }, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile });
const errs = []; page.on('console', (m) => m.type() === 'error' && errs.push(m.text())); page.on('pageerror', (e) => errs.push(String(e)));
await page.goto(url, { waitUntil: 'networkidle' }); await page.waitForTimeout(1800);
const shot = async (name) => { await page.waitForTimeout(1300); await page.screenshot({ path: `${out}/${name}.png` }); };
await shot('01-hero');
const H = await page.evaluate(() => document.documentElement.scrollHeight);
// glide down to trigger reveals
for (let y = 0; y < H; y += 500) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(60); }
const pinTop = await page.evaluate(() => { const p = document.querySelector('[data-story-pin]'); if (!p) return 0; const s = p.parentElement.classList.contains('pin-spacer') ? p.parentElement : p; return s.getBoundingClientRect().top + scrollY; });
if (pinTop) {
  const vh = await page.evaluate(() => innerHeight);
  for (const [i, f] of [0.12, 0.37, 0.62, 0.95].entries()) { await page.evaluate((y) => window.scrollTo(0, y), Math.round(pinTop + f * 3 * vh)); await shot(`02-story-${i + 1}`); }
}
const sections = ['.section_metrics', '.section_testimonial', '.section_features', '.section_integrations', '.section_pricing', '.section_cta', '.footer_component'];
for (const [i, sel] of sections.entries()) {
  const y = await page.evaluate((s) => { const e = document.querySelector(s); return e ? e.getBoundingClientRect().top + scrollY - 80 : null; }, sel);
  if (y == null) continue;
  await page.evaluate((y) => window.scrollTo(0, y), y); await shot(`0${i + 3}-${sel.replace(/[._]/g, '')}`);
}
console.log('errors:', errs.length ? errs : 'none');
await b.close();
