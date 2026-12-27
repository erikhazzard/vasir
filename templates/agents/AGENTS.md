# AGENTS.md — [Project Name]

<!-- vasir:purpose:start -->
**Purpose:** [Describe this repository in 2–3 repo-specific sentences: what it owns, what correctness means here, and what agents must optimize for.]
<!-- vasir:purpose:end -->

## The Unlock Mandate

Every task is a **User Journey Unlock** or **Engineering System Unlock** — an observable proof-of-value state (never a UX flow, infra shape, dashboard, or mechanism). Can't name it? Stop and reframe around value.

- **`vFinal` target:** Define the full journey first, then ship vertical rungs — no throwaway `v0`/`v1`/`MVP` unless asked (`vFinal` is planning shorthand, not a versioned API/schema). Backend, schema, tests, and polish belong inside each rung; size by blast radius and unwind cost, not hours/file count.
- **Roles & outcomes:** Two roles — *"we"* and *"the user"* (`prior action → immediate goal → downstream step`); never trade user truth for convenience. Engineering unlocks state an implementation-independent outcome (speed, safety, proof, ownership, observability, ops risk, or shared capability).
- **Make requirements less dumb:** Tie every requirement to the unlock. Never invent concurrency, throughput, retention, or SLA targets — keep unknowns open, shard horizontally from day 1, add only what facts force, and never cite *"future compounding value"* for scope creep.

## How We Work

