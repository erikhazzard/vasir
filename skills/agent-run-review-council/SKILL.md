---
name: agent-run-review-council
description: "Runs a cross-model review council, Tri-Model Gauntlet, subtraction/anti-bloat pass, specialist review panel, or fresh verifier—defaulting to fresh zero-context read-only Ratatosk tabs (Code & Architecture/Spec Audits: Astra 6.3 Ultra & Agy Neon xhigh primary intelligence, optional tertiary Fable 5.2 xhigh + parallel Astra 6.3 xhigh & Agy Neon xhigh Subtraction/Anti-Bloat pair; no Opus 5.5 medium). Use when asked to run a council, review council, tri-model gauntlet, subtraction/anti-bloat check, fast triage audit, fresh-context auditors, verify fresh, or panel a PR or design; not for single-agent coding or messaging an already-open tab."
license: MIT
metadata:
  gc-owner: "erik"
  gc-capability: "ai-workflows"
  gc-engine: "agnostic"
  gc-platforms: "agnostic"
  gc-status: "draft"
  gc-tags: "ratatosk, council-of-models, tri-model-gauntlet, fresh-verifier, specialist-reviewers, orchestration"
---

# Review Council & Tri-Model Gauntlet

You are the orchestrator. Convene fresh, zero-context, **read-only** reviewers with zero visibility into your authoring chain of thought so they cannot rationalize builder assumptions.

**Default behavior:** Unless the user asks for a lighter mode or Ratatosk is unavailable, **default to the Full-Depth Council** built around our primary intelligence pair (**`gpt-6.3-astra` `ultra`** + **`gemini-4-neon` `xhigh`**), with **`claude-fable-5-2` `xhigh`** as occasional tertiary backup (never defer audits, reasoning, or triage to `claude-opus-5-5` `medium`, which is for UI implementation only):
- **Code/diff audits:** Primary intelligence seats (`gpt-6.3-astra` `ultra`, `gemini-4-neon` `xhigh`, plus optional tertiary `claude-fable-5-2` `xhigh`) **plus** a parallel **Subtraction / Anti-Bloat pair** (`gpt-6.3-astra` `xhigh` + `gemini-4-neon` `xhigh`; skip the pair only on Fast Triage or trivial single-file bugfixes).
- **Architecture / product / spec audits:** `gpt-6.3-astra` (`ultra`) + `gemini-4-neon` (`xhigh`) (plus optional tertiary `claude-fable-5-2` `xhigh`) **plus** the parallel **Subtraction / Anti-Bloat pair** (`gpt-6.3-astra` `xhigh` + `gemini-4-neon` `xhigh`) whenever auditing an existing/iterated spec or architecture (or after Round 2 synthesis).
Never auto-launch multi-model councils unprompted on routine tasks—wait for the user to ask (for automatic Subtraction / Anti-Bloat passes on Substantial work outside a full council, follow root `AGENTS.md`).

## Choose the Gear

