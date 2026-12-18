# Bespoke Visual Forms & Editorial Craft

Read this reference when the request calls for a memorable, narrative, or multi-dimensional visual artifact — an editorial data story, a decision brief where 4+ variables interact, a cultural or historical dataset, an explorable essay, or any visualization meant to be grasped in five seconds and studied for five minutes.

**Contents:** 1. Form Register: Standard vs. Bespoke · 2. Six Bespoke Visual Architectures · 3. The Five-Second Visual Legend · 4. Keyed Object Constancy & Narrative Morphing · 5. Subject-Native Art Direction & Local Assets · 6. Visual Composition & Browser QA

---

## 1. Form Register: Standard vs. Bespoke

Standard charts (bar, dot, line, scatter, table) are not wrong — they are simply the wrong register when the reader needs to see **how a whole system behaves at once** or remember the piece after closing the tab.

| Cue in the request | Choose | Why |
|---|---|---|
| Recurring operational monitoring, exact financial/clinical lookup, or a single 1–2 variable comparison | **Standard Analytical Form** (sorted bar, dot plot, line, scatter, table) | Speed and exact reading beat visual signature. |
| Editorial data story, executive decision brief with 4+ coupled dimensions, cultural/historical/scientific narrative, or an interactive concept essay | **Bespoke Visual Composition** (one hero geometry, custom composite marks, or a keyed-morph visual canvas) | Stacking 4–5 generic boxed charts forces the reader to assemble the story in working memory and leaves no lasting visual memory. |

**The governing rule:** Truthfulness is the floor, bespoke craft is the ceiling. Every custom form must put the **protagonist variable** on an exact, honest scale (position on a common axis, aligned baseline, or true proportional length/width), earn every secondary channel, and remain inspectable down to individual records.

---

## 2. Six Bespoke Visual Architectures

Pick the architecture whose geometry physically mirrors the tension in the data or concept — never pick a shape for novelty alone.

### A. Coupled Tapered Flow & Companion Track *(Minard pattern)*
- **Use when:** A primary stock, force, capital pool, cohort, or population flows across time, geography, or pipeline stages while an external force (temperature, market regime, attrition, milestones) acts on it.
- **Geometry:** One continuous tapered ribbon/stream whose **exact width** encodes the protagonist magnitude along the primary x-path (time or journey), paired with **simultaneously visible synchronized companion tracks** stacked pixel-for-pixel directly underneath on the exact same x-scale (e.g., temperature, rations, mortality by cause, macro regime shifts). Color splits the stream into two contrasting states (advance vs. retreat, profitable vs. underwater, before vs. after).
- **Critical anti-pattern (never tab away the companion track):** Never hide the flow ribbon or its causal companion tracks behind a tab toggle (`Route | Flow`) — the entire insight comes from seeing the route/flow AND the causal variables aligned simultaneously on one plate. When the data carries latitude/longitude, anchor routes on real landmass/coastline contours (not an empty unprojected lat/lon grid).
- **Scale honesty check:** Ribbon thickness must be measured perpendicular to the path (or strictly vertically on a time axis) with a linear zero-baseline scale, and direct numeric callouts at major pinch points so readers never guess ribbon width.
- **D3 tools:** `d3.area()`, custom polygon ribbon paths along tangents, shared `xScale` across primary stream and aligned companion axis.

### B. Composite Custom Glyphs & Specimen Grids *(Data Sketches / Dear Data / botanical plate pattern)*
- **Use when:** Each individual record (a game, film, species, battle, city, experiment) has **4–6 meaningful attributes** and the story lives in how individual specimens cluster, diverge, or break the rule.
- **Geometry:** Instead of reducing every record to an identical 4px dot, design ONE clean, domain-resonant **composite mark** (e.g., a comet/dart whose core is budget and tail is return; a botanical bloom whose stem height is duration, petal spread is magnitude, and seed color is outcome; a stratified shard or shield) and arrange the full population on a meaningful spatial scaffold (beeswarm, small-multiple grid by category, ranked horizon, or force-packed landscape).
- **Channel budget (hard cap: 4–5 channels per glyph):**
  1. **Spatial position (x / y):** The primary analytical comparison (highest perceptual accuracy).
  2. **Length / span / height of primary stroke or petal:** Secondary magnitude (linear zero-based, or explicitly labeled log).
  3. **Fill / ink hue (2–3 semantic states max):** Categorical outcome or polarity (e.g., broke even vs. lost money; confirmed vs. speculative).
  4. **Outline / halo / hatch / badge:** Binary flag or caveat (e.g., shipped playable demo, right-censored partial cohort, small-`n` uncertainty).
