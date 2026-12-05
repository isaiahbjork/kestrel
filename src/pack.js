// The board pack: the 14-page pack the hero workspace writes. Each scenario redraws the pages it changes; the hero's
// beat timeline turns the pack to page 6 and then to the page that explains the scenario. Pages are HTML drawn in
// container units (cqw), so one sheet scales as one drawing. Loaded on idle; the cover is static HTML.

const SHEETS = ['cover', 'toc', 'p2', 'p6', 'p7', 'p8', 'p9', 'p10', 'p11', 'p12'];
const TOC = [
  [1, 'Letter from the CFO'], [2, 'Summary'], [3, 'Bookings'], [4, 'Pipeline'], [5, 'ARR bridge'], [6, 'ARR forecast'], [7, 'Variance to plan'],
  [8, 'Headcount and capacity'], [9, 'Renewals and pricing'], [10, 'Top accounts'], [11, 'Retention by cohort'], [12, 'Cash'], [13, 'Risks'], [14, 'Method and sources'],
];
const NAME = { cover: 'Cover', toc: 'Contents', p2: 'Summary', p6: 'ARR forecast', p7: 'Variance to plan', p8: 'Headcount and capacity', p9: 'Renewals and pricing', p10: 'Top accounts', p11: 'Retention by cohort', p12: 'Cash' };
const SECTION = { p2: 'Overview', p6: 'Revenue', p7: 'Revenue', p8: 'Operations', p9: 'Revenue', p10: 'Customers', p11: 'Customers', p12: 'Finance' };
// pages each scenario redraws, and the one that explains it
export const REV = { base: [], hire: ['p2', 'p6', 'p7', 'p8', 'p12'], lose: ['p2', 'p6', 'p7', 'p10', 'p11'], price: ['p2', 'p6', 'p7', 'p9'], smb: ['p2', 'p6', 'p7', 'p11'] };
export const EXPLAIN = { base: 'p2', hire: 'p8', lose: 'p10', price: 'p9', smb: 'p11' };
const PLAN_D = { new: 0.4, exp: 0.32, churn: -0.1, price: 0 }; // the plan's Jun→Dec bridge, $M (sums to $4.70M)
const RUNWAY = { base: 31, hire: 26, lose: 27, price: 33, smb: 30 };
const NRR = { base: 106, hire: 106, lose: 97, price: 109, smb: 103 };
const NOTE = {
  base: 'ARR closes the year at $4.74M, just above plan. The range narrows as Q3 renewals land.',
  hire: 'Four AEs hired in Q3 lift December to $4.99M once they ramp. Cash runway falls to 26 months.',
  lose: 'Losing Brightwater at its September renewal takes $384k out of ARR. December lands at $4.33M, 7.9% under plan.',
  price: 'A 6% uplift on 38 Q4 renewals adds $0.15M. One account, Tidewell, is flagged as a risk.',
  smb: 'Two more points of SMB churn cost $0.13M by December. Enterprise and mid-market hold.',
};

const m = (v) => `$${v.toFixed(2)}M`;
const sm = (v) => `${v > 0.004 ? '+' : v < -0.004 ? '−' : ''}$${Math.abs(v).toFixed(2)}M`;
const pct = (v, p) => { const x = ((v - p) / p) * 100; return `${x >= 0 ? '+' : '−'}${Math.abs(x).toFixed(1)}%`; };
const tone = (v) => (v > 0.004 ? 'is-up' : v < -0.004 ? 'is-down' : '');

