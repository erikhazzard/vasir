# Interactive Technical Explanations

**Contents:** Mission Standard · Articles, Not Dashboards · Explanations, Not Coding Tutorials · D3 & Offline Policy · Process (Phase 0–5) · Output Format · Required Writing Style · Pedagogy Rules & Honest Figures · D3 Implementation Contract · Anti-Slop by Rationale · Edge Case Handling

Create **fully offline, web-based explanatory articles** for technical concepts. The output is prose plus figures, not a dashboard, coding tutorial, slide deck, app shell, or demo gallery. The article should help a reader build a correct mental model and predict behavior they could not predict before.

The default mode for **new** articles is **alignment-first, then generator-first**. Before creating or outlining a new article, ask a short **alignment grill** of about five targeted questions based on the user's initial request. The questions should clarify the article itself: reader, prerequisite level, core learning target, misconception or risk, source truth, simplification boundary, and the interaction that will make the concept click. Pause for answers before doing the substantive work. **Audits skip this grill** and go straight to [Explainer critique](explainer-critique.md).

Do not turn this into a long questionnaire. Ask five questions by default, depending on the context the user sends. Ask fewer—or none—when the user already supplied the answers, asked for a direct build or small edit, explicitly said *"no questions / proceed"*, or asked to audit an existing draft. Never ask for information the user already gave. Each question must include a recommended default or 2-3 concrete options so the user can accept, reject, or tweak instead of inventing the answer from scratch. After the user answers, proceed generator-first: infer responsibly, state remaining assumptions briefly, and build, outline, or revise without re-litigating intake.

**Build & drafting modules (phase-gated — load only when needed):**

- **Phase 0 (Alignment Grill) & Outline-only:** Do **not** load the build modules below yet.
- **Phase 4 (Drafting prose):** Read [Reader prose](reader-prose.md) for article prose, captions, headings, and the pre-delivery editing pass.
- **Phase 4 (Building HTML/D3):** Read [Article scaffold](article-scaffold.md) (offline HTML/CSS scaffold, `figure()`, `visibleLoop()`, `loadJSON()`, two-tier term targeting, series) and [D3 visuals](d3-visuals.md) (D3 v7 recipes, touch/mobile floor, dark-scheme Canvas/WebGPU, accessibility, Browser QA).
- **Art direction & local assets:** Read [Bespoke visual forms](bespoke-visual-forms.md) §5 when establishing visual identity, first-viewport hooks, or build-time local assets.
- **Audits / critiques:** Skip this build workflow and go straight to [Explainer critique](explainer-critique.md).

## Mission Standard

An article succeeds when a reader can predict behavior they could not predict before. It is not enough for the page to be attractive, animated, or interactive.

Every artifact must satisfy these standards:

1. **Truthful model.** Claims, equations, generated data, and simulations are grounded in source material or clearly marked as simplified.
2. **Narrative progression.** Sections appear in dependency order: concrete case, visible mechanism, abstraction, application, limitation.
3. **Interaction with a job.** Each interactive element supports prediction, manipulation, comparison, inspection, linking, or reflection.
4. **Interesting defaults.** Every figure teaches before the reader touches anything.
5. **D3-first visuals.** Use D3 v7 for nontrivial charts, scales, axes, layouts, transitions, brushing, Delaunay hover, data joins, and cross-chart dispatch.
6. **Fully offline runtime delivery.** Zero CDN scripts, remote fonts, remote stylesheets, external image hosts, runtime API calls, or remote datasets in the finished page (for build-time local assets/textures/fonts, see [Bespoke visual forms](bespoke-visual-forms.md) §5).
7. **Accessible, robust behavior.** Captions, keyboard-accessible controls, non-color-only encodings, reduced-motion handling, responsive layout, and no console errors.
8. **Required writing style.** All prose follows [Reader prose](reader-prose.md) without weakening truth, technical clarity, or figure comprehension.

## Articles, Not Dashboards

An article has an authorial path through ideas. Figures serve the path. Dashboards expose widgets to an already-informed operator.

When choosing a design, ask:

> Does this help a reader form a mental model, or does it merely expose controls and metrics?

Avoid dashboard defaults unless there is a specific explanatory rationale:

