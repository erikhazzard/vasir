# Article Scaffold

**Contents:** Tech Stack · Output Location · Fully Offline Rules · HTML Scaffold · CSS Foundation · Article Anatomy · Figure Captions · Assessment Moments · Margin and Model Notes · Wide Figures · Equations and Pseudocode · Prose-to-Figure Cross-References · State Coordination · Responsive Rendering · Viewport-Aware Simulation · Article Series

Articles are self-contained, fully offline explanations. The HTML file should open from disk without a network connection and still render the article, D3 figures, controls, data, styles, and scripts.

## Tech Stack

Use self-contained HTML, CSS, JavaScript, SVG, Canvas, and **D3 v7**. No build tools, no frameworks, no remote resources.

D3 is the primary visualization tool. Bundle it offline by either:

- inlining D3 into `index.html`, or
- loading `./lib/d3.v7.min.js` from the packaged project directory.

Never load D3, KaTeX, TopoJSON, fonts, data, images, or styles from a CDN or remote URL.

## Output Location

When the workspace expects `index.html` at its root, write there directly; otherwise use a clean project directory:

```text
project-name/
  index.html          # standalone article, all CSS/JS/data inline by default
```

D3-heavy or library-heavy project layout:

```text
project-name/
  index.html
  lib/d3.v7.min.js    # local bundled copy (never a CDN URL); package with the folder/zip
  data/source.csv     # optional local data, no remote fetches
```

For a series:

```text
project-name/
  index.html          # series index, itself an article
  01-first-concept.html
  02-second-concept.html
  thumbs/             # static data-derived miniature per chapter (80-120px)
  lib/d3.v7.min.js    # shared local library if not inlined
  data/               # optional local shared datasets
```

Prefer a single HTML file. Use separate local files only when size or maintainability makes one file unreasonable. If the environment has no local `d3.v7.min.js` to inline or copy, wire `<script src="./lib/d3.v7.min.js"></script>` and explicitly tell the user to place D3 v7 there before opening offline.

## Fully Offline Rules

No article may depend on:

- CDN scripts or styles.
- Remote fonts.
- Remote images or iframes.
- Runtime API calls.
- Remote datasets.
- Browser extensions.
- Build tools.

Use deliberate system font stacks or bundle licensed local `.woff2` font files under `./assets/`. Whenever the piece needs pictorial visuals — subtle surface textures, bespoke editorial spot art, emblems, or character/object sprites — **always** default to real image generation with `gpt-image-2.6-sunburst` or `gpt-image-2.6-flare` saved into `./assets/` and loaded via relative paths (never fall back to hand-coded SVG, HTML/CSS, or Canvas art), while keeping all data diagrams, axes, hitboxes, waveforms, and data marks sharp in D3/SVG/Canvas. If D3, KaTeX, TopoJSON, d3-sankey, or another library is necessary, inline it or load it from a local bundled file. Do not replace a D3-worthy figure with weaker code only to avoid vendoring D3; bundle D3 instead.

Self-contained means the reader can download the file or folder, disconnect from the internet, and read the entire article with every asset intact.

## HTML Scaffold

Use this structural layout scaffold — **never copy its example color tokens verbatim across unrelated topics.** Derive ground, surface, ink, accent, and typography voice from the subject's own material world (for instance: dark graphite oscilloscope/frame-debugger for real-time netcode or DSP; warm engraved parchment for historical/cartographic subjects; crisp editorial paper for mathematical or economic essays). Put a focused **first-viewport visual hook** directly after the header so the reader sees a living specimen inside `1440×900` before scrolling.

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Explanation Title</title>
<!-- D3 must be local or inlined. Never use a CDN. -->
<script src="./lib/d3.v7.min.js"></script>
<style>
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; }

