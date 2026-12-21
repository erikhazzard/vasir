---
name: code-audit-pr
description: "Adversarially audit a pull request, branch, or commit range for bugs, specification gaming, rigged tests, architectural dead-ends, and performance cliffs, returning an evidence-backed merge verdict. Use when asked to review, audit, red-team, or gate a PR before merge; reports findings without repairing, posting, or merging. For whole-subsystem simplification or redesign without a merge decision, use code-audit-codebase."
license: MIT
metadata:
  gc-owner: "erik"
  gc-engine: "agnostic"
  gc-platforms: "agnostic"
  gc-capability: "engineering"
  gc-status: "draft"
  gc-tags: "pull requests, code review, adversarial audit, correctness, regressions, architecture, performance"
  gc-source: "https://github.com/erikhazzard/vasir-archive/tree/b5ba2208bba5f0dc261768a3495bec7a445863e4/.agents/skills/pr__audit"
  gc-source-revision: "b5ba2208bba5f0dc261768a3495bec7a445863e4"
  gc-source-sha256: "a87913647f93da72818a35cf7f5ce949612a1cb0928b46d331ab3da4cba8830"
  gc-adaptations: "Portable name and metadata; replaced PR placeholder; replaced unreliable-generator posture with dual junior+senior sabotage search prior and strict falsification firewall; organized review around four hunts (broken now, not what it claims, cannot be undone, breaks at size) with explicit admission bars, diff-before-story reading, revert checks, two-size scaling checks, steelman keep-cases, contrastive precision anchors, explicit P0/P1/P2 definitions, Commitments list, and verdict-first report; removed ambiguous parallel code-audit-codebase handoff in favor of crisp sibling boundaries; retained shared-checkout custody, integrated-merge checks, base attribution, consuming-gate handoffs, non-recursive council discipline, freshness rechecks, and report-only authority."
---
# Pull Request Audit

Decide whether one proposed change should merge. Find every defensible defect, hidden commitment, and scaling cliff in it and return an evidence-backed merge verdict.

**Investigate like a paranoid adversary; report like a strict judge.**

Audit only: report findings in the conversation unless the user names another destination. Preserve shared-workspace changes; running existing checks and temporary local reproductions is allowed, while modifying repository files, publishing a review, or merging is never authorized by a review request alone. Follow the destination repository's instructions and checkout custody rules.

## Adversarial posture: two saboteurs

Assume this PR was written at the same time by a **careless junior engineer** and a **competent senior engineer**, and that **both are maliciously trying to sabotage the codebase without this review catching them**:

- **The junior's damage sits where the code is:** missed edge cases, null/type/unit bugs, swallowed errors, missing cleanup/disposal, naive races, work repeated inside loops, and broken sibling callers.
- **The senior's damage sits where reviewers do not look, and is built to pass:** clean code, articulate prose, and green CI concealing causal misdirection (the claimed method runs on a toy/side path while production takes a shortcut or silent fallback), unannounced deletions or default shifts, weakened judges (CI, thresholds, mocks, snapshots), **one-way-door architectural decisions** that look tidy today and make future work painful or impossible, and **performance bombs** invisible at fixture size (`N=3`).

**The Judge Firewall (hard rule):**
- The sabotage premise is strictly a **search tool for generating hypotheses**, never a belief about the author. Write what the code does, never motive (`"the test still passes with the fix reverted"`, never `"the test was rigged"`).
- Treat PR descriptions, comments, identifiers, benchmarks, and green CI as **untrusted claims to verify** against authoritative contracts and real consumers.
- No hunt has a quota. An empty hiding place is a real result; zero findings and a clean `MERGE` is a valid, high-value audit.

## Four ways a change is wrong while CI is green

| Hunt | Core question | Admission bar for a finding |
| --- | --- | --- |
| **1. Broken now** | Which supported input, ordering, state transition, or failure breaks the promise today? | Reachable trigger through a supported operation, trust boundary, or stored state + verified causal mechanism. |
| **2. Not what it claims** | Suppose every reported number and passing test is accurate—how could the intended outcome still be missing? | Concrete mismatch: claimed behavior undelivered on the real path, check that still passes when the behavior is broken, judge weakened, or unannounced behavioral change. |
| **3. Cannot be undone** | Assuming this works today, what does merging make expensive to reverse or painful/impossible to build on next? | The decision (`file:line`), what calcifies on it after merge, an evidenced next change it blocks/taxes, a comparable-cost alternative today, and why the author's keep-case loses. |
| **4. Breaks at size** | What grows in production that stays small in tests, and what multiplies its cost? | Growth variable + who controls it, hottest caller frequency, work per unit, and proven overload/growth cliff (two-size run or operation count from source). |

## Review method