- **Scale honesty check:** Never map a linear quantity to circle radius — scale radius by `Math.sqrt(value)` so area matches value. Prefer length/position over area for the protagonist variable.
- **D3 tools:** `d3.forceSimulation` with `d3.forceX`/`d3.forceY`/`d3.forceCollide` (pre-ticked deterministically in a loop so layout settles instantly with zero jitter!), reusable SVG `<g>` glyph builder called via `selection.call()`, `d3.Delaunay` for effortless hover/focus across dense glyphs.

### C. Capital-Weighted / Proportional-Area Landscapes *(Marimekko / Variable-Width Strip / Voronoi)*
- **Use when:** Both **volume/exposure** (capital spent, population, team-years) AND **rate/return** (ROI multiple, survival rate, per-capita yield) matter simultaneously — and raw totals or unweighted averages mislead.
- **Geometry:** Column or strip **width** encodes total exposure/capital deployed; **height** encodes return or outcome relative to a bold `1.0×` breakeven horizon; total **area** literally equals net dollars/lives/units gained or lost! When a single high-cost category risks 10× the capital per bet and sits mostly underwater below the horizon, the physical mass of the red area conveys the risk in one second.
- **Scale honesty check:** Keep baselines aligned along the `1.0×` or `0` horizon line; directly label both width (exposure) and height (rate) on every major block so readers don't rely on area estimation alone.

### D. Keyed-Morph Narrative Canvas *(The Pudding / NYT Graphics scrollytelling pattern)*
- **Use when:** The data tells a **multi-act reversal** (e.g., Act 1: raw total looks like X → Act 2: strip the top 2 outliers and X collapses → Act 3: normalize by cost and the ranking flips → Act 4: split by release era and the wave crashes).
- **Geometry:** Instead of stacking 4 static, disconnected charts vertically, build **ONE dominant hero visual stage** (`60–70%` of viewport width or sticky right/center stage) where **every individual data mark persists across acts via keyed D3 transitions (`.data(rows, d => d.id).join(...)`)**. As the reader clicks next/tabs or scrolls through short narrative beats, the exact same 148 marks physically fly from Total Revenue bars → Beeswarm ROI → Budget-vs-Revenue log plane → Quarterly Wave timeline!
- **Why this moves the needle:** Object constancy lets the reader literally *watch* the two mega-hit Extraction Shooters detach from the pack while the other 22 sink below the breakeven line. That physical motion builds intuitive conviction no stacked dashboard can match.
- **D3 tools:** Keyed `.join()`, `transition().duration(650).ease(d3.easeCubicInOut)` (instant when `prefers-reduced-motion: reduce`), `IntersectionObserver` + explicit step buttons/keyboard arrows so readers can step either by scroll or click.

### E. Radial, Polar, Spiral & Arc-Constellation Diagrams *(Du Bois / Data Sketches pattern)*
- **Use when:** The phenomenon is naturally **cyclic** (seasons, 24-hour clocks, orbital/frame cycles, ring buffers), **relational** (chords/arcs across ordered entities), or **extreme-range comparative** (Du Bois spiral wrapping a runaway outlier so normal categories stay legible).
- **Scale honesty check (critical):**
  - On radial bar/wedge charts, outer rings cover far more pixel arc length than inner rings for the same angle. Encode the primary value in **radial length from a clean inner radius** (not arc width), or use an explicit concentric ring grid with direct numeric labels.
  - Always include a clean linear/tabular fallback or hover readout for exact comparison.