:root {
  --article-width: 740px;
  --wide-width: 1020px;
  /* Choose typography and palette tokens native to this subject — never copy a fixed default theme. */
  --body-font: /* subject-appropriate reading face + system fallback */;
  --heading-font: /* display/UI face + system fallback */;
  --mono-font: "SFMono-Regular", ui-monospace, Menlo, Consolas, monospace;
  --body-size: 1.125rem;
  --line-height: 1.6;
  --fig-text: 13px;
  --bg: /* subject ground (light archival paper, studio neutral, or dark precision telemetry) */;
  --fig-bg: /* subtle surface shift from --bg */;
  --text: /* primary ink, >= 7:1 on --bg */;
  --text-2: /* secondary ink, >= 4.5:1 on --bg */;
  --muted: /* axis/meta ink */;
  --border: /* hairline rule tinted toward --bg */;
  --accent: /* protagonist / primary mechanism ink */;
  --accent-2: /* contrasting mechanism / comparison ink */;
  --soft: /* control fill tinted toward --bg */;
  --danger: /* breakdown / anomaly / reversal ink */;
}

body {
  font-family: var(--body-font);
  font-size: var(--body-size);
  line-height: var(--line-height);
  color: var(--text);
  background: var(--bg);
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

.article {
  max-width: var(--article-width);
  margin: 0 auto;
  padding: 2.25rem 1.25rem 6rem;
}

header { margin-bottom: 2.5rem; }
h1, h2, h3 {
  font-family: var(--heading-font);
  font-weight: 700;
  line-height: 1.18;
  letter-spacing: -0.01em;
}
h1 { font-size: clamp(2rem, 6vw, 3rem); margin: 0 0 0.75rem; }
h2 { font-size: 1.55rem; margin: 3.25rem 0 1rem; }
h3 { font-size: 1.15rem; margin: 2rem 0 0.75rem; }
p { margin: 0 0 1rem; }
a { color: var(--accent); text-decoration-thickness: 1px; text-underline-offset: 3px; }

.deck {
  font-family: var(--heading-font);
  font-size: 1.2rem;
  line-height: 1.45;
  color: var(--text-2);
  max-width: 42rem;
}

.figure {
  margin: 2rem 0;
  padding: 1.25rem;
  background: var(--fig-bg);
  border: 1px solid var(--border);
  border-radius: 8px;
}
.figure-scroll { overflow-x: auto; }
.readout { font-family: var(--heading-font); font-size: 0.85rem; color: var(--text-2); min-height: 1.6em; margin-top: 0.5rem; }
.figure-msg { font-family: var(--heading-font); font-size: 0.85rem; color: var(--text-2); padding: 1rem 0; }
pre, .eq-block { overflow-x: auto; }

.figure-wide {
  width: min(var(--wide-width), calc(100vw - 2rem));
  margin-left: 50%;
  transform: translateX(-50%);
}

.figure-title {
  font-family: var(--heading-font);
  font-size: 0.95rem;
  font-weight: 700;
  margin-bottom: 0.75rem;
}

.figure-caption {
  font-family: var(--heading-font);
  font-size: 0.875rem;
  line-height: 1.45;
  color: var(--text-2);
  margin-top: 0.9rem;
}
.figure-label { font-weight: 700; color: var(--text); }

.margin-note,
.model-note {
  font-family: var(--heading-font);
  font-size: 0.86rem;
  line-height: 1.45;
  color: var(--text-2);
  border-left: 2px solid var(--border);
  padding-left: 0.8rem;
  margin: 1.25rem 0;
}

.controls {
  display: flex;
  align-items: center;
  gap: 0.75rem 1rem;
  flex-wrap: wrap;
  margin: 0 0 1rem;
  font-family: var(--heading-font);
  font-size: 0.9rem;
  color: var(--text-2);
}
.controls label { display: inline-flex; align-items: center; gap: 0.5rem; }
.controls input[type="range"] { width: 12rem; accent-color: var(--accent); }
.controls button {
  font: inherit;
  color: var(--text);
  background: var(--soft);
  border: 1px solid var(--border);
  border-radius: 999px;
  padding: 0.35rem 0.7rem;
  cursor: pointer;
}
.controls button:focus-visible,
.controls input:focus-visible,
.interactive:focus-visible {
  outline: 3px solid color-mix(in srgb, var(--accent), transparent 60%);
  outline-offset: 2px;
}

.value-readout {
  font-family: var(--mono-font);
  min-width: 5ch;
  display: inline-block;
  color: var(--text);
}

.assessment {
  font-family: var(--heading-font);
  margin: 1rem 0;
  padding: 0.9rem 0;
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
}
.assessment p { margin-bottom: 0.6rem; }
.assessment .answer { display: none; color: var(--text-2); }
.assessment.revealed .answer { display: block; }

.tip {
  position: fixed;
  z-index: 10;
  max-width: 18rem;
  padding: 0.45rem 0.6rem;
  font-family: var(--heading-font);
  font-size: 0.85rem;
  line-height: 1.35;
  color: var(--text);
  background: var(--fig-bg);
  border: 1px solid var(--border);
  border-radius: 6px;
  box-shadow: 0 4px 18px rgb(0 0 0 / 0.08);
  pointer-events: none;
  opacity: 0;
}

svg { max-width: 100%; height: auto; display: block; }
/* No font-size on svg text: a stylesheet rule overrides .attr("font-size"). */
svg text { font-family: var(--heading-font); fill: var(--text); }
svg .axis text { font-size: var(--fig-text); fill: var(--text-2); }
svg .axis line, svg .axis path { stroke: var(--border); }

.visually-hidden {
  position: absolute !important;
  width: 1px; height: 1px;
  padding: 0; margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}

footer {
  margin-top: 4rem;
  padding-top: 2rem;
  border-top: 1px solid var(--border);
  font-family: var(--heading-font);
  font-size: 0.875rem;
  color: var(--text-2);
}

@media (max-width: 640px) {
  :root { --body-size: 1.05rem; }
  .article { padding-inline: 1rem; }
  .figure { padding: 1rem; }
  .controls { align-items: stretch; flex-direction: column; }
  .controls input[type="range"] { width: 100%; }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
    transition-duration: 0.001ms !important;
  }
}
</style>
</head>
<body>
<main class="article">
  <header>
    <h1>Title</h1>
    <p class="deck">A plain sentence describing what the reader will be able to understand or predict.</p>
  </header>

  <!-- First-viewport visual hook: live miniature demonstration or opening interactive figure visible inside 1440×900 -->
  <figure class="figure" id="fig-1" aria-labelledby="fig-1-title" aria-describedby="fig-1-caption fig-1-desc">
    <div class="figure-title" id="fig-1-title">Figure title</div>
    <div class="controls">
      <label for="param-slider">Parameter <span class="value-readout" id="param-value">0.50</span></label>
      <input id="param-slider" type="range" min="0" max="1" step="0.01" value="0.5">
    </div>
    <div class="visually-hidden" id="fig-1-desc">Accessible description of the visual model and what changes with interaction.</div>
    <div id="fig-1-stage"></div>
    <div class="readout" id="fig-1-readout" aria-live="polite">Default selection summary (reserved height prevents layout jump).</div>
    <figcaption class="figure-caption" id="fig-1-caption">
      <span class="figure-label">Figure 1.</span> Caption tells the reader what to notice, not just what is drawn.
    </figcaption>
  </figure>

  <section aria-labelledby="section-1-title">
    <h2 id="section-1-title">Section title</h2>
    <p>Prose deepens the mechanism visible above and motivates the next interaction.</p>
  </section>

  <footer>
    <p>Sources, data provenance, simplifications, and credits.</p>
  </footer>
