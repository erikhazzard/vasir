# Adversarial Explainer & Visual Essay Critique

Read this reference when asked to adversarially critique, grade, or review an existing interactive article, visual essay, explorable explanation, or explainer spec before publishing. For purely quantitative chart/dashboard audits, use [Data visualization](data-visualization.md) Pass 7 & Audit Mode; for a **hybrid data-driven visual essay**, use this scorecard and embed `data-visualization.md`'s Pass 7 truth proof and replacement headline inside Top Findings and Dimension 8.

**Contents:** 1. Hard Constraints & Grading Conventions · 2. Read Source AND Render · 3. The 12-Dimension Scorecard · 4. Conditional Checks (When Present) · 5. Slop Repair Diagnostic · 6. Output Format

---

## 1. Hard Constraints & Grading Conventions

**Hard constraints (tool authority & evidence discipline):**
1. **Read-only posture — critique, do not rewrite the artifact in place.** Never edit files or regenerate the full article/codebase unless asked to implement fixes afterward. Quote short passages, CSS values, code lines, or rendered measurements as evidence. When the user explicitly asks for **concrete fixes or a redesign plan** (or when a headline/spec claim outruns the evidence), supply concrete replacement architecture, controls, equations, or a truthful replacement headline—without rewriting the whole artifact inline.
2. **Evidence beats vibes.** Every finding must cite a concrete artifact element — a quoted sentence, a CSS rule, a figure ID, a control option, a color token, or a measured pixel size. Never write *"it feels generic"*.
3. **Steelman first.** Open with one honest paragraph stating what the piece genuinely does well and why, citing specific elements. Cheap dismissal is easy; separating what works from what fails takes precision.

**Grading conventions:**
- **Grade strictly (`S` through `F`).** `S` means genuinely exceptional, not *"no complaints"*. `C` is passable-but-flawed. `D`/`F` means broken, misleading, or slop-ridden.
- **Be blunt and specific.** If a page looks like a dashboard, name the exact elements that make it one and what article pattern should replace them. If prose is AI slop, quote the line, name the machinery, and state the missing actor/mechanism/boundary.

---

## 2. Read Source AND Render

Inspect **both** the source (`index.html`, JS/CSS, local data files, or draft spec) **and** the rendered output whenever a headless browser is available:

- **Widths:** Inspect at desktop (`~1100–1440px`) and mobile (`~360–390px`), verifying zero horizontal page overflow and `≥13px` rendered text everywhere (with `≥11–12px` bounded exception only for tight mobile diagram link tags).
- **Color scheme:** If the page declares `prefers-color-scheme: dark` (or a dark theme toggle), inspect both light and dark renders — check Canvas/WebGL/SVG colors and ramps that start near white.
- **Console & offline purity:** Open with DevTools console logging enabled; flag any uncaught exception, failed local fetch, or external CDN/font/API network request.
- **Time-lapse for running figures:** For continuous or looping simulations, capture again after **~2s, ~10s, and ~30s** — a frozen simulation or broken reset looks fine in frame 1.
- **Honest disclosure:** If auditing a written spec or working without a browser, say so at the top and mark live-render checks (`5` measured text, `8` visual checks, `9` touch checks, `10` live-browser runtime checks) as **Not checked**—while **still grading source-visible defects** in those dimensions (such as CDN URLs, unseeded `Math.random`, or color-only specs in Dimension 10).

---

## 3. The 12-Dimension Scorecard

Grade each dimension `S` through `F`, citing concrete evidence for every row.

