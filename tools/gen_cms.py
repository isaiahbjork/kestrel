#!/usr/bin/env python3
"""Render the CMS-driven pages from cms/*.json (stand-ins for Webflow CMS collections).
Run: python3 tools/gen_cms.py   (npm run build runs it first)."""
import json, html, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
J = lambda n: json.loads((ROOT / 'cms' / n).read_text())
customers, posts, changelog = J('customers.json'), J('posts.json'), J('changelog.json')
ARROW = '<svg class="button_arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>'
e = html.escape

def page(path, current, title, desc, body, cta=True):
    out = ROOT / path
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(f'''<!DOCTYPE html>
<html lang="en">
<head>
  <!-- @include head -->
  <title>{e(title)}</title>
  <meta name="description" content="{e(desc)}" />
  <link rel="stylesheet" href="/src/styles.css" />
  <script>document.documentElement.classList.add('js')</script>
</head>
<body data-current="{current}">
<!-- @include nav -->
<div class="page-wrapper">
<main id="main" class="main-wrapper">
{body}
{'<!-- @include cta -->' if cta else ''}
</main>
<!-- @include footer -->
</div>
<script type="module" src="/src/main.js"></script>
</body>
</html>
''')

def header(eyebrow, h1, sub):
    return f'''<header class="section_page-header">
  <div class="padding-global"><div class="container-large"><div class="page-header_layout">
    <div class="eyebrow-row text-style-eyebrow">{eyebrow}</div>
    <h1>{h1}</h1>
    <p class="text-size-large">{sub}</p>
  </div></div></div>
</header>'''

# ---------- Customers (collection list + template) ----------
# Segment tags drive the filter chips (a Webflow CMS multi-reference in the port)
TAGS = {'halyard': ['seed-a', 'multi-entity', 'multi-currency'], 'plinth': ['series-bc'], 'orrin-health': ['series-bc'],
        'quarrystone': ['pre-ipo', 'multi-entity'], 'tessel': ['series-bc', 'multi-entity'], 'arbor-payroll': ['pre-ipo', 'multi-currency']}
CHIPS = [('all', 'All'), ('seed-a', 'Seed–A'), ('series-bc', 'Series B–C'), ('pre-ipo', 'Pre-IPO'), ('multi-entity', 'Multi-entity'), ('multi-currency', 'Multi-currency')]

def bars(vals, labels, dot_last=False):
    m = max(vals) or 1
    out = '<path class="qs-base" d="M0 46.5h200"/>'
    for i, (v, l) in enumerate(zip(vals, labels)):
        x = 8 + i * 48
        if dot_last and i == len(vals) - 1 and v == 0:
            out += f'<circle class="qs-dot" cx="{x + 14}" cy="44" r="3"/>'
        else:
            h = max(2, v / m * 36)
            out += f'<rect class="qs-bar{" is-hot" if i == len(vals) - 1 else ""}" x="{x}" y="{46 - h:.1f}" width="28" height="{h:.1f}" rx="2"/>'
        out += f'<text x="{x + 14}" y="60" text-anchor="middle">{l}</text>'
    return out
SPARK = {
  'halyard': bars([11, 8, 4, 2], ['Q1', 'Q2', 'Q3', 'Q4']),
  'plinth': bars([6, 3, 1.5, .67], ['Q4', 'Q1', 'Q2', 'Q3']),
  'orrin-health': '<path class="qs-th" d="M0 22h200"/><path class="qs-line" d="M2 48 L 24 47 L 46 45 L 68 41 L 90 34 L 112 24 L 134 21 L 156 26 L 178 33 L 198 38"/><circle class="qs-dot" cx="112" cy="24" r="3.5"/><text x="2" y="60">WK 1</text><text x="112" y="60" text-anchor="middle">FLAGGED</text><text x="198" y="60" text-anchor="end">WK 12</text>',
  'quarrystone': bars([5, 3, 1, 0], ['FY22', 'FY23', 'FY24', 'FY25'], dot_last=True),
  'tessel': bars([14, 14, 14, 0], ['Q2', 'Q3', 'Q4', 'Q1'], dot_last=True),
  'arbor-payroll': '<path class="qs-line is-g" d="M2 40 C 50 38, 90 30, 120 24"/><path class="qs-line is-g" d="M2 12 C 50 14, 90 20, 120 24"/><path class="qs-line" d="M120 24 L 198 18"/><circle class="qs-dot" cx="120" cy="24" r="3"/><text x="2" y="60">USD + CAD</text><text x="198" y="60" text-anchor="end">ONE FORECAST</text>',
}
def spark(slug):
    return f'<span class="case-row_spark" aria-hidden="true"><svg viewBox="0 0 200 64">{SPARK[slug]}</svg></span>'