</main>

<script>
(() => {
  "use strict";

  if (!window.d3) {
    throw new Error("D3 v7 must be bundled locally or inlined. Do not load D3 from a CDN.");
  }

  // Centralize tunable defaults and shared model constants so multiple figures cannot drift apart.
  const DEFAULTS = { param: 0.5 };
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const cssVar = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

  const state = {
    param: DEFAULTS.param,
    selected: new Set(),
    hovered: null,
    reducedMotion: reducedMotion.matches
  };

  const dispatch = d3.dispatch("update", "select", "hover", "step");

  function createStore(initial) {
    let current = { ...initial };
    const bus = new EventTarget();
    return {
      get: () => current,
      set(update, source = "unknown") {
        current = { ...current, ...update };
        bus.dispatchEvent(new CustomEvent("change", { detail: { state: current, source } }));
      },
      subscribe(fn) {
        const handler = e => fn(e.detail.state, e.detail.source);
        bus.addEventListener("change", handler);
        return () => bus.removeEventListener("change", handler);
      }
    };
  }

  // Calls draw(el, width) at measured pixel width, and again on width or color-scheme change.
  function figure(id, draw) {
    const el = document.getElementById(id);
    let last = 0;
    const run = () => { const w = Math.round(el.clientWidth); if (w > 0) { last = w; draw(el, w); } };
    new ResizeObserver(() => { if (Math.round(el.clientWidth) !== last) run(); }).observe(el);
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", run);
    run();
  }

  // Runs frame(dt) only while el is on screen and the tab is visible; under reduced motion, stays paused until start().
  function visibleLoop(el, frame) {
    let raf = 0, onScreen = false, wanted = !reducedMotion.matches, prev = 0;
    const tick = t => { frame(Math.min(50, t - prev)); prev = t; raf = requestAnimationFrame(tick); };
    const sync = () => {
      const go = wanted && onScreen && !document.hidden;
      if (go && !raf) { prev = performance.now(); raf = requestAnimationFrame(tick); }
      if (!go && raf) { cancelAnimationFrame(raf); raf = 0; }
    };
    new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync(); }).observe(el);
    document.addEventListener("visibilitychange", sync);
    return { start() { wanted = true; sync(); }, stop() { wanted = false; sync(); } };
  }

  // Reports missing or file://-blocked local JSON inside the figure rather than leaving a blank box.
  async function loadJSON(url, el, label) {
    const msg = d3.select(el).append("p").attr("class", "figure-msg").text(`Loading ${label}…`);
    try {
      if (location.protocol === "file:") throw new Error("file");
      const res = await fetch(url);
      if (!res.ok) throw new Error(res.status);
      const data = await res.json();
      msg.remove();
      return data;
    } catch {
      msg.text(location.protocol === "file:"
        ? `This figure loads ${label}, which browsers block from file://. Serve this folder over HTTP to view it.`
        : `Couldn't load ${label}.`);
      return null;
    }
  }

  const store = createStore(state);
  // Visualization modules go in IIFEs. Pass a source string on store.set to prevent feedback loops.
})();
</script>
</body>
</html>
```

For single-file delivery, replace `<script src="./lib/d3.v7.min.js"></script>` with an inline local copy of D3 v7 above the article script.

## CSS Foundation

Use CSS custom properties throughout. Reference them from D3-generated SVG via `var(...)` style attributes or by reading computed values when needed.

Typography:

- Match body and display/UI fonts to the subject's register (see [Bespoke visual forms](bespoke-visual-forms.md) §5), with monospace for equations, numeric readouts, and short pseudocode.
- Keep every readable chart label at `var(--fig-text)` (`13px`) or larger; never set `font-size` on bare `svg text` in CSS.
- No external font loading at runtime (use intentional system stacks or locally bundled `.woff2` files).

Color:

- Derive the palette from the subject's own material world (editorial paper, archival plate, or dark precision telemetry) — never reuse one fixed cream-blog palette for every topic.
- Color must have semantic purpose.
- Never use color as the only channel for meaning.
- Avoid generic purple/indigo SaaS gradients or untinted grey.
- Use the same variable colors across prose, equations, and figures.

Containers:

- A `.figure` container is appropriate because an interactive figure is an object in the article.
- Do not box every section or paragraph.
- Avoid generic callout boxes. Use `.margin-note` or `.model-note` for necessary secondary context.

Choose light or dark ground deliberately based on the subject (for example, dark telemetry/oscilloscope for real-time graphics or netcode; bright archival/editorial paper for mathematics or history) and verify contrast (`>=4.5:1`), axes, focus outlines, and tooltips across the chosen ground.

## Article Anatomy

Every article should contain:

1. **Title, deck, and first-viewport visual hook:** what the reader will understand, paired immediately with a focused, zero-clutter live miniature demonstration or opening interactive figure visible inside `1440×900` (not 300 words of prose before the first visual).
2. **Concrete opening:** ground the mechanism in one tangible case.
3. **Progressive sections:** each section advances one mental-model step.
4. **Figures with captions:** captions direct attention.
5. **Assessment moment:** prediction, self-explanation, or reveal.
6. **Limitations:** what the simplified model leaves out.
7. **Footer:** sources, data provenance, simplifications, credits.

## Figure Captions

Format:

```html
<figcaption class="figure-caption" id="fig-n-caption">
  <span class="figure-label">Figure N.</span>
  What the reader should notice, including the relevant condition or exception.
