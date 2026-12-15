---
name: frontend-visualize-data
description: "Explain data or a concept by showing it. Use to design, build, audit, or critique a web chart, data visualization, dashboard, data story, editorial visual essay, bespoke D3/SVG/Canvas graphic, interactive web/SVG system or process diagram, or offline D3-first interactive article (explorable explanation, visual tutorial, or live simulation). Not for general app UI or game HUDs (frontend-design-foundations), backend architecture decisions (plan-design-backend-architecture), Markdown/Mermaid repo doc sketches, code-quality PR reviews (code-audit-codebase), terminal dashboards (code-design-cli), or gameplay footage analysis (game-verify-game)."
license: MIT
metadata:
  gc-owner: "erik"
  gc-capability: "interface-design"
  gc-engine: "agnostic"
  gc-platforms: "agnostic"
  gc-status: "draft"
  gc-tags: "data-visualization, d3, charts, bespoke-visuals, interactive-articles, system-diagrams, critique, explanation"
  gc-source: "https://github.com/erikhazzard/vasir-archive/tree/d04347b0d515d4c3c46b5e012e2c334fdabf83bd/.agents/skills"
  gc-source-skills: "design__visualizing-data, explaining__creating-interactive-articles"
  gc-source-revision: "d04347b0d515d4c3c46b5e012e2c334fdabf83bd"
  gc-adaptations: "Flattened into 1-level references with bespoke visual forms, offline local-asset & Motivated Move discipline, and portable craft from MIT-licensed enjalot/moonshine (a8276ff): Honest Figures, system diagrams, 12-dimension explainer critique, anti-performance prose, and mobile/touch/dark-scheme/Canvas/WebGPU QA (full hashes in evals/source.json)."
---

# Visualize Data and Concepts

Explain something by showing it. Choose the procedure that matches the task: quantitative data storytelling, bespoke visual forms, interactive technical articles, system/process diagrams, or adversarial explainer critiques.

## Core Principle

**Truthfulness is the floor; visual revelation is the ceiling.** Never default to stacking generic BI charts or burying a concept under prose when one honest, subject-native visual form lets the reader grasp the system at a glance and inspect the evidence underneath.

## Never Ship These (Root Anchors)

These override default model habits on every triggered run; specifics live in the referenced modules:

- **Never sacrifice statistical or computational honesty.** Keep the protagonist on an exact scale, scale bubble radius by $\sqrt{\text{value}}$, show uncertainty/partial cohorts rather than hiding skew, and never fake a named algorithm's output or let prose counts/controls drift from rendered code and data.
- **Never stack 3–5 disconnected generic charts when one bespoke form fits — and never ship an unfamiliar mark without a 5-second specimen legend.** Reserve standard bars/dots/tables for monitoring, exact lookup, or 1–2 variable claims; for 4+ coupled dimensions, build one unified visual architecture with simultaneously visible companion tracks and an annotated *"How to read one mark"* key. For crafted web explainers, draw custom SVG diagrams instead of Mermaid.
- **Never push the first visual below the fold or burn build mode on a 13-section memo.** Put the finding-first thesis and a living visual hook inside the opening `1440×900` viewport; in build mode, keep chat summaries brief and invest in D3 geometry, collision avoidance, and headless browser pixel QA.
- **Never recycle boilerplate aesthetics or leak prompt/build chrome.** Derive ground, palette, and typography from the subject (rejecting both purple-SaaS clichés and blind warm-oatmeal + serif + `//` eyebrows); delete decorative `LIVE` dots, hype verbs, emoji icons, and reader-facing stack notes (*"Built offline with D3"*).
- **Never make runtime network requests in standalone web builds.** Keep finished `index.html` builds 100% offline (local/inlined D3 v7, local assets only; never remote CDNs, fonts, or APIs).

## Pick the Procedure

Read only the procedure(s) the request needs. Sizes show context cost.

### 1. Procedure Guides (pick 1–2)

