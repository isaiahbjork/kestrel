# Kestrel: Webflow-style B2B SaaS landing page

**Live:** https://isaiahbjork.github.io/kestrel/ · **Repo:** https://github.com/isaiahbjork/kestrel

Kestrel is a revenue-forecasting product for CFOs ("Forecast revenue the way your board will read it."). This is its
marketing site, built the way a Webflow export is structured so it ports 1:1 into the Webflow Designer (see `WEBFLOW_PORT.md`).

## What's in it
- **14 page types / 22 pages:** Home, Product, Pricing, Security, Customers (CMS list: featured story with a page of its board
  pack, a footnoted figures band, segment filter chips, a small chart per story) + 6 customer stories (CMS template), Changelog (CMS),
  Field notes blog (CMS list) + 3 articles (CMS template), About (team as monograms), Privacy, Terms, Book a demo (validated form
  that turns away free-mail addresses and names the plan or report you came for), Sign in (SSO workspace screen), designed 404.
- **Hero:** a forecast workspace that flips through five scenarios on its own (Base, Hire 4 AEs in Q3, Lose top account,
  Price +6% at Q4 renewals, SMB churn +2 pts). Each beat types its prompt into the command bar, morphs the line and 90% range
  (monotone curves, so nothing overshoots), rolls the December number digit by digit, resizes the Jun → Dec bridge (ghost marks at
  the base value) and filters "the accounts behind this number" with GSAP Flip (Brightwater struck through when it is lost, AE-ramp
  rows when hiring); a lost renewal is drawn as a step down in September, not a curve. Two loops, then it rests on Base with Replay; pause button; hover pauses; any input stops it; swipe on phones.
  The command bar is real: plain words map to the closest scenario, anything else opens "try one of these". The first frame is
  static, pre-baked SVG, so LCP is the H1.
- **Board pack (hero, round 4):** beside the title, the 14-page board pack the workspace writes, drawn as real pages
  (cover, contents, summary, ARR forecast, variance, headcount, renewals and pricing, top accounts, retention, cash). The tour
  drives it: 1.5 s into each beat the top sheet lifts on its top edge to page 6, redrawn for that scenario, then to the page
  that explains it (Brightwater struck on Top accounts, four AEs on Headcount, Tidewell at risk on Renewals); between loops it
  riffles six pages back to the cover. Click, arrow keys, swipe or the page buttons turn it by hand and stop the tour. Its bottom
  edge tucks behind the workspace. Phones: one 2D fold per scenario; reduced motion: page 6, instant swaps. Own 5 KB chunk, idle-loaded.
- **The board-report art direction (round 4):** sans is the product speaking (hero, UI, buttons), the serif (Newsreader Display)
  is the report (every heading below the hero, statements, the letter, figures), mono is data and captions. Every section
  below the hero is a page with a running head (§ number, title, folio of 8), and the tempo changes page to page.
- **Cover:** after the logos, the statement on ink ("Your board doesn't need one number. It needs a range it can trust, and the
  invoice behind every figure.") with the contents of the page beside it (§ 01–07, dot leaders, folios, anchors).
- **Signature moment, "follow one invoice":** one timeline. Four sources connect read-only (skeleton rows until they do), the
  Brightwater invoice, deal and bank line travel into one matched row, the ledger fills (1,198 matched, 6 need a look), the matched
  rows narrow into the Jan–Jun bars, the actual line and the range replace last quarter's one-number spreadsheet line, payroll's
  capacity joins as a driver, the spreadsheet's single number stays as a ghost so you can see it sits outside the range, and the
  chart becomes page 6 of a 14-page board pack (paper edges stack under it, folio p.6 / 14) that ends as a shared file. From 1100px it is pinned for 200vh in four discrete
  chapters: scroll picks the chapter and a timed transition plays it, so no half-finished frame is ever left on screen; captions
  and the chapter rail change together, once each result is on screen, and the layout fits 1280×720 laptops. Under 1100px it is a
  story card on a timer with a segmented progress bar, tap / swipe / hold, Replay after two loops (caption beside it on tablets).
- **§ 02 Key figures:** three very large serif numerals with their footnotes. **§ 03 the letter:** Halyard's CFO quote set as a
  letter with a hanging quote mark and a signature line, the results beside it as "Exhibit A".
- **Customer-story switcher:** three cards in normal flow; only `flex-grow` springs, so the open card squeezes its neighbours and
  settles with one soft overshoot. Nothing is absolutely positioned, so no card ever slides behind or over another. The quote keeps its
  open width while a card squeezes (clipped, never reflowed). Autoplays with a progress line when side by side (pauses on hover/focus,
  stops on any input); a height accordion on phones, with no autoplay.
- **What's inside:** six product crops drawn in SVG (scenario prompt that types and re-forecasts, cohort heatmap, invoice-to-bank matching,
  board-pack figure tracing to its source row, variance alert, audit trail). Each plays once as it scrolls in, rests on its finished
  frame and replays on hover.
