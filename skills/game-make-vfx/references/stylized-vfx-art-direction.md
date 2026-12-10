# Stylized VFX Art Direction — Genshin Impact / FFXIV / WoW Artifact Bar

Read when authoring or reviewing stylized action-fantasy VFX, or whenever no conflicting game art brief specifies a different aesthetic register. This is a **house craft reference (heuristic, not a universal law)**.

**When to reverse:** Step outside this register when the game's committed art brief explicitly calls for comic/cel-shaded black ink outlines (e.g., *Persona 5* / *Borderlands* / *Sumi-e*), retro pixel art, hard sci-fi holographic HUD overlays, or photorealistic military grit.

**Contents:** [The Three-Pillar Target](#the-three-pillar-target) · ["Not Cartoony" Contrastive Calibration](#not-cartoony-contrastive-calibration) · [Value, Bloom, and Negative Space](#value-bloom-and-negative-space) · [Prestige and Rarity Craft](#prestige-and-rarity-craft) · [Self-Calibration Rejection Gate](#self-calibration-rejection-gate)

---

## The Three-Pillar Target

Each reference supplies a distinct visual discipline — combine them rather than flattening effects into generic neon glow:

| Reference pillar | What to take from it | What goes wrong when you ignore it |
|---|---|---|
| **Genshin Impact** | Silky feathered elemental trails, razor-crisp tapered silhouettes, translucent jewel-tone depth, distinct element-by-element physics, controlled bloom that survives bright sunny terrain. | Fat uniform neon strokes, muddy pastel washes, elements that look like RGB tint-swaps of the same energy arc. |
| **Final Fantasy XIV** | Instant-read functional ground telegraphs, 80–90% negative-space celestial/ally zones with pinpoint starlight, hairline astrolabe filigree, crisp terrain-preserving translucency, zero sci-fi HUD grids. | Opaque floor blankets hiding terrain, sci-fi radar circles in fantasy arenas, rounded clipart icons or thick neon hoops. |
| **WoW Artifact / Ultimate** | Prestigious living weapon enchants and dramatic multi-act grandeur — billowing shadow smoke, roaring multi-tongue fire, sculpted celestial plumes — escalating cleanly across power/rarity tiers for genuine 3D/VR "WOW" moments. | Flat glowing strips wrapped on swords, "2/10" thin single-layer enchants, or max-tier rainbow blobs that erase the element. |

*(For high-speed projectile and melee silhouette legibility at range, borrow the crisp taper and instant-read negative space of modern stylized arena games like Fortnite and League of Legends without importing chunky toy proportions.)*

---

## "Not Cartoony" Contrastive Calibration

"Cartoony" is too vague to steer shaders on its own. Reject these concrete visual tells and replace them directly:

| Visual area | Cartoony / Weak Default (Reject) | Genshin / FFXIV / WoW Target (Build) |
|---|---|---|
| **Shafts, blades, beams & arrows** | Oversized glowing "neon pool noodles" (15–20 cm thick energy rods), giant glowing spears, fat sine-wave squiggle ribbons. | True human-scale sleekness (~3–4 cm razor rods, proportional ~0.85 m shafts, taut whisper-thin slipstreams); trim oversized stroke/beam thickness by 40–65% until lethal. |
| **Outlines & dark framing** | Heavy opaque black Sharpie/comic borders (*Persona 5* sticker look) around slashes, embers, rock shards, and spells. | **Deep saturated jewel-tone shadows** (indigo-obsidian, royal amethyst, burnt crimson-umber, dark bronze) with silky feathered alpha falloff. |
| **Ally zones, wings & seals** | Rounded cartoon angel-wing cutouts, rigid pie-wedge outlines, thick wavy neon hoops, clipart stars, sterile `⊘` rings. | Low-slung swept crystalline light-blade plumes, 85–90% open negative space with pinpoint ember perimeters, tiny intense sapphire/gold star-seeds, asymmetric notched arcs. |
| **Lasers & plasma shots** | Chunky glowing candy pills with soft rounded capsules. | Razor-thin intense white-hot filaments flanked by **piecewise-linear jagged lightning instability** and tight saturated coronas. |
| **Portals & cosmic magic** | Flat spinning bright cyan/purple swirls inside thick glowing donuts. | Deep dark indigo-obsidian volumetric parallax starfields, hairline gold astrolabe filigree, 4-point diffraction stars, razor spatial-tear rims, and spark-to-circle 4-act openings. |
| **Shadow & dark magic** | Bright glowing purple ribbons or violet-tinted steel slashes. | Light-removing dark curling violet-black smoke + crisp narrow violet rim glint that preserves dark body depth with near-zero white clipping. |
| **Fire, smoke & explosions** | Flat static flame billboards, smooth pale-grey "meringue dome" smoke, hard floor-clipping seams, blocky padded flipbooks. | Curved 3D multi-tongue flames with upward curl turbulence, buoyant cooling embers, turbulent underlit smoke, and tightly cropped authored fluid textures where organic breakup dominates. |
| **Liquid paint & wet media** | Translucent pink/cyan additive energy ribbons, laser needles, or dry expanding smoke puffs. | Opaque glossy wet acrylic pigment (zero translucent glow), smooth-min outstretched splat fingers, corrugated crowns, gravity-arcing teardrop beads, dark wet meniscus, dual clearcoat specular, SDF contour erosion. |
| **Combat telegraphs** | Sci-fi HUD hex grids, opaque radar sweeps, cluttered numeric overlays inside fantasy fights. | Translucent terrain-preserving ground language where color family + silhouette + edge motion encode player action intent immediately. |

---

## Value, Bloom, and Negative Space

1. **Ration white-hot pixels strictly to the 5–10% leading core or single contact pinpoint.** Keep **65–75%** of an active combat silhouette in rich tone-mapped midtone, dark jewel contrast, or open negative space (and **80–90%** open negative space on calm floor stand-in zones).
2. **Preserve jewel-tone midtones under HDR and bloom.** Apply tone mapping before output color conversion so overlapping strokes deepen into molten amber, sapphire, or amethyst instead of collapsing into flat `#FFFFFF`.
3. **Never tune only on a black studio floor.** Bright Noon Daylight is the fastest lie detector for stylized VFX: it immediately exposes weak translucent paint, missing dark-jewel occlusion on ground seals and water splashes, stacked additive whiteout on vertical pillars, and night-tuned dark smoke turning Holy/Light effects into ugly soot.
4. **Feather every silhouette well inside its mesh bounds.** Any visible straight quad border, faceted disc rim, or octagonal cylinder cutout breaks atmospheric polish immediately.

---

## Prestige and Rarity Craft

In stylized action-RPGs and VR, weapon enchants, chests, loot beams, and combat finishers carry player aspiration across power tiers — high tiers should feel **earned through prestige craft** (not louder, wider neon blobs that erase elemental identity):

- **Follow one canonical progression:** Use [Rarity Escalation](choreography-and-materials.md#rarity-and-tier-escalation-grammar) for the structural tier ladder, core-hue preservation, and bounded draw-call rules.
- **Cross-pollinate your best material DNA:** Once one hero effect hits this bar (e.g., a standout dark-smoke Shadow dash, parallax celestial shield, or wet-acrylic paint splat), propagate that exact material language into sibling enchants, slashes, and deflections so quality never drops from 10/10 to 2/10 across the same element.

---

## Self-Calibration Rejection Gate

Agents routinely over-rate chunky, oversized, or flat-shader VFX because draw counts and frame timings look clean. Run this **blind rejection pass** before showing work for review:

1. **Real actor check:** Is the effect staged beside a real grounded, animated character at human scale (not a void or capsule+sphere mannequin)? If not, re-stage before judging anything.
2. **Pool-noodle & sticker check:** Cover your performance HUD. Does any beam, arrow, ribbon, wing, or ring read as oversized, chunky, comic-outlined, or clipart-simple next to the character? Slim and refine before presenting.
3. **Caption-covered material check:** Hide the effect name. Can a viewer tell Shadow from Arcane, Fire from Holy, and wet Liquid Paint from glowing Energy from silhouette, opacity, and physical motion alone?
4. **Daylight & top-down stress check:** Inspect Hero 3/4 (front & rear) AND Top-Down in both Night and Bright Noon Daylight. Reject any frame where stacked layers blow out into solid white blobs, Holy turns to soot, paint turns translucent, or angled 3D sheets collapse edge-on.
5. **Single-peak story check:** Watch at normal speed. Does the sequence breathe through Hook → Inciting → Climax → Resolution with one unmistakable dominant peak, or is everything yelling at frame 0?