- **D3 tools:** `d3.arc()`, `d3.lineRadial()`, `d3.ribbon()`, `d3.chord()`, `d3.scaleRadial()`.

### F. Synchronized Live Mechanism & Space-Time Instruments *(Bret Victor / Bartosz Ciechanowski pattern)*
- **Use when:** Explaining *how a system works* over time, frames, physics, or state transitions (netcode, compilers, fluid dynamics, audio synthesis, distributed consensus, shaders).
- **Geometry:** Pair a **visceral physical viewport** (the moving bodies, fighters, waves, packets, or world-state rendered vividly with local `gpt-image-2.6-sunburst`/`gpt-image-2.6-flare` sprites or crisp geometric physics indicators — never hand-coded SVG/CSS/Canvas pictorial doodles or sterile placeholders!) side-by-side with **distinct, non-redundant diagnostic instruments** (space-time packet lattice, circular ring-buffer dial, failure-mode trajectory plots showing exact divergence/snaps, or CPU-budget timeline) locked to the exact same clock tick via `d3.dispatch`. Never repeat the same schematic twice when a failure-mode chart or space-time view teaches a new dimension. Hovering any term in the prose highlights the corresponding element inside both views simultaneously.

---

## 3. The Five-Second Visual Legend ("How to Read One Mark")

Unfamiliar bespoke visuals fail for one reason only: **making the reader guess what the geometry means.** Never ship a bare color-dot list for a bespoke visual.

Whenever a piece uses composite glyphs, tapered ribbons, dual-encoded shapes, or custom coordinate geometry, draw a compact **annotated single-specimen legend** directly inside or beside the hero view:

1. Pick **one real, memorable record** (or a clean canonical exemplar) and render it at **1.8×–2.5× scale**.
2. Attach **3–5 hairline leader lines** with crisp, plain labels naming every channel and its unit (e.g., `Width = production budget ($2.1M)`, `Height = 90-day ROI (0.30×)`, `Filled = broke even · Hollow = lost money`, `Outer ring = shipped playable demo`).
3. Include a **micro scale key** (e.g., 2–3 nested reference sizes for area/width, or the breakeven reference dashed line).

**Test:** A first-time reader who spends 5 seconds on the specimen key should be able to read every other mark on the page without hovering a single tooltip.

---

## 4. Keyed Object Constancy & Narrative Morphing

- **Above-the-fold hero rule:** Inside the opening `1440×900` viewport, the reader MUST see both the **finding-first thesis** AND the **living visual centerpiece** (or opening miniature demonstration). Never push the first graphic below a full-width gradient banner and 3–4 KPI cards.
- **One protagonist, muted context:** Reserve saturated ink for the protagonist, the anomaly, or the active state. Keep the remaining 80% of marks in warm/cool tinted archival neutrals so the eye snaps immediately to what changed.
- **Direct annotation beats legends:** Place 2–4 crisp editorial callouts directly on the graphic (with curved or orthogonal leader lines pointing to exact outliers, pinch points, or regime breaks) so the visual tells its story even as a static screenshot.
- **Never trap detail in hover alone:** Every key fact needed for the argument must be visible in the default state; tooltips and click-to-inspect drawers exist for studying individual specimens and verifying exact figures.

---

## 5. Subject-Native Art Direction & Local Assets

Every visualization and explorable article should look unmistakably built for **its own subject** — resisting **both** generic purple-aurora SaaS dashboards **and** the second-order "tasteful AI" cliché (warm oatmeal `#FBF9F5` + Fraunces/Playfair/Cormorant serif + JetBrains Mono + terracotta/clay/sage + decorative `//` slashes applied blindly to modern technical or operational topics).

Keep chrome strictly motivated:
- **Zero prompt or stack leakage in reader-facing copy:** Never print `"Built offline with local D3 v7"`, `"Zero external network calls"`, `"Client-side WebAssembly"`, or internal brief labels in visible mastheads or footers. Put genuine data provenance and methodology in a quiet source note where skeptics look for it.
- **Zero tactical eyebrows or fake telemetry:** Drop decorative `01 // OVERVIEW — ACTIVE` section stamps and pulsing `LIVE`/`SYNCED` dots on static data. Every visual move must encode data, show an active state change, or orient the reader.