</figcaption>
```

Good caption:

> Figure 2. When the step size crosses the basin, the path does not merely move faster. It starts alternating sides because each update is computed from the local slope.

Weak caption:

> Figure 2. Gradient descent with learning rate slider.

The caption is editorial glue. It tells the reader what to notice, especially after interaction changes the figure.

## Assessment Moments

Every article should include at least one low-friction assessment-like moment. It should feel like active reading, not a school quiz.

Patterns:

- **Prediction reveal:** “Before changing the slider, where do you expect the next point to land?” Button reveals answer.
- **Mismatch prompt:** “Try the largest value. What changed that the original metaphor did not predict?”
- **Self-explanation:** “In one sentence, explain why the curve bends here.”
- **Compare views:** “Select the same case in both charts. What stays constant?”

Example HTML:

```html
<div class="assessment" id="check-1">
  <p><strong>Try to predict:</strong> if the parameter doubles, does the next step double too?</p>
  <button type="button" id="reveal-check-1">Reveal</button>
  <p class="answer">Not always. In this model, the local slope changes after the first move, so the second step is computed from a different position.</p>
</div>
<script>
(() => {
  const box = document.getElementById("check-1");
  document.getElementById("reveal-check-1").addEventListener("click", () => box.classList.add("revealed"));
})();
</script>
```

## Margin and Model Notes

Use margin/model notes for necessary secondary information that would interrupt the main path.

Good uses:

- Source note.
- Simplifying assumption.
- Boundary condition.
- Definition already known to some readers.

Bad uses:

- Generic “insight.”
- Motivational copy.
- Key idea that belongs in the main prose.

## Wide Figures

Use `.figure-wide` only when width improves comprehension: dense timelines, large matrices, linked views, or side-by-side representations. Do not use wide figures for generic drama. For scroll-driven layouts and idempotent `goToStep(i)` patterns, see [D3 visuals](d3-visuals.md) (`## Scroll-Driven Narrative`).

