# Porting Kestrel into Webflow

The markup is already Webflow-shaped: every page section is its own `section_*` block with `padding-global > container-large`,
classes follow Client-First (`section_hero`, `heading-style-h1`, `text-size-large`, `padding-section-large`, `button is-ghost`), and there
are no framework components. Rebuild it in the Designer in this order.

## 1. Project setup
1. **Fonts:** Site settings > Fonts > upload `public/fonts/*.woff2` (Inter Tight variable, Inter 400, JetBrains Mono 400).
2. **Variables** (Style panel > Variables): paper `#F7F6F2`, paper-2 `#EFEDE6`, ink `#0F1113`, graphite `#5A5F66`, rule `#E3E1DA`,
   rust `#D2522B`, rust-fill `#C04A25` (CTA background; white text passes AA), rust-text `#B8401C`, slate `#3D5A80`, ok `#2F7D5B`.
   Spacing tokens 4/8/12/16/24/32/48/64/96/128.
3. **Body:** paper background, Inter 17/1.6. Add the grain as a fixed `body::before` in the global custom CSS (copy from `src/styles.css`).
4. **Global CSS embed** (Site settings > Custom code > Head, inside `<style>`): the few things the Designer can't express:
   `text-wrap: balance`, `font-variant-numeric: tabular-nums`, the footer wordmark stroke trick, `:focus-visible` rings,
   and the `@media (prefers-reduced-motion: reduce)` block.

## 2. Symbols (components)
| Partial | Webflow Component | Notes |
|---|---|---|
| `partials/nav.html` | **Navbar** (custom div build, not the native Navbar) | `navbar_component.is-pill` toggled by script; mobile menu = `navbar_menu.is-open` |
| `partials/footer.html` | **Footer** | Outlined wordmark is an inline SVG Embed |
| `partials/cta.html` | **Final CTA** | Component property: heading text |

## 3. CMS collections (`cms/*.json` are the seed data, import as CSV)
**Customers** (template page `/customers/[slug]`)
| Field | Type |
|---|---|
| Name | Plain text (Name) |
| Slug | Slug |
| Logo | Code embed / SVG asset (upload as SVG image in production) |
| Industry, Size, HQ, Plan, Customer since | Plain text |
| Headline | Plain text |
| Hero figure + figure label | Plain text (shown in the list row) |
| Quote, Person, Role | Plain text |
| Stat 1–3 value + label | Plain text ×6 (stat row) |
| Before Kestrel, What changed, Result | Rich text |
| Featured | Switch (orders the list) |

**Field notes / Posts** (template `/blog/[slug]`): Title, Slug, Excerpt, Category (Option: Field notes / Product / Playbook),
Published date (Date), Reading time, Author (Reference > Authors: name, role), Cover art (Image; SVG), Lead (Switch: spans 8 columns),
Body (Rich text; figures, blockquotes and tables use the `.rich-text` styles).

**Changelog** (list only, no template): Date (Date), Version, Title, Tags (Multi-reference > Tags: New / Improved / Fixed),
Summary (Plain text), Items (Rich text list).

## 4. Interactions: native vs custom code
| Moment | How to build it in Webflow |
|---|---|
| Nav shrinks into a pill | **Native IX**: page scroll trigger, at 40px add combo class `is-pill` (or *Scroll into view* on a 1px sentinel) |
| Reveal on enter (`data-reveal`) | **Native IX**: *Scroll into view* > move 16px + fade, 0.8s ease-out, once |
| Logo marquee, pause on hover | **Native**: CSS keyframes in the global embed; hover pause via `:hover` |
| FAQ accordion | **Native**: `<details>` in an Embed, or Webflow's Dropdown element |
| Sticky mobile demo bar | **Native IX**: show after hero leaves the viewport, hide while pricing or the final CTA is in view |
| Spot illustrations draw on enter | **GSAP custom code** (`src/main.js`, "draw on enter"). Native IX can't animate stroke-dashoffset per path |
| Hero forecast chart (crosshair, tooltips, scenario morph, keyboard) | **GSAP custom code**: `src/home.js` as an Embed before `</body>` on Home |
| Pinned dashboard story (300vh, 4 steps, SplitText) | **GSAP custom code**: `src/home-lower.js` (ScrollTrigger pin + scrub, SplitText lines). Webflow's native GSAP-powered IX can do a pin, but not the per-step counters and row ticks |
| Customer-story switcher | GSAP custom code (`initQuotes`): tweens `flex-grow` on the three cards; the active class swaps colours with a CSS transition |
| Metrics settle into focus | GSAP custom code (`initMetrics`); could be native IX (opacity + blur + move) |
| Integration beams | GSAP custom code (`initBeams`): paths are measured from the source pills and the hub, then dash offsets animate. The pills are a normal Webflow list |
| What's inside scenes | GSAP custom code (`SCENES` + `initFeatures`); the SVGs live in Embeds |
| Security scopes table | GSAP custom code (`initSecurity`) |
| Pricing switch | Custom code (`src/pricing.js`); plans are one Symbol (`partials/plans.html`) |
| Pricing monthly/annual toggle | Small custom script (`src/pricing.js`); prices live in `data-monthly` / `data-annual` attributes |
| Lenis smooth scroll | Custom code, site-wide (`src/main.js`); disabled for reduced motion |
| Book-a-demo form | **Native Form block**; keep the inline-validation script (`src/demo.js`) and remove its `preventDefault` success stub |

**Loading GSAP the Webflow way:** Site settings > GSAP (built-in since the acquisition, includes ScrollTrigger and SplitText),
so the scripts above drop their `import` lines and use the globals `gsap`, `ScrollTrigger`, `SplitText`. Add Lenis from
a CDN script tag in the site footer.

## 5. The story dashboard
The story dashboard is plain HTML/SVG inside `browser_scale` and is scaled to its column by script (design size 760×470 desktop,
520×540 mobile). Build it as one **Embed** per breakpoint or as divs with the same classes; keep it out of the CMS.
