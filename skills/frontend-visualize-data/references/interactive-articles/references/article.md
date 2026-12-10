---
name: article
description: Fully offline D3-ready HTML scaffold, CSS foundation, article layout patterns, state coordination, responsive rendering, and delivery QA for explanations
---

# Article Structure

Articles are self-contained, fully offline explanations. The HTML file should open from disk without a network connection and still render the article, D3 figures, controls, data, styles, and scripts.

## Tech Stack

Use self-contained HTML, CSS, JavaScript, SVG, Canvas, and **D3 v7**. No build tools, no frameworks, no remote resources.

D3 is the primary visualization tool. Bundle it offline by either:

- inlining D3 into `index.html`, or
- loading `./lib/d3.v7.min.js` from the packaged project directory.

Never load D3, KaTeX, TopoJSON, fonts, data, images, or styles from a CDN or remote URL.

## Output Location

Default single-file project layout:

```text
tmp/explaining__creating-interactive-articles/project-name/
  index.html          # standalone article, all CSS/JS/data inline by default
```

D3-heavy or library-heavy project layout:

```text
tmp/explaining__creating-interactive-articles/project-name/
  index.html
  lib/d3.v7.min.js    # local only, package with the zip
  data/source.csv     # optional local data, no remote fetches
```

For a series:

```text
tmp/explaining__creating-interactive-articles/project-name/
  index.html          # series index, itself an article
  01-first-concept.html
  02-second-concept.html
  lib/d3.v7.min.js    # shared local library if not inlined
  data/               # optional local shared datasets
```

Prefer a single HTML file. Use separate local files only when size or maintainability makes one file unreasonable. If separate files are used, deliver the full directory as a zip.

## Fully Offline Rules

No article may depend on:

- CDN scripts or styles.
- Remote fonts.
- Remote images or iframes.
- Runtime API calls.
- Remote datasets.
- Browser extensions.
- Build tools.

Use deliberate system font stacks or bundle licensed local `.woff2` font files under `./assets/`. When the concept genuinely benefits from subtle surface textures, bespoke editorial spot art, or character/object sprites (and `OPENAI_API_KEY` is available at build time), generate local images with `gpt-image-2.6-sunburst` into `./assets/` and load them via relative paths — while keeping all diagrams, axes, hitboxes, waveforms, and data marks sharp in D3/SVG/Canvas. If D3, KaTeX, TopoJSON, d3-sankey, or another library is necessary, inline it or load it from a local bundled file. Do not replace a D3-worthy figure with weaker code only to avoid vendoring D3; bundle D3 instead.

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
  overflow: hidden;
}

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
  font-size: 0.8rem;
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
svg text { font-family: var(--heading-font); }
svg .axis text { font-size: 11px; fill: var(--text-2); }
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

  <section aria-labelledby="section-1-title">
    <h2 id="section-1-title">Section title</h2>
    <p>Prose introduces the idea before the figure asks the reader to act.</p>

    <figure class="figure" id="fig-1" aria-labelledby="fig-1-title" aria-describedby="fig-1-caption fig-1-desc">
      <div class="figure-title" id="fig-1-title">Figure title</div>
      <div class="controls">
        <label for="param-slider">Parameter <span class="value-readout" id="param-value">0.50</span></label>
        <input id="param-slider" type="range" min="0" max="1" step="0.01" value="0.5">
      </div>
      <div class="visually-hidden" id="fig-1-desc">Accessible description of the visual model and what changes with interaction.</div>
      <svg id="fig-1-svg" role="img" aria-labelledby="fig-1-title fig-1-caption"></svg>
      <figcaption class="figure-caption" id="fig-1-caption">
        <span class="figure-label">Figure 1.</span> Caption tells the reader what to notice, not just what is drawn.
      </figcaption>
    </figure>
  </section>

  <footer>
    <p>Sources, data provenance, simplifications, and credits. Built as a fully offline article.</p>
  </footer>
</main>

