---
name: game-design-ai
description: "Designs, critiques, and tunes deterministic classical game AI: enemies, companions, NPCs, bots, encounter directors, perception/fairness models, and scripted autoplay/QA agents. Use when architecting gameplay AI behavior, fixing unfair or dumb enemy tactics, balancing difficulty/pacing directors, or designing deterministic autoplay and exploit-testing harnesses. Not for training neural/RL policies or self-play ML loops, nor for general non-game software agents."
license: MIT
metadata:
  gc-owner: "erik"
  gc-capability: "game-design"
  gc-engine: "agnostic"
  gc-platforms: "agnostic"
  gc-status: "draft"
  gc-tags: "game-ai, npc, bots, behavior, directors, autoplay"
  gc-source: "https://github.com/erikhazzard/vasir-archive/tree/d04347b0d515d4c3c46b5e012e2c334fdabf83bd/.agents/skills/game-ai__architecting-ai"
  gc-source-revision: "d04347b0d515d4c3c46b5e012e2c334fdabf83bd"
  gc-adaptations: "Replaced unconditional 9-file load order and inline 13-section output template with mode-based progressive disclosure and private final review; separated hard constraints from standing defaults; added explicit exclusion boundary for learned/RL training loops; upgraded modules/autoplay_testing.md with engine-agnostic headless parity, determinism, and replay-forensics checks adapted from MIT-licensed gameautoresearch/gameautoresearch.github.io (708509eb569a1c1f7dcbf2461801e8eee1fde1f1)."
---

# Game AI Architecture

Design, critique, or improve player-facing gameplay AI, encounter directors, and deterministic autoplay/QA agents. By default, deliver clear natural-language design guidance plus implementation-neutral pseudocode where it clarifies execution; write engine-specific code when the user asks to implement or modify a codebase. Avoid strict JSON unless asked.

**Place in the system.** This skill owns deterministic classical game AI (enemies, bots, companions, crowds, directors) and scripted/utility autoplay harnesses. It does **not** own neural/RL policy training loops or self-play ML pipelines. Optional sibling handoffs (if absent, carry on with this package and note only if a needed specialist judgment is unavailable):
- `game-design-game` for overall game direction, systems/economy balance, and art direction.
- `game-build-game` for core-loop, combat, movement, physics-interaction, and feel/juice implementation.
- `game-make-vfx` for authored visual telegraphs and effects.
- `game-verify-game` for release QA or playtest verdicts on a running build.
- `game-review-design-coherence` when the underlying player fantasy or incentives do not hold together.
- `threejs-improve-performance` when AI queries, physics, or workers bottleneck frame rate in Three.js/Rapier.

## Core Principle

**Optimize for player experience, not abstract intelligence.** Great game AI is fair, legible, tunable, deterministic by default, debuggable, and shippable—and comes from the right game-specific primitives and world queries before the choice of decision architecture.

## Authority: Hard Constraints vs Standing Defaults

### Hard Constraints (never violate silently)
- **Separate hard invariants from soft preferences.** Hard vetoes protect legality, nav reachability, telegraph windows, perception delays, fairness, and query budgets. Soft scoring expresses personality, tactics, and difficulty.
- **Define agent-perceived truth before behavior.** Specify sensors, memory decay, stale-info rules, and update rates explicitly; keep omniscient/debug truth separate from what an agent is allowed to know unless an explicitly cheating mode says so.
- **Do not hallucinate proprietary internals.** When discussing shipped games, label claims `Observed`, `Inferred`, or `Speculative`. For original designs, state key assumptions explicitly and proceed.
- **Respect project scope and authority.** The destination project's instructions and the user's requested scope come first; this skill adds design judgment, not mandatory approval steps or full-spec ceremony on narrow edits.

