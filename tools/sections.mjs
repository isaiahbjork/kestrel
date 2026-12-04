// Element screenshots of the home sections. Usage: node tools/sections.mjs <url> <outdir> <width>
import { launch } from './shoot.mjs';
import { mkdirSync } from 'node:fs';
const [url, out, w = '1440'] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const width = +w, mobile = width < 600;
const b = await launch();
const page = await b.newPage({ viewport: { width, height: mobile ? 844 : 900 }, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile });
const errs = []; page.on('console', (m) => m.type() === 'error' && errs.push(m.text())); page.on('pageerror', (e) => errs.push(String(e)));
await page.goto(url, { waitUntil: 'networkidle' }); await page.waitForTimeout(1500);
const H = await page.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < H; y += 400) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(40); }
const snap = async (sel, name, wait = 2200) => {
  const el = page.locator(sel).first();
  await el.scrollIntoViewIfNeeded(); await page.waitForTimeout(wait);
  await el.screenshot({ path: `${out}/${name}.png` });
};
await snap('.section_logos', 'logos', 300);
await snap('.quotes', 'quotes');
if (!mobile) {
  await page.locator('[data-quote]').nth(1).click();
  for (const t of [80, 160, 260, 400, 1200]) { await page.waitForTimeout(t === 80 ? 80 : t - [80, 160, 260, 400, 1200][[80, 160, 260, 400, 1200].indexOf(t) - 1]); await page.locator('.quotes').screenshot({ path: `${out}/quotes-t${t}.png` }); }
} else { await page.locator('[data-quote]').nth(1).locator('button').click(); await page.waitForTimeout(900); await page.locator('.quotes').screenshot({ path: `${out}/quotes-2.png` }); }
await snap('.section_features', 'features', 3500);
await snap('.beams', 'beams', 2500);
await snap('.section_integrations', 'integrations', 1800);
await snap('.section_pricing .plans', 'plans', 600);
await page.locator('[data-period="monthly"]').click(); await page.waitForTimeout(250);
await page.locator('.plans').screenshot({ path: `${out}/plans-mid.png` });
await page.waitForTimeout(900); await page.locator('.plans').screenshot({ path: `${out}/plans-monthly.png` });
await snap('.section_security', 'security', 2500);
await snap('.section_metrics', 'metrics', 1500);
console.log('errors:', errs.length ? errs : 'none');
await b.close();