<script>
(() => {
  "use strict";

  if (!window.d3) {
    throw new Error("D3 v7 must be bundled locally or inlined. Do not load D3 from a CDN.");
  }

  const state = {
    param: 0.5,
    selected: new Set(),
    hovered: null,
    reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches
  };

  const dispatch = d3.dispatch("update", "select", "hover", "step");

  function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }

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

  const store = createStore(state);

  // Visualization modules go in IIFEs. Use D3 for scales, axes, joins, transitions, and interaction.
  // Keep state changes explicit and avoid feedback loops by passing a source string.
})();
</script>
</body>
</html>
```

For single-file delivery, replace `<script src="./lib/d3.v7.min.js"></script>` with an inline local copy of D3 v7 above the article script.

## CSS Foundation

Use CSS custom properties throughout. Reference them from D3-generated SVG via `var(...)` style attributes or by reading computed values when needed.

Typography:

- Body: serif stack for long reading.
- Heading/UI/SVG text: sans stack.
- Monospace: equations, values, short pseudocode.
- No external font loading.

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

Use `.figure-wide` only when width improves comprehension: dense timelines, large matrices, linked views, or side-by-side representations. Do not use wide figures for generic drama.

## Scroll-Driven Layout

Use scroll-driven narrative only when sequence matters. The figure should change because the reader has advanced to a new conceptual step, not because scroll effects look polished.

```css
.scroll-container { display: grid; grid-template-columns: minmax(0, 1fr) minmax(18rem, 24rem); gap: 2rem; align-items: start; }
.scroll-figure { position: sticky; top: 1.5rem; }
.step { min-height: 60vh; padding: 2rem 0; }
@media (max-width: 760px) {
  .scroll-container { display: block; }
  .scroll-figure { position: static; }
  .step { min-height: auto; padding: 1.25rem 0; }
}
```

Implementation rule: `goToStep(i)` must be idempotent. Scrolling backward should produce the correct state from any current state.

## Equations and Pseudocode

Prefer MathML or plain HTML for simple equations. Use KaTeX only if it is locally bundled or inlined. Never load KaTeX from a CDN.

When pairing an equation with pseudocode:

- Stack vertically, equation above pseudocode.
- Keep pseudocode minimal.
- Color-code variables consistently across prose, equation, and figure.
- Reserve fixed height for dynamic values to avoid layout jitter.
- Use a light code background when color-coded variables need to remain readable.

## Hover Cross-References

When a term or variable in prose maps to a visual element, allow hover/focus highlighting in both directions.

Use `data-ref` attributes:

```html
<span data-ref="gradient" tabindex="0">gradient</span>
```

The corresponding figure element uses the same `data-ref`. Hover, focus, and pointer interactions should dispatch the same highlight event.

```js
const dispatch = d3.dispatch("hover");

d3.selectAll("[data-ref]")
  .on("pointerenter focus", function () { dispatch.call("hover", this, this.dataset.ref); })
  .on("pointerleave blur", function () { dispatch.call("hover", this, null); });

dispatch.on("hover.refs", ref => {
  d3.selectAll("[data-ref]").classed("is-highlighted", function () {
    return ref && this.dataset.ref === ref;
  });
});
```

## State Coordination

Use no framework. D3 plus a shared state object is enough for most articles.

For simple linked views, use `d3.dispatch`:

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
  if (!event.selection) {
    dispatch.call("select", null, []);
    return;
  }
  const keys = data.filter(d => inBrush(d, event.selection)).map(d => d.id);
  dispatch.call("select", null, keys);
});
```

For deeper state, use a tiny store:

```js
function createStore(initial) {
  let state = { ...initial };
  const bus = new EventTarget();
  return {
    get: () => state,
    set(update, source = "unknown") {
      state = { ...state, ...update };
      bus.dispatchEvent(new CustomEvent("change", { detail: { state, source } }));
    },
    subscribe(fn) {
      const handler = e => fn(e.detail.state, e.detail.source);
      bus.addEventListener("change", handler);
      return () => bus.removeEventListener("change", handler);
    }
  };
}
```

Avoid feedback loops by passing a `source` string and skipping updates that originated from the current chart.

## Responsive Rendering

Observe the figure container, not the window. Redraw charts with readable text at the new width. Do not rely only on `viewBox` for text-heavy charts, because it shrinks text.

```js
const container = document.getElementById("fig-1");
const ro = new ResizeObserver(([entry]) => {
  const width = Math.floor(entry.contentRect.width);
  if (width > 0) render(width);
});
ro.observe(container);
```

Prevent ResizeObserver loops by observing a wrapper with CSS-determined width and by clearing/redrawing inside a fixed drawing area.

Touch: use pointer events (`pointerenter`, `pointermove`, `pointerleave`, `pointerdown`) rather than mouse-only events.

## Viewport-Aware Simulation

Long-running simulations should run only while visible.

```js
let running = false;
const observer = new IntersectionObserver(entries => {
  running = entries.some(e => e.isIntersecting);
  if (running) tick();
}, { threshold: 0.2 });
observer.observe(document.getElementById("fig-1"));
```

Respect reduced motion. If `prefers-reduced-motion` is true, use stepped updates, still frames, or manual controls instead of continuous animation.

## Article Series

Use a series only when one article would overload the reader. Each article must stand alone.

Index page requirements:

- Introductory prose that frames the series.
- Small concept-specific visual element, such as a sparkline, matrix silhouette, timeline, force-layout thumbnail, or simplified figure.
- Article links with one-sentence learning outcomes.
- No generic card grid unless the cards are the navigation object. Keep cards restrained.

Individual article footers should include back/next links and sources.

## Delivery QA

Before delivery, verify or disclose:

```text
Offline: no remote scripts/styles/fonts/images/data
D3: inlined or local bundled file, no CDN
Runtime: opens without console errors
Responsive: desktop and ~400px width checked
Accessibility: captions, labels, keyboard controls, non-color encodings
Motion: reduced-motion path exists
Learning: at least one prediction/self-explanation/reveal moment
Truth: sources, assumptions, simplifications, and limitations stated
```
