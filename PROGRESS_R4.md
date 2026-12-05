# Kestrel round 4 progress (agent r4-kestrel, 2026-12-05)

Spec: FEEDBACK_ROUND4.md (Kestrel) + REVIEW_R4.md (Fable, 7.5/10; do not run Fable again).
Keep: follow one invoice, forecast numbers, scenario click-through, finance-team quotes, What's inside (animated),
pricing page, customer page, hero demo. Board pack + "board report" art direction approved by the user.

Scratch: /private/tmp/claude-501/-Users-zay-factory/cdf1643a-54e1-433d-a7bf-0b0f17629340/scratchpad/r4-kestrel

## Done
- Fable review saved (REVIEW_R4.md, 7.5)
- Restart (2nd agent): kept the first agent's pack CSS + cover markup as a base; display serif cut to a static
  wght-460 instance (22 KB, was 44 KB variable)

## Build order (Fable list, top down)
1. hero board pack (src/pack.js + scenarios.js, driven by the hero beat timeline)
2. serif report type rule + page-head / page-foot furniture
3. tempo: cover+contents, key figures, letter, Fig. captions, appendix, term sheet, security prose
4. story ch.4 payoff (pack edges, no film strip), 13.5px ledger/match text
5. laptop fold (H1 clamp with vh)
6. bugs list
Then: deploy, verify live, Lighthouse x3, one Opus judge, cover/shots, README/upwork.md, cleanup.

## Built (11:10)
- 1 hero board pack: src/pack.js (4.9 KB gz, idle-loaded), 10 sheets (cover, contents, p.2, 6-12), turns driven by
  the hero beat timeline (p.6 at +1.5 s, explainer at +2.7 s, riffle to cover between loops, rests on cover);
  click/arrows/swipe/buttons stop the tour; phones: one 2D fold per scenario; reduced motion: p.6, instant
- 2+3 serif report type rule, .page-head running heads (§, title, folio /8), cover+contents, key figures,
  letter + Exhibit A, Fig. 4.x captions, integrations sentence + margin note, term sheet, security prose with
  footnotes and strike-in; CTA serif
- 4 story ch.4: chart card becomes the top sheet of a pack (paper edges), film strip removed, 13.5px rows
- 5 fold: H1 clamp(44px, min(5.2vw, 9vh), 72px); 1440x900 panel bottom 892
- 6 bugs: foot jump (min-height reserve), BANK chip path, ghost label contrast, /pricing/ button, 390 quote band,
  tour progress line, footer h2 -> p
- deployed once (11:10)

## After the judge (Opus, 7.5)
- fixed its bugs and claim mismatches (see REVIEW_R4.md), redeployed, Lighthouse x3 + desktop, cover/shots/demo.mp4
  re-rendered, README/upwork.md updated, main pushed ("Update site"), node_modules/dist/lh deleted

## Done. Not done: /security/ page, /customers/ rebuild, 2nd judge (none run)