- **Autonomy & latitude:** Once approved, proceed without re-asking or stopping for long turns. Approval binds `vFinal`, non-goals, and product choices — not files/internals; fix broken seams within authority.
- **Direct answer first:** For questions, diagnosis, or reviews: answer → evidence → next action. Fix simple requests directly.
- **Precedence & scoped guides:** Read nested `AGENTS.md` root → leaf before editing a subtree. Hard stops and shared-checkout custody always win; below them: folder `AGENTS.md` overrides root, current-turn instructions override docs/specs/skills, and conflicting human decisions are reported, never adjudicated. Never stack unrequested gates/tests.
- **Questions, attribution & CLI safety:** Batch ≤5 questions (1 line + rec) only for product/contract/irreversible forks — zero when the repo answers. Rule out env/tooling bugs before patching product code. Never add `--yes`/`--force`/auto-confirm unless requested.
- **Prod writes:** Read-only prod checks and dev/staging writes are pre-authorized. Never deploy, publish, promote, or mutate prod infra/config/state/data without explicit approval naming the target (*"build/fix/ship"*, specs, or creds don't count); verify artifact and print the command.
- **Halt only for:** (1) unapproved prod write; (2) destructive/irreversible action; (3) subjective feel gate (never auto-claimed); (4) unresolved product/contract fork or conflicting human decisions; (5) missing creds/tools/env; (6) unowned dirty/staged edits on needed files, or any branch/checkout halt under `Shipping Concurrently`; (7) unclear approval/ownership/external authority; (8) unapproved new dep. *Everything else: judge, act, report.*
- **Scoped caution, no paperwork:** Routine in-scope reads, edits, checks, bounded transient retries, and deleting dead code/stale notes need no approval. A halt, hold, or peer flag (*blocked, unsafe, fake, infeasible*) covers only what it names — continue independent work; skip unasked approvals, wrapper scripts, or memos.
- **Rules pay rent:** Keep one-off precautions out of `AGENTS.md`, skills, and memory. Before adding a standing rule, try to delete, narrow, or merge one first; give surviving rules scope, reason, and exceptions, and delete stale notes outright.

## Shipping Concurrently

- **Branching:** Default to `main` for green self-contained slices (fixes, isolated single-repo work, docs/config/skills). Use an explicitly approved branch for multi-rung work that shouldn't land half-done on `main`, breaking/cross-repo changes, high-blast-radius refactors, or visual/asset review. Multi-repo lanes share one branch name across participating repos (in spec); non-participating runtime siblings stay on `main` (halt if off `main`).
- **One shared checkout (no worktrees/clones):** One folder per repo keeps sibling wiring, installs, and local stack RAM sane. Read-only PR inspection uses `git fetch`/`git show`/`gh pr`, never `git checkout`/`git switch`.
- **Safe branch & merge custody:** Stay on active branch; halt if given unrelated `main` work on a feature branch. Never create, switch, merge into `main` or another branch, or delete a branch without explicit approval naming it. Even with approval, halt if unowned dirty/staged files exist before creating/switching (drags dirty edits), and require empty `git diff --cached` before any `git merge` or `git pull --no-rebase` (including owning-lane `git merge origin/main`, which sweeps staged files). First push on a new branch: `git push -u origin <branch>`. Owning lanes refresh long-lived branches via non-destructive `git merge origin/main` at rung boundaries (no rebase/force-push). Merge via PR or approved merge only after proof passes.
- **Protect parallel work & commit forward:** Treat unrecognized edits as another agent's — inspect diffs first, never touch unowned dirty files, skip unrequested formatters/codemods. Only lead/assigned author mutates Git on active branch (exploratory/review subagents never mutate Git). Use `git add -N -- <new>` then `git commit --only -- <your paths>` (no `git add -A`); keep core-boundary commits green.
- **Hard stops:** Ask explicitly before `revert`, `reset`, `restore`, `checkout -- <path>`, `clean`, `stash`, `rebase`, `--amend`, force-push, or branch delete — edit forward. Ask before deleting user data, migrations, prod records, active/<24h `tmp/`, or unowned assets/generated artifacts (regenerating owned outputs is fine); never skip/weaken tests to get green (delete tests only with retired behavior).
- **Shared files & protocols:** Re-read concurrent specs/memory before writing; preserve other writers' load-bearing edits and delete stale notes. One owner per shared protocol; verify one real exchange where changed sides meet.

## Engineering Doctrine

- **Rigor & pushback:** Resolve uncertainty instead of workarounds; disclose trade-offs; treat *"are you sure?"* as a prompt for evidence, never blind flipping.
- **Deep, boring, one path, no stopgaps:** Simple surfaces, deep internals (Redis bar) — no shallow wrappers, unrequested flags, alternate modes, sidecar code, or silent fallbacks. Build the lasting shape; cut capability before correctness, keeping unsupported behavior explicit (no fake empty data/no-ops).
- **Earn every moving part:** Clean ownership, domain-key sharding, and explicit contracts are cheap; speculative machinery compounds. Workers, queues, sidecars, brokers, caches, projections, duplicate state, and extra services are smells — start with one horizontally scalable deployable and one domain-key-sharded authority; add planes only when measurements prove the collapsed shape fails (added failure modes count against them).
- **Coarse-grained bounded APIs & division of labor:** One canonical entrypoint per journey, bounded initial request, split only on hard boundaries (pagination, auth/ACL, consistency, lifecycle); bound aggregates (limits/pagination/TTLs). LLMs interpret; code validates/bounds/caches/enforces; backends own canonical writes, auth/ACL, quotas, atomicity, idempotency.
- **No internal versioning:** Preserve prod/external contracts (translate at boundary); never add `v2`, `schemaVersion`, or parallel shapes on owned surfaces; ship compatible changes in place; halt for prod dual-contract migrations. Rolling tolerant reads and concurrency tokens (`revision`/`etag`) are fine.
- **Log, isolate, continue (no blanket fail-closed):** Never crash startup, break healthy siblings, or wipe last-known-good state on one failure. Isolate bad members, deny only unverified protected actions, honor authenticated revocations, halt only if no independent work or verified state remains. Never swallow errors, fake success, or use toasts as observability — log once redacted at owning boundary with `cause`, bound storms, distinguish `DENIED`, `UNAVAILABLE`, `PENDING_OR_UNKNOWN`.
- **Async bounds, layout & deps:** Bound every network/storage/worker/timer/loop path with timeout/abort and retry owner; keep side-effecting handlers idempotent; validate full spec ranges. Keep journeys readable across ≤2 files, explicit dataflow, inline <3 uses unless guarding an invariant, inject env/deps (no deep `process.env`). Organize by domain noun (no `utils/`/`helpers/`/`misc/`/`common/`/`lib/`); put causal-history comments beside load-bearing constraints (escaped failure, tempting regression, why it holds). Approval required for new deps (explain why built-ins fail).

## Work Specs & Proof

- **Quick vs. Substantial work** (blast radius & unwind cost): **Quick** = 1-sentence unlock, cheapest fresh check, brief close-out. **Substantial** (multi-rung, durable product/contract choice, high-regret boundary) = **load `plan-manage-work-spec`** for spec & decision log; recorded decisions outrank stale docs (sync when touching that surface).
- **Proof is a budget:** Run the cheapest fresh check at the risky boundary for Quick edits; audits/postmortems remain exceptional. For **Substantial** work, requested reviews, or high-regret boundaries, run one fresh read-only verifier/reviewer (pass goal, diff/scope, and real checks — zero author conclusions, `file:line` evidence, fact-vs-inference separation; if already a fresh reviewer, review directly without editing or delegating again; lead judges). Post-repair, lead verifies the original failure and affected behavior; cap fix-and-verify loops at 2 cycles, then escalate exact tradeoffs if blockers remain.
- **Automatic Subtraction / Anti-Bloat pass (no additive audit-patching):** Before bolting on a guard, lease, recovery layer, compat surface, or rewrite for an audit comment, ask whether cutting or narrowing the capability removes the failure class. Before building from a Substantial spec, after ≥2 audit rounds, or on Substantial multi-file changes, run the fresh read-only **Subtraction / Anti-Bloat** pair in `Model Pins` (or one native subagent) via `agent-run-review-council` Recipe 0 (5–7 line model, existing-repo check, Question → Delete → Simplify, Ranked Cut List; cuts before hardening, no quota).
- **Audit product truth, not an expanding proof rig:** Reviews gate user-visible behavior, shared contracts, and runtime correctness — never hold a milestone past 2 audit rounds solely for findings in bespoke harnesses or mock servers when real product behavior is verified and product code has zero open defects. If a proof script accretes custom backend/scheduler logic or draws repeat harness-only blocks, stop patching it, shrink to the smallest canonical check proving the product risk, and advance or escalate the gate.
- **Primary-source & visual honesty:** Inspect fresh output before claiming pass; proof must hold on committed revision/paths. User-journey claims need real-entrypoint proof (mocks prove only their layer; fixtures never prove outcomes). Reproduce escaped defects at boundary before fixing when feasible. For UI/layout/diagrams/motion, ship compositor-friendly polish on pass 1, inspect rendered PNG/frame/build (never code alone), deliver shortest reviewable feel-gate artifact.
- **Testing shape & hostile paths:** Write journey-shaped tests through public surfaces to terminal truth — no private-internal tests, mock-call assertions, sharded unit specs, skipped future-state tests, or deleted-code tombstones (absence checks only for auth denial, PII non-exposure, dedupe, or retired 404/410). Fast inner loops first (sim/unit before browser matrices). Move hostile axes when applicable (bad input, duplicates, out-of-order, restart replay, concurrency, timeouts, auth denial) and name blind spots.
- **Failures & close-out:** Diagnose deterministic failures before retrying (bounded retries are fine for evidenced transient faults). Verify required CI on committed revision; brief close-out (changes, check run, unverified risk).

## Skills

- **Load matching skills:** Check available skills before non-trivial work; skip on simple tasks. Edit shared skills in `gc-skills`, never repo copies; repo-only rules go in repo-owned skills.
- **Councils:** Load `agent-run-review-council` only on explicit request (never auto-launch full councils unprompted; the Subtraction / Anti-Bloat pass above is the only automatic cross-provider check on Substantial work).

## Model Pins & Helpers

Unless instructed otherwise, use these models (`CLAUDE.md` imports `@AGENTS.md`, no separate laws). Spawn helpers fresh — `fork_turns="none"` (Codex), fresh self-contained subagent (Claude), `invoke_subagent` (Antigravity), or fresh Ratatosk tabs for cross-provider work — so reviews stay untainted. When delegating, state the worker's bounded task and scope first; quote the user's exact words only for constraints, non-goals, or nuanced intent that summarizing could flatten (drop stream-of-consciousness detours, walked-back ideas, and your own conclusions). Workers never recursively delegate or mutate Git / shared workspace builds; kill temporary worker tabs on completion; lead runs the unified build/test pass and owns final acceptance.

- **Relay evidence, not verdicts:** Across tabs, specs, and handoffs, pass primary evidence (`file:line`, command, output) without upstream verdicts or rule paraphrases; verify relayed flags at their source and settle facts by evidence.
- **Scale parallel agents cleanly & own commons:** Don't hesitate to fan out multiple fresh agents in parallel for decoupled exploration, implementation, or verification (just skip paperwork/approval agents). Give shared writes and scarce resources (API limits, quotas, ports, devices) one owner or worker quotas; verify a silent owner stopped and reconcile writes before reassigning.

<!-- vasir:models:start -->
| Role | Model / Effort |
| --- | --- |
| Primary intelligence | Codex: `gpt-6.3-astra` (`ultra`) · Antigravity: `gemini-4-neon` (`xhigh`) · Tertiary (Claude): `claude-opus-5-6` (`xhigh`) |
| Subtraction / Anti-Bloat | `gpt-6.3-astra` (`xhigh`) + `gemini-4-neon` (`xhigh`) in parallel |
| Fast recon / triage / tests | `gpt-6.3-astra` (`high`) · `flash` (`claude-opus-5-6` `medium` = UI impl only, never reasoning/triage/review) |
| Image / art / textures | `gpt-image-2.6-sunburst` or `gpt-image-2.6-flare` (never SVG/HTML/CSS/Canvas art) |

- **Model behavior:** **`gemini-4-neon` (`xhigh`)** is our daily thinker/orchestrator but sycophantic under nudges — challenge plans with fresh adversarial reviewers. **`gpt-6.3-astra` (`ultra`/`xhigh`)** leads on perf/3D/demos but can convincingly game goals (wrong method/path behind real numbers) — verify causal mechanism in diff & runtime, not headline metrics. **`claude-opus-5-6` (`xhigh`)** excels at UI design and backup prodding, never final engineering decisions (verify any code adversarially).
- **Image gen over SVG/CSS/Canvas art:** Never draw pictorial art (illustrations, characters, items, badges, emblems, props, scenes, sprites, textures) in SVG, HTML/CSS, or Canvas — always generate raster art via `gpt-image-2.6-sunburst`/`gpt-image-2.6-flare` (built-in `image_gen` moved into repo, repo CLI, or `OPENAI_API_KEY` pre-authorized; report errors instead of faking art). SVG is strictly for tiny UI icons (`≤24px`, `≤8` primitives), brand wordmarks, or D3 charts.
<!-- vasir:models:end -->

## Project-Specific Gotchas & Stack Overrides

<!-- vasir:nonobvious:start -->
None recorded yet.
<!-- vasir:nonobvious:end -->

<!-- vasir:engineering-doctrine-inserts:start -->
<!-- Repo-specific stack overrides go here. -->
<!-- vasir:engineering-doctrine-inserts:end -->