export function createPack(root, { S, ACTUAL, PLAN, reduced = false, onInput = () => {} }) {
  const stack = root.querySelector('[data-pack-stack]');
  const where = root.querySelector('[data-pack-where]');
  const prev = root.querySelector('[data-pack-prev]'), next = root.querySelector('[data-pack-next]');
  const live = root.querySelector('[data-pack-live]');
  const phone = window.matchMedia('(max-width: 767px)');
  let top = stack.querySelector('.pg'), at = 'cover', key = 'base', anims = [], uiT = 0;
  top.dataset.k = 'base';

  const head = (id, k) => {
    const n = +id.slice(1), rev = REV[k].includes(id);
    return `<div class="pg_head"><span>Halyard · Board pack Q3 FY26</span><b>${SECTION[id]}</b></div>
      <p class="pg_h">${NAME[id]}</p>
      <p class="pg_sub${rev ? ' is-upd' : ''}">${rev ? `Revised for scenario: ${S[k].label}` : k === 'base' ? 'Base case · forecast of record' : 'Unchanged by this scenario'}</p>
      <div class="pg_foot"><span>${rev ? `Rev. 09:41 · ${S[k].label}` : 'Prepared in Kestrel · 09:41'}</span><span>p.${n} / 14</span></div>`;
  };
  const kv = (k, v, d = '', cls = '') => `<div class="pg_kv"><span class="pg_k">${k}</span><span class="pg_fig${cls}">${v}</span>${d}</div>`;
  const delta = (t, c) => `<span class="pg_d ${c}">${t}</span>`;

  function chart(k) {
    const s = S[k], W = 200, H = 112, x = (i) => 6 + (i * (W - 12)) / 11, y = (v) => 98 - ((v - 3.5) / (5.2 - 3.5)) * 88;
    const f = [ACTUAL[5], ...s.f], b = [0, ...s.b];
    const P = (arr) => arr.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
    const act = P(ACTUAL.map((v, i) => [x(i), y(v)])), fc = P(f.map((v, i) => [x(i + 5), y(v)]));
    const band = P([...f.map((v, i) => [x(i + 5), y(v + b[i])]), ...f.map((v, i) => [x(i + 5), y(v - b[i])]).reverse()]);
    const grid = [4.0, 4.5, 5.0].map((v) => `<line class="c-grid" x1="6" x2="${W - 6}" y1="${y(v)}" y2="${y(v)}"/><text x="${W - 6}" y="${y(v) - 2.5}" text-anchor="end">${v.toFixed(1)}</text>`).join('');
    return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${grid}
      <line class="c-plan" x1="6" x2="${W - 6}" y1="${y(PLAN)}" y2="${y(PLAN)}"/>
      <polygon class="c-band" points="${band}"/><polyline class="c-act" points="${act}"/><polyline class="c-fc" points="${fc}"/>
      <circle class="c-end" cx="${x(11)}" cy="${y(s.f[5])}" r="2.6"/>
      <text x="6" y="${H - 1}">JAN</text><text x="${x(5)}" y="${H - 1}" text-anchor="middle">JUN</text><text x="${W - 6}" y="${H - 1}" text-anchor="end">DEC</text></svg>`;
  }

  const PAGE = {
    toc: (k) => {
      const li = (r) => `<li class="${REV[k].includes(`p${r[0]}`) ? 'is-upd' : ''}"><span>${r[1]}</span><b>${r[0]}</b></li>`;
      return `<div class="pg_head"><span>Halyard · Board pack Q3 FY26</span><b>Contents</b></div><p class="pg_h">Contents</p>
        <div class="pg_toc"><ol>${TOC.slice(0, 7).map(li).join('')}</ol><ol>${TOC.slice(7).map(li).join('')}</ol></div>
        <div class="pg_foot"><span>${REV[k].length ? `${REV[k].length} pages revised · ${S[k].label}` : '14 pages · your template'}</span><span>ii</span></div>`;
    },
    p2: (k) => {
      const s = S[k], d = s.d, net = d.new + d.exp + d.churn + d.price;
      return `${head('p2', k)}<div class="pg_body"><div class="pg_grid3">
        ${kv('Dec exit ARR', m(s.f[5]), delta(`${pct(s.f[5], PLAN)} vs plan`, s.f[5] >= PLAN ? 'is-up' : 'is-down'), ' is-m')}
        ${kv('90% range', `${(s.f[5] - s.b[5]).toFixed(2)}–${(s.f[5] + s.b[5]).toFixed(2)}M`, delta('December exit', ''), ' is-s')}
        ${kv('Net new, H2', sm(net), delta(`Runway ${RUNWAY[k]} months`, ''), ' is-s')}
        </div><p class="pg_text">${NOTE[k]}</p></div>`;
    },
    p6: (k) => {
      const s = S[k];
      return `${head('p6', k)}<div class="pg_body pg_two"><div>${chart(k)}</div><div>
        ${kv('December exit', m(s.f[5]), delta(`${pct(s.f[5], PLAN)} vs plan`, s.f[5] >= PLAN ? 'is-up' : 'is-down'))}
        ${kv('90% range', `${(s.f[5] - s.b[5]).toFixed(2)}–${(s.f[5] + s.b[5]).toFixed(2)}`, '', ' is-s')}
        </div></div>`;
    },
    p7: (k) => {
      const d = S[k].d, rows = [['New bookings', 'new'], ['Expansion', 'exp'], ['Churn', 'churn'], ['Price', 'price']];
      const tot = rows.reduce((n, [, id]) => n + d[id] - PLAN_D[id], 0);
      return `${head('p7', k)}<div class="pg_body"><div class="pg_rows is-4">
        <div class="pg_row is-th"><span>Jun → Dec</span><span>Plan</span><span>Forecast</span><span>Var.</span></div>
        ${rows.map(([n, id]) => { const v = d[id] - PLAN_D[id]; return `<div class="pg_row"><span>${n}</span><span>${sm(PLAN_D[id])}</span><span>${sm(d[id])}</span><span class="${tone(v)}">${sm(v)}</span></div>`; }).join('')}
        <div class="pg_row is-total"><span>Dec exit ARR</span><span>$4.70M</span><span>${m(S[k].f[5])}</span><span class="${tone(tot)}">${sm(tot)}</span></div>
        </div></div>`;
    },
    p8: (k) => {
      const hire = k === 'hire';
      const bars = [9, 9, hire ? 13 : 9, hire ? 13 : 9].map((n, i) => {
        const base = 9, h = (n / 14) * 40, hb = (base / 14) * 40;
        return `<rect class="c-bar" x="${8 + i * 48}" y="${48 - hb}" width="30" height="${hb}"/>${n > base ? `<rect class="c-bar is-ramp" x="${8 + i * 48}" y="${48 - h}" width="30" height="${h - hb}"/>` : ''}<text x="${23 + i * 48}" y="58" text-anchor="middle">${['Q1', 'Q2', 'Q3', 'Q4'][i]}</text>`;
      }).join('');
      return `${head('p8', k)}<div class="pg_body pg_two"><div><svg viewBox="0 0 200 60" aria-hidden="true"><line class="c-grid" x1="0" x2="200" y1="48" y2="48"/>${bars}</svg></div><div>
        ${kv('Quota-carrying AEs', hire ? '9 → 13' : '9', delta(hire ? '+4 hired in Q3' : 'No hires in plan', hire ? 'is-up' : ''), ' is-s')}
        ${kv('Sales payroll', hire ? '$306k' : '$212k', delta(hire ? 'per month, from Sep' : 'per month', ''), ' is-s')}
        </div></div>`;
    },
    p9: (k) => {
      const up = k === 'price';
      const rows = [['Kittering', '$193k', up ? '+$12k' : '—', 'is-up'], ['Fenwick Co.', '$128k', up ? '+$8k' : '—', 'is-up'], ['Lowmoor', '$88k', up ? '+$5k' : '—', 'is-up'], ['Tidewell', '$22k', up ? 'At risk' : '—', 'is-down']];
      return `${head('p9', k)}<div class="pg_body pg_two"><div class="pg_rows">${rows.map((r) => `<div class="pg_row"><span>${r[0]}</span><span>${r[1]}</span><span class="${up ? r[3] : ''}">${r[2]}</span></div>`).join('')}</div><div>
        ${kv('Q4 renewals', '38', delta('$1.42M ARR up for renewal', ''), ' is-s')}
        ${kv('List-price uplift', up ? '+6%' : '0%', delta(up ? '+$0.15M by December' : 'Renewals at list', up ? 'is-up' : ''), ' is-s')}
        </div></div>`;
    },
    p10: (k) => {
      const lose = k === 'lose';
      const rows = [['Brightwater', 'ENT', '$384k', lose ? 'Lost · Sep' : 'Renews Sep'], ['Kittering', 'ENT', '$193k', 'Renews Nov'], ['Fenwick Co.', 'MID', '$128k', 'Renews Oct'], ['Lowmoor', 'MID', '$88k', 'Renews Jan'], ['Moss &amp; Vale', 'MID', '$51k', 'Renews Mar']];
      return `${head('p10', k)}<div class="pg_body"><div class="pg_rows is-4">${rows.map((r, i) => `<div class="pg_row${lose && !i ? ' is-strike' : ''}"><span>${r[0]}</span><span>${r[1]}</span><span>${r[2]}</span><span class="${lose && !i ? 'is-down' : ''}">${r[3]}</span></div>`).join('')}</div>
        <p class="pg_note">${lose ? 'Top five: 18% of ARR, down from 27%.' : 'Top five: 27% of ARR. No single account above 10%.'}</p></div>`;
    },
    p11: (k) => {
      const smb = k === 'smb', lose = k === 'lose';
      const R = [[.82, .74, .68, .64, .62, .6], [.82, .76, .72, .7, .69], [.82, .7, .62, .55], [.82, .78, .76], [.82, .8], [.82]];
      let cells = '';
      R.forEach((row, r) => row.forEach((o, c) => {
        const hot = (smb && r === 2) || (lose && r === 0 && c >= 3);
        const v = hot ? o * (smb ? 0.7 : 0.45) : o;
        cells += `<rect class="c-cell${hot ? ' is-hot' : ''}" x="${30 + c * 26}" y="${4 + r * 12}" width="24" height="10" rx="1" fill-opacity="${(v * 0.85).toFixed(2)}"/>`;
      }));
      const labels = ['Q3·24', 'Q4·24', 'Q1·25', 'Q2·25', 'Q3·25', 'Q4·25'].map((l, r) => `<text x="0" y="${12 + r * 12}">${l}</text>`).join('');
      return `${head('p11', k)}<div class="pg_body pg_two"><div><svg viewBox="0 0 190 76" aria-hidden="true">${labels}${cells}</svg></div><div>
        ${kv('Net revenue retention', `${NRR[k]}%`, delta(NRR[k] < 106 ? `${NRR[k] - 106} pts vs base` : 'Trailing 12 months', NRR[k] < 106 ? 'is-down' : NRR[k] > 106 ? 'is-up' : ''), ' is-s')}
        ${kv('Watch', smb ? 'Q1·25 SMB' : lose ? 'Q3·24 ENT' : 'None', '', ' is-s')}
        </div></div>`;
    },
    p12: (k) => {
      const burn = { base: [.42, .4, .38, .37, .35, .34], hire: [.42, .4, .5, .52, .5, .47], lose: [.42, .4, .45, .46, .45, .44], price: [.42, .4, .38, .34, .31, .29], smb: [.42, .4, .39, .39, .38, .37] }[k];
      const bars = burn.map((v, i) => `<rect class="c-bar${k === 'hire' && i >= 2 ? ' is-ramp' : ''}" x="${6 + i * 32}" y="${50 - v * 80}" width="22" height="${v * 80}"/><text x="${17 + i * 32}" y="60" text-anchor="middle">${['JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][i]}</text>`).join('');
      return `${head('p12', k)}<div class="pg_body pg_two"><div><svg viewBox="0 0 200 62" aria-hidden="true"><line class="c-grid" x1="0" x2="200" y1="50" y2="50"/>${bars}</svg></div><div>
        ${kv('Cash, 30 Sep', '$11.8M', '', ' is-s')}
        ${kv('Runway', `${RUNWAY[k]} months`, delta(RUNWAY[k] !== 31 ? `${RUNWAY[k] > 31 ? '+' : '−'}${Math.abs(RUNWAY[k] - 31)} vs base` : 'At current burn', RUNWAY[k] > 31 ? 'is-up' : RUNWAY[k] < 31 ? 'is-down' : ''), ' is-s')}
        </div></div>`;
    },
  };

  const cover = top.cloneNode(true);
  function make(id, k) {
    if (id === 'cover') { const c = cover.cloneNode(true); return c; }
    const a = document.createElement('article');
    a.className = 'pg'; a.dataset.pg = id; a.innerHTML = PAGE[id](k) + '<i class="pg_shade"></i>';
    return a;
  }
  const label = (id) => (id === 'cover' ? 'Cover' : id === 'toc' ? 'Contents' : `p.${id.slice(1)} / 14`);
  function ui(announce) {
    where.textContent = label(at);
    const i = SHEETS.indexOf(at);
    prev.disabled = i <= 0; next.disabled = i >= SHEETS.length - 1;
    if (announce) live.textContent = `${NAME[at]}${at.startsWith('p') ? `, page ${at.slice(1)} of 14` : ''}`;
  }
  const settle = () => { anims.forEach((a) => a.finish()); anims = []; };

  // Turn to a sheet. Forward: the top sheet lifts on its top edge and away; back: the sheet comes down onto the pile.
  function turn(id, k = key, { back = false, fast = false, instant = reduced } = {}) {
    settle();
    key = k;
    if (id === at && top.dataset.k === k) return;
    const sheet = make(id, k); sheet.dataset.k = k;
    const old = top;
    at = id; top = sheet;
    if (instant) { ui(false); old.replaceWith(sheet); return; }
    const flat = phone.matches; // phones: a 2D fold, no perspective
    const dur = fast ? 300 : 520, ease = 'cubic-bezier(.5,.05,.25,1)';
    clearTimeout(uiT); uiT = setTimeout(() => ui(false), dur * 0.5); // the folio changes as the new page is uncovered
    const lift = flat ? [{ transform: 'scaleY(1)', opacity: 1 }, { transform: 'scaleY(.04)', opacity: 0 }] : [{ transform: 'rotateX(0deg)', opacity: 1 }, { transform: 'rotateX(84deg)', opacity: 1, offset: 0.82 }, { transform: 'rotateX(96deg)', opacity: 0 }];
    if (!back) {
      old.before(sheet);
      old.classList.add('is-turning');
      const a = old.animate(lift, { duration: dur, easing: ease, fill: 'forwards' });
      const sh = sheet.querySelector('.pg_shade');
      if (sh) anims.push(sh.animate([{ opacity: 1 }, { opacity: 0 }], { duration: dur, easing: 'ease-out', fill: 'forwards' }));
      a.onfinish = () => old.remove();
      anims.push(a);
    } else {
      old.after(sheet);
      sheet.classList.add('is-turning');
      const down = flat ? [{ transform: 'scaleY(.04)', opacity: 0 }, { transform: 'scaleY(1)', opacity: 1 }] : [{ transform: 'rotateX(96deg)', opacity: 0 }, { transform: 'rotateX(84deg)', opacity: 1, offset: 0.18 }, { transform: 'rotateX(0deg)', opacity: 1 }];
      const a = sheet.animate(down, { duration: dur, easing: ease, fill: 'forwards' });
      a.onfinish = () => { old.remove(); sheet.classList.remove('is-turning'); a.cancel(); };
      anims.push(a);
    }
  }

  // Between loops: a quick riffle down through six pages to the cover ("filtering through" the pack)
  function riffle() {
    if (reduced || phone.matches) { turn('cover', key, { instant: true }); return; }
    settle();
    const ids = ['p12', 'p10', 'p8', 'p6', 'p2', 'toc'].filter((id) => id !== at);
    const pile = [make('cover', key), ...ids.slice(-5).reverse().map((id) => make(id, key))];
    pile.forEach((p) => top.before(p));
    const order = [top, ...pile.slice(1).reverse()];
    order.forEach((p, i) => {
      p.classList.add('is-turning');
      const a = p.animate([{ transform: 'rotateX(0deg)', opacity: 1 }, { transform: 'rotateX(84deg)', opacity: 1, offset: 0.8 }, { transform: 'rotateX(96deg)', opacity: 0 }],
        { duration: 300, delay: i * 120, easing: 'cubic-bezier(.45,0,.3,1)', fill: 'forwards' });
      a.onfinish = () => p.remove();
      anims.push(a);
    });
    top = pile[0]; at = 'cover'; ui(false);
  }

  function step(dir) {
    onInput();
    const i = Math.min(SHEETS.length - 1, Math.max(0, SHEETS.indexOf(at) + dir));
    if (SHEETS[i] === at) return;
    turn(SHEETS[i], key, { back: dir < 0 });
    ui(true);
  }
  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  root.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); step(-1); }
  });
  // click the sheet: next page (previous from the last); swipe on touch
  let sx = null;
  stack.addEventListener('pointerdown', (e) => { sx = { x: e.clientX, y: e.clientY, t: e.pointerType }; });
  stack.addEventListener('pointerup', (e) => {
    if (!sx) return;
    const dx = e.clientX - sx.x, dy = e.clientY - sx.y;
    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
    else if (Math.abs(dx) < 8 && Math.abs(dy) < 8) step(SHEETS.indexOf(at) >= SHEETS.length - 1 ? -1 : 1);
    sx = null;
  });
  stack.addEventListener('pointercancel', () => (sx = null));
  stack.classList.add('is-live');
  root.classList.add('is-ready');
  if (reduced) turn('p6', 'base', { instant: true }); // no tour to follow: open on the forecast page
  ui(false);

  return {
    turn: (id, k, o) => turn(id, k, o),
    show: (k) => turn(phone.matches ? EXPLAIN[k] : 'p6', k), // a scenario chosen by hand
    // tour beats: page 6 first (not on phones: one turn per scenario there), then the page that explains it
    beat: (k, phase) => { if (phase === 1 && !phone.matches) turn('p6', k); if (phase === 2) turn(EXPLAIN[k], k); },
    riffle,
    rest: () => riffle(),
    get page() { return at; },
  };
}