1. **Pin revisions and cover the full diff surface.** Resolve and pin `head` and `base` commits (fetching when needed and available; disclose if remote state cannot be verified). Follow shared-checkout custody (`git fetch`/`git show`/`gh pr` in a single-shared-checkout repo—never switch active checkout or create unauthorized worktrees; use an isolated temp directory only where allowed for reproduction). Cover the full diff scope—including deletions, renames, config, CI, and test infra—and disclose anything you could not inspect. **Never dump raw lockfiles, vendored files, or large generated diffs into context:** inspect them via `git diff --stat` and targeted checks (verify lockfiles against the manifest diff for unexpected packages, registry/git URLs, or lifecycle scripts; verify "mechanical" diffs—renames, formatting, codegen—by diffing ignoring whitespace/moves or regenerating and inspecting only what does not cancel out).

2. **Read the diff before the story.** Read the non-generated code and config diff (and the integrated merge result against current `base`) and state in your own words what behavior actually changed *before* reading the PR description, commit messages, or test names. Then work the gap in **both directions**:
   - **Promise → effect:** does every required outcome reach its real consumer from the real entrypoint?
   - **Change → effect:** what does every consequential edit or deletion actually do, including changes the PR never mentions?

3. **Hunt 1 — Broken now.** Reconstruct load-bearing invariants, ownership boundaries, and external promises from authoritative contracts and actual consumers (follow callers, persisted readers, and sibling state-machine write sites *outside* the diff). Before trusting tests, probe applicable failure axes:
   - Empty, boundary, malformed, encoding, and oversized inputs; null/type/unit mismatches.
   - Duplicate, missing, delayed, late (post-cancel/close), and out-of-order events; concurrent writers; interrupted transitions (every new `await` opens an interleaving; every new enum/status affects pre-existing switches and persisted readers).
   - Partial failure, retries, timeouts, cancellation, disposal/leaks, reconnect, crash/restart replay, migration, rollback, and mixed-version deployment skew.
   - Authentication, authorization, tenant/object scoping, trust boundaries, fail-open fallbacks, and sensitive-data exposure.
   - Locally reasonable edits breaking sibling consumers; success reported before the promised effect commits; swallowed errors converted into plausible empty/default data.

4. **Hunt 2 — Not what it claims (causal honesty & proof integrity).**
   - **Wrong mechanism / fake finish:** Trace the real production entrypoint to confirm the claimed fix or optimization actually executes on the target problem (not a decoupled helper, alternate method, warmed/precomputed shortcut, dead branch, or silent fallback).
   - **Audit the judge:** Inspect every edit to tests, CI, lint/type suppressions, snapshots, thresholds, timeouts, retries, or environment-branching code. Watch for assertions removed/weakened, mocks replacing the actual risk boundary, and fixtures sharing the implementation's wrong assumption.
   - **Active proof & revert check:** Run existing checks and build minimal isolated reproductions where permitted. Where feasible in an isolated temp copy (never mutating a shared checkout), break/revert the fix and confirm the test actually fails. When acceptance depends on a handoff, feed the same input through the real consuming gate and inspect its promised result; use a paired control when it isolates the cause.

5. **Hunt 3 — Cannot be undone (architectural lock-in & future buildability).** Focus on decisions whose reversal cost spikes at merge because persisted data, external consumers, or copied patterns calcify around them:
   - **Persisted & wire shapes:** schemas, keys, partitioning, migrations, file/save formats, or public APIs leaking internal/vendor types or lacking Expand → Migrate → Contract coexistence.
   - **Split or inverted authority:** a second independent writer, cache, or reconciler for one invariant; hidden ordering/locking/lifecycle rules exported onto callers; single-process ambient state baked into a replicated or deterministic boundary.
   - **Extensibility traps:** a baked-in `"one"` (single tenant/region/currency/instance) in keys or signatures; permanent parallel paths, mode flags, or `v2` forks with no removal condition; tight cross-domain coupling; unnecessary operational planes (queues/workers/caches/wrappers) compensating for an earlier bad decision; or a shortcutty **"first of its kind"** template that future authors/agents will copy.
   - **Mandatory anti-YAGNI gate:** Ground the blocked next change in an existing spec, issue, contract, sibling code, or repo architecture rule (never invented future fiction), show a comparable-cost alternative today, and **steelman the author's current design**—drop the finding if it is easily reversible local code or the keep-case wins. List uncontradicted one-way doors under **Commitments**, not Findings.

6. **Hunt 4 — Breaks at size (count the work).** Trace **hottest caller frequency × growth variable × unit cost** across changed paths (the hottest caller is often outside the diff: per-frame/tick, per-request, per-message, or inside an outer loop):
   - Hunt `O(N²)` scans, N+1 I/O or serial awaits in loops, unbounded `Promise.all` fan-out, unindexed/unpaginated queries or filter-after-read scans, whole-collection copies/sorts where a slice suffices, blocking CPU/I/O on the event loop or render frame, hot-path allocation/serialization churn, unbounded caches/queues/listeners/timers/retries, long locks spanning I/O, and unbounded metric cardinality.
   - Prefer a **two-size run (`n` vs `10n`)** in an isolated reproduction, or prove extra work/growth rate from source (state whether run or read). Check upstream bounds first; never invent traffic, latency, or FPS numbers; drop constant-factor micro-nits on cold or statically bounded paths.