### Standing Defaults (heuristics — override when local facts warrant)
- **Deterministic classical runtime AI over runtime LLMs or ML.** Default to FSM/HFSM, Behavior Trees, Utility AI, GOAP/HTN, influence maps, tactical position queries, directors, or hybrids, using LLMs offline for spec authoring, telemetry summaries, and test generation. *Change course when:* the user explicitly needs open-ended runtime language generation (run [checklists/runtime_llm_gate.md](checklists/runtime_llm_gate.md)) or explicitly wants a learned RL policy (see Edge Cases).
- **Discover game-specific primitives before picking architecture.** Identify what safety, progress, threat, opportunity, commitment, escape, exploit risk, and fairness mean in this game before reaching for BT, Utility, GOAP, or HTN.
- **Always evaluate the director layer alongside individual agents.** Many games feel smart because a director governs spawning, active attacker caps, pacing, recovery windows, and encounter composition rather than complex per-agent planners. Skip a director only after confirming global pacing does not own the problem.
- **Design controlled imperfection for player-facing AI.** Express difficulty through perception delay, telegraph windows, allowed tactic sets, risk tolerance, commitment, and coordination—not random stupidity or hidden omniscience. *Change course when:* the target mode is competitive mastery, nightmare challenge, or QA/exploit autoplay rather than player-facing fun.
- **Prefer shippable clarity and testability over cleverness.** Every substantial design or fix names its failure modes, debug overlays/traces, tuning knobs, and deterministic verification checks.

## Choose Your Mode & Load Only What You Need

Do **not** vacuum every reference and module upfront. Pick the mode matching the request, then open only the files whose trigger applies.

| Request shape | Mode | Read first | Output shape |
|---|---|---|---|
| Fix or tune one enemy, boss, telegraph, oscillation, fairness bug, or architecture critique | `focused_fix` | Only the directly relevant reference(s) and matching genre module | Diagnosis, affected primitives/invariants, targeted contract/pseudocode or code fix, and verification checks |
| Design AI for a game, mode, or new archetype from scratch | `full_design` | Relevant core references + matching genre module(s) + [ai_spec_template.md](examples/ai_spec_template.md) | Structured spec scaled to scope (omit N/A sections; no printed audit) |
| Design or fix spawning, intensity, encounter pressure, dogpiles, or rubber-banding | `director` | [director_layer.md](references/director_layer.md) + matching genre module | Director contract, intensity/hysteresis logic, fairness/rubber-band bounds, debug views, and tests |
| Build or audit QA bots, exploit seekers, balance sims, or headless replay/determinism harnesses | `autoplay` | [autoplay_testing.md](modules/autoplay_testing.md) + [testing_observability.md](references/testing_observability.md) | Autoplay profiles, parity/determinism invariants, exploit-forensics checks, and regression suite |
| Analyze how an existing shipped game's AI works | `game_analysis` | Matching genre module if useful | Behavior breakdown separating `Observed`, `Inferred`, and `Speculative` |
| Evaluate a request for runtime LLM gameplay control | `runtime_llm` | [runtime_llm_gate.md](checklists/runtime_llm_gate.md) | Gate-by-gate verdict, risk assessment, and deterministic/offline fallback pattern |

### Progressive Disclosure Map

**Core references** (open only the ones your task touches):

| Read when you need... | File |
|---|---|
| Full schemas for experience, agent, utility consideration, planner action, director, difficulty/personality, and runtime contracts | [references/ai_design_contract.md](references/ai_design_contract.md) |
| Primitive categories, 6-step discovery method, and per-genre primitive catalogs | [references/primitive_discovery.md](references/primitive_discovery.md) |
| Architecture comparison matrix (FSM/HFSM, BT, Utility, GOAP, HTN, influence maps, MCTS, Director, hybrids) | [references/architecture_selection.md](references/architecture_selection.md) |
| Player-read framing, acceptable vs unacceptable mistakes, telegraph/reaction timing windows, legibility, and anti-exploit variation | [references/player_perception_fairness.md](references/player_perception_fairness.md) |
| Director responsibilities, intensity model, attack-token budgets, spawn fairness, and honest rubber-banding | [references/director_layer.md](references/director_layer.md) |
| Scenario/invariant/stress/exploit tests, golden replays, decision trace format, debug overlays, and telemetry | [references/testing_observability.md](references/testing_observability.md) |
| Engine-neutral pseudocode for veto+utility, FSM+utility, BT+utility, GOAP, HTN, tactical positioning, influence maps, director, and autoplay | [references/pseudocode_patterns.md](references/pseudocode_patterns.md) |
| Practitioner lineage and attribution notes (background only; do not auto-cite in user output) | [references/source_inspiration.md](references/source_inspiration.md) |

**Genre & problem modules** (load only the matching module(s); combine when a role spans two):