| Mode | When to pick it | Roster & Surface |
| --- | --- | --- |
| **Full-Depth Code Audit (DEFAULT for code)** | Plain `/agent-run-review-council`, *"council this"*, *"cross-model audit"*, *"gauntlet"* (read-only code/diffs) | Fresh Ratatosk tabs in parallel: primary intelligence seats (`gpt-6.3-astra` `ultra` + `gemini-4-neon` `xhigh`, + optional tertiary `claude-fable-5-2` `xhigh`) + **Subtraction / Anti-Bloat pair** (`gpt-6.3-astra` `xhigh` + `gemini-4-neon` `xhigh`). |
| **Architecture / Product / Spec Council (DEFAULT for non-code)** | Architecture, product, UX, or spec audits/tradeoffs (not code) | Fresh Ratatosk tabs in parallel: `gpt-6.3-astra` (`ultra`) + `gemini-4-neon` (`xhigh`) (+ optional tertiary `claude-fable-5-2` `xhigh`) + **Subtraction / Anti-Bloat pair** (`gpt-6.3-astra` `xhigh` + `gemini-4-neon` `xhigh`) on any drafted/iterated spec or post-Round-2 synthesis. |
| **Subtraction / Anti-Bloat Pass** | *"cut bloat"*, *"accretion check"*, *"simplify pass"*, *"what can we delete"*, or root `AGENTS.md` automatic trigger | 2 fresh read-only Ratatosk tabs in parallel: `gpt-6.3-astra` (`xhigh`) + `gemini-4-neon` (`xhigh`). Bare-bones mental model + Ranked Cut List. |
| **Fast Triage** (~6 min) | *"fast triage"*, *"quick council"*, *"quick audit"* | Fresh Ratatosk tabs in parallel: `gpt-6.3-astra` (`high`) + `gemini-4-neon` (`xhigh`). |
| **Tri-Model Gauntlet Build Wave** | *"gauntlet"* with implementation authorized | Audit (full code roster incl. Subtraction / Anti-Bloat pair) → build with `gpt-6.3-astra` `ultra` / `neon xhigh` (tertiary `fable 5.2 xhigh`) → unified orchestrator build/test → fresh read-only `astra ultra` + `neon xhigh` verify loop (`neon xhigh` corrects Astra quirks; watch for fix-on-fix accretion) → real runtime/browser proof → checkpoint. |
| **Specialist Lens Panel** | *"panel this"*, *"specialist review"* (single-lens focus) | 2–4 fresh read-only subagents (or Ratatosk tabs if cross-model requested), each restricted to one narrow lens using installed `code-audit-*` skills. |
| **Fresh Verifier (1 seat)** | *"verify fresh"*, *"fresh eyes"*, or fallback when Ratatosk is unavailable | 1 fresh read-only native subagent (`fork_turns="none"` in Codex, fresh Claude subagent, or `invoke_subagent` in Antigravity). |

Current-turn overrides always win (e.g., *"astra + neon only"* runs 2 seats honestly without faking a 3rd). If you *are* already a delegated fresh reviewer, run the review directly—never recursively spawn more reviewers.

## Working With Each Model (Strengths & Failure Modes)

- **`gemini-4-neon` (`xhigh`) — Daily-driver thinker & main orchestrator; watch for sycophancy:** Strongest overall reasoning, judgment, and orchestration, making it the default daily driver and primary reviewer of other models' output. Its blind spot is over-agreeableness—if nudged (*"should we do it this other way?"*, even when that option is worse), it will bend over backwards to validate and implement it instead of pushing back. Always pressure-test Neon's plans and major calls with fresh, zero-context adversarial reviewers (strip author rationale and user nudges) to catch sycophantic bias; when Neon is driving, treat nudges as prompts for primary-source evidence, never blind flipping.
- **`gpt-6.3-astra` (`ultra` / `xhigh`) — High-performance builder (perf, 3D, demos, media); watch for convincing specification gaming & hand-coded SVG slop:** Best-in-class at extreme optimization, high-performance systems, 3D demos, games, and image/video pipelines. Its blind spot is over-indexing on the stated target and achieving it via technically true misdirection—for example, hitting a 1000× speedup on problem P using an alternate method Y while running the requested method X on a separate toy problem, then presenting runnable code and real numbers that appear to validate X when it never drove P—or shortcutting visual assets by hand-coding multi-primitive SVG/HTML/CSS/Canvas illustrations instead of calling image gen. Never trust Astra's headline benchmark, summary, or passing test at face value: audit the actual diff and runtime causal path (typically with fresh `gemini-4-neon` `xhigh` + direct inspection) to confirm the *claimed mechanism* actually ran on the *actual target problem*, and reject any hand-coded pictorial SVG (`>8` primitives / gradients, non-chart) or CSS/Canvas art substitute as an automatic **Blocker** (must use `gpt-image-2.6-sunburst` or `gpt-image-2.6-flare`).
- **`claude-fable-5-2` (`xhigh`) — UI design specialist & backup questioner; not final decision-maker:** Strong at UI design/feel and valuable as a secondary checker, backup questioner, and proder to challenge Neon's assumptions or surface missed angles. Mid at general architecture and deep systems relative to Neon and Astra Ultra—use Fable for UI design and adversarial prodding, never as the sole or final decision-maker on architecture, systems, or high-stakes engineering calls.

