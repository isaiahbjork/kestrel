// Records the scroll video: hero chart scrub + scenario morph, the pinned dashboard story, then the quote switcher, feature scenes, integration beams, pricing switch and security.
import { launch } from './shoot.mjs';
const url = process.argv[2] || 'http://localhost:6411/kestrel/';
const out = process.argv[3] || 'video-raw';
const b = await launch();
const ctx = await b.newContext({ viewport: { width: 1600, height: 900 }, recordVideo: { dir: out, size: { width: 1600, height: 900 } } });
const p = await ctx.newPage();
await p.goto(url, { waitUntil: 'networkidle' });
await p.waitForTimeout(1800);
const svg = await p.locator('[data-fc-svg]').boundingBox();
const y = svg.y + svg.height * 0.55;
await p.mouse.move(svg.x + 40, y);
for (let i = 0; i <= 40; i++) { await p.mouse.move(svg.x + 40 + (svg.width - 60) * (i / 40), y); await p.waitForTimeout(45); }
await p.waitForTimeout(400);
await p.getByRole('button', { name: 'Hire 4 AEs' }).click(); await p.mouse.move(svg.x + svg.width * 0.82, y); await p.waitForTimeout(1600);
await p.getByRole('button', { name: 'Lose top account' }).click(); await p.mouse.move(svg.x + svg.width * 0.7, y); await p.waitForTimeout(1600);
await p.getByRole('button', { name: 'Base', exact: true }).click(); await p.waitForTimeout(900);
await p.mouse.move(800, 450);
const wheel = async (total, ms) => { const steps = Math.round(ms / 50); for (let i = 0; i < steps; i++) { await p.mouse.wheel(0, total / steps); await p.waitForTimeout(50); } };
await wheel(1500, 2200);            // to the story intro
await wheel(3000, 9000);            // through the pinned build (300vh)
await p.waitForTimeout(900);
await wheel(1400, 2200);            // metrics + testimonial
await p.waitForTimeout(600);
const to = async (sel, off = -110, ms = 1600) => { const y = await p.evaluate(([s, o]) => document.querySelector(s).getBoundingClientRect().top + scrollY + o, [sel, off]); const from = await p.evaluate(() => scrollY); await wheel(y - from, ms); };
await to('.quotes', -260); await p.waitForTimeout(900);
const q = p.locator('[data-quote] button');
await q.nth(1).hover(); await q.nth(1).click(); await p.waitForTimeout(1500);
await q.nth(2).hover(); await q.nth(2).click(); await p.waitForTimeout(1500);
await p.mouse.move(800, 120);
await to('.section_features', -40, 1400); await p.waitForTimeout(3800);
await to('.features_list li:nth-child(3)', -120, 1200); await p.waitForTimeout(3200);
await to('.beams', -200, 1400); await p.waitForTimeout(3600);
await to('.plans', -160, 1400); await p.waitForTimeout(600);
await p.locator('[data-period="monthly"]').click(); await p.waitForTimeout(1300);
await p.locator('[data-period="annual"]').click(); await p.waitForTimeout(1100);
await to('.section_security', 0, 1400); await p.waitForTimeout(2800);
await ctx.close(); await b.close();