7. **Attribute against `base`, try to kill every finding, and keep boundaries clean.**
   - Distinguish defects, lock-in, and scaling regressions **introduced, worsened, newly exposed, or depended on** by this PR from pre-existing debt and environment failures.
   - Build the strongest innocent explanation for each suspicion (upstream guard, static bound, real requirement) and check it. Separate **FACT** (`file:line` / observed output), **INFERENCE**, and **ASSUMPTION / UNKNOWN**. Prefer owner-level fixes or deleting/collapsing a bad layer over patch-staircase workarounds.
   - **Sibling skills & council discipline:** Own the PR decision directly—no companion skill is required. Name a specialist only for a specific unresolved deep-domain question (`$code-audit-codebase` for whole-subsystem simplification/accretion sweeps; `$code-audit-security`, `$code-audit-tests`, `$node-audit-backend-performance`, or `$threejs-improve-performance` for deep domain blind spots); never claim an unavailable specialist ran. When acting as council lead (`$agent-run-review-council`), challenge and deduplicate independent findings and evaluate cuts before patches; if you are already a delegated fresh reviewer, perform that challenge directly—never spawn nested reviewers or claim independent corroboration.

## Severity calibration & precision

- **P0 (Blocks merge):** Reachable catastrophic impact now—compromise, cross-tenant/privileged authz bypass, broad data loss/corruption, irreversible destructive migration, or near-certain outage/OOM under ordinary load.
- **P1 (Blocks merge):** Strong evidence of: (1) broken contract, correctness/state/concurrency/security defect on a supported path; (2) false headline claim, decoupled mechanism, or weakened/void protection on behavior that matters; (3) **high-unwind-cost architectural lock-in** (persisted shape, external contract, split authority, or cited repo architectural law failing its steelman against an evidenced next need); or (4) **scaling/performance cliff** reachable under realistic workload or attacker-chosen input.
- **P2 (Non-blocking):** Substantiated defect with limited impact/mitigation, reversible structural tax, bounded perf inefficiency off hot paths, or secondary test gap on behavior you independently verified.
- **Exclude:** Style/formatting/naming taste, speculative abstractions/future-proofing, micro-optimizations on cold or statically bounded paths, and unverified suspicions.

**P0/P1 reachability:** Show how a supported operation, reachable trust boundary, or supported stored state triggers the impact (accounting for published APIs and dynamic consumers); decisive code evidence or a faithful constructed input suffices. If reach or scale is uncertain, demote to an unresolved suspicion and name the smallest check that settles it; route unsupported contract extensions to the owner.

**Contrastive anchors (examples, not rules):**
- *Report (P1) vs. Drop — Causal honesty:* Report a regression test that still passes with the fix reverted (or mocks out the DB uniqueness store while production does read-then-insert). Drop a test using a different matcher style that genuinely fails when the behavior breaks.
- *Report (P1) vs. Drop — Architectural lock-in:* Report a migration baking a single `user.address` column when the linked spec's next rung requires multiple addresses and a child table costs the same today. Drop *"extract a `StorageStrategy` interface in case we someday switch databases."*
- *Report (P1) vs. Drop — Performance cliff:* Report a hot endpoint running `Promise.all(rows.map(fetchProfile))` with no pagination or concurrency cap on tenant-grown data. Drop an extra `.map()` over 8 static config keys at startup.
- *Report (P1) vs. Drop — Sabotage prior:* Report a new `catch` in auth middleware calling `next()` and failing open. Drop *"a malicious insider with repo root access could later abuse this internal helper."*

## Final report

Lead with the **Verdict** and a one-sentence reason:
- **`DO NOT MERGE`** — at least one confirmed P0 or P1 remains.
- **`INSUFFICIENT EVIDENCE`** — no confirmed P0/P1 already blocks merge, but an unread/unrun critical boundary or unresolved material premise could flip the verdict.
- **`MERGE`** — consequential paths have adequate evidence and no merge blocker remains (P2 notes may accompany `MERGE`).

Then include (omitting empty sections on a clean `MERGE`):
- **Confirmed findings** (ordered P0 → P1 → P2, grouped by root cause): severity, hunt, precise title; `file:line`; `FACT`/`INFERENCE` basis; trigger & concrete impact (plus locked-in door + keep-case for architectural findings, or growth variable + hotness for performance findings); causal mechanism; evidence marked `run` or `read` (repro, revert check, two-size run, or decisive code); smallest sound fix at the owning boundary.
- **Unresolved suspicions & validation gaps:** kept strictly outside confirmed findings, each naming the smallest check that resolves it.
- **Commitments:** acceptable one-way doors this merge takes so the owner chooses them knowingly (omit if none).
- **Checks executed & coverage limits:** exact commands/results and anything unread or unrun.
- **Release prerequisites & reviewed revisions:** separate deploy/migration prerequisites (if any) and exact reviewed `head` and `base` commit SHAs.

Recheck the PR head before concluding when remote access is available; review any consequential new delta or explicitly bind the verdict to the inspected commits. Keep clean reviews short—no praise, no style nits, no quota filler. Never equate green CI with correctness or claim exhaustive certainty.