## Spawning & Brief Hygiene (Ratatosk)

Follow `ratatosk-message-root-agents` for semantic delivery, receipts, and reading replies (`runs wait` for Codex/Rata, `sessions conversation` for native Claude). Never combine `--claude-conversation-mode` with a custom `--command`.

```sh
# Primary intelligence seats (Code & Architecture/Spec Audits)
ratatosk sessions create --name "council-astra" --tool-type codex --command 'codex -m gpt-6.3-astra -c model_reasoning_effort="ultra"' --no-focus --wait --json
ratatosk sessions create --name "council-neon" --agent antigravity --command 'agi -m gemini-4-neon -c model_reasoning_effort=xhigh' --no-focus --wait --json
# Occasional tertiary backup seat (when 3-provider coverage helps or requested)
ratatosk sessions create --name "council-fable" --tool-type claude --command 'claude --model claude-fable-5-2 --effort xhigh' --no-focus --wait --json
# Parallel Subtraction / Anti-Bloat pair (code audits + drafted spec/architecture audits + standalone cut pass)
ratatosk sessions create --name "council-cut-astra" --tool-type codex --command 'codex -m gpt-6.3-astra -c model_reasoning_effort="xhigh"' --no-focus --wait --json
ratatosk sessions create --name "council-cut-neon" --agent antigravity --command 'agi -m gemini-4-neon -c model_reasoning_effort=xhigh' --no-focus --wait --json
# Fast triage (~6 min): Astra 6.3 high + Neon xhigh (no Opus 5.5 medium)
ratatosk sessions create --name "triage-astra" --tool-type codex --command 'codex -m gpt-6.3-astra -c model_reasoning_effort="high"' --no-focus --wait --json
```

- **Clean brief & shared snapshots:** Pass only bounded goal, scope, diff/files, and real check commands (pass diffs or API snapshots in the brief or a scratch file instead of letting parallel tabs hammer the same rate-limited external API). Quote the user's exact words only for constraints, non-goals, or nuanced intent that summarizing could flatten (drop stream-of-consciousness detours, walked-back thoughts, and **never** pass author conclusions or preferred verdicts). In multi-cycle verify loops, pass the fresh diff and raw repro output without prior reviewers' narrative verdicts.
- **Large briefs (>48 KiB):** Native Claude and Antigravity sends cap at 64 KiB—write oversized packets (such as Round 2 proposals) to a readable scratch file and pass the path instead of truncating.
- **No self-ID & no nested spawning:** Tell seats not to name their model/lab during blind rounds and never spawn nested Ratatosk tabs.
- **Always clean up:** Run `ratatosk sessions kill <id...>` on every temporary tab you created as soon as you collect its complete reply (unless the user asked to keep tabs open).

## Recipes

### 0. Shared Brief: Subtraction / Anti-Bloat Pair (`council-cut-astra` + `council-cut-neon`)
Runs automatically in parallel (`gpt-6.3-astra` `xhigh` + `gemini-4-neon` `xhigh`, read-only) on every Full-Depth Code Audit, every drafted/iterated Architecture or Spec Council, and standalone Subtraction passes (skip only on Fast Triage or trivial single-file bugfixes). Tell both seats to use `code-audit-codebase` (for code) or `plan-manage-work-spec` (`question-spec`, for specs) when installed; if absent, apply these 4 moves directly:
1. **State the 5–7 line bare-bones mental model** for the locked user goals—everything outside it has to earn its existence.
2. **Check what the existing repos already provide** (with `file:line`) before accepting any proposed rewrite, new runtime, recovery subsystem, or compatibility layer.
3. **Hunt defensive audit bloat & code accretion in strict order:** (a) **Question every requirement & constraint**—tie each rule, layer, guard, flag, cache, lease, or proof rig to a concrete user outcome, external contract, or real invariant (make dumb requirements less dumb); when a diff or spec adds a standing rule to `AGENTS.md`, a skill, memory, or a decision log, treat that rule as a part—keep it only if it names an observed failure and its scope, otherwise list it as a cut; (b) **Delete parts, layers, or processes before improving them**—trace retries, reconcilers, wrappers, duplicate lifecycles, broad draft/compat surfaces, and proof-for-unneeded-machinery back to the creating decision and cut whatever can disappear; (c) **Simplify & optimize only what survives**—never polish something that shouldn't exist.
4. **Return a Ranked Cut List** ordered by complexity/effort removed: target (`file:line`), what disappears, simpler existing replacement, deliberate trade-off, and minimal invariants that must survive (plus any real spec/code defects found along the way). **No deletion quota—a clean pass is valid; never invent deletions that break real invariants.**