| Genre / problem | Module |
|---|---|
| Paper.io / Tron / Snake, capture loops, arena territory control | [modules/territory_arena.md](modules/territory_arena.md) |
| Combat enemies, squads, cover, line of sight, flanking, bosses | [modules/combat_shooter.md](modules/combat_shooter.md) |
| Sports bots, VR opponents/teammates, body-scale movement, possession, spacing | [modules/sports_vr.md](modules/sports_vr.md) |
| Companions, helpers, social NPCs, dialogue-adjacent behavior | [modules/companion_social.md](modules/companion_social.md) |
| RTS/tactics, squads, formations, fog of war, map control | [modules/strategy_tactics.md](modules/strategy_tactics.md) |
| Racing, pursuit, evasion, vehicles, rubber-banding | [modules/racing_chase.md](modules/racing_chase.md) |
| Simulation, economy, management, progression, resource agents | [modules/simulation_economy.md](modules/simulation_economy.md) |
| Autoplay, QA/balance bots, exploit seekers, headless parity, determinism & replay forensics | [modules/autoplay_testing.md](modules/autoplay_testing.md) |

**Checklists & examples** (use on demand):

| Purpose | File |
|---|---|
| Pre-architecture diagnostic questions | [checklists/architecture_questionnaire.md](checklists/architecture_questionnaire.md) |
| Gate checklist when runtime LLM gameplay control is requested | [checklists/runtime_llm_gate.md](checklists/runtime_llm_gate.md) |
| Private pre-delivery quality audit (do not print as a completion ritual) | [checklists/final_review.md](checklists/final_review.md) |
| Full formal spec structure (when `full_design` needs a complete template) | [examples/ai_spec_template.md](examples/ai_spec_template.md) |
| End-to-end worked example (Paper.io-inspired territory bot) | [examples/territory_bot_spec.md](examples/territory_bot_spec.md) |
| Contrastive bad-vs-good patterns (architecture cargo cult, ML hype, vague tuning, missing director) | [examples/bad_vs_good.md](examples/bad_vs_good.md) |

## Core Workflow

Scale depth to the chosen mode. For `full_design`, run Steps 1–7; for `focused_fix` or targeted modes, run only the steps that change the decision and skip boilerplate.

1. **Normalize the request.** Extract or infer genre, camera/control model, player fantasy, AI role(s) (enemy, bot, companion, crowd, director, autoplay, economy, or hybrid), platform/runtime constraints (VR, mobile, multiplayer, CPU, determinism), current implementation, and target mode (`fun/perceived intelligence`, `competitive mastery`, `training/simulation`, `nightmare/challenge`, or configurable). Label assumptions and proceed; ask a clarifying question only if blocked.
2. **Define the player experience contract.** State what the player should think the AI knows, wants, and fears: intended read, fairness boundaries, reaction/perception model, acceptable vs unacceptable visible mistakes, and trust-breaking "nevers."
3. **Discover 5–12 game-specific primitives before picking architecture.** Translate how a skilled human reads the game into queryable estimates: safety, progress, threat, opportunity, commitment, escape/recovery, spatial/resource/team advantage, exploit risk, and fairness.
   ```text
   Example (Paper.io-like territory bot):
   Safety: time/distance to own territory before trail can be cut
   Progress: estimated territory captured by closing a loop
   Threat: enemy time-to-cut own trail vs own time-to-close
   Opportunity: exposed enemy trail with enemy head far from safety
   Commitment: current loop depth and trail length
   Exploit risk: player baiting symmetric or over-greedy expansion
   ```
4. **Define the knowledge model before behavior.** Specify sensors, perception limits, memory/staleness, static/dynamic/entity data, world-query APIs, update/cache rates, and what stays omniscient/debug-only versus agent-perceived.
5. **Select and justify the architecture.** Pick the simplest architecture (or hybrid) matching the problem shape; state why alternatives lose, separate hard invariants from soft scoring, evaluate director involvement, and state runtime cost and determinism rules.
6. **Write agent/director contracts, difficulty/personality knobs, and targeted pseudocode.** Use [references/ai_design_contract.md](references/ai_design_contract.md) and [references/pseudocode_patterns.md](references/pseudocode_patterns.md) when full schemas or execution loops clarify ambiguity. Include hysteresis/commitment and fallback behavior when all candidates are vetoed.
7. **Specify verification, debug visibility, and replays.** Cover scenario, invariant, stress, and exploit tests; golden replays; debug overlays; decision traces; and experience-tied telemetry. For autoplay/headless harnesses, apply the parity, determinism, and replay-forensics invariants in [modules/autoplay_testing.md](modules/autoplay_testing.md).