# page 6 of Halyard's pack, drawn once (the same drawing the hero's board pack uses)
def sheet6():
    A = [3.62, 3.71, 3.8, 3.86, 3.97, 4.08]; F = [4.08, 4.17, 4.27, 4.38, 4.49, 4.61, 4.74]; B = [0, .035, .06, .092, .11, .13, .15]
    x = lambda i: 6 + i * 188 / 11
    y = lambda v: 98 - (v - 3.5) / 1.7 * 88
    P = lambda pts: ' '.join(f'{a:.1f},{b:.1f}' for a, b in pts)
    band = P([(x(i + 5), y(v + B[i])) for i, v in enumerate(F)] + [(x(i + 5), y(v - B[i])) for i, v in reversed(list(enumerate(F)))])
    grid = ''.join(f'<line class="c-grid" x1="6" x2="194" y1="{y(v):.1f}" y2="{y(v):.1f}"/><text x="6" y="{y(v) + 9:.1f}">{v:.1f}</text>' for v in (4.0, 4.5, 5.0))
    svg = (f'<svg viewBox="0 0 200 112" aria-hidden="true">{grid}<line class="c-plan" x1="6" x2="194" y1="{y(4.7):.1f}" y2="{y(4.7):.1f}"/>'
           f'<polygon class="c-band" points="{band}"/><polyline class="c-act" points="{P([(x(i), y(v)) for i, v in enumerate(A)])}"/>'
           f'<polyline class="c-fc" points="{P([(x(i + 5), y(v)) for i, v in enumerate(F)])}"/><circle class="c-end" cx="{x(11):.1f}" cy="{y(4.74):.1f}" r="2.6"/>'
           f'<text x="6" y="111">JAN</text><text x="{x(5):.1f}" y="111" text-anchor="middle">JUN</text><text x="194" y="111" text-anchor="end">DEC</text></svg>')
    return ('<div class="sheet" aria-hidden="true"><i class="pack_edge"></i><i class="pack_edge"></i><i class="pack_edge"></i>'
            '<div class="pg"><div class="pg_head"><span>Halyard · Board pack Q3 FY26</span><b>Revenue</b></div><p class="pg_h">ARR forecast</p><p class="pg_sub">Base case · forecast of record</p>'
            f'<div class="pg_body pg_two"><div>{svg}</div><div><div class="pg_kv"><span class="pg_k">December exit</span><span class="pg_fig">$4.74M</span><span class="pg_d is-up">+0.9% vs plan</span></div>'
            '<div class="pg_kv"><span class="pg_k">90% range</span><span class="pg_fig is-s">4.59–4.89</span></div></div></div>'
            '<div class="pg_foot"><span>Prepared in Kestrel · 09:41</span><span>p.6 / 14</span></div></div></div>')

feat = customers[0]
fstats = ''.join(f'<div class="proof-card_row"><span>{e(l)}</span><b>{e(v)}</b></div>' for v, l in feat['stats'])
featured = f'''
<section class="section_featured-case"><div class="padding-global"><div class="container-large">
  <article class="featured-case">
    <div class="featured-case_story">
      <p class="featured-case_kicker">Featured story · {e(feat['industry'])} · on {e(feat['plan'])} since {e(feat['since'])}</p>
      <span class="featured-case_logo">{feat['logo']}</span>
      <blockquote class="featured-case_quote">{e(feat['quote'])}</blockquote>
      <p class="featured-case_who"><b>{e(feat['person'])}</b><span>{e(feat['role'])}, {e(feat['name'])} · {e(feat['size'])}</span></p>
      <a href="%BASE%customers/{feat['slug']}/" class="text-link"><span>Read the Halyard story</span>
        {ARROW}</a>
    </div>
    <div class="featured-case_proof">
      {sheet6()}
      <div class="proof-card is-flat"><p class="proof-card_exhibit">Exhibit A · Halyard, FY25 → FY26</p>{fstats}</div>
    </div>
  </article>
</div></div></section>'''