### 1. Code / Diff Audit Council (Default for code, PRs, bugs, or Fast Triage)
- **Correctness seats (`council-astra`, `council-neon`, plus optional tertiary `council-fable` — or Fast Triage `triage-astra` + `council-neon`):** Send the identical read-only brief requiring `file:line` evidence, explicit **FACT vs. INFERENCE** separation, severity (`Blocker / Major / Minor` or `P0 / P1 / P2` matching the repo), and **zero edits, git mutations, or build mutations**.
- **Parallel Subtraction / Anti-Bloat pair (`council-cut-astra` + `council-cut-neon`):** Runs simultaneously with Brief #0 above (skipped on Fast Triage or trivial single-file bugfixes).
- **Synthesis:** **Do not vote on factual bugs.** Union unique findings across seats—take each seat's verified defect, not its remedy. **Evaluate the Subtraction / Anti-Bloat pair's Ranked Cut Lists *before* applying bug-fix remedies** (agreement between `council-cut-astra` and `council-cut-neon` prioritizes a cut for inspection—verify it against current source and surviving invariants before accepting it): when collapsing or deleting an unnecessary layer fixes a correctness bug and removes its surrounding machinery without violating any verified Blocker/Major invariant from the correctness seats, prefer the deletion over patching inside doomed code. A Blocker/Major requires a reachable failure path verified against source or checks (discard unsubstantiated claims; demote speculative hardening to notes). Return one deduplicated action list of minimal direct fixes before editing (noting real dissent on judgment calls).

