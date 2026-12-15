# System, Relationship & Process Diagrams

Read this reference when designing or building a diagram that shows how named things relate — architecture, data/request flows, containment, trust boundaries, protocols, or before-and-after processes — in D3/SVG for an explanatory article, technical visual essay, or design brief.

**Contents:** 1. Match Existing Vocabulary · 2. Information Design (What Gets a Node or Link) · 3. Visual Grammar (Icon Tiles vs. Labelled Boxes) · 4. Text, Inline Glyphs & Interactivity · 5. Mobile Layout & Readability Floor · 6. Screenshot Audit & Pattern-Wide Fixes

---

## 1. Match Existing Vocabulary First

Before drawing anything, inspect any existing diagrams in the article or referenced sibling piece:

- Note the surface treatment (plain background vs. framed), where labels sit relative to marks, how links are routed and named, what dashed strokes mean, and which hue families exist.
- Match that grammar rather than inventing a second style. **A reader learns each mark once.** Drawing the same kind of component two different ways in the same piece forces them to re-learn the legend.
- When borrowing a style from another article, borrow the **grammar** (how a component, link, and boundary are drawn); the subject's nouns stay new.

---

## 2. Information Design: Decide What the Diagram Says

Write **one sentence** the diagram must make true for a reader who only looks at the picture (e.g., *"An order is saved before it is queued, and the slow work happens at the print partner"*). If you need *"and also"* for a second kind of relation, you have **two diagrams**.

- **One kind of relation per diagram.** Runtime traffic and deployment topology are different questions about the same boxes; so are *"who can reach it"* and *"what it contains"*. Drawn together, one set of arrows obscures the other. Split them into two diagrams and **keep shared zones and tiles in the same spatial positions** across both so the reader's eye carries one onto the other.
- **Never repeat the previous diagram.** If Figure 1 shows today's architecture, Figure 2 shows the proposal alone. Side-by-side *"today vs. proposed"* earns its place only when compared mark-for-mark (two aligned rows sharing a structure, or a two-state toggle).
- **Sequence instead of cramming.** When a dense system has multiple paths through it, build a **stepper**: keep the full short-named step list visible in a column beside or beneath the drawing, and highlight one path at a time. Whenever paragraphs after a diagram ask the reader to simulate state transitions in their head, turn those paragraphs into steps.
- **Do not reach for Mermaid for crafted explainers.** Hand-designed D3/SVG gives exact port direction, legible labels at phone width, consistent glyph grammar, and clean linking to prose — Mermaid layouts fight all four.

### What Gets a Node vs. a Link

- **A node is a thing that persists.** Services, stores, queues, actors, files, devices. Keep each diagram to roughly **3 to 12 nodes**; past that, split or sequence.
- **Vocabulary-only diagrams are valid.** A set of nodes with no links works well early in an article to introduce the pieces (icon + name) before connecting them. Arrange them as an explicit set (a grid or unlinked row) so they do not read as a sequential pipeline.
- **Audit orphan nodes.** In a linked diagram, inspect every node that no link touches: either a missing relation belongs on it, or it is pure context/zone membership and should look visually distinct.
- **An event, schedule, or action is a link, not a box.** Name it with a short verb or verb phrase on the line (`"nightly export"`, `"writes"`, `"validates"`).
- **Split separately owned or deployed pieces.** Two components that are deployed, owned, or changed independently are two nodes, even when engineers mention them in one breath.
- **Collapse homogeneous multiples.** Many identical instances treated the same way are one node with a compact count badge (`4`, `N`), not four copied boxes.
- **Use real or plausible domain names.** Placeholder letters (`"A"`, `"Service 1"`) clash with concrete prose.

### Position, Direction & Boundaries Carry Meaning

- **Fix port sides consistently.** For flowing systems, establish which sides mean what — outputs leave on the right or bottom, inputs arrive on the left or top — on every node, so readers distinguish inputs from outputs by geometry alone.
- **Rows imply sequence.** Lay independent items in a grid or separate groups so the eye does not read order where none exists.
- **Boundaries are zones.** An account, team, machine, process, or trust boundary is a labelled container (box, corner brackets, subtle tint, or dashed frame) that tiles sit inside. Something that exists on the boundary's edge is a line crossing it.
- **Keep short linear processes wide.** A 3–6 step process reads cleanly as one left-to-right row; before-and-after comparisons stack as two rows with step 1 vertically aligned.

---

## 3. Visual Grammar: Icon Tiles vs. Labelled Boxes

Default to **icon tiles** for named persistent components; switch to **labelled boxes** when nodes are sentences, decisions, quoted requirements, or formulas. Mix tiles with a single `note` callout box only when one remark needs emphasis.

