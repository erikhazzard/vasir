# Choreography, Telegraphs, Materials, and Escalation

Read when designing multi-act spells, combat telegraph sets, distinct elemental or physical media, rarity/power ladders, or tricky character/world attachment cases. Every numeric range, color mapping, and fantasy archetype below is an **illustrative starting anchor** — override to match the game's committed art direction, camera distance, and accessibility rules.

**Contents:** [4-Act Pacing](#4-act-micro-narrative-and-single-peak-pacing) · [Telegraph Taxonomy](#functional-combat-telegraph-taxonomy) · [Material Archetypes](#material-archetype-contrast-matrix) · [Rarity Escalation](#rarity-and-tier-escalation-grammar) · [Spatial Grounding](#spatial-ownership-and-grounding-edge-cases)

---

## 4-Act Micro-Narrative and Single-Peak Pacing

Great combat and world effects tell a physical story in motion instead of dumping every layer onto frame 0:

| Act | Visual job | Illustrative share | Failure when done poorly |
|---|---|---|---|
| **1. Hook (Anticipation / Telegraph)** | Announce origin, intent, and authoritative footprint while the player can still react. | ~10–25% (0% for instant twitch hitmarkers) | Warning arrives after damage, or VFX invents unrequested cast lag |
| **2. Inciting (Build / Travel / Draw)** | Build kinetic tension: gather, sketch a circle, pull inward, travel along trajectory. | ~15–30% | Static idling loop with no sense of escalating energy toward contact |
| **3. Climax (One Dominant Peak)** | Deliver the unmistakable impact/activation frame after a brief pinch/hush. **Extinguish Act 1–2 cues** right before impact so one silhouette owns the frame. | ~10–20% | Twin competing climaxes (e.g., bright ground circle fighting an uppercut) muddying the peak |
| **4. Resolution (Aftermath / Wake)** | Communicate that danger has ended (or sustained hazard persists) via cooling embers, settling dust, dissipating seals, or fading wake. | ~30–50% | Ambiguous lingering glow after the hitbox closes, or dirty grey-smudge expiry |

- **Tempo as a design variable:** Calm, rhythmic motion reads as invitation or shelter; fast, jagged acceleration reads as agitation or threat. Treat rhythm/heartbeat comparisons as art-direction intuition, not a fixed BPM law.
- **Late-Join & Seek Integrity:** If a sustained effect (shield, aura, portal) relies on an entrance buildup to reach its plateau look (e.g., accreting shards or opening a rift), compute the plateau state analytically from age or run a fine-grained entrance warmup — never skip sub-second phase transitions with giant catch-up steps that leave late-joiners seeing an unformed shell.

---

## Functional Combat Telegraph Taxonomy

Combat ground zones must communicate **what the player should do at a glance**, preserving terrain readability and pairing color with distinct silhouette/motion cues for colorblind accessibility. Avoid opaque sci-fi HUD grids or clipart shapes unless hard sci-fi or cartoon UI is the game's committed language.

*Illustrative MMO/action-RPG archetype mapping (adapt palette to the game's semantic vocabulary):*

| Player-Action Intent | Example Color & Value Language | Opacity & Negative Space | Silhouette & Motion Cues |
|---|---|---|---|
| **Enemy Avoid (Dodge Out)** | Warm amber → fiery orange → crimson threat rim | Low interior opacity (e.g. `0.15–0.30`) preserving terrain; crisp outer boundary | Outward pressure, directional chevron fill, or sweeping edge timing bar synced to detonation |
| **Co-op Mechanic (Stack / Spread / Soak)** | High-contrast golden-amber / luminous ivory | Clean floating directional markers over transparent floor | Inward-pointing stack chevrons, outward radial spread arrows, or vertical soak pillars with clear count rings |
| **Friendly Stand-In (Heal / Buff / Shelter)** | Cool sky-blue, seafoam, silver, or celestial gold | Very high negative space (e.g. `80–90%`) — pinpoint perimeter motes, fine arcs, subtle center seed | Calm upward drift or low-slung swept crystalline plumes; avoid opaque pools or bulky icon cutouts |
| **Ally-Safe Pull / Enemy DoT (Put Enemies In)** | Grounded dark earth, muted amethyst, or shadow teal | Low-glare grounded swirl distinct from enemy danger | Subtle inward/ground-hugging turbulence clearly separated from warm avoid hues |
| **Persistent World Hazard** | Saturated molten lava, caustic green, or fractured void | Strong local contrast against floor, unambiguous perimeter | Agitated internal boiling/fracture motion; visibly dims/cools the moment damage ticks end |

- **Boundary honesty:** Decorative sparks may cross a hitbox edge slightly when the core damage ring stays unambiguous; never let soft bloom blur where safety begins.
- **Avoid sterile rings:** Break mechanical circles with radial notches, asymmetric directional sweeps, and varied line weights while preserving exact radius readability.

---

## Material Archetype Contrast Matrix

Test distinct elements or physical media with **captions covered**. Each must differ in **blend mode, opacity, silhouette, motion verb, and daylight value** — never just RGB tint.

*Illustrative archetype anchors (tune opacity/occlusion ranges to your lighting and art style):*

| Medium / Element | Blend & Opacity Anchor | Silhouette & Motion Verb | Daylight & Value Handling | Dissipation Rule |
|---|---|---|---|---|
| **Opaque Wet Liquid / Paint** | Premultiplied opaque (e.g. `cov 0.96–0.99`), zero additive glow | Smooth-min outstretched splat fingers, corrugated splash crowns, gravity-arcing teardrop beads | Saturated pigment (bypass HDR albedo boost); dark wet meniscus shoulder + dual clearcoat specular | **SDF contour erosion + detached droplet breakup** — never linear alpha fade into translucent glass |
| **Shadow / Void** | High-occlusion premultiplied dark body (e.g. `0.75–0.92`) + thin bright rim | Inward vacuum pinch, curling smoky wisps, void fractures | Deep indigo-obsidian interior holds shape in daylight; narrow rim glint (never solid white wash) | Rim sparks die first; dark wisps curl and thin without leaving flat grey smears |
| **Holy / Celestial / Arcane** | Airy mid-low occlusion (e.g. `0.30–0.44`) + crisp luminous filigree | Deep parallax starfield or razor hairline geometry + diffraction glints | Luminous alabaster-gold and warm amber rays — **never night-tuned dark smoke that reads as black soot in daylight** | Filigree and inner dust fade cleanly; pinpoint flash closes last |
| **Pyro / Molten Fire** | Premultiplied core + warm dark-ember occlusion (e.g. `0.50–0.75`) + narrow white-hot leading edge | Rising turbulent flame tongues breaking into buoyant cooling sparks + subtle scorch | Preserve rich crimson/molten-orange midtone via tonemapping; confine white strictly to the inner flare | Tongues cool orange → deep red → tiny embers; smoke curls away softly |
| **Cryo / Faceted Solid / Earth** | Crisp beveled/faceted edges, crystal refraction or matte stone | Sudden brittle snap, branching frost fractures, angular tumbling shards, settling dust | Specular highlights + dark bevel shadows define hard planes without heavy cel-shaded comic ink borders (unless cel style is committed) | Shards shatter/sink cleanly; frost sublimes inward from tips |
| **Electro / Razor Plasma / Laser** | Razor-thin intense filament (proportional to actor scale, not a fat neon rod) + tight corona | Discontinuous piecewise-linear snapping arcs, jagged instability, instant flash | Confine white to hairline core; rich cyan/violet jewel corona holds identity on bright skies | Instant crisp snap-out with micro-afterimage sparks, zero slow muddy fade |
| **Volumetric Smoke / Dust** | Premultiplied soft alpha with directional/underlit shading | Rolling turbulent billow evolving via multi-frequency breakup or 4-channel recolorable flipbook | Match ambient sky/floor bounce; avoid smooth pale-grey flat domes and hard floor clip seams | Thins from outer wisps while losing contrast smoothly |

---

## Rarity and Tier Escalation Grammar

Applies to games with progressive power or rarity ladders (for example, `Common → Uncommon → Rare → Epic → Legendary → Mythic → Exotic`). Escalate **craft and choreography** without multiplying draw calls or washing out the underlying element:

1. **Bounded draw-call cost:** Gate higher-tier sub-layers (prestige texture cards, orbital filaments, ground seals) inside shared batches where possible; auto-cull unused layers at low tiers so basic hits pay minimal GPU cost.
2. **Structural progression, not scale/brightness inflation:** Step up across tiers through distinct visual additions rather than scaling geometry 2× wider or brighter:
   - *Base tiers:* Clean specular bevel sheen → subtle kinetic flecks along the leading edge.
   - *Mid tiers:* Living internal current/flow → authored fluid texture breakup (smoke/flame/splash crests).
   - *High tiers:* Orbiting shards/sparks → counter-rotating silky filaments or twin helices.
   - *Apex tiers:* Sculpted signature geometry (plumes, crowns, inscribed seals), harmonic echo ripples, and restrained prismatic bevel highlights.
3. **Protect elemental identity at apex tiers:** Keep roughly **two-thirds or more of the core body** in pure elemental hue. Confine iridescent/prismatic accents to the thin outer bevel, filigree ticks, and micro-glints so an apex Fire weapon still reads instantly as Fire rather than pastel cyan/white.
4. **Single source of truth:** Derive shader tier constants directly from the canonical tier table at material construction rather than maintaining hand-copied CPU and shader tables that drift out of sync.

### Contrastive Example — Weapon Enchant Tier Ladder
- **Weak (scale & rainbow inflation):** Same flat strip scaled 2× wider and brighter per tier, blanketed in cyan-violet pearl at max tier until Fire looks pastel pink.
- **Strong (craft escalation on shared batches):** Reuse one shared compressed texture handle (`Common/Uncommon` auto-cull secondary layers); step up from edge sheen → embers → living current → billowing fluid tongues → orbiting shards → twin helical ribbons → inscribed seals, keeping the body molten Fire and confining prismatic pearl strictly to outer bevels and glint ticks.

---

## Spatial Ownership and Grounding Edge Cases

- **Pose-phase synchronization:** Sample animated character or weapon sockets in the pre-render pose pass *after* skinning/IK updates so hand bursts, enchants, and blade trails never trail behind or float ahead of the mesh.
- **Missing-socket & scale isolation:** Fall back cleanly when an optional socket is absent; extract world position and orientation without inheriting non-uniform rig scale, and never mutate borrowed character materials without deterministic restoration on clear/dispose.
- **Teleport & rewind stroke breaks:** For world-space ribbons and trails, detect per-tick displacement jumps above a sensible actor-scale threshold (e.g., `>4 m` for human-scale 3D) and backward time jumps — reset the pose ring cleanly instead of stretching a smear bridge across the arena.
- **Visual vs authoritative contact:** Generous gameplay hitboxes often trigger contact in empty air near a target. Seat close-range strike bursts onto the drawn struck surface with a small explicit normal standoff so impacts connect visually with the body or shield.
- **Multi-angle 3D sheet collapse (grazing-pitch trap):** Arched or angled 3D planes (directional shields, plumes, tilted slashes) that read strongly top-down can turn coplanar with a third-person camera ray and vanish into thin flat lines. Give multi-plane shapes deliberate dihedral lift (e.g., `+15°..+22°` outer lift paired with sloped inner planes) and orbit-check front, rear, 3/4, and top-down angles.
- **Floor intersection hygiene:** Prevent vertical billboards and volumetric flames/explosions from slicing razor-straight seams across the ground plane; lift emission origins cleanly, soften bottom alpha falloff, or pair with a grounded contact decal.