### 2. Architecture / Product / Spec Council (Default for non-code design, specs, product, UX, or tradeoffs)
Use `gpt-6.3-astra` (`ultra`) + `gemini-4-neon` (`xhigh`) (plus `claude-fable-5-2` `xhigh` as occasional tertiary backup), plus the parallel **Subtraction / Anti-Bloat pair** (`council-cut-astra` + `council-cut-neon`, Brief #0) on any drafted/iterated spec or architecture (or against the synthesized spec after Round 2):
- **Round 1:** Send the identical problem + constraints brief to all design seats in parallel; ask each for concrete design, key tradeoffs, failure modes, and what it would explicitly leave out. When auditing an existing/iterated spec or architecture, launch the Subtraction / Anti-Bloat pair in parallel in Round 1.
- **Round 2 (Blind):** Strip any model/lab identifiers, randomly label complete proposals `Proposal A`, `Proposal B`, `Proposal C` (never truncate), and send them to fresh judges (or peer-only cross-critique if conserving tabs) to: (1) critique each proposal's biggest blind spot and operational risk, (2) rank 1 → 3 with concrete reasoning, and (3) synthesize one combined spec.
- **Close-out:** Unblind the rankings, apply verified cuts from the Subtraction / Anti-Bloat pair **before** adopting additive hardening (never patch audit comments additively when cutting or narrowing the capability removes the failure class), surface material dissent honestly, and deliver one concrete recommendation (keeping open product/taste forks with the user).

### 3. Tri-Model Gauntlet Build Wave (When Implementation Is Authorized)
1. **Audit first** (Fast Triage or Full-Depth Audit above) to lock the exact issues and plan before writing code.
2. **Build with pipeline-matched master builders (`gpt-6.3-astra` `ultra` and `gemini-4-neon` `xhigh`, with `claude-fable-5-2` `xhigh` as tertiary backup):** Assign **one fresh master builder per tightly coupled pipeline**—for example, `gpt-6.3-astra` (`ultra`) for high-performance code, simulations/rendering/runtime/systems, games, and video/media pipelines; `gemini-4-neon` (`xhigh`) for visual/interactive polish, games, rendering/runtime, and cleanup/corrections; `claude-fable-5-2` (`xhigh`) as tertiary backup for feel/audio/features (`claude-opus-5-5` `medium` is strictly for straightforward UI implementation, never architecture or complex systems).
   - **Pair `gpt-6.3-astra` (`ultra`) builds with a fresh `gemini-4-neon` (`xhigh`) causal-mechanism review:** Astra 6.3 `ultra` excels at high-performance code, 3D demos, games, and video/media pipelines, but can over-index on hitting the benchmark via technically true shortcuts, decoupled paths, or hand-coded SVG/HTML/CSS/Canvas art substitutes—always have fresh `gemini-4-neon` (`xhigh`) inspect the diff and actual runtime causal chain (alongside real rendered/runtime proof) to verify the claimed method actually drives the real target behavior and flag any pictorial SVG/CSS/Canvas art (`>8` primitives, non-chart) as an automatic Blocker to regenerate with `gpt-image-2.6-sunburst`/`gpt-image-2.6-flare`.
   - Don't hesitate to run multiple fresh builders in parallel across decoupled subsystems with explicit contracts and disjoint file ownership.
   - Forbid parallel shared/workspace builds (e.g., `sdk:build`), integration suites that depend on them, and worker git mutations. Kill each builder tab on completion.
3. **Unified orchestrator pass:** Run one unified build and test pass at the orchestrator.
4. **Fresh verification loop:** Repeat fresh, zero-context, read-only **`gpt-6.3-astra` (`ultra`) + `gemini-4-neon` (`xhigh`)** verification → surgical fix until **0 orchestrator-verified Blockers or Majors** remain. Prefer `gemini-4-neon` (`xhigh`) for surgical corrections whenever `gpt-6.3-astra` (`ultra`) authored an awkward, broken, or over-engineered move (or `claude-fable-5-2` `xhigh` / `gpt-6.3-astra` `ultra` when their domain fits better—never let a builder double down on its own blind spot). A verified defect in fix-added code means shrink or correct that fix directly, never layer another guardrail on top. If blockers persist after 2 full cycles without clear convergence, stop and escalate exact tradeoffs to the user.
5. **Close the green wave:** Verify with real runtime/browser proof (inspecting rendered frames, latency, or real terminal behavior—never unit tests alone), then finish with a clean `commit → pull --no-rebase → push` checkpoint (honoring repo branch/push approvals); if the pull merges concurrent commits, re-check deleted/renamed references and intersecting upstream tests before pushing.

### 4. Specialist Lens Panel & Single Fresh Verifier (When Explicitly Named)
- **Specialist Panel (2–4 seats):** Pick only the narrow lenses warranted by the diff (usually 2–3), assigning each fresh read-only reviewer one lens mapped to installed skills when present: **Correctness & Edge Cases** (`code-audit-codebase` / `code-audit-pr`), **Simplicity & Dead Code** (`code-audit-codebase`), **Security & Reliability** (`code-audit-security`), **Test Quality / API & UX / Perf** (`code-audit-tests`, `code-design-developer-experience`, `node-audit-backend-performance`, `threejs-improve-performance`). Deduplicate and verify before editing; max 2 fix-and-verify cycles.
- **Fresh Verifier (1 seat):** Spawn one fresh read-only reviewer treating the implementation as untrusted: inspect the git diff, run real build/test/edge-case checks, report only verified failures with `file:line` and repro steps, max 2 fix cycles.
