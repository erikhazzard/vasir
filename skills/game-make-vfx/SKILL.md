---
name: game-make-vfx
description: "Designs, builds, and repairs readable game VFX across choreography, silhouettes, effect materials, shaders, atlases, and coexistence. Use when making or fixing spells, impacts, telegraphs, auras, buffs, shields, AoEs, beams, trails, slashes, decals, fire, smoke, weather, particles, weapon enchantments, or effect shaders, or resolving misleading coverage, additive blowout, or visual clutter. Not for whole-game art direction, cross-channel juice/camera/audio tuning, gameplay hitbox or damage rules, UI/HUD layout or interface motion, or general GPU profiling."
license: MIT
metadata:
  gc-owner: "erik"
  gc-capability: "game-design"
  gc-engine: "agnostic"
  gc-platforms: "agnostic"
  gc-status: "draft"
  gc-tags: "vfx, particles, effects, shaders, readability, choreography, materials"
  gc-source: "https://github.com/erikhazzard/vasir-archive/tree/d04347b0d515d4c3c46b5e012e2c334fdabf83bd/.agents/skills/game__making-vfx"
  gc-source-revision: "d04347b0d515d4c3c46b5e012e2c334fdabf83bd"
  gc-adaptations: "Rebuilt from Julian Love's GDC 2013 readability core plus production 2D/3D/VR VFX craft and stylized Genshin Impact / FFXIV / WoW Artifact house art direction: 4-act single-peak choreography, spatial ownership, functional telegraphs, material truth over hue-swapping, Daylight/Top-Down blowout defense, tier escalation without draw bloat, hybrid analytic + shared compressed atlas discipline, cross-GPU shader portability, and multi-lighting verification. Local-input prediction with action-id reconciliation for networked effects added 2026-12-07. Mandated gpt-image-2.6-sunburst / gpt-image-2.6-flare for raster VFX art/textures and banned hand-coded SVG/CSS/Canvas pictorial substitutes 2026-12-22."
---

# Making Game VFX

Build and repair individual game effects and their coexistence across 2D, 3D, and VR. A sprite, authored animation, mesh, ribbon, decal, flipbook, or closed-form instanced batch often beats a generic particle emitter.

## Core Principle

**Make the visible promise match the playable event — at gameplay scale, in motion, across every light and angle, within budget.**

## Place in the System

- `game-design-game` (art-direction, art-briefs) owns whole-game visual grammar, semantic palette architecture, and style briefs. Work inside that grammar; never establish a competing palette.
- `game-build-game` (juice, combat, loot) owns the cross-channel response phrase (acting, hit-stop, camera, sound, haptics, recovery) and gameplay hitboxes, damage, and timing. Build or repair the visual effect inside that phrase without changing mechanics.
- When working in Three.js, Rapier, or WebXR, apply `threejs-improve-performance` for render-topology guards, shader execution tuning, and any measured performance or speedup claim.
- `frontend-design-foundations` owns UI/HUD layout and interface motion, not world or combat VFX.
- **Host runtime and asset policy *(hard constraint)*:** Inspect the host project's VFX runtime, golden references, determinism/replay contract, and asset-authoring policy first. Route new raster sprites/flipbooks and 3D effect meshes to the host's asset library or approved asset-generation pipeline; when authoring new raster VFX art (sprites, flipbooks, fluid/smoke/flame/splash breakup textures, masks, decals, sigils, runes, or impact stamps) without an existing host library asset, **always generate it with `gpt-image-2.6-sunburst` or `gpt-image-2.6-flare`** (built-in `image_gen` moving the saved file from `$CODEX_HOME/generated_images/` into the workspace, the repo image CLI, or `OPENAI_API_KEY` in the environment — all pre-authorized; check the environment before assuming you cannot). **Never hand-code pictorial VFX art in SVG, HTML/CSS, or 2D Canvas** (no hand-drawn SVG sigils, flames, slashes, runes, decals, or sprites, and no CSS/Canvas art masquerading as authored fluid textures). Keep analytic geometry and GPU shaders strictly for trajectories, ribbons, blade arcs, crisp ballistic sparks, and shader compositing; if image generation truly fails, report the error plainly and finish cleanly with honest shader/mesh geometry rather than fake SVG/CSS/Canvas art.

## Hard Constraints vs Craft Heuristics

Keep non-negotiables distinct from contextual craft defaults:

- **Hard constraints:** Gameplay owns damage, collision, targeting, status, and timing — resolve mismatches in the effect by default, or bring a proposed mechanic change to the gameplay owner rather than silently editing balance or inventing cast delay. Keep cosmetic variation out of authoritative results and follow the host's seeded-RNG, replay, and seek contract when present. Honor host asset-authoring policies; for any new raster VFX textures, sprites, flipbooks, decals, sigils, or organic breakup sheets not already supplied by the host library, mandate `gpt-image-2.6-sunburst` or `gpt-image-2.6-flare` and never fall back to hand-coded pictorial SVG, HTML/CSS, or 2D Canvas art. Never intensify screen flashes just to force legibility; keep flashes sub-strobe (front-loaded snap + smooth decay), honor reduced-flash comfort options while preserving the gameplay signal, and cap near-eye angular coverage in VR. When writing shaders, obey cross-GPU portability invariants (ascending `smoothstep` bounds, derivatives and mipmapped fetches strictly before pixel-varying `discard`, no unguarded spatial wrap cuts across mipmapped textures).
- **Craft heuristics *(override when the game's committed style or camera warrants)*:** Match the game's committed art grammar; for stylized action-fantasy games (or when no conflicting style brief exists), follow [Stylized VFX Art Direction](references/stylized-vfx-art-direction.md) (Genshin Impact / FFXIV / WoW Artifact bar — razor-sleek human-scale silhouettes, jewel-tone depth, high negative space, anti-cartoon discipline). Favor 4-act single-peak choreography except on instant twitch hitmarkers; pair analytic geometry with tiny shared compressed atlases where organic breakup matters; preserve generous negative space and tone-mapped midtones, rationing white-hot core energy to the narrow peak (even deliberate flashbang beats need a reduced-flash comfort fallback).

## 1. Establish the Event, Story, and Intent First

Inspect the existing action, renderer, camera, lighting, and asset path before choosing textures or shaders. Keep a compact working brief in the conversation or active task record:

| Question | Decision it protects |
|---|---|
| What happens, to whom, and with what consequence? | A damaging hazard, a friendly buff, and ambient mist never share the same promise. |
| What must the player know *before* acting? | Origin, direction, authoritative footprint, onset, ownership, and end state come from actual mechanics. |
| What visibly unfolds in ordinary verbs? | Describe physical action (*sparks sketch a ring, tear space open, hold, collapse*) before choosing shaders. |
| What familiar physical behavior anchors it? | Borrow fracture, combustion, wet splash, vacuum pinch, or wind shear that fits the fiction. |
| Where will it be read? | Gameplay camera, smallest supported play scale, bright/dark surfaces, concurrent overlap, and target hardware. |

- **Essential signal first:** Build and verify the bare gameplay cue before layering material detail — a beautiful noise texture does not establish an effect concept.
- **4-Act Micro-Narrative & Single Peak:** Structure hero and medium effects as **Hook (glint/telegraph) → Inciting (build/travel) → Climax (after a brief pinch/hush, one dominant peak) → Resolution (quiet wake/aftermath)**. Extinguish setup cues as the climax hits so layers never compete. Compress to only the beats gameplay timing affords.
- **Coverage, Timing & Consequence:** Compare visible footprints against authoritative hitboxes (decorative sparks may cross an edge only when the true boundary stays unambiguous). For delayed hazards, prioritize warning while avoidance is still possible — accept more explicit, overtly game-like cues when naturalism hides future damage (the Diablo Frozen tradeoff) — and make danger-ended aftermath unmistakable. Match implied spectacle to actual power (the Diablo Ballista lesson).
- **Functional Telegraphs:** Encode *player action intent* (avoid, co-op stack/spread, friendly stand-in, ally-safe zone, persistent hazard) through distinct color temperature, shape, low terrain-preserving opacity, and colorblind-safe silhouettes — never opaque sci-fi HUD grids or clipart cutouts unless that is the committed style.

## 2. Lock Spatial Ownership, Scale, and Lifecycle

Assign one explicit spatial owner per layer before building geometry:

| Layer role | Spatial owner | Failure it prevents |
|---|---|---|
| Cast buildup / weapon enchant | Live source socket sampled in pre-render pose phase | Floating beside torso or lagging a frame behind the hand |
| Attached buff / curse / hit mark | Live target socket (world pose only; never inherit rig scale or mutate borrowed actor materials) | Distorted squash/stretch or orphaned target edits |
| AoE, explosion, ground seal | Captured release/impact world pose & surface normal | Moving caster dragging a detonated blast |
| Smoke wake, ash, weapon trail | Detached world-space history; start a new stroke on teleports (e.g. `>4 m` in human-scale 3D) or time rewind | Rubber-band smear bridges across the arena |
| Close-range melee / contact hit | Drawn struck surface with explicit normal standoff | Impact sparks floating in empty hitbox air |

- **Canonical Actor Scale:** Stage and tune effects beside a **real grounded gameplay actor at play scale** (e.g., an animated ~1.75 m character in third-person 3D, never an empty void or capsule+sphere dummy). Keep blades, beams, arrows, and rings physically proportional; inflate stroke thickness only for distant cameras or miniature screens where thin lines alias out.
- **Lifecycle & Replay Safety:** Bind to the presentation clock; end or retarget cleanly on cancel, target loss, retry, or scene exit. When fast-forwarding late joins or seeking backward, preserve plateau state accumulators and sub-second phase transitions rather than skipping them with coarse delta jumps.
- **Local Prediction & Reconciliation *(hard constraint in networked games)*:** Start the acting player's own effect from local input or the locally simulated travel/contact time — never from the authority's echo, or every cast lands one ping late. Key the instance to the action id so confirmation adopts or corrects the live effect instead of spawning a second, and rejection retracts transient layers quietly; persistent marks (decals, paint, scorch) commit on confirmation or stay retractable. Remote players' effects still start from replicated events.

## 3. Protect Readability, Material Truth, and Tier Escalation

- **Material Truth Beats Hue-Swapping (Caption-Covered Test):** Cover the effect's label. Distinct elements and media must differ in **blend mode, opacity, silhouette, and motion verb** before RGB tint — opaque wet liquid erodes via contour breakup with glossy clearcoat instead of glowing additively; Shadow removes light through dark curling occlusion; Holy stays luminous and airy in daylight instead of turning into dark soot.
- **Defeat Daylight & Top-Down Blowout:** Additive glow that looks vivid on black floors at 3/4 pitch collapses into solid `#FFFFFF` blobs in bright daylight or top-down views where rings/cylinders stack. Tone-map before output color conversion, ration white-hot pixels to the narrow core or impact pinpoint, back luminous seals/splashes with premultiplied occlusion matched to the element's value, and attenuate stacked vertical geometry at steep viewing angles.
- **Dissipation & Negative Space:** Preserve generous negative space and rich midtone (heuristically ~65–75% of the silhouette, and ~80–90% on calm floor stand-in zones); feather edges well inside mesh borders. Clear dark contrast rims before the bright core dies so effects never expire as dirty grey smudges.
- **Escalate Tiers by Craft, Not Bloat:** Where a game has power or rarity tiers, escalate through structural choreography (filigree, secondary filaments, orbiting shards, harmonic echoes, gated prestige layers) while keeping draw count flat or tightly bounded and preserving most of the core body in pure elemental hue.
- **Composable Axes & Cross-Pollination:** Factor combat kits into orthogonal axes (`motion form × element/material × tier × combo beat`) on shared batches, and port proven hero material DNA across sibling effects so one spell is not 10/10 while its element-mates are 2/10.
- **Semantic-First Quality Degradation:** On lower quality settings, cut redundant glow, lingering debris, and internal noise first — never hide warning footprints, attack direction, or state transitions.

Read [Stylized VFX Art Direction](references/stylized-vfx-art-direction.md) for the Genshin Impact / FFXIV / WoW Artifact taste bar and anti-cartoon checklist, and [Choreography and Materials](references/choreography-and-materials.md) for 4-act pacing, telegraph and material matrices, rarity ladders, and spatial grounding edge cases.

## 4. Choose Construction From the Visual Job and Budget

| Cue | Prefer | Change course when |
|---|---|---|
| 2D game, precise authored pose, or non-shader backend | Sprites, authored animation, decals, or native compositing tied to event timing | Sustained viewing exposes repetition or 3D camera angles break flat cards |
| Trajectory, blade arc, lance, cone, or crisp ballistic sparks | Procedural/analytic geometry or a single-draw instanced batch driven by closed-form age | Internal fluid breakup dominates the silhouette |
| Curling smoke, flame tongues, wet splash crowns, sigils, smears | Hybrid: analytic carrier + tiny shared GPU-compressed 2D atlas / raster sheet from host library or generated with `gpt-image-2.6-sunburst` / `gpt-image-2.6-flare` (4-channel packed masks / recolorable flipbooks, deduplicated handles; never hand-coded SVG/CSS/Canvas art) | Minimalist geometric art style or extreme download-size budget |
| Live trails across moving sockets | Pooled GPU spline ribbon over a small pose ring (`0` CPU mesh rebuilds; keep uniforms/buffers within target limits) | Only a static decal or pre-baked swing arc is needed |
| Rapid high-frequency hits (punches, bullets, footsteps) | Fixed-capacity single-draw pool (`1 mesh, 1 material, 1 draw`) with oldest-slot stealing | Long-lived hero set-pieces with unique world geometry |
| Luminous effect washing out on bright terrain or under overlap | Single-pass premultiplied blend-add + same-pass coarse-mip dark rim (no backing quad) | Standard opaque or alpha material already holds contrast |
| Temptation to add a third-party particle library | Existing host runtime + interleaved instanced primitives; verify determinism, seek, stereo, GC, and disposal before adopting middleware | An approved cross-game authoring pipeline justifies the dependency and passes target checks |

- **Budget-First Tradeoffs:** Measure **covered pixels, transparent overdraw, and texture sample bandwidth** alongside draw calls, triangles, uploads, CPU updates, and VRAM — a few oversized translucent quads can dominate a frame at 1 draw. Accept small micro-fidelity trims for large frame headroom. As an illustrative mobile/VR 3D anchor (subordinate to actual measured budgets), treat ~20k triangles for one spell as a bug (`<7–10k` ceiling, `3–5k` hero target, `<1k` frequent hits). Crop cards to lit pixels, build rings as ring geometry, audit live shader bindings to reclaim dead texture handles, avoid per-cast dynamic lights (especially in stereo/VR; prefer shared or ground-bounce proxies), and check angled 3D sheets against gameplay camera pitch so they do not collapse edge-on.

Read [Shaders, Compositing, and Assets](references/shaders-compositing-and-assets.md) before authoring or repairing effect shaders, premultiplied blend-add, wet-liquid materials, layered texture motion, flipbook/atlas baking, GPU pools/trails, or cross-GPU/mobile/VR portability.

## 5. Verify in Motion, Lighting, and Context

Keep a navigable live preview working during active iteration so human taste calibrates motion early rather than batching blindly. Review complete sequences at **normal speed and gameplay scale** before zooming in for diagnosis.

Select and run the falsifying checks for the change:

| Axis | Checks |
|---|---|
| **Truth & coexistence** | Compare coverage and phase timing against real mechanics; inspect beside the most confusable sibling ability and confirm actors and telegraphs stay readable. |
| **Lighting & angles** | Night/dark + **bright daylight** + matching-hue backdrop + actual bloom/tonemapping; gameplay camera + close hero 3/4 (front & rear, catching coplanar card collapse) + **top-down** (catching vertical stack whiteout). |
| **Actor & meaning** | Real grounded gameplay actor (idle, move, turn, self vs target) + **caption-covered test** (element, medium, and player action intent read without labels). |
| **Sustained behavior & assets** | Watch lingering effects long enough to expose loop cadence, seams, and synchronized breathing; inspect ROI white-clipping alongside eyes-on checks of live frames **and** raw baked atlas sheets. |
| **Runtime & hardware** | Cold shader compile on a real target GPU/driver (never a software rasterizer alone), rapid repeat, cancel/interrupt, teleport break, late-join/rewind seek, expected concurrency, and clean disposal. |
| **Network latency** *(networked games)* | Inject realistic round-trip latency and jitter: the local player's effect onset must not move with it, and each action leaves exactly one instance (no double-splat) after confirmation or rejection. |

- **Diagnose the true layer:** When an effect fails, isolate whether the cause is concept, timing, coverage, shape, material, compositing, or cost and repair that cause — adding particles cannot fix a late warning, and desaturating the whole scene is a poor substitute for taming an offending additive layer.
- **Blind critique on major waves:** Before locking in a major multi-effect wave, hand rendered frames (captions covered), shaders, and live probes — without author rationale — to an untainted read-only reviewer to catch rationalized shortcuts.
- **Close-Out:** Deliver the integrated effect (or bounded brief) and report the perceptual change, the exact verification cells checked, and any unverified target hardware (never claim active-play quality from stills or device frame pacing from desktop captures or particle counts).

## Anti-Patterns

- **Draw-count tunnel vision** → Passing chunky neon "pool noodle" beams or arrows because draw counts look good. → Judge at canonical actor scale and trim stroke thickness until proportional and lethal.
- **Void or primitive-dummy staging** → Tuning VFX in a black box or beside capsule+sphere pins hides scale, daylight, and grounding bugs. → Stage beside a real grounded gameplay actor in dark and bright lighting.
- **Zero-texture procedural dogma & hand-coded SVG/Canvas art slop** → Rebuilding curling smoke, flames, sigils, decals, or splash crowns with crude math noise, hand-coded SVG paths, CSS gradients, or procedural 2D Canvas drawings while approved assets or image generation are available. → Use analytic geometry/shaders for trajectories and ribbons, and source organic breakup sheets, sprites, flipbooks, decals, and sigils from the host library or `gpt-image-2.6-sunburst` / `gpt-image-2.6-flare` (checking `OPENAI_API_KEY` / `image_gen` before assuming unavailable; never fake pictorial art in SVG/CSS/Canvas).
- **Additive hue-swapping** → Building liquid paint from glowing pink ribbons or Shadow from violet steel. → Change opacity, blend mode, specular/occlusion shading, and motion verb to match the physical medium.
- **Style-clashing outlines & clipart** → Heavy black comic ink borders, rounded icon cutouts, or sci-fi HUD grids inside an atmospheric stylized game. → Match the committed art grammar using jewel-tone depth, feathered edges, and intent-coded silhouettes.
- **Night-only tuning & linear HDR whiteout** → Stacked additive layers clipping to `#FFFFFF` in daylight/top-down, or dark occlusion smoke turning bright elements into soot. → Tone-map before output conversion, match occlusion to element value, attenuate vertical stacks, and verify bright + top-down views.
- **Simultaneous noise** → Firing every sub-layer at `t = 0` with competing peaks. → Choreograph 4 acts with one dominant peak and extinguish setup cues on climax.
- **Echo-triggered local effects** → Spawning the local player's muzzle flash, tracer, slash, or splat from the server's confirmation (every action lands one ping late), or from both input and confirmation (every hit double-splats). → Spawn once on local input under the action id; confirmation adopts, rejection retracts, and localhost is never the test.
- **Software-rasterizer false confidence** → Shipping shaders verified only on headless software rasterizers while real D3D11 or mobile/VR tile GPUs crash or corrupt edges. → Enforce cross-GPU portability rules and test cold compiles on real target drivers.

## Contrastive Examples

### 1. Liquid Paint Impact / Trail
- **Weak (hue-swapped energy):** Additive pink/cyan ribbon + laser streaks + expanding smoke puffs; fades via linear alpha into frosted neon glass over stone.
- **Strong (material truth):** Premultiplied opaque pigment (`cov ~0.96–0.99`), dark wet meniscus edge, dual-exponent clearcoat specular, gravity-arcing 3D-normal droplets, and lifetime fade via **SDF contour erosion + droplet breakup** (never alpha translucency). Bypass HDR albedo boosts; put metallic/apex luster strictly in clearcoat specular.

### 2. Daylight & Top-Down Pillar / Ground Seal
- **Weak (unmasked additive stack):** Full-disc additive rings + tall vertical cylinder; reads cleanly at night 3/4 pitch, blows out to >50% solid `#FFFFFF` in bright daylight and top-down views.
- **Strong (band masking + occlusion + elevation attenuation):** Mask halos strictly to physical ring bands, ground the seal with dark-jewel premultiplied occlusion, attenuate stacked vertical energy at steep top-down angles using per-eye view space, and confine white to the single crest pinpoint.

## References

- [Stylized VFX Art Direction](references/stylized-vfx-art-direction.md) — read when targeting stylized action-fantasy VFX (Genshin Impact / FFXIV / WoW Artifact bar) or calibrating against cartoony silhouettes, heavy comic outlines, sci-fi telegraph drift, and proportion inflation.
- [Choreography and Materials](references/choreography-and-materials.md) — read when designing multi-act spells, combat telegraphs, distinct elemental/liquid materials, rarity-tier escalations, or spatial grounding edge cases.
- [Shaders, Compositing, and Assets](references/shaders-compositing-and-assets.md) — read when authoring or repairing effect shaders, premultiplied blend-add, wet-liquid materials, layered texture motion, flipbook/atlas baking, single-draw GPU pools/trails, or cross-GPU/mobile/VR portability.