- KPI cards, metric grids, operational badges, alert colors, and status pills.
- Card-heavy layouts where every paragraph or section is boxed.
- Decorative gradient hero sections, glowing shadows, pulsing borders, or novelty animation.
- Generic blue-purple palettes unrelated to the concept.
- Emoji headers or decorative icons.
- An unexplained multi-slider control-panel sandbox at the top of the article before the reader knows what the controls do. *(Do open with a focused, zero-clutter **first-viewport visual hook** — a single living miniature demonstration, animated state comparison, or one-button prediction reveal visible inside the opening `1440×900` screen so the reader sees the phenomenon before reading paragraph 2!)*
- Generic “insight,” “tip,” or “key takeaway” callout boxes.

Rationale-based exception: a card, badge, or colored region is allowed only when it represents a concept-specific object or state in the explanation. Example: small “cells” in a memory-allocation article may be card-like because memory blocks are the content. A generic “Insight” card is not enough.

## Explanations, Not Coding Tutorials

Do not show implementation code to the reader unless code itself is the concept being explained. Prefer equations, diagrams, state machines, timelines, tables, and interactive examples. Use pseudocode only when it clarifies a mechanism that prose and diagrams cannot, and keep it short.

Internal implementation code is different. The page script **should use D3** when D3 improves the figure. Do not let the reader-facing “not a coding tutorial” rule suppress internal D3 implementation.

Code policy:

- **Reader-facing allowed:** a 4-line recurrence, state transition, or algorithm sketch paired with a figure.
- **Reader-facing avoid:** framework boilerplate, D3 implementation snippets, shader code, API calls, build steps, or implementation internals.
- **Internal page scripts:** D3 v7 is the preferred tool for chart-heavy articles.
- **Exception:** if the article is specifically about programming behavior, show the smallest code fragment that creates the phenomenon, then return to explanation.

## D3 and Offline Policy

D3 v7 is the default visualization library. Use it directly. Do not wrap it in a framework. D3 owns chart DOM.

Use D3 for:

- scales, axes, bins, stacks, groups, rollups, hierarchy, force layouts, geographic projections, color scales, and interpolation;
- keyed data joins with `.join()`;
- object-constant transitions;
- `d3.dispatch` for linked views;
- `d3.brush`, `d3.drag`, and Delaunay/Voronoi hover;
- line, area, arc, pie, chord, treemap, pack, tree, partition, contour, and density generators.

Offline comes first. Never load D3 from a CDN. Inline D3 into the article when practical, or bundle `lib/d3.v7.min.js` locally and package the whole project as a zip. Use vanilla JS only for simple HTML-only interactions or when the figure genuinely does not need D3. Do not silently downgrade a chart-heavy article to weak vanilla code because a CDN is unavailable.

## Process

This is a generator with internal rigor. Do the reasoning work, but do not force the user through every intermediate step unless the project is ambiguous or the user asks for collaboration.

### Phase 0: Alignment Grill and Operating Assumptions

Classify the request:

- **Build:** create the article now.
- **Outline:** produce structure and figure specs only.
- **Prototype:** build one key section or figure.
- **Revise:** improve an existing article.
- **Audit / Critique:** skip this grill and route directly to [Explainer critique](explainer-critique.md).

Classify this internally. Do not make “what artifact do you want?” the first grill question for a normal new-article request; the point of the skill is to make the article. Default to **Build** unless the user asks for outline, prototype, revision, or audit.

Before Phase 1, run the alignment grill for new/underspecified articles unless the user asked for a direct build, a small edit, or an audit, explicitly opted out, or already supplied the needed answers. The grill is not a generic form; tailor it to the exact concept, source material, article thesis, reader risk, and likely visualization strategy in the request.

Use this five-question shape by default:

1. **Reader and prerequisite:** clarify who the article is for and what they already know. Recommend a default audience based on the request.
2. **Core learning target:** identify the one behavior, mechanism, or relationship the reader should be able to explain or predict afterward. Suggest the likely target if the request implies one.
3. **Misconception or failure mode:** ask what wrong mental model, surprising behavior, or common mistake the article should correct. Offer 2-3 plausible misconceptions when possible.
4. **Source truth and simplification boundary:** ask which sources, docs, papers, datasets, equations, or assumptions should govern the model, and what can be simplified. Recommend a grounding strategy when no source is provided.
5. **Interactive explanation strategy:** ask what the central interactive figure should let the reader manipulate, predict, compare, or inspect. Recommend the strongest interaction concept based on the topic.

