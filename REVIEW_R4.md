# Fable review, round 4 (2026-12-05)

REVIEW R4 · Kestrel · Fable, 2026-12-05

Seen live at 1440×900, 1280×720, 768 and 390×844: whole home page, five scenarios and command bar, story, quotes, /pricing/, /customers/, a customer story, /product/, reduced motion. No console errors, no horizontal overflow. Nothing in the site folder was changed, deployed or committed.

## 1. Score: 7.5 / 10

Hero demo, copy and cross-page numbers are category-leader level (about 8.5). Below the hero it is one voice at one volume: tight Inter Tight headlines, "eyebrow + H2 left, object right" five times, then about 4,000 px of hairline rows (register, plan lines, FAQ, scope table). The statement band is half empty, and the story's board-pack payoff is 26 px thumbnails.

## 2. Fix list to 8.5

### (1) Hero board pack, +0.35
Files: `index.html` `.hero_top`, `src/home.js`, `src/styles.css`.

- **Place:** from 1100 px the pack takes the right column of `.hero_top` (330 px). `.hero_sub` and `.button-group` move under the H1 as one row (sub max 46ch). The pack is an A4-landscape sheet, 330×233, with three stacked edges and its bottom 14 px tucked behind `.hero_panel`, so paper comes out of the workspace. `.hero_panel` markup and logic stay untouched.
- **Hold the fold:** H1 max 72 px, 24 px less top padding, chart 16 px shorter. Panel bottom stays at 893 px or less at 1440×900.
- **Pages** (inline SVG, serif titles, mono foot "Board pack · Q3 FY26 · p.6 / 14"): Cover, Contents, p.2 Summary, p.6 ARR forecast, p.7 Variance, p.8 Headcount and capacity, p.9 Renewals and pricing, p.10 Top accounts, p.11 Retention by cohort, p.12 Cash.
- **Trigger:** `select()` (`home.js:238`) dispatches `kestrel:scenario`.
- **Timing in each 4 s beat:**
  - At +1.5 s the top sheet flips (top-hinged rotateX, 520 ms) to p.6, redrawn with that scenario's line, range and December number, stamped "rev · Lose top account".
  - At +2.7 s it flips to the page that explains the scenario: Base p.2, Hire p.8, Lose p.10 with Brightwater struck, Price p.9, SMB churn p.11.
  - Between loops a 900 ms riffle through six pages (the "filtering through") ends on the Cover.
  - After two loops it rests on the Cover.
- **Input:** a scenario click flips straight to its p.6. Click or arrow keys on the pack turn pages and stop the tour.
- **Phones:** under the Fig. 1 caption, one full-width sheet, one 2D flip per scenario change while in view, swipe to turn, no riffle. At 768–1099 px it sits 260 px wide beside the sub.
- **Reduced motion:** no flip or riffle; p.6 of the selected scenario, instant swap, previous/next buttons.
- **Budget:**
  - 6 KB gzip total, no image, no new font request.
  - SVG text only, so the H1 stays LCP.
  - Transform and opacity on two layers, `will-change` only during a flip, fixed aspect-ratio box with `contain: layout paint` (CLS 0).
  - First flip 2.5 s or more after load, from `requestIdleCallback`; paused out of view.
  - Gate: three Lighthouse mobile runs at 99+.

### (2) One type rule and page furniture, +0.35
Files: `src/styles.css`, `public/fonts/`.

- **Rule:** sans is the product speaking (hero H1, UI, buttons). Serif is the report: every H2 below the hero, `.statement`, `.testimonial_quote blockquote`, `.story_cap-text`, `#cta-heading`, all figures. Mono is data and captions only.
- **Face:** Newsreader (OFL), already loaded. Add two static cuts made with fonttools (opsz 72, wght 500, roman and italic, Latin subset, about 20 KB each, not preloaded). Keep the 400 cut for figures under 28 px.
- **H2:** clamp(36px, 4.6vw, 66px), line-height 1.04, −0.02em, proportional lining figures (tabular only in tables), one italic word per headline (range, touch).
- **Page head:** below the hero `.eyebrow-row` becomes `.page-head`: 2 px ink rule over a hairline, mono 12 px, "§ 03 Finance teams" left, "Kestrel · Revenue forecasting" centre, folio "3 / 8" right.
- **Page foot:** `.page-foot` holds Fig. captions, footnotes and a source line.
- **Margins:** from 1100 px a 2-of-12 margin column carries a 64 px serif section numeral and margin notes; content sits on 10 of 12.
- **Cards and marks:** rounded cards only for product drawings. Fan mark in hero and CTA only.

### (3) Tempo, section by section, +0.3
File: `index.html`.