band = '''
<section class="section_case-band"><div class="padding-global"><div class="container-large">
  <dl class="case-band">
    <div><dt>Growth-plan customers measured</dt><dd>38</dd></div>
    <div><dt>median days to close the quarter<sup><a href="#cfn-1" aria-label="Footnote 1">1</a></sup></dt><dd>10<span>→</span>3</dd></div>
    <div><dt>average 90-day forecast error<sup><a href="#cfn-2" aria-label="Footnote 2">2</a></sup></dt><dd>±2.1%</dd></div>
    <div><dt>median to a first forecast<sup><a href="#cfn-3" aria-label="Footnote 3">3</a></sup></dt><dd>47<small>min</small></dd></div>
  </dl>
  <ol class="case-band_notes">
    <li id="cfn-1"><span>1</span>Median across 38 Growth-plan customers, Q1–Q3 2026, from period end to board-pack sign-off.</li>
    <li id="cfn-2"><span>2</span>Mean absolute error of the 90-day ARR forecast against booked actuals, same 38 customers.</li>
    <li id="cfn-3"><span>3</span>From the first read-only connection to the first generated forecast, same 38 customers.</li>
  </ol>
</div></div></section>'''

chips = ''.join(f'<button type="button" class="case-chip" data-chip="{k}" aria-pressed="{str(k == "all").lower()}">{e(l)} <span>{len(customers) if k == "all" else sum(k in t for t in TAGS.values())}</span></button>' for k, l in CHIPS)
rows = ''.join(f'''
      <li class="case-row" data-tags="{' '.join(TAGS[c['slug']])}"><a href="%BASE%customers/{c['slug']}/">
        <span class="case-row_logo">{c['logo']}</span>
        <span class="case-row_title">{e(c['headline'])}</span>
        <span class="case-row_meta">{e(c['industry'])}<br/>{e(c['size'])}</span>
        {spark(c['slug'])}
        <span class="case-row_figure">{e(c['figure'])}<small>{e(c['figure_label'])}</small></span>
      </a></li>''' for c in customers)
page('customers/index.html', 'customers', 'Customers · Kestrel', 'How finance teams at Halyard, Plinth, Orrin Health and others close faster and forecast closer with Kestrel.',
     header('Customers', 'Finance teams who stopped defending the spreadsheet.', '400+ companies forecast with Kestrel, from seed-stage startups to two pre-IPO groups. Six of them, in their own numbers.') +
     featured + band + f'''
<section class="section_case-list"><div class="padding-global padding-section-small"><div class="container-large">
  <div class="case-filter">
    <div class="case-chips" role="group" aria-label="Filter stories by company">{chips}</div>
    <p class="case-count" aria-live="polite"><b data-case-count>{len(customers)}</b> of {len(customers)} stories</p>
  </div>
  <ul class="cms-list" role="list" data-case-list>{rows}
  </ul>
</div></div></section>
<script type="module" src="/src/customers.js"></script>''')

