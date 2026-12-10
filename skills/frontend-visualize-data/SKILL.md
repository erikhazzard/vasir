---
name: frontend-visualize-data
description: "Explain data or a concept by showing it. Use to design, audit or implement a web data visualization, editorial visual essay, bespoke D3/SVG/Canvas graphic, or interactive narrative that makes a defensible argument from validated data; or to build an offline, D3-first interactive article (explorable explanation, visual tutorial, or live concept simulation), starting from a short set of alignment questions. Not for analyzing gameplay footage or for general non-visual app chrome."
license: MIT
metadata:
  gc-owner: "erik"
  gc-capability: "interface-design"
  gc-engine: "agnostic"
  gc-platforms: "agnostic"
  gc-status: "draft"
  gc-tags: "data-visualization, d3, charts, bespoke-visuals, interactive-articles, explanation"
  gc-source: "https://github.com/erikhazzard/vasir-archive/tree/d04347b0d515d4c3c46b5e012e2c334fdabf83bd/.agents/skills"
  gc-source-skills: "design__visualizing-data, explaining__creating-interactive-articles"
  gc-source-revision: "d04347b0d515d4c3c46b5e012e2c334fdabf83bd"
  gc-adaptations: "Added bespoke visual form craft (Data Sketches / Minard / Du Bois / Pudding architectures, 5-second annotated specimen legends, keyed-morph narrative transitions), first-viewport visual hook rules, subject-native art direction replacing fixed blog palette boilerplate, build-time local asset contract (gpt-image-2.6-sunburst / local fonts) paired with offline runtime delivery, Motivated Move anti-smell discipline (no prompt/stack leakage in chrome, no tactical eyebrows or fake live telemetry, no second-order oatmeal+serif cliché), build-vs-audit output split, and headless browser visual QA loop."
---

# Visualize Data and Concepts

Explain something by showing it. One procedure is for data that must be read truthfully and remembered; another is for a concept that is easier to play with than to read about; and the bespoke visual craft guide turns valid numbers or mechanisms into singular, unforgettable visual forms.

## Core Principle

**Truthfulness is the floor; bespoke visual revelation is the ceiling.** Never default to stacking four generic BI charts or burying an explainer under three paragraphs of text when one coherent, subject-native visual geometry — decoded in five seconds by an annotated specimen legend — lets the reader see the entire system at once.

## Never Ship These (Prior Rewrites)

Left to default habits, models build either generic SaaS dashboards (KPI cards + horizontal bars + plain scatter) or text-heavy cream blogs. These rules override those defaults on every build:

- **Never stack 3–5 disconnected generic charts when a bespoke form or keyed-morph canvas fits — and never hide synchronized companion tracks behind a tab.** When an editorial story, decision brief, or cultural/historical dataset has 4+ interacting dimensions, read [Bespoke visual forms](references/bespoke-visual-forms.md) and design ONE dominant visual architecture (tapered flow ribbon + **simultaneously visible** aligned companion tracks, custom composite glyphs, capital-weighted Marimekko, keyed-morph multi-act canvas, radial/spiral plate, or live synchronized mechanism) instead of disconnected standard boxes. Reserve standard bars/dots/tables for operational monitoring, exact lookup, or simple 1–2 variable claims.
- **Never ship an unfamiliar mark without a 5-second visual legend.** Any bespoke glyph, tapered ribbon, dual-encoded mark, or custom coordinate system MUST include a compact **"How to read one mark"** specimen key (one real record at ~2× scale with hairline leader lines naming every channel and unit).
- **Never push the first visual below the fold.** Inside the opening `1440×900` desktop viewport, the reader must see BOTH the finding-first thesis AND a living visual hook (the hero data composition, opening morphed scene, or a focused single-action live miniature simulation — never 3–4 KPI cards or 300 words of prose before the first graphic).
- **Never recycle one boilerplate palette — and avoid both the purple-SaaS cliché and the second-order "tasteful AI" trap.** Derive ground, ink, materiality, typography voice, and visual metaphor from the subject's own world (broadsheet, archival cartography with real landmasses/coastlines for spatial routes, crisp modern newsroom white, dark oscilloscope/frame-debugger, botanical specimen plate). Never default every unrelated topic to warm oatmeal `#FBF9F5` + Fraunces/Playfair serif + JetBrains Mono + terracotta/sage + decorative `//` slashes.
- **Make every chrome element motivated — zero prompt leakage, tactical eyebrows, or fake telemetry.** Never leak build or prompt constraints into reader-facing headers or footers (`"Built offline with local D3 v7"`, `"Zero external network calls"`, `"100% client-side"`, or stamping `"SYNTHETIC LOGBOOK"` as a giant eyebrow above the title instead of a quiet source footnote). Never stamp decorative numbered monospace eyebrows (`01 // DECONSTRUCTING THE HEADLINE`, `// SYSTEM READY`) or pulsing `LIVE`/`SYNCED` status dots onto static datasets, and never use hype verbs (*Elevate, Unleash, Unlock*) or emojis (`🚀`, `✨`) as icons. If a visual ornament does not encode data, signal a real state change, or orient the reader, delete it.
- **Never sacrifice statistical honesty for clever geometry.** Put the protagonist variable on an exact scale (position on a common axis, aligned baseline, or true linear width/length), scale circle radius by $\sqrt{\text{value}}$ (never linear radius for area), show distributions/uncertainty rather than means hiding skew, separate right-censored/partial cohorts visually, and keep raw data inspectable.
- **Never confuse offline runtime with barren visuals — and never downgrade domain actors to sterile boxes/circles.** Runtime `index.html` must make zero external network requests (no CDN scripts, remote fonts, or remote image URLs). At **build time**, when the subject genuinely benefits from editorial spot art, subtle parchment/paper textures, or character sprites (and `OPENAI_API_KEY` is available), generate local `./assets/` images with `gpt-image-2.6-sunburst` (never draw clip-art characters in SVG, and never leak API keys) or bundle local `.woff2` fonts. If skipping image generation on a physical/game mechanism, draw crisp **procedural Canvas 2D pixel/sprite art** rather than sterile square-and-circle placeholders — while keeping all data geometry, axes, and diagrams sharp in D3/SVG/Canvas.
- **Never spend build mode writing a 13-section memo instead of inspecting rendered pixels.** In build mode, keep chat summaries brief and invest effort in D3 geometry, keyed transitions, label collision avoidance, and headless browser inspection at `1440×900` and `390×844`.