### Choose a Material Register Before Styling
Pick one cohesive visual world matched to the topic (and invent variations rather than copying colors verbatim):

- **Editorial Broadsheet / Archival Print:** Warm rag paper ground, deep charcoal/sepia ink, one crimson/vermilion signal ink + one slate/teal counterpoint, crisp display serif headlines paired with tabular sans/mono numerals, hairline structural rules instead of boxed cards.
- **Cartographic / Historical Plate *(Minard / Du Bois)*:** Aged parchment or linen tone, hand-inked contours, bold matte gouache/ochre/cobalt/crimson blocks with stark graphic geometry, fine engraved tick marks and italicized geographic/era annotations.
- **Precision Telemetry / Frame Debugger:** Deep graphite or obsidian slate ground (never neon-purple SaaS), crisp hairline coordinate grids, phosphor/amber/cyan semantic signal traces with high contrast (`≥4.5:1`), monospace frame readouts.
- **Tactile Paper / Botanical Specimen *(Data Sketches)*:** Soft tinted studio backdrop, delicate multi-layered SVG/Canvas marks with subtle depth or opacity layering, generous negative space around an intricate centerpiece, hand-crafted specimen key.

### Build-Time Local Assets vs. Offline Runtime Contract
**Runtime is strictly offline:** the finished `index.html` must never request external scripts, CDNs, remote fonts, remote APIs, or remote images.

**Build time is separate:** when the workspace has network access and `OPENAI_API_KEY` (or local font files), you may enrich the local bundle at build time while keeping runtime 100% self-contained:
- **When to use `gpt-image-2.6-sunburst` / `gpt-image-2.6-flare` (saved locally into `./assets/`):** Always default to image gen (built-in `image_gen` moved into `./assets/`, repo CLI, or `OPENAI_API_KEY`) for any pictorial art: subtle paper/parchment/linen background textures, bespoke editorial spot illustrations, historical/cultural header plates, portraits, emblems, or domain character sprites (e.g., fighter poses in a netcode explainer or map terrain underlays). Never leak API keys into any project file, and always verify generated assets load cleanly via relative `./assets/...` paths.
- **When NOT to use raster images:** Never replace crisp data marks, axes, grids, timelines, hitboxes, or interactive diagrams with static raster images. Data geometry always stays sharp in D3/SVG/Canvas.
- **Never fall back to hand-coded SVG/HTML/CSS/Canvas pictorial art:** If image generation is unavailable or fails, report the error plainly and lean on typography, clean data marks, or domain-authentic technical instruments — never substitute hand-drawn SVG/CSS/Canvas characters, illustrations, or empty placeholder boxes.

---

## 6. Visual Composition & Browser QA

Do not declare a visualization done from code inspection alone. Run the shared pixel, mobile `≥13px`, touch, dark-scheme, and running-simulation checks in [D3 visuals](d3-visuals.md) (`## Browser QA`), plus these bespoke-composition checks:

1. **Above-the-fold framing:** Inside `1440×900` desktop height, confirm both the finding-first thesis and the hero visual or opening interactive mechanism are legible without scrolling past KPI cards or prose walls.
2. **5-second specimen key check:** Verify the enlarged exemplar mark and all hairline leader lines are crisp, unclipped, and collision-free before hovering any tooltip.
3. **Keyed-morph transitions & label collision pass:** Exercise every scene/act toggle and verify smooth object constancy (instant under `prefers-reduced-motion`), zero overlapping SVG `<text>` bounding boxes (`d3.forceCollide`, staggered leaders, or priority filtering), and zero clipped labels.
4. **Surface discipline:** Reserve paper/parchment/linen textures for historical or editorial plates; keep technical node-link diagrams on a plain inner canvas (see [System diagrams](system-diagrams.md) §3).