for c in customers:
    stats = ''.join(f'<div><b>{e(v)}</b><span>{e(l)}</span></div>' for v, l in c['stats'])
    approach = ''.join(f'<p>{e(p)}</p>' for p in c['approach'])
    others = [o for o in customers if o['slug'] != c['slug']][:2]
    more = ''.join(f'''<li class="case-row"><a href="%BASE%customers/{o['slug']}/"><span class="case-row_logo">{o['logo']}</span><span class="case-row_title">{e(o['headline'])}</span><span class="case-row_meta">{e(o['industry'])}</span><span class="case-row_figure">{e(o['figure'])}<small>{e(o['figure_label'])}</small></span></a></li>''' for o in others)
    page(f"customers/{c['slug']}/index.html", 'customers', f"{c['name']} · Kestrel customer story", c['headline'],
         f'''<header class="section_page-header">
  <div class="padding-global"><div class="container-large"><div class="page-header_layout">
    <div class="eyebrow-row text-style-eyebrow"><a href="%BASE%customers/" class="text-color-graphite" style="text-decoration:none">Customers</a> / {e(c['name'])}</div>
    <h1>{e(c['headline'])}</h1>
    {('<div class="case-hero-sheet">' + sheet6() + '</div>') if c['slug'] == 'halyard' else '<div style="grid-column:9 / span 4" class="case-logo-lg">' + c['logo'] + '</div>'}
  </div></div></div>
</header>
<section><div class="padding-global"><div class="container-large">
  <div class="stat-row">{stats}</div>
  <div class="article_layout">
    <aside class="article_aside">
      <span>Industry</span><b>{e(c['industry'])}</b>
      <span style="margin-top:12px">Size</span><b>{e(c['size'])}</b>
      <span style="margin-top:12px">Headquarters</span><b>{e(c['hq'])}</b>
      <span style="margin-top:12px">Plan</span><b>{e(c['plan'])} · since {e(c['since'])}</b>
    </aside>
    <div class="rich-text">
      <blockquote class="case-quote"><p>“{e(c['quote'])}”</p><footer><span class="monogram" aria-hidden="true">{''.join(w[0] for w in c['person'].split()[:2])}</span><span><b>{e(c['person'])}</b>{e(c['role'])}, {e(c['name'])}</span></footer></blockquote>
      <h2>Before Kestrel</h2><p>{e(c['challenge'])}</p>
      <h2>What changed</h2>{approach}
      <h2>The result</h2><p>{e(c['result'])}</p>
    </div>
  </div>
  <div class="padding-section-medium">
    <h2 class="heading-style-h4" style="margin-bottom:16px">More customer stories</h2>
    <ul class="cms-list" role="list" style="border-top:1px solid var(--rule)">{more}</ul>
  </div>
</div></div></section>''')

# ---------- Blog (collection list + template) ----------
ART = {
  'range': '<svg viewBox="0 0 320 180" aria-hidden="true" fill="none" stroke-linecap="round"><path d="M10 150 C80 140 120 120 160 100" stroke="#0F1113" stroke-width="2"/><path d="M160 100 C210 80 260 60 310 36 L310 96 C260 104 210 108 160 100Z" fill="#3D5A80" fill-opacity=".14"/><path d="M160 100 C210 88 260 76 310 64" stroke="#D2522B" stroke-width="2.5"/><path d="M160 20v150" stroke="#0F1113" stroke-opacity=".2"/></svg>',
  'band': '<svg viewBox="0 0 320 180" aria-hidden="true" fill="none" stroke-linecap="round"><path d="M20 90h280" stroke="#E3E1DA"/><path d="M20 90 C100 90 180 60 300 30 M20 90 C100 90 180 120 300 150" stroke="#3D5A80" stroke-dasharray="3 4"/><path d="M20 90 C100 90 180 88 300 84" stroke="#D2522B" stroke-width="2.5"/><circle cx="20" cy="90" r="4" fill="#0F1113"/></svg>',
  'ledger': '<svg viewBox="0 0 320 180" aria-hidden="true" fill="none"><g stroke="#0F1113" stroke-width="1.5">' + ''.join(f'<rect x="{30+i*27}" y="70" width="20" height="20" rx="4"/>' for i in range(10)) + '</g><rect x="30" y="70" width="20" height="20" rx="4" fill="#D2522B"/><rect x="57" y="70" width="20" height="20" rx="4" fill="#D2522B"/><path d="M30 120h47" stroke="#D2522B" stroke-width="2"/><path d="M30 120h263" stroke="#0F1113" stroke-opacity=".2"/></svg>',
}
cards = ''.join(f'''
    <article class="post-card{' is-lead' if p.get('lead') else ''}" data-reveal><a href="%BASE%blog/{p['slug']}/">
      <div class="post-card_art">{ART[p['art']]}</div>
      <div class="post-card_meta">{e(p['category'])} · <time datetime="{p['date']}">{p['date_label']}</time> · {p['read']}</div>
      <h2>{e(p['title'])}</h2>
      <p>{e(p['excerpt'])}</p>
    </a></article>''' for p in posts)
