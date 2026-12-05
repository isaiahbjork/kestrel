// Records the scroll video: the hero's scenario tour and hand-over, the pinned one-invoice story, then the quote switcher, feature scenes, connections register, pricing switch and security.
import { launch } from './shoot.mjs';
const url = process.argv[2] || 'http://localhost:6411/kestrel/';
const out = process.argv[3] || 'video-raw';
const b = await launch();
const ctx = await b.newContext({ viewport: { width: 1600, height: 900 }, recordVideo: { dir: out, size: { width: 1600, height: 900 } } });
const p = await ctx.newPage();
await p.goto(url, { waitUntil: 'networkidle' });
await p.waitForTimeout(1800);
// Hero: let the scenario tour flip twice on its own, then take over: scrub the chart, pick a scenario, type one.
await p.waitForTimeout(9000);
const svg = await p.locator('[data-fc-svg]').boundingBox();
const y = svg.y + svg.height * 0.5;
await p.mouse.move(svg.x + 40, y);
for (let i = 0; i <= 40; i++) { await p.mouse.move(svg.x + 40 + (svg.width - 60) * (i / 40), y); await p.waitForTimeout(40); }
await p.waitForTimeout(300);
await p.getByRole('tab', { name: /Lose top account/ }).click(); await p.waitForTimeout(1900);
const cmd = p.locator('[data-hp-cmd]');
await cmd.click(); await cmd.pressSequentially('price', { delay: 70 }); await p.waitForTimeout(400); await cmd.press('Enter'); await p.waitForTimeout(1900);
await p.getByRole('tab', { name: /Base case/ }).click(); await p.waitForTimeout(900);
// the board pack beside the title: turn two pages by hand
const nextPage = p.locator('[data-pack-next]');
await nextPage.hover(); await nextPage.click(); await p.waitForTimeout(1100); await nextPage.click(); await p.waitForTimeout(1300);
await p.mouse.move(800, 450);
const wheel = async (total, ms) => { const steps = Math.round(ms / 50); for (let i = 0; i < steps; i++) { await p.mouse.wheel(0, total / steps); await p.waitForTimeout(50); } };
const cover = await p.evaluate(() => document.querySelector('.section_statement').getBoundingClientRect().top + scrollY);
await wheel(cover - (await p.evaluate(() => scrollY)), 1600);  // the cover and its contents
await p.waitForTimeout(1600);
const top = await p.evaluate(() => document.querySelector('[data-story]').getBoundingClientRect().top + scrollY);
await wheel(top - (await p.evaluate(() => scrollY)), 1800);   // to the story
await p.waitForTimeout(600);
await wheel(1800, 10000);           // through the pinned story (200vh): connect, reconcile, forecast, share
await p.waitForTimeout(1200);
await wheel(1300, 2000);            // key figures + the letter
await p.waitForTimeout(600);
const to = async (sel, off = -110, ms = 1600) => { const y = await p.evaluate(([s, o]) => document.querySelector(s).getBoundingClientRect().top + scrollY + o, [sel, off]); const from = await p.evaluate(() => scrollY); await wheel(y - from, ms); };
await to('.quotes', -260); await p.waitForTimeout(900);
const q = p.locator('[data-quote] button');
await q.nth(1).hover(); await q.nth(1).click(); await p.waitForTimeout(1500);
await q.nth(2).hover(); await q.nth(2).click(); await p.waitForTimeout(1500);
await p.mouse.move(800, 120);
await to('.section_features', -40, 1400); await p.waitForTimeout(3800);
await to('.features_list li:nth-child(3)', -120, 1200); await p.waitForTimeout(3200);
await to('.reg', -160, 1400); await p.waitForTimeout(900);
await p.locator('[data-filter="out"]').click(); await p.waitForTimeout(1500);
await p.locator('[data-filter="all"]').click(); await p.waitForTimeout(1200);
await to('.terms', -260, 1400); await p.waitForTimeout(1800);


await to('.section_security', 0, 1400); await p.waitForTimeout(3200);
await ctx.close(); await b.close();