## Equations and Pseudocode

Prefer MathML or plain HTML for simple equations. Use KaTeX only if it is locally bundled or inlined. Never load KaTeX from a CDN.

When pairing an equation with pseudocode:

- Stack vertically, equation above pseudocode.
- Keep pseudocode minimal.
- Color-code variables consistently across prose, equation, and figure.
- Reserve fixed height for dynamic values to avoid layout jitter.
- Use a subtle surface-matched code background with `>=4.5:1` contrast so color-coded variables stay readable on the chosen ground.

## Prose-to-Figure Cross-References

When a term or variable in prose maps to a visual element, support a **two-tier hover + pin model** with optional dotted part targeting (`figure-id` for the whole figure, `figure-id.part` for one element inside it; keep `.` out of figure IDs):

- **Hover or focus:** softly highlights the target figure or part without scrolling (reader is skimming).
- **Click or tap:** pins the target with a strong highlight and smoothly scrolls the figure into view; clicking the same term again or pressing `Escape` clears the pin. This also makes cross-references usable on touch screens.

```html
<button type="button" class="term-ref" data-ref="flow-diagram.update">update step</button>
```

```js
let pinnedRef = null;
const parseRef = ref => {
  if (!ref) return { fig: null, part: null };
  const dot = ref.indexOf(".");
  return dot < 0 ? { fig: ref, part: null } : { fig: ref.slice(0, dot), part: ref.slice(dot + 1) };
};

function applyRef(ref, pinned = false) {
  const { fig, part } = parseRef(ref);
  d3.selectAll("[data-fig-id]").classed("is-highlighted", function () { return this.dataset.figId === fig; })
    .classed("is-pinned", function () { return pinned && this.dataset.figId === fig; });
  d3.selectAll("[data-part-id]").classed("is-part-active", function () {
    return part && this.dataset.partId === part && this.closest(`[data-fig-id="${fig}"]`);
  });
}

d3.selectAll("[data-ref]")
  .on("pointerenter focus", function () { if (!pinnedRef) applyRef(this.dataset.ref, false); })
  .on("pointerleave blur", function () { if (!pinnedRef) applyRef(null, false); })
  .on("click", function () {
    pinnedRef = pinnedRef === this.dataset.ref ? null : this.dataset.ref;
    applyRef(pinnedRef, Boolean(pinnedRef));
    if (pinnedRef) document.querySelector(`[data-fig-id="${parseRef(pinnedRef).fig}"]`)?.scrollIntoView({ behavior: state.reducedMotion ? "auto" : "smooth", block: "nearest" });
  });
document.addEventListener("keydown", e => { if (e.key === "Escape" && pinnedRef) { pinnedRef = null; applyRef(null, false); } });
```

