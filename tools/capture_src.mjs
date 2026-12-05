// Captures crisp source frames for cover/shots. Usage: node tools/capture_src.mjs <url> <outdir>
import { launch } from './shoot.mjs';
const [url, out] = process.argv.slice(2);
const b = await launch();
async function run(w, h, dpr, mobile, jobs) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: mobile, hasTouch: mobile });
  await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(2200);
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += 400) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(50); }
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(1500);
  for (const [name, fn] of jobs) { await fn(p); await p.waitForTimeout(1600); await p.screenshot({ path: `${out}/${name}.png` }); }
  await p.close();
}
const toSel = (sel, off = 0) => async (p) => { const y = await p.evaluate(([s, o]) => document.querySelector(s).getBoundingClientRect().top + scrollY + o, [sel, off]); await p.evaluate((y) => scrollTo(0, y), y); };
const toStory = (f) => async (p) => { const y = await p.evaluate((f) => { const pin = document.querySelector('[data-story-pin]'); const s = pin.parentElement.classList.contains('pin-spacer') ? pin.parentElement : pin; return s.getBoundingClientRect().top + scrollY + f * 2 * innerHeight; }, f); for (let k = 0; k < 8; k++) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(80); } };
// phones: the story is a card on a timer; wait for its later chapters
const storyCard = (ms) => async (p) => { const y = await p.evaluate(() => document.querySelector('[data-caps]').getBoundingClientRect().top + scrollY - 84); await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(ms); };
const hover = async (p) => { const bb = await p.locator('[data-fc-svg]').boundingBox(); await p.mouse.move(bb.x + bb.width * 0.79, bb.y + bb.height * 0.4); };
await run(1440, 900, 2, false, [
  ['d-hero', async (p) => { await hover(p); }],
  ['d-hero-hire', async (p) => { await p.getByRole('tab', { name: /Hire 4 AEs/ }).click(); await p.waitForTimeout(900); await hover(p); }],
  ['d-story', toStory(0.97)],
  ['d-story2', toStory(0.4)],
  ['d-cover', toSel('.section_statement', 0)],
  ['d-testimonial', toSel('.section_testimonial', -36)],
  ['d-integrations', toSel('.section_integrations', 0)],
  ['d-pricing', toSel('.section_pricing', -36)],
  ['d-features', toSel('.section_features', -60)],
]);
await run(390, 844, 3, true, [
  ['m-hero', async () => {}],
  ['m-story', storyCard(10500)],
  ['m-chart', toSel('[data-hero]', -90)],
  ['m-pack', toSel('[data-pack]', -100)],
  ['m-pricing', toSel('.terms', -110)],
]);
await b.close();