| # | Dimension | What to check |
|---|---|---|
| 1 | **Article, Not Dashboard** | No KPI cards, metric grids, status pills, pulsing `LIVE` badges, card-heavy boxed layouts, or generic colored "Insight/Tip" callouts. Information flows as prose + embedded figures inside an argument, not isolated widgets or an unexplained multi-slider sandbox above Section 1. |
| 2 | **Prose Quality (Anti-Slop)** | No em dashes used for drama, no false elevation (*"more than just"*), no reflex negation pivots (*"not X; it is Y"* unless correcting a real misconception), no grand openers, no triadic adjective stacks, no hollow hype verbs (*unlock, elevate, unleash*), no meta signposting (*"In this article we will explore"*), no aphoristic mirror sentences, no takeaway maxims, no recap endings, no prompt/stack leakage (*"Built offline with D3"*). |
| 3 | **Dead Compliance** | Clean prose can still be dead. Flag sentences that are correct yet lifeless, paragraphs that are clear yet unsurprising, examples that prove claims too neatly, or memo-style rhythm where no thought discovers anything. Repair calls for pressure (a sharp concrete countercase, edge failure, or real boundary), not ornament. |
| 4 | **Anti-Slop & Subject-Native Visuals** | Passes the **topic-swap test**: if you swapped the subject and kept the styling, would anything need to change? Rejects both generic blue/purple SaaS clichés (Inter/Roboto default, glowing shadows, gradient hero banners, emoji headers) AND the second-order oatmeal + serif + `//` eyebrow cliché. Visual metaphor, ground, palette, and custom glyphs/sprites belong to this subject's world. |
| 5 | **Typography & Layout** | No readable primary/axis/legend/readout text under **13px as rendered** at mobile width (`360–390px`, `≥11–12px` tight floor only for compact mobile diagram link tags; no fixed `viewBox` shrunk to 5px labels); zero horizontal page scroll. Comfortable body reading size (`18–20px`), line height (`1.5–1.6`), measure (`60–75ch`), clear heading hierarchy, and an above-the-fold first-viewport visual hook at `1440×900`. |
| 6 | **Information Hierarchy** | Three levels are distinguishable at a glance: primary (key insight & argument), secondary (context, definitions, figure captions), tertiary (proofs, methodology, edge cases, margin/source notes). Whitespace and type weight create structure, not card borders. |
| 7 | **Narrative Progression** | Dependency-ordered progression (concrete case → visible mechanism → abstraction → application → limitation) rather than a flat topic dump. Prose drives understanding; figures serve the argument; sections do not repeat one another. |
| 8 | **Figure Pedagogy & Honest Figures** | **Honest computation:** a figure named after a method actually runs it (or discloses the exact reduction/cartoon in the caption); results are computed, never faked from a target formula; models/estimates are labelled as models; compared views share one scale and can actually diverge on the chosen data. **Opening state:** every figure teaches before touch, opens with its own distinct default (not repeating the figure above it or saying *"Click to start"*), exaggerates input defaults enough to see the phenomenon, moves slowly enough to follow, and resets cleanly on loops. |
| 9 | **Interaction & Touch Design** | Touch-safe: one-finger swipe over a figure scrolls the page (`touch-action: none` on drag handles only, `d3.zoom` filtered for two-finger/ctrl-wheel + explicit zoom buttons); essential argument values live in a default-populated readout, never hover-only tooltips; controls offer only combinations that actually exist; every interaction earns its place over a static figure. |
| 10 | **Code, Offline Runtime & Accessibility** | Fully offline (zero CDN scripts, remote fonts, or external fetches); zero console errors; seeded PRNG (`d3.randomLcg` or `mulberry32`, never `Math.random`) for described synthetic figures; responsive redraw on resize; dark-scheme parity on SVG/Canvas/WebGL if dark mode is present; `prefers-reduced-motion` stops JS `requestAnimationFrame` loops (showing a meaningful still + Play button); off-screen simulations pause via `IntersectionObserver` + `visibilitychange`; `role="img"` + live `aria-label`, keyboard access for essential interactions, and non-color-only encoding. |
| 11 | **Editorial Tone** | Reads like a sharp colleague at a whiteboard, not a keynote deck or coding tutorial. Descriptive, finding-first, or question headings (never clickbait teasers), humble calibrated claims, no unnecessary implementation-code dumps unless code itself is the concept. |
| 12 | **Content Specificity & Prose-to-Page Truth** | Spot-check concrete numbers, method counts (*"four methods"*), offered controls, named examples, and *"watch it do X"* sentences against the actual code, data, and render. Quote every mismatch. Verify examples, parameters, and failure boundaries are tailored to this audience and concept. |

---

## 4. Conditional Checks (When Present)

Fold any failures here into the bracketed scorecard dimension:

- **System / architecture diagrams `[4/9/10]`:** One kind of relation per diagram, consistent glyph vocabulary across figures, directional arrowheads and label marks, no label covering its own link, custom D3/SVG rather than Mermaid for crafted explainers.
- **Multi-chapter series `[7/10]`:** Identical shared CSS/helpers and variable-color mappings across chapters, working top-of-page and footer prev/next links, promises made in early chapters fulfilled by a computed capstone, and static data-derived thumbnails (no decorative stand-ins or per-card animation loops).
- **Prose-to-figure term cross-references `[9]`:** Every `data-ref` targets an existing figure or part ID, supports click/tap pinning as well as hover, and illuminates what the prose names instead of pointing at nothing.
- **Local `data/` files `[10]`:** Works from disk or reports an explicit inline message inside the figure when `file://` or missing-file loading fails (never a blank box), and no early figure blocks on a large file used only by a later figure.

---

## 5. Slop Repair Diagnostic

For every prose defect you cite, name the structural machinery and give a repair direction (without rewriting the whole piece):

> **Machinery:** [negation pivot / false elevation / dramatic reveal / triadic adjective stack / aphoristic mirror / takeaway maxim / hollow hype / dead compliance / meta signposting]  
> **Quote:** *"..."*  
> **Repair direction:** Name the missing actor, mechanism, concrete detail, or breaking boundary (`Under [condition], [actor] does [behavior] because [mechanism]; it breaks when [boundary]`).

*Worked example:* Quote *"The visualization unlocks deeper understanding."* → **Machinery:** hollow hype. **Repair direction:** state what the reader manipulates, what changes in their prediction, and when the figure stops helping.

---

## 6. Output Format

State what was audited (rendered build vs. source-only vs. draft spec, and widths/schemes checked) in one line at the top, then:

1. **Steelman** — One tight paragraph: what works and why, with specific citations.
2. **Verdict** — One line: `PUBLISH` (minor polish only), `REVISE` (structural/prose/figure defects fixable within the current framing), or `RETHINK` (broken mental-model progression, dishonest figures, or dashboard-disguised-as-article).
3. **Scorecard** — The 12-dimension table (`S`–`F` or `Not checked`) with brief cited evidence per row.
4. **Top Findings (3–5, ordered by impact)** — For each: **What** (cited evidence), **Why it matters** (principle violated + reader impact), **Repair direction** (concrete replacement architecture, controls, equation, or truthful headline when fixes were requested; never an inline full-article rewrite).
5. **Prose Audit** — Quote each sentence using slop machinery (cap at the 10 worst and report total count), naming the machinery and repair direction.
6. **Anti-Slop Visual Audit** — List every visual/chrome element that would survive a topic swap unchanged (plus any failed conditional/offline/diagram/palette checks) and state a subject-specific alternative.
7. **Remaining Issues** — Brief bullet list of lower-severity defects not covered above.
