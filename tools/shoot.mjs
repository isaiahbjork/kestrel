// Usage: node tools/shoot.mjs <url> <outdir> [width] [--full] [--scroll=px,...]
import { chromium } from 'playwright';
import { existsSync, readdirSync, mkdirSync } from 'node:fs';
import { homedir } from 'node:os';

function chromePath() {
  const base = `${homedir()}/Library/Caches/ms-playwright`;
  const dirs = readdirSync(base).filter((d) => /^chromium-\d+$/.test(d)).sort().reverse();
  for (const d of dirs) {
    for (const p of [`${base}/${d}/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`, `${base}/${d}/chrome-mac/Chromium.app/Contents/MacOS/Chromium`]) if (existsSync(p)) return p;
  }
}
export async function launch() { return chromium.launch({ executablePath: chromePath() }); }

if (import.meta.url === `file://${process.argv[1]}`) {
  const [url, out = 'shots', w = '1440'] = process.argv.slice(2);
  const full = process.argv.includes('--full');
  const scrollArg = process.argv.find((a) => a.startsWith('--scroll='));
  const stops = scrollArg ? scrollArg.slice(9).split(',').map(Number) : [];
  mkdirSync(out, { recursive: true });
  const browser = await launch();
  const width = +w;
  const page = await browser.newPage({ viewport: { width, height: width < 600 ? 844 : 900 }, deviceScaleFactor: width < 600 ? 2 : 1 });
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  if (full) await page.screenshot({ path: `${out}/full-${width}.png`, fullPage: true });
  for (const y of stops) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(1600);
    await page.screenshot({ path: `${out}/s${width}-${y}.png` });
  }
  if (!full && !stops.length) await page.screenshot({ path: `${out}/v${width}.png` });
  console.log('errors:', errors.length ? errors : 'none');
  await browser.close();
}