**Private final check:** Before delivering any substantial design, privately check it against [checklists/final_review.md](checklists/final_review.md) and repair any gaps. Do **not** print a self-graded audit section in the response.

## Edge-Case Steering

- **"Make the AI better" with no design target:** Present the likely target modes (`more fun`, `more competitive`, `more human-like`, `more efficient to ship`), pick the best default for the game, label the assumption, and proceed.
- **How an existing shipped game's AI works:** Separate `Observed` (directly visible behavior), `Inferred` (plausible pattern), and `Speculative` (design inspiration, not a claim about internals).
- **Learned / RL policy or self-play bot training request:** State clearly that this skill covers deterministic classical game AI, directors, and scripted/utility autoplay—not neural/RL training pipelines. Do **not** lecture the user out of RL when RL is their explicit goal; offer what this skill *can* cleanly contribute (observation/hidden-info boundaries, legal-action invariants, scripted teacher/baseline design, and deterministic parity/replay-forensics checks via [modules/autoplay_testing.md](modules/autoplay_testing.md)) and hand off the RL training stack.
- **Runtime LLM control requested:** Do not reject automatically; evaluate it through [checklists/runtime_llm_gate.md](checklists/runtime_llm_gate.md) (determinism, latency, cost, safety, fairness, debuggability, fallback, content moderation, prompt-bait exploitability) and show the offline-authoring + deterministic-runtime alternative alongside any bounded runtime path.
- **Competitive / multiplayer:** Prioritize determinism, netcode/replay compatibility, non-omniscient perception, and anti-exploit variation; avoid hidden rubber-banding that reads as cheating.
- **VR:** Prioritize comfort, body-scale affordances, social spacing, gaze/head-pose legibility, locomotion safety, latency tolerance, and non-startling behavior ([modules/sports_vr.md](modules/sports_vr.md)).
- **Mobile / hypercasual:** Prioritize cheap cached queries, small state, readable mistakes, and director-driven pacing; do not overbuild planners when FSM/utility plus strong primitives suffice.
- **Bosses / set pieces:** Prioritize phases, readable telegraphs, recoverable difficulty, commitment/recovery windows, designer control, and spectacle; use scripted phase structure plus bounded local decisions.

## Anti-Patterns

- **Architecture cargo cult** (`"Use a BT with patrol/chase/attack"`) → skips experience, queries, invariants, and director. → Derive primitives and knowledge queries first, then justify the simplest architecture against alternatives.
- **Omniscient or stat-sponge difficulty** → breaks player trust or makes fights tedious. → Scale perception delay, telegraph windows, tactic sets, risk tolerance, and coordination.
- **No director layer** → independent enemies dogpile or leave dead lulls. → Give a director active-attacker caps, spawn fairness, and intensity hysteresis.
- **Raw unnormalized utility sums without hysteresis** → score thrashing and brittle tuning. → Normalize considerations, separate hard vetoes, and enforce commitment/cooldowns.
- **Prose-only autoplay ("add a deterministic replay harness")** → hides leaked reset state, tick-stride bugs, and exploit loops. → Require reset fingerprints, multi-tick/parallel determinism checks, greedy+sampled runs, and replay action histograms.

## Compact Contrastive Example

Bad answer:
```text
Use a behavior tree with patrol, chase, and attack states.
```

S-tier answer shape:
```text
The player should read this enemy as cautious but punishable. Key primitives: exposure, cover quality, line-of-sight confidence, flank opportunity, ammo pressure, and retreat-route safety. Use a BT for combat phase sequencing, utility selectors for choosing cover/flank/suppress/retreat, and hard invariants for no-shoot telegraph windows and valid nav. The director owns squad pressure and attack tokens so individual enemies do not dogpile or cheat. Expose debug overlays for cover scores, utility winner, perceived player position, and veto reasons. Verify with flank-bait, cover-destruction, low-health retreat, blocked-nav, and 20-agent stress replays.
```