- **Put the glyph inside the tile, and the label outside it.** Rounded-square tiles holding a clean icon with external labels prevent cramped text overflow and let real component names breathe without resizing boxes awkwardly.
- **One glyph per kind of thing.** Every database uses the same cylinder; every queue uses the same stack; two instances differ by label. Never put two icons on one tile — show a second fact as a count badge or dashed outline.
- **One shared glyph grammar.** Draw all custom icons on one uniform grid (e.g., `24×24` viewBox, consistent `1.5px` stroke in the family's tone over a pale tinted wash, rounded line joins). Never use emojis as architectural icons — they render inconsistently across platforms and ignore semantic color families.
- **Orthogonal links with rounded corners and clear arrowheads.** Give each link its own non-overlapping port and route it around tiles and labels. Make direction explicit: one-way arrowhead by default, double-headed for bidirectional read/write, headless only for undirected association.
- **Link labels carry direction and never hide their line.** Place a short verb label beside (or cleanly breaking) a straight run longer than the label itself, paired with a tiny directional arrow mark if the link is long or crosses space so readers reading the label still know who acts on whom. Omit labels on links whose meaning is obvious from the endpoints.
- **Color means family — cap at ~4 semantic families.** Reserve hue for distinct families (e.g., `flow`/traffic, `data`/storage, `control`, `access`/auth), defined via CSS custom properties that remain legible in every color scheme the page supports, plus one focus accent. Explain every color family in the caption.
- **Dashed has one meaning per article.** Pick either *"not built yet / proposed"* or *"nothing passes / blocked"*, never both in the same piece, and state that meaning in the caption. Solid means active/present.
- **Keep the inner diagram canvas plain.** Draw directly on the figure background (matching any existing plain or framed `.figure` container from §1) with no extra inner grey floor or gratuitous texture (reserve archival/paper textures for historical or editorial plates in [Bespoke visual forms](bespoke-visual-forms.md) §5). Never animate dashed lines at rest — motion belongs to a state change the reader caused or stepped through.

---

## 4. Text, Inline Glyphs & Interactivity

- **Captions orient; prose advances.** Put what the figure shows and how to decode its marks/colors/dashes inside `<figcaption>`. Do not write a prose paragraph underneath merely describing the diagram; prose immediately following the figure moves the argument forward. Keep mark explanations proximal: a paragraph that explains a mark belongs directly under the figure carrying that mark.
- **Introduce complex vocabularies once.** In a multi-diagram piece, introduce component glyphs early (and mark/link families in a small key drawn with the exact same SVG primitives so the key cannot drift from the diagrams).
- **Reuse miniature glyphs inline when a piece references 4+ distinct unfamiliar icons.** Placing a tiny inline SVG glyph (matching the diagram's stroke and tone) beside the first prose mention of each component binds prose nouns straight to the picture.
- **Every mark is explained or deleted.** If a reader could ask what a dot, halo, or dashed border means, either explain it in the caption or remove it.
- **Keep tile labels to 1–2 short lines.** Put extra metadata in a focus/tap/hover readout or the caption rather than crowding the drawing.
- **Pair a numbered step list with highlight linking.** Listing numbered steps, requests, or risks beneath the diagram — where hovering, focusing, or tapping a row highlights only the involved tiles/links and dims the rest — lets readers walk a complex graph without losing context.

---

## 5. Mobile Layout & Readability Floor

Never draw a diagram into a fixed desktop `viewBox` and shrink it to fit a 360px phone column — that crushes labels to 5–6px and makes the diagram unreadable on mobile.

- **Enforce the readability floor:** 15px desktop node labels, `≥13px` primary/node/group labels on mobile (and `≥11–12px` tight floor only for compact secondary link tags on narrow phones).
- **Switch layout on measured width.** Redraw with `ResizeObserver` (`figure(id, draw)` in [Article scaffold](article-scaffold.md)): at narrow widths (`<520px`), switch from a horizontal left-to-right layout to a **top-to-bottom stacked arrangement** (or allow clean horizontal scroll inside a `.figure-scroll` container as a fallback, never overflowing the page).
- **Leave breathing room.** Labelled links need straight runs longer than their text between tiles, and boundary zones need explicit padding for their own header clear of interior tiles and labels.

---

## 6. Screenshot Audit & Pattern-Wide Fixes

Render and inspect the diagram per [D3 visuals](d3-visuals.md) (`## Browser QA`) at desktop (`~1100–1440px`) and phone (`~360–390px`) widths (and in dark mode if supported). Verify in order:

1. **One-sentence test:** Does the single claim from §2 come through without reading the caption?
2. **Node hygiene:** Any box that is actually an action/event, two independent components merged into one tile, or an accidental orphan node?
3. **Port discipline:** Do all outputs leave on the agreed sides?
4. **Routing & labels:** Any link running on top of another link, under a tile, or through text? Any link label sitting on a corner/crossing or swallowing its whole link? Does every arrowhead point the true direction?
5. **Typography & clipping:** Any label clipped, overlapping, or below the readability floor (`≥13px` primary/node/group labels, `≥11–12px` tight mobile link tags)?
6. **Pointer hygiene:** Do clicks/taps on tiles, links, or interactive tags respond reliably? Set `pointer-events: none` on decorative overlays/zones so they never swallow hits.
7. **Legend completeness:** Is there any dot, color, badge, or dash the caption fails to explain?
8. **Vocabulary consistency:** Does every mark match the rest of the article's diagram grammar?

**Propagate pattern corrections everywhere.** When feedback identifies a structural or style pattern (*"use icons by type"*, *"move description into caption"*, *"match Figure 1's link colors"*), apply it across **every diagram in the piece** in the same pass while keeping facts fixed. For multi-figure restyles, **redraw one diagram, show it, then restyle the rest** with the exact same glyphs, tones, and families—and **list anything that changed form** (e.g., a count that became a badge, a bare line that gained a tag).