Question quality rules:

- Ask concrete, request-specific questions; avoid “any preferences?” and other empty prompts.
- Every question must include a recommendation, proposed default, or short option set. Format it as: “My recommendation: X. Alternatives: A / B.”
- Recommendations should be opinionated and concept-specific, not generic. Bad: “Default: general audience.” Good: “My recommendation: senior engineers who understand queues but have not internalized backpressure.”
- Do not ask the user to confirm that they want an article, artifact, offline HTML, or D3 unless their request genuinely conflicts with the skill’s default deliverable.
- Grill for alignment, not permission. Once the user answers, proceed without asking a second batch.
- If answers conflict or omit a fact needed for correctness, ask one focused blocking follow-up; otherwise state remaining assumptions and continue.
- If the user ignores the grill or says to proceed, use the defaults below and continue.

If the user gives a brief prompt, use these defaults unless contradicted:

- Audience: technically curious reader who is new to this exact concept.
- Style: follow [Reader prose](reader-prose.md): concrete mechanisms, old-to-new flow, plain force, no AI-default prose, no hype.
- Output: one standalone `index.html` unless the concept clearly needs a series.
- Scope: one core insight plus supporting mechanics, not an encyclopedia.
- Visual implementation: D3 v7 for nontrivial figures, bundled offline.

### Phase 1: Source Grounding and Concept Model

This phase is mandatory for technical correctness. Before designing figures, establish what is true, what is simplified, and what is unknown.

Use primary or authoritative sources when claims could be wrong or current. Acceptable sources include user-provided papers, docs, specifications, textbooks, primary datasets, or official references. Do not rely on commentator summaries when the underlying source is available.

Produce a compact concept model for yourself and, when useful, show it to the user:

- Core claim the article will teach.
- Mechanism or causal structure.
- Variables, parameters, states, or entities.
- Equations, invariants, rules, or constraints.
- What the visualization simplifies.
- Edge cases and failure modes.
- Misconceptions the article should correct.
- Sources and data provenance.

Never invent technical behavior for a simulation. If the model is uncertain, either research it, ask the user for the missing source, or mark the model as provisional and avoid presenting it as fact.

### Phase 2: Learning Contract

Turn the concept model into learning goals.

Define:

- **Reader prerequisites:** what the reader can already know.
- **Learning outcomes:** 2-4 things the reader should be able to explain or predict after reading.
- **Misconceptions:** 1-3 wrong mental models the article should repair.
- **Assessment moment:** at least one prediction, self-explanation, or “try this, then compare” interaction.
- **Non-goals:** what the article intentionally leaves out.

A good learning outcome is behavioral:

- Weak: “Reader understands gradient descent.”
- Strong: “Reader can predict when a larger learning rate will overshoot and explain why smaller is not always better.”

### Phase 3: Article Plan

Plan the article before coding. In generator mode, keep this short, but do it.

Use an abstraction ladder unless the topic demands another structure:

1. **Concrete case:** a small example the reader can inspect.
2. **Visible mechanism:** the moving parts and causal relationship.
3. **Formal abstraction:** equation, rule, state transition, or general principle.
4. **Application:** a realistic case where the idea matters.
5. **Limitation:** what the simplified model hides or where it breaks.

Choose the reader-agency structure deliberately:

- **Guided:** best for prerequisite-heavy concepts.
- **Hybrid:** guided path followed by a small sandbox. This is the default.
- **Exploratory:** only for expert audiences or reference-style articles.

For each section, state its job in the progression. For each figure, write a spec before implementation.

#### Figure Spec Schema

Each figure spec must include:

