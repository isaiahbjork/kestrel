// Composes cover.png and shot-1..4.png from captured source frames (brief style: #0E0E10, work large, small title).
import { launch } from './shoot.mjs';
import { writeFileSync } from 'node:fs';
const [src, out] = process.argv.slice(2);
const font = `file://${process.cwd()}/public/fonts/inter-tight.woff2`;
const css = `@font-face{font-family:T;src:url(${font})}*{box-sizing:border-box;margin:0}body{background:#0E0E10;font-family:T;color:#fff;overflow:hidden}
.title{position:absolute;left:64px;bottom:52px;font-weight:600;font-size:26px;letter-spacing:-.01em}.title span{color:#8A8F96;font-weight:500}
.browser{position:absolute;border-radius:14px;overflow:hidden;background:#1A1B1E;box-shadow:0 40px 120px -40px rgba(0,0,0,.8),0 0 0 1px rgba(255,255,255,.08)}
.bar{height:40px;display:flex;align-items:center;justify-content:center;position:relative}.bar i{position:absolute;left:16px;top:16px;width:9px;height:9px;border-radius:50%;background:#3A3C41;box-shadow:15px 0 #3A3C41,30px 0 #3A3C41}
.url{font-size:13px;color:#9A9FA6;background:#26282C;border-radius:6px;padding:4px 18px;letter-spacing:.01em}.browser img{display:block;width:100%}
.phone{position:absolute;border-radius:44px;padding:10px;background:#1A1B1E;box-shadow:0 40px 100px -40px rgba(0,0,0,.8),0 0 0 1px rgba(255,255,255,.1)}.phone img{display:block;width:100%;border-radius:34px}`;
const browser = (img, x, y, w, crop = null, url = 'isaiahbjork.github.io/kestrel') => `<div class="browser" style="left:${x}px;top:${y}px;width:${w}px"><div class="bar"><i></i><span class="url">${url}</span></div>${crop ? `<div style="height:${crop}px;overflow:hidden">` : ''}<img src="file://${src}/${img}.png">${crop ? '</div>' : ''}</div>`;
const phone = (img, x, y, w) => `<div class="phone" style="left:${x}px;top:${y}px;width:${w}px"><img src="file://${src}/${img}.png"></div>`;
const jobs = {
  cover: [1600, 1200, browser('d-hero-hire', 100, 96, 1400) + `<div class="title">Kestrel <span>· Webflow SaaS landing page</span></div>`],
  'shot-1': [1600, 1000, browser('d-story', 100, 70, 1400, 788)],
  'shot-2': [1600, 1000, phone('m-hero', 170, 70, 380) + phone('m-story', 610, 70, 380) + phone('m-pricing', 1050, 70, 380)],
  'shot-3': [1600, 1000, browser('d-testimonial', 64, 110, 900, 506) + browser('d-integrations', 636, 380, 900, 506)],
  'shot-4': [1600, 1000, browser('d-pricing', 100, 70, 1400, 788)],
};
const b = await launch();
for (const [name, [w, h, body]] of Object.entries(jobs)) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  const f = `${src}/_${name}.html`; writeFileSync(f, `<!doctype html><style>${css}</style>${body}`);
  await p.goto(`file://${f}`, { waitUntil: 'load' });
  await p.waitForTimeout(300);
  await p.screenshot({ path: `${out}/${name}.png` });
  await p.close();
}
await b.close();