- **Integrations:** a connections register: twelve hairline cells, each with what is read or sent, its scope string and its sync
  cadence, filtered by All / Reads / Sends / Access without moving the page below.
- **Pricing:** on Home, a term sheet: three prices as large serif numerals in one row, the seats at Halyard as a margin note,
  the three first-call questions as open notes; the full hairline table (shared partial
  `partials/plans.html`), Monthly / Annually switch with rolling prices and the full FAQ live on /pricing/.
- **Security:** one serif paragraph ("Kestrel can read invoices¹, balances², deals³ and payroll totals⁴. It cannot send an
  invoice, move money, edit a deal or see anyone's pay.") whose footnotes are the exact read-only scopes; the four things it
  cannot do are struck through in rust as the paragraph scrolls in. Four proof points as notes.
- **Logo strip:** six invented customers, each with its own geometric monogram and letterforms (the same marks on /customers/),
  on one static row that closes on a hairline opening into a range.
- Also: proof figures (metrics, prices, before/after) set in a serif figure face, figure captions (Fig. 1–3), small four-quarter
  charts in the inactive quote cards, footnoted metrics, nav that shrinks into a pill (its "Book a demo" stays ink, so the first screen has one
  rust CTA), a mobile menu that locks the page and dims what's behind it, an og:image, 2% paper grain.
- **The fan:** the forecast range (a point opening into a band, rust forecast line) is the one recurring device: section
  markers, the logo-strip rule, the closing CTA, beside the footer logo and in the og:image. "What's inside" keeps its dash.
- **Brand system:** paper #F7F6F2 / ink #0F1113 / graphite / rule, rust #D2522B only on CTAs and chart lines (CTA fill darkened to
  #C04A25 so white text passes AA), slate #3D5A80 for the range. Inter Tight + Inter + JetBrains Mono for words and data labels; every display figure (hero number, stats, prices, proof) in
  Newsreader. One rust primary button everywhere. Text outside the product drawings is 12px or larger.
  Custom 24px icon set, 1.5px stroke.

## Quality
| Lighthouse (live, GitHub Pages, 2026-12-05, round 4) | Perf | A11y | Best practices | SEO |
|---|---|---|---|---|
| Home, mobile (Moto G / slow 4G) | 96–100 | 100 | 100 | 100 |
| Customers, mobile | 100 | 100 | 100 | 100 |

Final live build (round 4c), three home-mobile runs: 96 (LCP 1.7 s, TBT 220 ms), 100 (LCP 1.4 s, TBT 20 ms), 96 (LCP 2.3 s,
TBT 60 ms), CLS 0–0.001, measured with several other builds running on the machine. The LCP element is the H1.
JS: 51 KB gzip shared (GSAP + ScrollTrigger + Lenis) + 8 KB hero, the board pack 5 KB loaded on idle, Flip 9 KB loaded after first paint, and the below-the-fold chunk
(story, quotes, register, feature scenes, security) 11 KB gzip loaded on idle. CSS is inlined. Fonts: 6 WOFF2 files (the display serif is one static 22 KB cut plus an italic, not preloaded), only the
heading face preloaded, metric-matched fallbacks.

Accessibility: landmarks, skip link, visible rust focus rings, keyboard paths for the chart, the scenario tab list (arrow keys), the
command bar, quote switcher (arrow keys), billing switch and menu, `aria-live` for scenario/price/quote changes, AA contrast. The nav
offset lives on anchor targets (`scroll-margin-top`), not `scroll-padding` on the root, so tabbing through the header or opening the
menu never moves the page. `prefers-reduced-motion`: no Lenis, no pin, scrub or tour; the story is shown finished; no marquee or
autoplay; feature scenes shown on their finished frame. Animation pauses when the tab is hidden.

## Run it
```bash
npm install
npm run dev        # http://localhost:5173/kestrel/
npm run build      # renders CMS pages from cms/*.json, then builds to dist/
npm run preview
tools/deploy.sh    # build + push dist/ to the gh-pages branch
```
Tooling in `tools/`: `gen_cms.py` (CMS collections → pages), `bake_chart.mjs` (bakes the hero chart's first frame into HTML),
`shoot.mjs` / `tour.mjs` / `sections.mjs` (Playwright screenshots), `record.mjs` (demo video), `capture_src.mjs` + `compose.mjs` (cover and shots),
`lh.sh` (Lighthouse).

## Structure
```
index.html, product/, pricing/, demo/, 404.html   hand-built pages
customers/, blog/, changelog/                     rendered from cms/*.json by tools/gen_cms.py
partials/   nav, footer, head, cta, plans (Webflow Symbols; injected at build by a small Vite plugin)
src/        styles.css (Client-First classes), main.js (site-wide), home.js, home-lower.js, pricing.js, demo.js
public/     fonts, favicon, grain tile
```

Deliverables in this folder: `cover.png`, `shot-1..4.png`, `demo.mp4` (84 s), `upwork.md`. Credits in `CREDITS.md`.