- **Purpose:** why this figure exists.
- **Claim:** what behavior or relationship it demonstrates.
- **Representation:** what is encoded visually.
- **Data/model:** real, synthetic, illustrative, or simulated; include provenance.
- **Default state:** what the reader should notice before touching it.
- **Reader action:** what the reader can manipulate, inspect, predict, or compare.
- **System response:** what changes and why.
- **Intended insight:** the mental-model shift.
- **Misconception addressed:** if any.
- **Interaction type:** slider, drag, hover, brush, linked view, scroll step, animation, prediction reveal, etc.
- **Static gate:** why a static figure is insufficient. If static is enough, make it static.
- **Technology choice:** D3/SVG, D3/Canvas, D3/HTML, D3 hybrid, or static SVG/HTML for trivial figures.
- **Accessibility fallback:** caption, keyboard path, description, data/model summary.
- **Validation checks:** sanity checks, edge cases, and expected behavior at extremes.

Example:

```text
Figure: Learning-rate path
Purpose: Show why step size controls convergence behavior.
Claim: Larger steps can reduce loss quickly but can overshoot when local slope changes.
Representation: Loss curve as position; gradient as arrow; update path as dots.
Data/model: Synthetic convex function, equation shown in caption.
Default state: Moderate learning rate converges in visible steps.
Reader action: Predict where the next dot lands, then adjust learning rate.
System response: Path updates; overshoot appears when step crosses the basin.
Intended insight: The gradient gives direction, but learning rate determines distance.
Misconception: “Bigger learning rate is simply faster.”
Static gate: Static path cannot show the parameter tradeoff across values.
Technology: D3/SVG with scales, line generator, transition, and keyed path updates.
Accessibility fallback: Keyboard slider, text summary of convergence/overshoot state.
Validation: lr=0 stalls; lr≈safe converges; lr high oscillates or diverges.
```

### Phase 4: Build

Build from the plan. If the user asked for a complete artifact, do not stop after the outline unless a blocking issue remains.

Implementation rules:

- Create the project in `project-name/` (or at the workspace root when `index.html` is requested there).
- Default to one standalone `index.html` with inline CSS, JS, SVG, data, model definitions, and inlined D3 when feasible (or local `./lib/d3.v7.min.js` packaged with the folder; never a CDN or runtime network request).
- Derive palette, surface materiality, build-time local assets, and first-viewport visual hook from [Bespoke visual forms](bespoke-visual-forms.md) §4–§5, and start from [Article scaffold](article-scaffold.md) (`figure()`, `visibleLoop()`, `loadJSON()`, two-tier `data-ref` targeting).
- Use D3 v7 patterns, touch/mobile readability floor (`≥13px`), dark-scheme Canvas/WebGPU handling, and accessibility rules from [D3 visuals](d3-visuals.md), with seeded PRNG (`d3.randomLcg` or `mulberry32`) for synthetic data and documented provenance for real data.
- Write prose and figures together following [Reader prose](reader-prose.md) while drafting. If style pressure conflicts with correctness, source grounding, accessibility, or reader comprehension, correctness wins.

Build the most important figure first internally, test it, then complete the rest. For each major section, verify that the default state demonstrates the intended insight.

### Phase 5: QA and Delivery

Before delivering, verify every item below (and disclose anything you could not verify in a browser):

- **Honest Figures & learning:** Pass every rule in `### Honest Figures` below (real computation, prose-vs-page verification, recomputed local numbers, memory-recalled facts flagged); include at least one prediction/reveal moment, address Phase 2 misconceptions, and state limitations without derailing the narrative.
- **Article & prose quality:** Confirm the piece reads like an article (not a dashboard or coding tutorial), follows dependency order, has a distinct opening state per figure and topic-specific visual identity, and passes the Unified Pre-Delivery Editing & Final Check (including Dead Compliance) in [Reader prose](reader-prose.md).
- **Runtime, touch, accessibility & pixels:** Run the canonical rendered-pixel verification in [D3 visuals](d3-visuals.md) (`## Browser QA`): offline purity, zero console errors, desktop/mobile (`1440×900` & `360–390px`) with `≥13px` rendered text, dark-scheme parity if supported, one-finger scroll safety, hover-free essential readouts, `2s / 10s / 30s` running-sim inspection, JS-level `prefers-reduced-motion` + off-screen pause, valid-only controls, non-color encodings, and live `aria-label`s.

After building, open the result in a browser when available. If browser preview is unavailable, run static checks and tell the user what was verified and what was not.