page('blog/index.html', 'blog', 'Field notes · Kestrel', 'Research and playbooks on forecasting, closing and board reporting, from the Kestrel finance team.',
     header('Field notes', 'What we learn from 400 finance teams.', 'Research, playbooks and product notes. Written by people who have closed a quarter.') +
     f'''
<section><div class="padding-global padding-section-medium"><div class="container-large"><div class="post-grid">{cards}
</div></div></div></section>''')

for p in posts:
    page(f"blog/{p['slug']}/index.html", 'blog', f"{p['title']} · Kestrel", p['excerpt'],
         f'''<header class="section_page-header">
  <div class="padding-global"><div class="container-large"><div class="page-header_layout">
    <div class="eyebrow-row text-style-eyebrow"><a href="%BASE%blog/" class="text-color-graphite" style="text-decoration:none">Field notes</a> / {e(p['category'])}</div>
    <h1>{e(p['title'])}</h1>
    <p class="text-size-large">{e(p['excerpt'])}</p>
  </div></div></div>
</header>
<article><div class="padding-global padding-section-medium"><div class="container-large"><div class="article_layout">
  <aside class="article_aside">
    <span>Written by</span><b>{e(p['author'])}</b><span>{e(p['author_role'])}</span>
    <span style="margin-top:12px">Published</span><b><time datetime="{p['date']}">{p['date_label']}</time></b>
    <span style="margin-top:12px">Reading time</span><b>{p['read']}</b>
  </aside>
  <div class="rich-text">{p['body']}</div>
</div></div></div></article>''')

# ---------- Changelog (collection list) ----------
entries = ''.join(f'''
  <article class="changelog_entry" data-reveal>
    <div class="changelog_date"><time>{c['date']}</time><br/><b>{c['version']}</b></div>
    <div class="changelog_body">
      <div style="margin-bottom:12px">{''.join(f'<span class="tag{" is-new" if t == "New" else ""}">{t}</span>' for t in c['tags'])}</div>
      <h2>{e(c['title'])}</h2>
      <p>{e(c['body'])}</p>
      <ul>{''.join(f'<li>{e(i)}</li>' for i in c['items'])}</ul>
    </div>
  </article>''' for c in changelog)
page('changelog/index.html', 'changelog', 'Changelog · Kestrel', 'Every Kestrel release, newest first.',
     header('Changelog', 'What shipped, and when.', 'We release every other Wednesday. Nothing changes in your forecast without a line here first.') +
     f'''
<section><div class="padding-global"><div class="container-large">{entries}
</div></div></section>''')
print('CMS pages rendered:', 2 + len(customers) + 1 + len(posts) + 1)

# ---------- Company pages: about, privacy, terms ----------
def prose(path, current, title, desc, eyebrow, h1, sub, aside, body, cta=True):
    page(path, current, title, desc, cta=cta, body=header(eyebrow, h1, sub) + f'''
<section><div class="padding-global padding-section-small"><div class="container-large">
  <div class="article_layout">
    <aside class="article_aside">{aside}</aside>
    <div class="rich-text">{body}</div>
  </div>
</div></div></section>''')

TEAM = [('MR', 'Maya Raines', 'Co-founder, CEO. Ran FP&A at two Series C companies.'), ('JO', 'João Oliveira', 'Co-founder, CTO. Built ledger systems for a payments company.'),
        ('NK', 'Nadia Kwon', 'Head of finance leads. Former controller, CPA.'), ('TS', 'Tiago Santos', 'Head of security. Runs the SOC 2 program.')]
