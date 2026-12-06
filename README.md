# Kestrel

The marketing site for a revenue-forecasting product for B2B finance teams ("Forecast revenue the way your board will read it"). Everything below the hero is art-directed as the board report the product produces. The site has 14 page types and 22 pages, and it is structured like a Webflow export so it ports 1:1 into the Designer.

![The hero forecast flipping through scenarios while the board pack turns its pages, then the pinned "follow one invoice" story](docs/scroll.gif)

**Case study (68 s)** · click the frame to play

[![Kestrel case study video, 68 seconds](docs/case-study-poster.jpg)](https://isaiahbjork.github.io/kestrel/case-study.mp4)

**Live site:** https://isaiahbjork.github.io/kestrel/

## What's inside

- **The board pack, flipping through.** Beside the title sits the 14-page board pack the product writes, drawn as real pages: cover, contents, ARR forecast, variance, headcount, renewals, top accounts and cash. The hero tour drives it. In each beat the top sheet lifts to page 6, redrawn for that scenario, and then turns to the page that explains it. Clicking, swiping, the arrow keys or the page buttons turn it by hand.
- **Clicking through the scenarios.** The hero is a live forecast that flips through five what-ifs on its own: Base, Hire 4 AEs in Q3, Lose top account, Price +6% at Q4 renewals and SMB churn +2 pts. Each beat types its prompt, morphs the line and the 90% range with monotone curves, rolls the December number digit by digit, resizes the Jun → Dec bridge and filters the accounts behind the number with GSAP Flip. The command bar is real: plain words map to the closest scenario.
- **Follow one invoice.** Four sources connect read-only. One invoice, deal and bank line travel into a matched row, the ledger fills, and the matched rows become the forecast range, which ends as page 6 of the board pack. From 1100 px it is pinned in four discrete chapters, so a half-finished frame is never left on screen. Below that it becomes a story card on a timer.
- **The forecast numbers.** Key figures are set as large serif numerals with their footnotes, and a CFO's letter carries its results as "Exhibit A".
- **Finance teams, in their words.** A customer-story switcher where only `flex-grow` springs: the open card squeezes its neighbours and settles with one soft overshoot.
- **Animated product scenes.** Six product scenes drawn in SVG (scenario prompt, cohort heatmap, invoice-to-bank matching, a figure traced to its source row, a variance alert, an audit trail). Each plays once as it scrolls in, rests on its final frame and replays on hover.
- **Pricing and customers.** A term sheet on the home page and a full pricing page with a Monthly / Annually switch. Customers is a filterable CMS list of stories, each with a page of its board pack and a small chart.

## Screens

| Desktop | |
|---|---|
| ![Hero](docs/screens/desktop-1.jpg) | ![Follow one invoice](docs/screens/desktop-2.jpg) |
| ![What's inside](docs/screens/desktop-3.jpg) | ![Pricing](docs/screens/desktop-4.jpg) |

| Mobile | | | |
|---|---|---|---|
| ![Hero](docs/screens/mobile-1.jpg) | ![Story](docs/screens/mobile-2.jpg) | ![Pricing](docs/screens/mobile-3.jpg) | ![Customers](docs/screens/mobile-4.jpg) |

## Stack

Vite 8 (multi-page), vanilla JavaScript, GSAP 3 (ScrollTrigger, Flip, SplitText) and Lenis. The product drawings are hand-built SVG and HTML, and the CMS pages are rendered from JSON by a Python script.

## How it's built

- **LCP is the H1.** `tools/bake_chart.mjs` bakes the hero chart's computed SVG paths into `index.html`, so the first frame (and the no-JS view) is the full chart with no layout work.
- **Split by when it's needed.** 51 KB gzip of shared JS (GSAP, ScrollTrigger, Lenis) plus 8 KB for the hero. The board pack (5 KB) and the below-the-fold chunk (story, quotes, register, scenes, security: 11 KB) load on idle, and Flip (9 KB) loads after first paint. CSS is inlined. Six WOFF2 files are self-hosted, only the heading face is preloaded, and the fallbacks are metric-matched.
- **CMS-shaped content.** `tools/gen_cms.py` renders the customers, blog and changelog pages from `cms/*.json`, the way Webflow Collection Lists and template pages would. The nav, footer, CTA and plans are partials injected at build (Webflow Symbols). [docs/webflow-port.md](docs/webflow-port.md) maps every class, collection and interaction (native IX or custom code).
- **Discrete chapters, not scrub.** The pinned story picks a chapter from scroll position and plays a timed transition. Captions and the chapter rail change together, and the layout fits 1280 × 720 laptops.
- **Keyboard and motion.** There are keyboard paths for the chart, the scenario tab list, the command bar, the quote switcher and the billing switch, with `aria-live` for scenario, price and quote changes. The nav offset lives on anchor targets (`scroll-margin-top`), so tabbing through the header never moves the page. Reduced motion turns off Lenis, the pin and the tour, and shows every scene finished. Animation pauses in hidden tabs.

## Performance

Lighthouse 12.8, mobile, on the live home page (measured 2026-12-06, median of three runs):

| Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|
| 100 | 100 | 100 | 100 | 1.5 s | 20 ms | 0.001 |

## Run locally

```bash
npm ci
npm run dev       # http://localhost:5173/kestrel/
npm run build     # renders the CMS pages from cms/*.json, then builds dist/
```

`tools/deploy.sh` publishes the build to `gh-pages`.

## Credits

There are no photos: every icon, logo, illustration, chart and dashboard is original SVG or HTML. Inter Tight, Inter, Newsreader and JetBrains Mono are SIL OFL, self-hosted through Fontsource. See [CREDITS.md](CREDITS.md).

Designed and built by [Isaiah Bjorklund](https://isaiahbjork.com).