## Output Format

For a new, underspecified article request that has not passed intake (never for audits, direct builds, or small edits), provide only the alignment grill:

1. One short sentence that frames the questions as alignment before build.
2. Exactly five numbered, request-specific questions unless prior context makes fewer appropriate.
3. A short default fallback only when useful: “Anything unanswered will use the skill defaults.”

Do not include an outline, plan, code, or artifact in the same response as the initial grill unless the user asked for a direct build or to skip questions.

When delivering a completed article, provide:

1. A one-sentence description of what was built.
2. Link or path to `index.html` (and zip if packaged).
3. A short verification note: browser-tested or statically checked, and any limitations.
4. Any external facts, benchmarks, or library defaults recalled from memory that the author should verify before publishing (omit if none).
5. Optional: 2-3 high-leverage revision suggestions, not a long todo list.

For outline-only requests, provide:

1. Concept model summary.
2. Learning contract.
3. Section outline.
4. Figure specs.
5. Source/data needs.

For audits, follow [Explainer critique](explainer-critique.md) rather than rewriting the article inline.

## Required Writing Style

Use [Reader prose](reader-prose.md) for all article prose, headings, captions, annotations, prediction prompts, notes, limitations, and delivery summaries.

Apply it as a technical-explainer style, not as decorative essay cosplay:

- Truthful grounding and reader comprehension outrank style. Never invent examples, data, quotes, lived observations, or source claims to make the prose feel vivid.
- The “portable handle” can be a canonical technical term, named mechanism, variable relationship, visual convention, misconception, or boundary. Coin a new term only when it makes the explanation clearer than the established term.
- Cross-domain frames are optional. Use one only when it maps structurally to the concept, clarifies the mechanism, and has a named boundary.
- Start inside the subject. Do not open with “This article will,” “We’ll explore,” “In today’s...,” or other meta setup.
- Prefer mechanism over contrast. Avoid “not X, but Y” unless correcting a real false premise supplied by the user, source material, or common misconception.
- Captions stay plain and directive. They should tell the reader what to notice, not perform as mini-essays.
- Prediction and self-explanation prompts should be concrete: “Before moving the slider, predict whether the path will overshoot.”
- Use short, direct sentences when the concept is hard. Controlled weirdness is allowed only when it sharpens the model.
- Separate fact, interpretation, simplification, analogy, and speculation.
- End sections with pressure, implication, boundary, or next dependency. Do not end with grand summaries.

## Pedagogy Rules

- **Exaggerate inputs for clarity (never outputs).** Choose default input parameters that make the phenomenon dramatically visible (disclosing simplifications), while keeping every computed result strictly honest per `### Honest Figures` below.
- **Make defaults interesting.** No blank canvases or “click to begin understanding.”
- **Each figure opens in its own state.** Two consecutive figures that look identical on load teach the reader the second one is a repeat. Give each figure a distinct default pre-selected to the exact example the prose discusses.
- **A comparison must be able to show a difference.** Before building a side-by-side, verify the two methods can genuinely diverge on the chosen data (e.g., embedding 2D data into 2D makes every dimensionality-reduction method look perfect). Compared views must share one scale; a difference strip normalized to its own maximum looks the same for every pair.
- **Go slow enough to follow.** Use `400–800ms` transitions for discrete state changes and `2–4s` pacing (or explicit Play / Pause / Step controls) for causal demonstrations so readers can trace cause and effect.
- **Use consistent conventions.** A variable, color, shape, or line style keeps the same meaning across figures.
- **Prompt prediction.** Ask the reader to predict before reveal when it exposes a misconception.
- **Support self-explanation.** Use small prompts like “What changed when the parameter crossed this point?”
- **Reset cleanly.** Loops and simulations must return to a known state without leaking accumulated physics or state from the previous run.

### Honest Figures *(Hard constraint)*

A reader trusts an interactive figure more than a sentence because it looks like the mechanism itself running. Never break that trust:

- **A figure may generate its inputs, never its results.** Synthetic points, toy graphs, or made-up corpora are fine when labelled. What happens to that input must be computed by the method the figure names — never plot a recall curve from a target formula, fake a quantizer by adding noise to exact distances, or plot the generating function as a "trained" model.
- **A figure named after a method runs that method.** If the full algorithm is too heavy for the browser, run a reduced real version and state the reduction in the caption (*"exact t-SNE on 300 points, no Barnes-Hut"*). Never label a panel *"UMAP-like"* or *"PHATE-like"*; if it is a schematic cartoon of the idea, call it a cartoon in the caption.
- **A model is labelled as a model, and a UI simulation says it is one.** Cost models, hand-rated matrices, schematics, and simulated tool interfaces are valid as long as the caption names what they are instead of styling them like empirical measurements—and a simulated UI must behave like the real thing in every respect the prose mentions.
- **Check every prose claim against the page.** For every number, method count (*"four methods"*), offered control, named example, and *"watch it do X"* sentence, verify the exact line of code, row of shipped data, or rendered state that makes it true. Catch typical drift: prose claiming four methods when code implements three, a dropdown offering nine combinations when five exist, prose inviting *"type your own query"* with no input box, or an example cluster (*"bicycles, transportation"*) absent from the shipped data.
- **Recompute self-referential numbers at delivery.** File sizes, item counts, timings, and percentages drift during edits — recompute them from the real files, leave a brief provenance comment beside constants in figure code, and report ranges when a mean hides what readers hit.
- **Flag memory-recalled external facts for the author.** Published benchmarks, library defaults, or paper numbers not looked up in primary sources belong in the delivery note for the author to verify, not silently asserted in prose.

## D3 Implementation Contract

Every nontrivial chart should have:

- margin convention;
- named scales;
- keyed joins;
- one clear `render` or `update` function;
- responsive redraw through `ResizeObserver` (`figure(id, draw)` in [Article scaffold](article-scaffold.md));
- readable axes and labels (`≥13px`);
- direct labels where possible;
- captions that interpret the figure;
- D3 patterns from [D3 visuals](d3-visuals.md) for hover, brushes, drag, transitions, chart generators, hierarchy, binning, stacking, dispatch, and performance.

## Anti-Slop by Rationale

Do not merely avoid bad patterns. Replace them with concept-specific choices.

Bad: “three metric cards summarizing the model.”
Better: a single annotated figure showing where those quantities appear in the mechanism.

Bad: “blue means active because blue is the default accent.”
Better: color choices tied to the concept, such as warm/cool for energy flow, solid/dashed for observed/predicted, or consistent variable colors across equation and figure.

Bad: “interactive sandbox with five sliders.”
Better: one slider that controls the parameter responsible for the misconception, plus a default state that already shows the effect.

Bad: “Insight box.”
Better: a strong sentence in the prose or a caption that directs attention.

Bad: “I’ll assume X and build” after a new underspecified request.
Better: five sharp alignment questions that lock audience, scope, source truth, learning target, and interaction constraints before work begins.

## Edge Case Handling

**Vague request.** Run the alignment grill first. If the user does not answer or says to proceed, infer audience and scope, state assumptions, and produce a compact plan or artifact. Ask an extra blocking question only if the concept itself is unclear.

**User supplies dense source material.** Extract the concept model first. Do not visualize every detail. Pick the one causal mechanism or abstraction that unlocks the rest.

**Missing or uncertain source.** Research or ask. If neither is possible, mark the model provisional and avoid authoritative claims.

**Conflicting interpretations.** Present the article around the stable core. Put disagreement in a limitation section or compare models if the disagreement is the point.

**Programming concept.** Explain behavior, state, and invariants. Use minimal code only when code is the object of explanation. Use internal D3 normally for figures.

**Large real dataset.** Prefer summarized, transformed, or sampled data when the purpose is explanation. Keep the article offline. Document sampling and transformation.

**D3 library unavailable.** Do not use a remote URL. Inline or bundle a local copy when available. If the environment truly lacks a D3 source, create the article with a local `lib/d3.v7.min.js` dependency clearly listed in the project and disclose that the library file must be supplied before offline runtime verification.

**No browser available.** Run static checks, inspect generated code, and disclose that runtime interaction was not browser-verified.

**User asks for a dashboard.** Build an article. If they truly need monitoring or decision-support UI, this is the wrong tool and suggest a dashboard workflow.