| You are asked to | Read | What it gives you |
| --- | --- | --- |
| Show or audit quantitative data: choose a form, audit framing, build a chart, dashboard, or data story | [Data visualization](references/data-visualization.md) (24K) | Editorial diagnosis, normalization, uncertainty/provenance truth audit, and Build vs. Audit/Design output modes (tagged Empirical / Consensus / Historical / House). |
| Build a memorable editorial data story, multi-variable brief, historical plate, or bespoke visual showcase | add [Bespoke visual forms](references/bespoke-visual-forms.md) (16K) | Form-register gate, 6 bespoke architectures (Minard flow, composite glyphs, Marimekko, keyed-morph, Du Bois/radial, live mechanisms), 5-second specimen legend, subject-native art direction, and build-time local assets. |
| Explain a technical mechanism with an offline interactive article or live concept simulation | [Interactive articles](references/interactive-articles.md) (29K) | Alignment grill (for new underspecified explainers only), concept model, learning contract, dependency-ordered pedagogy, and Honest Figures rules. |
| Design or draw an explanatory system, architecture, relationship, or process diagram | [System diagrams](references/system-diagrams.md) (12K) | One-relation-per-diagram rule, node-vs-link discipline, directional ports, icon-tile vs. labelled-box grammar, inline glyphs, mobile layout floor, and 8-point screenshot audit. |
| Adversarially critique, review, or grade an interactive article, visual essay, or explainer spec | [Explainer critique](references/explainer-critique.md) (12K) | Read-only Steelman-first audit, `PUBLISH`/`REVISE`/`RETHINK` verdict, 12-dimension S–F scorecard, conditional checks, Slop Repair diagnostic, and topic-swap visual audit. |

### 2. Shared Build & Drafting Modules (load only during implementation / prose drafting)

Skip these during Phase 0 alignment grills, outline-only responses, and read-only critiques unless a specific code/layout defect requires checking them:

| Load when | Read | What it gives you |
| --- | --- | --- |
| Scaffolding a standalone offline HTML/CSS/JS article or multi-chapter series | [Article scaffold](references/article-scaffold.md) (25K) | Zero-build offline HTML/CSS template (`≥13px` axes, zero footer leakage), `cssVar`/`figure()`/`visibleLoop()`/`loadJSON()` helpers, two-tier hover+pin `data-ref` part targeting, and series conventions. |
| Writing D3/SVG/Canvas/WebGPU figures or running final browser pixel QA | [D3 visuals](references/d3-visuals.md) (40K) | D3 v7 recipes, inverse output-dragging & detents, Canvas/WebGL/WebGPU/KaTeX dark-scheme handling, clamped color ramps, Phones & Touch (`≥13px`, one-finger scroll), live `aria-label`/JS reduced-motion, and canonical Browser QA. |
| Drafting or editing explanatory article prose, headings, or captions | [Reader prose](references/reader-prose.md) (18K) | 13 reader-expectation mandates, Anti-Performance rules, banned AI sentence shapes, Slop Repair & Dead Compliance contrastive examples, and the unified pre-delivery editing pass. |

## Telling Them Apart

- **Real or observed numbers** → start with **Data visualization** (add **Bespoke visual forms** for narrative or multi-dimensional pieces; skip bespoke overhead for exact lookup tables or routine monitoring).
- **How a mechanism works by playing with it** → start with **Interactive articles** (add **Bespoke visual forms** for art direction/hooks; load the Shared Build & Drafting Modules only in Phase 4).
- **How named components relate, contain, or pass work** → use **System diagrams** standalone (adding **Article scaffold** / **D3 visuals** when shipping a standalone web page) or add it inside an interactive article or brief.
- **Critique or audit** → use **Explainer critique** for interactive articles, visual essays, and explainer specs (embedding **Data visualization** Pass 7 truth proofs on hybrid data essays), and **Data visualization** Audit Mode for purely quantitative charts or dashboards. Never run an alignment grill on an audit.
- **Mixed article with quantitative charts** → apply **Data visualization** truth rules to those charts.
- **Intake gate:** **Interactive articles** asks ~5 alignment questions only for new, underspecified explainers; ask fewer—or none—when answers were given or the user asked for a direct build, small edit, or audit.

## What These Procedures Assume

- **Stack boundary:** Respect an existing host repository's stack (e.g., React + D3 inside a React app); default to zero-build standalone offline HTML + local/inlined D3 v7 for self-contained data stories, diagrams, and interactive articles; return read-only Markdown for audits and critiques.
- **Data grounding:** Inspect actual records before committing to any headline; disclose unvalidated, partial, or skewed data explicitly.

## What Holds for Every Procedure

- Paths inside this package are relative to the referencing file; output files (`index.html`, `data/`, `assets/`, `lib/`) are relative to the workspace.
- The destination project's instructions and the user's scope come first. A procedure adds judgment; it grants no extra authority or unrequested approval gates.
- Deliver what was requested, verify rendered pixels via [D3 visuals](references/d3-visuals.md) (`## Browser QA`) when building with a browser available, and state which procedures you used.

## Other Skills

Use these where installed; if absent, carry on and note any missing specialist judgment.

- `frontend-design-foundations` for surrounding app chrome, typographic scale, elevation tokens, control states, and motion recipes; visualization encoding and argument live here.
- `plan-design-backend-architecture` for deciding the underlying backend architecture or scalability tradeoffs (not merely drawing an explanatory diagram of an existing or decided design).
- `writing-style-prose` only when the user requests one of its specific house narrative voices; default interactive-article technical prose follows [Reader prose](references/reader-prose.md).