## Pick the Procedure

| You are asked to | Read | What it gives you |
| --- | --- | --- |
| Show data: choose a form, audit framing, build a data story, dashboard, or graphic in D3/SVG/Canvas/React | [Data visualization](references/data-visualization.md) (24K) | Editorial diagnosis, normalization, uncertainty/provenance truth audit, and build-vs-audit delivery rules (marked Empirical / Consensus / Historical / House). |
| Build an editorial data story, multi-variable brief, historical/cultural graphic, or memorable interactive visual showcase | add [Bespoke visual forms](references/bespoke-visual-forms.md) (14K) | Form-register gate, six bespoke visual architectures (Minard flow, Data Sketches composite glyphs, capital-weighted Marimekko, keyed-morph scrollytelling, Du Bois/radial plates, linked mechanisms), the 5-second specimen legend recipe, subject-native materiality, and Chrome visual QA. |
| Explain a technical concept with an explorable article, visual tutorial, or live concept simulation | [Interactive articles](references/interactive-articles/interactive-articles.md) (25K, plus references and D3 note) | Alignment grill (unless skipped), dependency-ordered pedagogy, first-viewport visual hooks, D3 v7 live simulations, reader-perspective prose, and offline delivery. |

## Telling Them Apart

- If the reader must draw a conclusion from real or observed numbers, start with **Data visualization** — and add **Bespoke visual forms** whenever the artifact is narrative, multi-dimensional, or meant to be memorable rather than a routine monitoring table.
- If the reader must understand *how a mechanism works* by playing with it, start with **Interactive articles** — and read **Bespoke visual forms** for art direction, visual hooks, and custom visual instruments.
- An interactive article that contains quantitative charts follows **Data visualization** truth rules for those charts.
- The article procedure asks ~5 alignment questions before building. Ask fewer, or none, when the user already answered them, said not to ask, or asked for a direct build or small edit.

## What These Procedures Assume

- All target the browser with local D3 v7 (bundled as `./lib/d3.v7.min.js` or inlined; see `references/interactive-articles/lib/README.md`). Finished pages load nothing from remote addresses at runtime.
- Data visualization starts from validated data. Inspect the actual records before committing to any headline; if data is unvalidated, partial, or skewed, show that explicitly.

## What Holds for Every Procedure

- Read the procedures the request needs and no others. The sizes above show what each costs to load.
- Paths inside this package are relative to the referencing file; project files (`index.html`, `data/`, `assets/`, `lib/`) are relative to the workspace.
- The destination project's instructions and the user's scope come first. A procedure adds judgment; it grants no extra authority or unrequested approval gates.
- Deliver what the request asks for, verify rendered output in a headless browser when available, and state which procedures you used.

## Other Skills

Use these where installed. If absent, carry on with this package's procedures and note which judgment was unavailable.

- `frontend-design-foundations` for the surrounding interface: typographic scale, elevation tokens, control states, motion recipes, and surface discipline. Keep its anti-slop rules for page chrome and `gpt-image-2.6-sunburst` for local raster illustrations/textures; what the visualization says and how data marks are encoded are decided here.
- `writing-style-prose` for long-form editorial prose.