| Section | Becomes | New treatment |
|---|---|---|
| `.section_statement` | Cover | Serif 96 px left; the empty right half becomes Contents (§ 01–07, dot leaders, folios, anchors). |
| `.section_story` | § 01 | Mechanics untouched; captions serif, clamp(32px, 3.4vw, 48px). |
| `.section_metrics` | § 02 Key figures | Full-bleed, numerals clamp(96px, 12vw, 176px), footnotes in the page foot. |
| `.section_testimonial` | § 03 | Lead quote as a letter: serif 44–52 px over 9 columns, hanging quote mark, signature line. `.proof-card` becomes "Exhibit A" in the margin. Switcher unchanged. |
| `.section_features` | § 04 | Unchanged apart from the serif H2 and "Fig. 4.1–4.6" captions. |
| `.section_integrations` | Appendix A | The page's only table; its three stats become one sentence under the H2. |
| `.section_pricing` | § 05 term sheet | Three prices as 96 px serif numerals in one row, one line each. "Seats at Halyard" becomes a margin sentence. The three questions become open notes in three columns, no accordion. |
| `.section_security` | § 06 | The scope table becomes one serif paragraph at 36–44 px, with scope strings as mono footnotes and the four proof points as notes. |

The security paragraph reads: "Kestrel can read invoices¹, balances², deals³ and payroll totals⁴. It cannot send an invoice, move money, edit a deal or see anyone's pay."

After the story the sequence is: numerals, letter, plates, one table, numerals, prose, CTA.

### (4) Story payoff, +0.1
`src/home-lower.js` chapter 4: replace `.film` with the hero pack component (Cover, p.6, shared). Raise `.lg_row` and `.match_slot` to 13.5 px.

### (5) Laptop fold, +0.05
At 1280×720 the H1 wraps to three lines and only 147 px of the chart is above the fold. Set `.hero_heading { font-size: clamp(44px, min(5.6vw, 9.6vh), 76px) }`; it must be two lines at 1280×720 and 1366×768.

## 3. Bugs

- **1440×900, story chapter 4:** `.story_foot` jumps 32 px down (725 → 757) when the share card appears.
- **1440, story 01 → 02:** the flying BANK chip covers the CRM values ($384k, $40k) for about half a second.
- **1440, story chapters 3–4:** the ghosted "Spreadsheet $4.95M · range…" label is about 2:1 on paper (estimated from the screenshot).
- **1280×720, story chapter 4:** the 14-page strip is hidden; the payoff is a filename.
- **1440, home pricing:** three right edges that never meet (seats ledger starts x=949, plan lines end 988, "See pricing" block starts 1060).
- **/pricing/, 1440:** "Talk to sales" sits 2 px lower than the other two buttons.
- **390:** closed quote cards keep an empty band of about 60 px.
- **Hero tour:** the progress line starts under the next tab 0.5–0.7 s before it is selected.
- **All pages:** footer column titles are `<h2>`.

Screenshots and scripts (6.5 MB) are in `/private/tmp/claude-501/-Users-zay-factory/cdf1643a-54e1-433d-a7bf-0b0f17629340/scratchpad/r4-kestrel/fable/`.
---

# Independent Opus judge, round 4 (2026-12-05, after the build)

Given only the live URL, 31 screenshots (1440 and 390) and the category. **Score: 7.5 / 10.**

Its view: the hero demo, CFO-grade copy (footnoted metrics, real scope names, per-company pricing) and consistency are
category-leading; it held back for mixed headline faces (sans hero H1, serif below), a busy hero with a small board pack,
mobile layout bugs on /pricing/ and /customers/, claims that disagreed between home and /pricing/, and a thin /customers/.

Fixed after the judge (same day):
- Bugs: p.2 Summary text over its footer (page rebuilt as a 3-figure row); pager folio now changes as the new page is
  uncovered; home §03 letter and §05 head were 8/12 wide on phones; /pricing/ FAQ heading squeezed to ~150px on phones;
  /customers/ rows on phones (logo above, metric on one line).
- Claims made consistent: auditor seats free from Growth up; Growth "reported side by side", Scale "consolidation";
  EU residency per entity on Scale; first forecast "median 47 minutes" everywhere.
- Signature: the italic name over a rule became the Halyard mark over a rule (no fake handwriting).
- Open quote card: the quote set in the serif to the card's width (no empty right half).
- Paper grain moved under the content: cards, tables and the hero panel are now solid.
- Board pack: 8px tuck (its folio always visible), small page type enlarged ~10%.
- Footer "Security" now goes to home § 07; closing banner on every page has the italic "three"; command-bar hint
  says "Closest of 5 saved scenarios".

Not taken, on purpose (they contradict what the user approved): removing the board pack from the hero, toning down the
report furniture (§ heads, folios, contents), setting the hero H1 in the serif. Not done: a /customers/ rebuild (the user
praised that page) and a standalone /security/ page. No second judge was run.

Lighthouse, live, mobile (machine load average 22-38 throughout): final deploy 100 / 99 / 97 (LCP 1.2-2.2 s, TBT 30-110 ms,
CLS 0); earlier deploys today 99, 85, 99, 93, 99, 99, 97, 99. Desktop 100 (CLS 0.002). /pricing/ mobile 100. A11y, BP, SEO 100.
