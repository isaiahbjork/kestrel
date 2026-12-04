// Bake the hero chart's computed SVG paths into index.html so the first frame (and no-JS) is the full chart.
import { launch } from './shoot.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
const b = await launch(); const p = await b.newPage();
await p.goto(process.argv[2] || 'http://localhost:6411/kestrel/', { waitUntil: 'networkidle' });
await p.waitForTimeout(2000);
const vals = await p.evaluate(() => {
  const g = (s) => document.querySelector(s);
  return {
    band: g('[data-fc-band]').getAttribute('d'), hi: g('[data-fc-band-hi]').getAttribute('d'), lo: g('[data-fc-band-lo]').getAttribute('d'),
    actual: g('[data-fc-actual]').getAttribute('d'), fc: g('[data-fc-forecast]').getAttribute('d'), plan: g('[data-fc-plan]').getAttribute('d'),
    planY: g('[data-fc-plan-label]').getAttribute('y'), todayX: g('[data-fc-today]').getAttribute('x1'), todayLX: g('[data-fc-today-label]').getAttribute('x'),
    months: g('[data-fc-months]').innerHTML,
  };
});
await b.close();
let h = readFileSync('index.html', 'utf8');
const setD = (attr, d) => (h = h.replace(new RegExp(`(${attr.replace(/[[\]]/g, '\\$&')} d=")[^"]*"`), `$1${d}"`));
setD('data-fc-band', vals.band); setD('data-fc-band-hi', vals.hi); setD('data-fc-band-lo', vals.lo);
setD('data-fc-actual', vals.actual); setD('data-fc-forecast', vals.fc); setD('data-fc-plan', vals.plan);
h = h.replace(/(data-fc-plan-label x="50" y=")[^"]*"/, `$1${vals.planY}"`);
h = h.replace(/(data-fc-today x1=")[^"]*" x2="[^"]*"/, `$1${vals.todayX}" x2="${vals.todayX}"`);
h = h.replace(/(data-fc-today-label x=")[^"]*"/, `$1${vals.todayLX}"`);
writeFileSync('index.html', h);
console.log('baked', Object.keys(vals).length, 'values');
