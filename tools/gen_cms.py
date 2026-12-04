#!/usr/bin/env python3
"""Render the CMS-driven pages from cms/*.json (stand-ins for Webflow CMS collections).
Run: python3 tools/gen_cms.py   (npm run build runs it first)."""
import json, html, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
J = lambda n: json.loads((ROOT / 'cms' / n).read_text())
customers, posts, changelog = J('customers.json'), J('posts.json'), J('changelog.json')
ARROW = '<svg class="button_arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>'
e = html.escape

def page(path, current, title, desc, body):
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
<!-- @include cta -->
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
rows = ''.join(f'''
      <li class="case-row" data-reveal><a href="%BASE%customers/{c['slug']}/">
        <span class="case-row_logo">{c['logo']}</span>
        <span class="case-row_title">{e(c['headline'])}</span>
        <span class="case-row_meta">{e(c['industry'])}<br/>{e(c['size'])}</span>
        <span class="case-row_figure">{e(c['figure'])}<small>{e(c['figure_label'])}</small></span>
      </a></li>''' for c in customers)
page('customers/index.html', 'customers', 'Customers · Kestrel', 'How finance teams at Halyard, Plinth, Orrin Health and others close faster and forecast closer with Kestrel.',
     header('Customers', 'Finance teams who stopped defending the spreadsheet.', '400+ companies forecast with Kestrel, from seed-stage startups to two pre-IPO groups. Six of them, in their own numbers.') +
     f'''
<section class="section_case-list"><div class="padding-global padding-section-small"><div class="container-large">
  <ul class="cms-list" role="list">{rows}
  </ul>
</div></div></section>''')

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
    <div style="grid-column:9 / span 4" class="case-logo-lg">{c['logo']}</div>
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
      <blockquote>"{e(c['quote'])}"<br/><span class="text-size-small text-color-graphite" style="font-family:var(--font-body)">{e(c['person'])}, {e(c['role'])}, {e(c['name'])}</span></blockquote>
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
     header('Changelog', 'What shipped, and when.', 'We release every other Tuesday. Nothing changes in your forecast without a line here first.') +
     f'''
<section><div class="padding-global"><div class="container-large">{entries}
</div></div></section>''')
print('CMS pages rendered:', 2 + len(customers) + 1 + len(posts) + 1)