## State Coordination

Use no framework. D3 plus a shared state object is enough for most articles. For simple linked views, use `d3.dispatch`; for deeper multi-figure state, use the `createStore` helper in the HTML scaffold above, passing a `source` string to prevent update feedback loops.

```js
const dispatch = d3.dispatch("select", "hover", "filter");
const state = { selected: new Set(), hovered: null, param: 0.5 };

// Chart A listens.
dispatch.on("select.chartA", keys => {
  state.selected = new Set(keys);
  renderChartA();
});

// Chart B emits.
brushGroup.on("brush end", event => {
  if (!event.selection) { dispatch.call("select", null, []); return; }
  const keys = data.filter(d => inBrush(d, event.selection)).map(d => d.id);
  dispatch.call("select", null, keys);
});
```

## Responsive Rendering

Use the scaffold's `figure(id, draw)` helper (observing the container with `ResizeObserver`, redrawing only when pixel width changes or `prefers-color-scheme` toggles). Do not rely on scaling a fixed desktop `viewBox` for text-heavy charts; redraw at measured pixel width and switch layouts at narrow widths (`<520px`). Use pointer events (`pointerenter`, `pointermove`, `pointerleave`, `pointerdown`) rather than mouse-only events.

## Viewport-Aware Simulation

Always run continuous animations through the scaffold's `visibleLoop(el, frame)` helper so simulations run only while visible in the viewport and tab, clamp frame `dt`, cancel cleanly on exit/hide, and stay paused under `prefers-reduced-motion` (advance off-screen to an illustrative still, draw once, and offer a Play button calling `loop.start()`).

## Article Series

Use a series only when one article would overload the reader. Each chapter must stand alone while building on shared conventions:

- **Index page:** Opens with framing prose and a compact visual hook, followed by restrained chapter links with one-sentence learning outcomes and **static data-derived thumbnails** (`80–120px`, miniature of each chapter's real hero figure — never a decorative stand-in or per-card animation loop; skip loading thumbnail data where hidden on mobile).
- **Quiet top header `<nav>` above every chapter's `<h1>`:** Series title (link to `index.html`), `Part N of M`, and previous/next arrows (omitting dead ends), paired with footer prev/next + source credits.
- **One shared stylesheet and helper block across all chapters:** Keep CSS tokens, scaffold helpers, and variable-to-color mappings byte-identical across chapter files so color semantics never drift between parts.
- **Keep early-chapter promises:** If Chapter 1 promises a comparison or metric later, a named later chapter computes it — give the capstone a real computed comparison on shared data rather than only a hand-rated summary table (and label any judgment matrix explicitly as judgment).

For pre-delivery visual, touch, dark-scheme, and simulation verification, run the checklist in [D3 visuals](d3-visuals.md) (`## Browser QA`).
