# Shader Execution and GPU Cost

Read when implementing, reviewing, or diagnosing changes to shader branches, loops, sampling/indexing, live intermediate state, material specialization, stage placement, or compute work organization. Include generated shaders from built-in material features, TSL, and custom hooks. Apply only the mechanisms the change touches.

**Core rule:** fewer source operations, lower average iterations, and fewer draws do not establish less GPU time. Separate source semantics, execution across groups of lanes, compiled resource requirements, and measured runtime behavior. The mechanisms below guide hypotheses; `$threejs-improve-performance` owns causal timing claims. Existing topology and semantic checks still apply.

## Branches and loop tails

Classify conditions and loop termination by scope: compile-time, draw, primitive/instance, fragment, subgroup, or workgroup. These scopes are not interchangeable; per-instance consistency does not prove subgroup uniformity. Runtime-equal values also do not prove the compiler recognized uniformity or selected scalar instructions.

A coherent branch can skip expensive work. Divergent paths execute with different active-lane masks; arithmetic selection can instead evaluate both expensive alternatives. Small branches may be predicated by the compiler. Choose from path cost, coherence, and emitted behavior; neither branching nor branchless selection wins universally.

**Loop example:** in an illustrative 32-lane group, 31 lanes finish after 4 iterations and one after 128. The mean is 7.875 iterations, but the group's loop can continue through iteration 128 with only one lane active in the tail. The same iteration distribution grouped differently can have different utilization. This is an execution model, not a timing formula or a portable wave-width assumption: body paths, memory latency, predication, reconvergence, and scheduling affect elapsed time.

Inspect representative termination and branch distributions, not only average work or the fraction of pixels taking a path. Consider grouping similar jobs, culling, or compaction only where workload generation permits it; account for sorting, buffers, dispatches, synchronization, and depth/transparency semantics. Do not assume control over fragment-to-wave assignment.

## Executed work versus resident state

A runtime-uniform feature guard may skip instructions while the compiled shader still carries the expensive path's register requirements. Compile-time specialization can remove that path. Compare both against variant compilation, warmup, state-switching, and program-memory costs; register allocation is compiler-dependent.

Hoisting loads, caching intermediates, and unrolling can expose independent work and hide latency, but also lengthen live ranges, increase registers or spills, and enlarge instruction-cache footprint. A retained loop can confine load-dependent values to its body. Recomputing a cheap value may cost less than retaining it across a register-pressure peak. These are alternatives to measure, not instructions to defeat every compiler optimization.

**Decision example:** accept unrolling when the target's repeated timings improve with acceptable resources and semantics. Reject it when new spills or reduced latency-hiding capacity accompany a measured regression, even if source instruction counts fall. Occupancy changes in resource-allocation steps and higher occupancy alone is not a performance verdict.

**3D noise LUT tradeoff:** when fragment shaders profile hot on heavy multi-octave 3D ALU noise, consider replacing ALU hashes with a small deterministic tileable `Data3DTexture` (e.g. `32³` R8) and measure the ALU-versus-texture-bandwidth tradeoff on target hardware.

## Access patterns and hidden loops

Distinguish uniform, nearby/coalescible, scattered, and dependent accesses. Count bytes and transactions only at the evidence level available; one source lookup is not one physical memory transaction. Caching can make repeated accesses cheap, while dependent addresses can serialize progress.

On applicable hardware/compiler paths, divergent descriptor selection or dynamic indexing of register-backed private arrays can lower to a **waterfall loop**: select an index, execute matching active lanes, then repeat for remaining distinct indices. Cost then depends on distinct indices within an execution group. A source-level lookup count misses that loop.

Require matching backend/compiler evidence before diagnosing waterfalling. Resource-descriptor selection, private-array indexing, and a layer coordinate within one texture array are different operations; varying-index syntax alone proves none of their native lowerings. Moving a private array to workgroup memory may avoid one lowering while adding latency, shared-memory use, and occupancy limits. Do not prescribe that migration without support and measured benefit.

## Backend and correctness boundary

Resolve the installed Three.js version, actual backend, shader stage, and relevant capabilities. Inspect generated GLSL/WGSL where accessible; generated source is not proof of native register allocation or machine instructions. Native AMD/NVIDIA examples teach mechanisms, not portable browser constants or APIs.

Preserve the derivative/LOD and stage-migration safeguards in `render-topology-guard.md`. Check barrier and subgroup participation rules when those constructs occur. Do not assume a workgroup equals a subgroup, a fixed wave width, a mapping from invocation IDs to lanes, or that a first-lane broadcast preserves a value that varies among participating lanes. Feature availability and fallback semantics must be established before using subgroup or compute remedies.

## WebGL2, Adreno, and Windows D3D11 ANGLE Portability & Compile Traps

Lenient desktop drivers and headless software rasterizers (e.g. SwiftShader) silently accept GLSL ES 3.00 constructs that crash Windows D3D11 ANGLE/FXC (`d3dcompiler_47.dll`), trigger multi-second cold compile stalls, or corrupt mobile/Quest Adreno rendering:

- **GLSL ES 3.00 ascending-only `smoothstep`:** `smoothstep(edge0, edge1, x)` is undefined behavior whenever `edge0 >= edge1` — desktop drivers often invert it silently while Adreno GPUs can emit NaN or black quads. Always write `(1.0 - smoothstep(lo, hi, x))` for falling ramps, and guard `hi > lo` (e.g. `max(hi, lo + eps)`) when bounds are dynamic uniforms or varyings.
- **Derivatives and mipmapped fetches strictly before pixel-varying `discard`:** Explicit `fwidth`/`dFdx`/`dFdy` (including across transitive helper calls) and implicit-LOD mipmapped `texture()`/`texture2D()` calls break 2×2 pixel-quad uniform control flow after pixel-varying `discard` or inside pixel-varying branches on Adreno. Collapse fragment shaders to **one terminal `discard;`** by deferring cutoffs into alpha masks; hoist mipmapped fetches into primitive-uniform control flow above that `discard` (clamping UVs only for non-repeating or atlas-subrect samples, not tiled `RepeatWrapping`), or precompute `dFdx`/`dFdy` before the branch/discard and sample with `textureGrad(...)` (note `RawShaderMaterial` needs `glslVersion: THREE.GLSL3` for `textureGrad`/`textureLod`; reserve `textureLod(..., 0.0)` for unmipmapped textures or an explicit quality/bandwidth trade, since forcing mip 0 disables mipmapping). Inside ray-hit branches, replace `fwidth` with screen-free analytic anti-aliasing. *(Primitive-uniform guards such as per-instance mode flags are quad-uniform only in WebGL2 / GLSL ES 3.00 — not subgroup-uniform, and rejected by WGSL's static uniformity analysis on WebGPU.)*
- **Spatial `fract()` and polar `atan()` mip-seam hazards:** Wrapping spatially varying UVs in `fract(uv)` or sampling with polar `atan(y, x)` before a mipmapped texture injects a `~1.0` derivative spike at wrap or `±π` cuts, causing 1 px coarse-mip seam lines on mobile GPUs. Replace spatial `fract(uv)` with hardware `RepeatWrapping` (restricting `fract()` strictly to scalar time/seed scroll offsets to preserve large-timestamp float precision, and keeping paired `floor()`/`fract()` arguments identical); for polar `atan(y, x)` sampling on mipmapped textures, supply continuous wrapped/analytic gradients via `textureGrad` (or an explicit computed LOD).
- **GLSL ES 3.00 reserved keywords:** Avoid reserved identifiers (`packed`, `sample`, `filter`, `input`, `output`, `half`, `fixed`) that lenient desktop compilers accept and strict mobile/WebGL2 parsers reject.
- **Windows D3D11 ANGLE / FXC compiler crashes & compile bombs:**
  - Never call a non-trivial helper in both arms of a ternary (`cond ? fn(a) : fn(b)` can crash `d3dcompiler_47.dll` during `linkProgram()`, surfacing as `LINK_STATUS false` — Three.js logs `VALIDATE_STATUS false` with an empty log — or `CONTEXT_LOST_WEBGL`). Select arguments first and call `fn(...)` once.
  - Calling heavy SDF or lighting helpers at multiple sites inside large dispatch `if/else` chains causes ANGLE/FXC to inline and flatten every copy into multi-second cold compile freezes. Compute parameters per branch and invoke each heavy helper **at most once** after the chain; use a single initialized return variable in complex helpers to prevent FXC `warning X4000`.
- **Cold real-GPU compile verification:** Never treat SwiftShader green as shader-compiler proof. Verify cold shader compilation and warnings on a real hardware D3D11/ANGLE GPU with browser shader disk caching disabled (e.g. Chromium `--disable-gpu-shader-disk-cache`, noting that OS/GPU driver shader caches such as Windows DXCache can still warm compiles across runs).

## Proof for performance claims

For a shader-performance hypothesis, state the execution/resource change expected, the cost that could increase, and one discriminating test. Examples: coherent versus scattered work with the same aggregate distribution; runtime-disabled versus specialized-away features; retained versus unrolled loops. Hold coverage, geometry, resolution, pass topology, and other quality settings fixed where they are not the tested variable. Diagnostic substitutions are not automatically equivalent production patches.

To claim a speedup, use repeated target GPU and frame timings. Compiler resource reports, native captures, and active-lane measurements strengthen attribution when available; do not invent unavailable browser counters or make native tooling mandatory. Reconcile submission savings with GPU costs and the actual frame deadline. A structurally valid change still needs the relevant semantic checks and does not certify a speedup; a shader-performance hypothesis alone is not a topology violation.

## Sources and limits

- [Sebastian Aaltonen: occupancy and resource usage](https://gpuopen.com/learn/optimizing-gpu-occupancy-resource-usage-large-thread-groups/) — scalar data, register lifetimes, and retained loops; GCN/HLSL-specific numbers and controls are not browser defaults.
- [AMD: occupancy explained](https://gpuopen.com/learn/occupancy-explained/) — resource allocation, spills, latency hiding, and why occupancy alone does not establish performance.
- [AMD: GPU Reshape waterfall examples](https://gpuopen.com/learn/gpu-reshape-beta-2/) — compiler-generated iteration for divergent indexing and register/workgroup-memory tradeoffs; conditional on actual lowering.
- [NVIDIA: branching and divergence](https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html#branching-and-divergence) — execution paths and predication; CUDA-specific mappings and intrinsics do not transfer automatically.
- [WGSL: uniformity](https://www.w3.org/TR/WGSL/#uniformity) and [subgroups](https://www.w3.org/TR/WGSL/#subgroups) — language contracts; verify support in the shipping implementation.
