# Shaders, Compositing, Assets, and Cross-GPU Portability

Read when authoring or repairing effect shaders, blend modes, wet-liquid materials, layered texture motion, flipbook/atlas baking, single-draw GPU pools, spline trails, or cross-GPU/mobile/VR portability. On 2D or non-shader backends, compare authored animations and native compositing before introducing offscreen passes or a new rendering path merely to imitate shader recipes.

**Contents:** [Premultiplied Blend-Add](#premultiplied-blend-add-and-blowout-defense) · [Opaque Wet-Liquid Shader](#opaque-wet-liquid-shader-recipe) · [Layered Motion & Pseudo-Volume](#layered-evolving-motion-and-pseudo-volume) · [Atlases & Geometry Craft](#flipbooks-atlases-and-geometry-craft) · [GPU Pools & Spline Trails](#single-draw-gpu-pools-and-spline-trails) · [Cross-GPU & VR Portability](#cross-gpu-mobile-and-vr-portability) · [Sources](#sources)

---

## Premultiplied Blend-Add and Blowout Defense

Splitting dark occlusion, translucent smoke, and additive glow across separate materials doubles draw calls and forces incompatible blend-pass boundaries inside one effect. A single premultiplied pass (`blendSrc = ONE, blendDst = ONE_MINUS_SRC_ALPHA`) lets one shader emit opaque dark depth, soft alpha, and pure additive glow together:

```glsl
// blendAdd = 0.0 -> standard premultiplied alpha occlusion (ink, smoke, opaque liquid)
// blendAdd = 1.0 -> pure additive light (sparks, razor energy core)
// 0.0 < blendAdd < 1.0 -> Blizzard-style blend-add (saturated core + luminous fringe)
vec4 outColor = vec4(rgb * alpha, alpha * (1.0 - blendAdd));
```

- **Sorting & fill caveat:** Single-pass premultiplied blend-add avoids splitting one effect across incompatible blend passes, **but remains draw-order dependent whenever `outColor.a > 0` and does not eliminate fill-rate or overdraw cost**.
- **Avoid ghost glow on fade-out:** As `blendAdd` approaches `1.0`, destination attenuation (`outColor.a`) approaches `0`, so fading *only* `outColor.a` leaves full RGB energy stuck on screen. Multiply `rgb` by `alpha` (and lifetime envelope) so color reaches zero together with opacity.
- **Avoid double-premultiplication:** Verify whether source textures or the renderer's material pipeline already premultiply RGB before applying `rgb * alpha`.
- **Single-pass dark contrast rim (no backing quad):** Instead of stacking a second dark billboard behind a bright effect (which multiplies overdraw), sample a coarser mip of the same mask texture in the same fragment shader to paint a subtle dark occlusion skirt behind luminous shapes.
- **Tonemap before output color space:** In linear/HDR pipelines, apply tone mapping immediately *before* linear-to-sRGB output conversion on custom effect shaders so overlapping bright layers roll off smoothly instead of hard-clipping to flat `#FFFFFF`.
- **Daylight & Top-Down stack defense:**
  1. Mask glows strictly to physical ring/ribbon bands — never emit unmasked full-disc halos across stacked horizontal quads.
  2. Back luminous ground seals, water crowns, and daylight portals with dark-jewel premultiplied occlusion (anchor ~`0.70–0.92` where dark contrast fits the element) so bright terrain is occluded instead of added onto.
  3. Attenuate stacked vertical cylinders and rings at steep top-down viewing angles using per-eye view-space alignment (`abs(dot(upInView, viewDirInView))`), and trim back-wall emit on two-sided shells (e.g., ~`0.3×`).

---

## Opaque Wet-Liquid Shader Recipe

*Illustrative recipe for glossy wet paint, ink, or viscous liquid inside the same premultiplied `ONE / ONE_MINUS_SRC_ALPHA` pass (`blendAdd = 0.0`) — tune numeric constants to your lighting:*

1. **Full pigment opacity:** Output `vec4(pigment * cov, cov)` with high body coverage (e.g. `cov ~0.96–0.99`). Fold lifetime and trail fade into **SDF contour erosion and detached droplet breakup** — never linear alpha fade into translucent glass.
2. **Cohesive silhouette & 3D droplets:** Blend pools and outstretched splat fingers with C1 quadratic smooth-min:
   ```glsl
   float h = max(k - abs(dPool - dFinger), 0.0);
   float d = min(dPool, dFinger) - (h * h) / (4.0 * k);
   ```
   Shade flying teardrop beads with analytic spherical normals (`nz = sqrt(max(0.0, 1.0 - dot(p, p)))`).
3. **Wet depth & dual clearcoat:** Darken the inner wet meniscus shoulder (anchor `-0.35..-0.40 * shoulderMask`) for liquid thickness, then layer a broad wet sheen (`pow(ndoth, ~28..34)`), a tight razor glint (`pow(ndoth, ~85..115)`), and a wet-lip rim highlight.
4. **Crisp marbling & honest albedo:** Use crisp `smoothstep` pigment marbling rather than muddy sine blending. **Bypass HDR tier/intensity albedo boosts** on opaque paint so high tiers never bleach into milky pastels; put metallic or apex luster strictly in clearcoat specular.

---

## Layered Evolving Motion and Pseudo-Volume

When smoke, fire, poison, or arcane energy needs living internal shape evolution without heavy particle counts, multiply independently scrolled samples of tileable masks (Julian Love's layered-motion technique):

```text
// Two-frequency layered alpha (mismatched scales hide sliding-card repetition)
uv1 = baseUV * 1.0 + offset1 + vel1 * time
uv2 = baseUV * 0.5 + offset2 + vel2 * time
alpha = sample(cloudTex, uv1).a * sample(cloudTex, uv2).a * 2.0

// Three-frequency + silhouette envelope mask (T1..T3 reuse 1 noise tex; T4 masks edges)
alpha = ((T1.a * T2.a * 2.0) * T3.a * 2.0) * T4.a

// Pseudo-volume lit smoke (keep painted light upright; vary silhouette via alpha only)
rgb   = T1.rgb
alpha = (T1.a * T2.a) * T3.a * 2.0
```

- Choose initial offsets and scroll vectors once at spawn; reusing one texture across frequencies lowers asset count, **not texture fetch bandwidth**.
- Keep RGB+alpha color multiplication only if the perceptual gain survives gameplay scale without drifting semantic hue (poison must not resemble healing).
- **Painted-light boundary:** Keep painted directional smoke upright; if free cameras or moving lights expose the flat lighting illusion, switch to normal-mapped/volumetric shading or directional rim approximation.

### Failure-Cue Diagnostic Table

| Observed failure | First variable to inspect |
|---|---|
| Two images visibly sliding past each other | Matching UV scales (`1.0` vs `1.0`), correlated offsets, or excessive scroll speed |
| Rectangular quad edges or polygon rim visible | Mask feather margin too close to mesh border, clamp vs wrap addressing, or blend state |
| Result vanishes or looks overly sparse | Repeated multiplication without calibrated gain, dark source range, or narrow mask |
| Solid white plateaus erase internal detail | Linear HDR clipping before tonemapping, excessive gain, or stacked additive overlap |
| Particles breathe in unison | Identical initial phase/seed across instances |
| 1 px seam line crossing scrolling texture | Non-tileable source, atlas sub-rect bleed, or spatial `fract()` breaking mip derivatives |

---

## Flipbooks, Atlases, and Geometry Craft

- **Asset production & real image generation *(hard rule)*:** Use the host project's approved VFX asset library first; whenever new raster VFX art is needed — **sprites, flipbooks, smoke/flame/splash breakup sheets, masks, decals, sigils, runes, impact stamps, or 2D effect textures** — generate it with **`gpt-image-2.6-sunburst` or `gpt-image-2.6-flare`** (via built-in `image_gen` moving the output from `$CODEX_HOME/generated_images/` into the workspace, the repo image CLI, or `OPENAI_API_KEY` in the environment, all pre-authorized). **Never hand-code pictorial VFX art in SVG, HTML/CSS, or procedural 2D Canvas scripts** as a fallback; if image generation truly fails, report the error plainly and rely on honest analytic geometry and GPU shaders rather than fake vector/Canvas art. Separate tileable textures simplify hardware wrapping at the cost of extra bindings; packed atlases improve batching at the cost of explicit sub-rect padding and filtering discipline. Use flipbooks for discrete poses, flicker, or short authored bursts; watch memory, playback cadence, and visible loop repetition on sustained effects.
- **4-Channel Packed Grayscale Flipbooks (`RGBA` mask bands):** Pack grayscale luminosity/structure bands (core, body, fringe, outer smoke/mask) across the four texture channels so one small atlas recolors across many elements via shader ramps at zero extra VRAM.
- **Registration-Locked Union-Bbox Cropping:** Raw flipbooks often waste 60–80% of each cell on empty black padding, leaving blocky texels on large billboards. Compute **one shared square crop over the union non-zero-alpha bounding box across all frames** (bottom-anchored for grounded flames) to multiply effective texel density with zero frame jitter.
- **Non-Ringing Downsampling & Clean Gutters:** Use monotonic `linear`/`box` downsampling rather than ringing `lanczos` kernels when baking alpha masks or channel-packed ramps (ringing creates dark moats). Keep explicit zero-alpha cell gutters (`>= 3–8 px`) and dilate straight RGB outward into transparent pixels to prevent dark mip halos. Visually inspect raw baked RGBA split sheets to catch channel/stride bugs before wiring shaders.
- **Close-Up Micro-Warp:** Combine cropped flipbooks with subtle procedural curl UV distortion in the shader so close-up/VR explosions stay crisp without blocky texels.
- **Shared GPU-Compressed 2D Atlases vs Uncompressed Traps:** Pack shared VFX kits into a few ordinary 2D GPU-compressed textures (e.g., KTX2 UASTC/ASTC/BC7) with full mip chains and deduplicated GPU texture handles across effects. Avoid accidentally decoding compressed assets through CPU image/canvas paths into uncompressed RGBA8 texture arrays (4× VRAM blowup). Separate **linear** data masks from **sRGB** visual sheets, strip all-255 alpha channels, and drop top mip levels when enforcing lower-tier/mobile resolution caps without CPU resampling.
- **Tight-Cropped Geometry & 3D Noise LUTs:** Measure lit pixel bounds and crop quads tightly; build rings from ring geometry, not empty-center squares. When fragment shaders profile hot on heavy multi-octave 3D ALU noise (e.g., volumetric smoke), consider replacing ALU hashes with a small deterministic tileable 3D texture LUT (e.g., `32³` R8) and verify the ALU-vs-texture-bandwidth tradeoff on target hardware.
- **Zero Dead Handles & Clean Async Disposal:** Verify every loaded texture is actually sampled by a live shader. Guard async texture acquisition against mid-flight disposal races (release newly resolved handles if the owner already disposed), deduplicate in-flight loads, and immediately release/dispose superseded fallback placeholder textures.

---

## Single-Draw GPU Pools and Spline Trails

- **Closed-Form Age-Driven Instanced Batches:** For bursts, impacts, slashes, and sustain loops, pack per-instance spawn attributes once into a single interleaved per-instance vertex buffer and animate trajectories, curves, and fades analytically from `age = time - startTime` in the vertex shader:
  - Keeps draw calls flat even under heavy overlap, eliminates steady per-frame buffer uploads and recast allocations, and supports exact seek/rewind where the host requires deterministic replay.
  - Read/write interleaved attributes through stride-safe accessors (never raw unstrided array slices), and skip updating culled/disabled low-tier layers when live moving anchors dirty active slots.
- **Pooled GPU Vertex-Spline Weapon Trails:** Rather than rebuilding and uploading ribbon vertex buffers on CPU every frame (or spending 1 draw per weapon), pack `N` active trails × `K` `[hilt, tip]` pose knots into a GPU buffer (SSBO/storage buffer where supported, or vertex-shader `vec4` uniform arrays on WebGL/GLES backends) and evaluate Cardinal/Hermite cubic splines directly in the vertex shader:
  - Produces smooth curves across violent 30–72 Hz VR wrist snaps at 1 shared draw and zero steady geometry uploads.
  - On uniform-array backends, verify active vertex-shader `vec4` uniform usage stays comfortably below mobile GPU floors (e.g., leaving headroom for stereo multiview matrices under Adreno's `256 vec4` floor).

---

## Cross-GPU, Mobile, and VR Portability

Headless software rasterizers and lenient desktop drivers hide bugs that crash Windows D3D11/ANGLE shader compilers or corrupt mobile/VR tile GPUs (Adreno/Mali). Enforce these by default and lock with static checks where possible:

1. **Ascending-Only `smoothstep`:** In GLSL ES 3.00, `smoothstep(edge0, edge1, x)` is **undefined behavior** whenever `edge0 >= edge1` (can emit NaN/black quads on Adreno). Always write `(1.0 - smoothstep(lo, hi, x))` for falling ramps, and guard `hi > lo` (e.g. `max(hi, lo + eps)`) when bounds are dynamic.
2. **Derivatives & Mipmapped Fetches Strictly Before Pixel-Varying `discard`:**
   - Explicit `fwidth`/`dFdx`/`dFdy` (including inside transitive helper functions) AND implicit-LOD mipmapped texture fetches break 2×2 pixel-quad uniform control flow after pixel-varying `discard;` or inside pixel-varying branches.
   - Collapse each fragment shader to **one terminal `discard;`** by deferring cutoffs into alpha masks; hoist mipmapped fetches into primitive-uniform control flow above that `discard;` (clamping UVs only for non-repeating/atlas-subrect samples, not tiled repeating textures), or precompute `dFdx`/`dFdy` before the branch/discard and sample with `textureGrad` (reserve explicit LOD `0.0` for unmipmapped textures or an explicit quality/bandwidth trade). Inside ray-hit branches, use screen-free analytic anti-aliasing instead of `fwidth`.
3. **Spatial `fract()` and Polar `atan()` Mip-Seam Hazards:** Wrapping spatially varying UVs in `fract(uv)` or sampling with polar `atan(p.y, p.x)` before a mipmapped texture causes a `~1.0` derivative spike at wrap or `±π` cuts → 1 px coarse-mip seam lines on mobile GPUs. Replace spatial `fract(uv)` with hardware repeat/wrap addressing (applying `fract()` **only to scalar time/seed scroll offsets** to preserve large-timestamp float precision, and keeping paired `floor()`/`fract()` arguments identical); for polar `atan` sampling on mipmapped textures, supply continuous wrapped/analytic gradients via `textureGrad` or an explicit computed LOD.
4. **D3D11 / ANGLE FXC Compiler Traps:**
   - **Never call a non-trivial helper in both arms of a ternary** (`cond ? fn(a) : fn(b)` can crash `d3dcompiler_47.dll` with empty link logs and lost GPU context). Select arguments first (`p = cond ? a : b; fn(p);`).
   - **Hoist heavy SDF/lighting helpers to at most 1 call site** outside large `mode` `if/else` chains — unhoisted multi-site calls cause FXC to flatten copies into multi-second cold compile freezes.
   - Use a single initialized return variable in complex helpers to prevent FXC `warning X4000`, and avoid GLSL ES reserved keywords (`packed`, `sample`, `filter`, `input`, `output`, `half`, `fixed`).
5. **Single-Pass Stereo / Multiview & VR Comfort:**
   - Derive view directions from per-eye view space (`viewMatrix` / view-space position), never a single world-space `cameraPosition`; avoid fragment-shader `projectionMatrix` where stereo multiview only rewrites vertex matrices.
   - Avoid per-cast dynamic lights in stereo; prefer pooled ground-bounce emissive decals.
   - Avoid two-sided transparent shells splitting into separate back+front passes, avoid unmeasured soft-particle depth copies, precompile retained materials at load boundaries, and bound VR angular screen coverage / near-eye fade so close-up combat never blinds the player.
6. **Verify on Real Target Drivers:** Test cold shader compilation on a real hardware GPU backend alongside software unit tests; never treat a headless software rasterizer as shader-compiler proof.

### WebGL / Three.js / Chromium Notes *(backend-specific examples)*

- **Three.js `ShaderMaterial`:** On `WebGLRenderer` default-`glslVersion` `ShaderMaterial`s, place `#include <tonemapping_fragment>` immediately before `#include <colorspace_fragment>` for per-fragment HDR rolloff. Watch `PointLight` instances — in `WebGLRenderer`, even a `visible = true`, `intensity = 0` light stays in light arrays (`NUM_POINT_LIGHTS`), triggering shader recompiles (and on custom `OVR_multiview2` paths, potentially per-eye fallback). Prefer `InstancedInterleavedBuffer`, native `RepeatWrapping`, `Data3DTexture` (when profiling proves 3D ALU noise hot), and pre-upload `CompressedTexture` mip slicing (`mipmaps.slice(k)` together with updated `image.width`/`height`).
- **WebGL / ANGLE / Chromium:** Check vertex-stage uniform usage against `MAX_VERTEX_UNIFORM_VECTORS` (using program-wide `gl.getActiveUniform` only as an upper bound), watch `CONTEXT_LOST_WEBGL` during link/compile stress, and bypass browser shader disk caching on Chromium targets with `--disable-gpu-shader-disk-cache` (noting OS/driver caches like DXCache can still persist) when measuring cold D3D11 compile times.

---

## Sources

Core communication, layered-motion, blend-add, and pseudo-volume principles originate in Julian Love's GDC 2013 *Technical Artist Bootcamp: The VFX of Diablo* ([GDC Vault](https://www.gdcvault.com/play/1017660/Technical-Artist-Bootcamp-The-VFX)). Multi-act choreography, functional telegraph taxonomy, wet-liquid premultiplied shading, union-cropped channel-packed atlas baking, single-draw GPU pools/splines, tier escalation, multi-lighting verification, and cross-GPU (Adreno/D3D11/multiview) portability rules reflect modern production 2D/3D/VR VFX practice.