team = ''.join(f'<li><span class="monogram" aria-hidden="true">{i}</span><span><b>{e(n)}</b>{e(r)}</span></li>' for i, n, r in TEAM)
prose('about/index.html', 'about', 'About · Kestrel', 'Kestrel is a revenue forecasting tool for B2B finance teams, built in Brooklyn and Lisbon.',
      'Company', 'Built by people who used to rebuild the forecast every Sunday.',
      'Kestrel started in 2023, when two of us were still the ones re-keying the board forecast the night before the meeting.',
      '<span>Founded</span><b>2023</b><span style="margin-top:12px">Offices</span><b>Brooklyn · Lisbon</b><span style="margin-top:12px">Team</span><b>34 people, 9 of them finance leads</b>',
      '''<h2>Why a range</h2><p>Every forecast we sent a board was a single number, and every one of them was wrong. The useful question was never the number. It was how wrong it could be, and why. Kestrel shows the forecast as a range and keeps the invoice behind every figure, so a director can ask either question and get an answer in the meeting.</p>
      <h2>How we work</h2><p>Read-only access, always. A finance lead, not a support queue, sets up every customer. We publish what we measure about ourselves, with the method in a footnote, and we change the number when it changes.</p>
      <h2>The team</h2><ul class="team-list" role="list">''' + team + '''</ul>
      <h2 id="contact">Contact</h2><p>Sales and demos: <a href="%BASE%demo/">book a demo</a>. Security questions: <a href="%BASE%security/">the security page</a>, or ask for the SOC 2 report on the demo form. Press: press@kestrel.example.</p>''')
prose('privacy/index.html', 'privacy', 'Privacy · Kestrel', 'How Kestrel handles personal data on this website and in the product.',
      'Legal', 'Privacy notice', 'Last updated 1 October 2026. A plain summary first, then the detail.',
      '<span>Controller</span><b>Kestrel Forecasting, Inc.</b><span style="margin-top:12px">Contact</span><b>privacy@kestrel.example</b>',
      '''<h2>The short version</h2><p>We collect what you type into our forms and basic, cookieless page analytics. We do not sell personal data or use it for advertising. Customer financial data is processed only to provide the service, under the DPA described on the <a href="%BASE%security/#dpa">security page</a>.</p>
      <h2>On this website</h2><p>The demo form collects your name, work email, company and the plan you're asking about. We use it to reply and to schedule the call, and delete it after 24 months without contact.</p>
      <h2>In the product</h2><p>Kestrel reads billing, CRM, bank, payroll and ledger data through read-only connections you approve. Personal data in that data (customer contacts, employee pay lines) is used only to build your forecast. Retention and deletion follow the schedule on the <a href="%BASE%security/#retention">security page</a>.</p>
      <h2>Your rights</h2><p>You can ask for a copy of your data, a correction or deletion at any time by writing to privacy@kestrel.example. We reply within 30 days.</p>''', cta=False)
prose('terms/index.html', 'terms', 'Terms · Kestrel', 'The terms that govern use of Kestrel.',
      'Legal', 'Terms of service', 'Last updated 1 October 2026. Order forms and the DPA take precedence where they differ.',
      '<span>Governing law</span><b>New York</b><span style="margin-top:12px">Contact</span><b>legal@kestrel.example</b>',
      '''<h2>The service</h2><p>Kestrel provides revenue forecasting software through read-only connections to systems you choose. Forecasts are estimates shown as ranges, not guarantees, and are not financial advice.</p>
      <h2>Your data</h2><p>You own your data. We process it only to provide the service, and you can export it as CSV, Parquet or PDF at any time. When you leave, we delete it on the schedule on the <a href="%BASE%security/#retention">security page</a>.</p>
      <h2>Plans and billing</h2><p>Plans are priced per company, as listed on the <a href="%BASE%pricing/">pricing page</a>. Monthly plans cancel with 30 days' notice and no fee; the first 30 days of any plan are cancellable in full.</p>
      <h2>Acceptable use</h2><p>Don't use Kestrel to process data you have no right to, to probe or load-test the service without written permission, or to resell access.</p>''', cta=False)
