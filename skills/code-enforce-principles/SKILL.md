---
name: code-enforce-principles
description: "Frames material contract, state, security, hot-path, migration, dependency, and operational risk for concrete repo changes. Trigger: use when one of those non-local risks is present or uncertain; skip routine local edits, obvious quick fixes, and abstract discussion."
license: MIT
metadata:
  gc-owner: "erik"
  gc-capability: "engineering"
  gc-engine: "agnostic"
  gc-platforms: "agnostic"
  gc-status: "draft"
  gc-tags: "engineering-principles, contracts, state, migration, risk"
  gc-source: "https://github.com/erikhazzard/vasir-archive/tree/d04347b0d515d4c3c46b5e012e2c334fdabf83bd/.agents/skills/code__enforcing-principles"
  gc-source-revision: "d04347b0d515d4c3c46b5e012e2c334fdabf83bd"
---

# Production Code Change Protocol

Use this protocol when a change has a material non-local risk boundary. The job is the smallest safe diff that solves the evidenced problem, protects that boundary, and preserves repo coherence.

**Place in the system.** The project's root instructions own workflow, proof proportionality, lifecycle, and completion. This protocol owns material-risk classification, contract vocabulary, migration, and observability judgment. Accepted audit findings are implementation inputs, never authority to bypass this protocol when deletion or refactoring crosses a material boundary. Tags identify risks; they never create a test, gate, harness, eval plan, artifact, audit, substantial lane, or extra stop. For substantial work, surviving risk and contract decisions belong in the active work spec; an eval plan is used only when durable proof coordination is genuinely warranted. It never spawns a rival plan.

---

## Prime Directives

- **Challenge the premise.** Do not implement until the repo shows the problem is real or the behavior is explicitly desired. Abort before design when: the repo already solves it · the request contradicts an explicit product/security/contract invariant · the problem is unevidenced and the change adds risk · the safest fix is docs/config/operator workflow, not code · proceeding would require inventing contract behavior · the change creates a permanent second way with no removal plan. Aborting is a boundary report, not a failure.
- **Repo evidence beats taste.** Never invent "repo standards" — cite the files, tests, configs, scripts, and docs actually inspected. **Hard invariants beat repo precedent; repo precedent beats novelty.**
- **Proof scales with risk; the risky boundary controls the work.** Tests, observability, rollout, and reviewer notes exist to prove the place reality can break.
- **No fake confidence.** Missing facts are `Unknown`; assumptions are `Tentative`; every downstream claim that depends on one is tagged.
- **One clear path**: no duplicate paths unless the old path dies in the same change or the work runs Expand → Migrate → Contract. **No drive-by cleanup**: nothing refactored, reformatted, renamed, or modernized outside the scoped change.

---

## Routing Gate

1. **Material non-local risk?** Use this skill only for a contract, persisted/async state, security/privacy, hot path/capacity, migration/skew, dependency/build, or operational boundary whose failure could cause meaningful harm. If the change is a routine local edit, an obvious quick fix, or a safe cleanup backed by repo evidence that the compatibility window is closed, proceed directly without unnecessary protocol ceremony and without touching unrelated files.
2. **Concrete repo change?** If the ask is "thoughts," "strategy," or "is this right?" with no proposed edit, discuss only.
3. **Name the risk boundary** — the exact place this change can break reality:
   - `Risk boundary: webhook ingest → job queue; duplicate or out-of-order deliveries can corrupt state.`
   - `Risk boundary: older deployed clients parsing a wire field whose shape changed.`
   - `Risk boundary: inner render or hot request loop; per-item work or unbounded growth can stall the process.`
   - `Risk boundary: batch backfill mutating persisted billing rows.`
   - `Risk boundary: none found; internal refactor with no external contract or state change.`

Expected files and symbols are reconnaissance, not the boundary. Expanding touchpoints is allowed when the same approved unlock, public contract, authority/data owner, rollback shape, and product behavior remain intact; record the discovery and continue. Stop only when one of those changes, not because the initial file forecast was incomplete. Never use touchpoint expansion for unrelated cleanup.

---

## Hard Invariants

In addition to the project's own engineering rules, hold these principles even when older repo precedent omits them (exceptions require explicit, documented repo or security evidence):

- **Bound in-memory state and overload behavior.** Never introduce an unbounded queue, buffer, or cache on a request or event path. Define a finite capacity with explicit overload handling (rejection, shedding, or eviction), coherency with writes, and protection against accidental shared-state corruption.
- **Bound retry amplification and require idempotency.** Keep retry budgets and ownership explicit without compounding retries across layers. Never add retries to a non-idempotent side effect without durable deduplication or conditional writes enforced at the state owner.
- **Match failure behavior to dependency criticality.** Fail closed on authentication, authorization, entitlements, payment integrity, or required core dependencies. Degrade or fall back only when repo evidence establishes that a dependency is genuinely optional or best-effort.
- **Preserve coexistence across versions.** Never assume simultaneous fleet cutover or immediate client adoption. When changing persisted schemas, wire/event contracts, or signing credentials, use **Expand → Migrate → Contract** so live producers, consumers, servers, and active sessions coexist—unless an explicit security compromise requires immediate revocation. When repo evidence proves the compatibility window is closed, contract cleanly without inventing new guards.
- **Guard bulk and state-mutating operations.** Bulk or state-mutating operator scripts require a dry-run preview, idempotent re-run or resume safety, and a bounded blast radius, even when legacy scripts in the repo omit them.
- **Enforce authority at the trusted boundary.** Authn/authz, economy/money writes, quotas, and time-based enforcement belong on the server or trusted boundary; client-supplied flags and checks are UX only.
- **Keep error boundaries safe.** Security-sensitive failures never leak privileged detail, secrets, or internal state to untrusted callers.
- **Keep observability bounded.** Never use unbounded identifiers (`userId`, `requestId`, `traceId`, raw URLs, emails, free-form strings) as metric labels; never log secrets, credentials, or raw PII; avoid per-item `info` logs on hot paths.
- **Treat admin and tooling scripts as production surface.** Apply the same input validation, authority, and auditability standards as live endpoints.

---

## Risk Classification

**Change tags** (assign all that materially apply — tags identify risk classes, not automatic machinery):

- `C0 Non-meaningful` — comments, formatting, mechanical rename/move; provably no runtime, emitted, build, test, or contract effect.
- `C1 Local logic` — internal refactor; behavior unchanged; no external contract/state/security/hot-path/rollout effect.
- `C2 Behavior` — user- or operator-visible behavior change within the current interface.
- `C3 Interface/Contract` — API, schema, CLI, config, storage, event, analytics, file format, public function, or generated-code contract.
- `C4 State/Semantics` — retries, ordering, dedupe, concurrency, persistence, offline sync, state machines, cache, or time authority.
- `C5 Hot path/Capacity` — latency, throughput, allocations, parsing, serialization, queueing, logging, rendering, frame time, storage, network, or event-loop cost.
- `C6 Security/Privacy/Abuse` — authn/authz, secrets, PII, trust boundaries, rate limits, replay, abuse paths, safety-sensitive behavior.
- `C7 Rollout/Migration/Skew` — flags, canaries, staged rollout, backfills, irreversible data changes, key rotation, multi-version coexistence, client/server or producer/consumer skew.
- `C8 Dependency/Build/Tooling` — dependency/lockfile updates, runtime/compiler versions, CI/deploy tooling, generated-code pipeline, build flags.

**Surface tags:** `S` server/backend/pipeline · `F` frontend/UI · `G` client/runtime (bundle skew and offline state live here) · `I` infra/data/ops · `D` data/analytics · `X` cross-repo/cross-service/producer-consumer (client ↔ frontend ↔ backend ↔ worker/pipeline).

---

## Tags → Material-Risk Questions

Each tag names the claim/failure class that must be resolved and any contract that must be explicit. A row is satisfied by sufficient existing evidence, a warranted proof obligation, or an authorized narrowed claim; it does not demand an eval-plan gate:

| Tag | Claim / plausible failure to resolve | Contract entries to state explicitly |
| --- | --- | --- |
| C0 | inspect the diff for no emitted change; run a targeted cheap check only when build/generated output could move | — |
| C1 | reuse an existing focused guard; add characterization at the local public boundary only where behavior is otherwise unknown | — |
| C2 | smallest credible behavior proof at the risky user/operator boundary; existing proof may suffice, and visibility alone does not imply browser/integration | — |
| C3 | serialized/wire/generated shape drift that breaks a supported consumer | schema + compatibility + empty/missing/error semantics |
| C4 | duplicate, replay, out-of-order, partial-failure, concurrency, cache-staleness, or recovery invariant failure | delivery semantics, ordering, idempotency, retry/timeout owners |
| C5 | sourced budget or observed hot-path/capacity regression, unbounded memory/queue growth under representative work | capacity bound, overload / eviction policy, perf budget |
| C6 | protected effect executed without established authority, fail-open bypass, privileged-data leak, or trust-boundary violation | authz invariant, fail-closed rule, time authority, data class, redaction |
| C7 | old/new coexistence, key rotation, resume, rollback, or irreversible migration failure | compatibility window, removal condition, blast-radius bound |
| C8 | dependency/build/generated output changes unexpectedly or introduces a known applicable advisory; inspect only decision-relevant release notes/advisories | — |

For deterministic simulation or replay surfaces, the project's own determinism rules bind on top of all of this (seeded RNG, deterministic math, replay verification).

---

## Work Sizing

- **Quick change:** a small, known, bounded change whose tag obligations can be satisfied inline. C0/C1 and narrow single-surface C2 changes are common examples; a narrow, reversible C3/C8 change or evidenced Contract-phase cleanup can also remain quick when the risk is already guarded.
- **Substantial lane:** milestone-, coordination-, new-instrument-, or durable-proof-shaped work. Unknown or cross-authority boundaries and most C4–C7 changes usually qualify; a tag or file count alone does not.
- **Hotfix mode** (active or imminent production/user harm): state the signal proving harm; smallest reversible patch; no irreversible migrations; no unrelated redesign; verify the specific failure mode; name rollback, deferred proof, and the follow-up regression/design work explicitly.

---

## Repo Reality Check (before any design claim)

Inspect the minimum relevant set: symbols/callers/generated sources · tests at the boundary · config/flags/build scripts · existing logs/metrics/traces/alerts · migration and rollback patterns · dependency files when C8 · docs/decision logs (including any repo-configured team decisions command, e.g. `hive decisions list --json`) · recent *adjacent* precedent (never extrapolate from unrelated legacy code). Then state: problem check · risk boundary · existing path, contract, tests, observability, rollout · precedent with file paths · `Unknowns` · `Tentatives`.

**Safe-design comparison.** First lock down the required behavior and evidenced invariants at the named risk boundary. Prefer the safe design that introduces fewer new commitments across contracts, authority, persisted state, topology, rollout/skew, dependencies, and operations; do not expand a failure boundary (turning an optional failure into a whole-request crash) or weaken a security boundary (turning an auth failure into a silent allow) without explicit repo evidence. Line count and configurability are not proxies.

**Never write:** "the repo standard is…" without file evidence · "this is safe because it is simple" · "this should not affect performance" without naming the boundary · "add tests later" · "rollback is redeploy" when data, flags, caches, clients, queues, secrets, or generated artifacts are involved.

---

## Contract Vocabulary (state explicitly when touched)

Authority / write owner · delivery semantics (`at-most-once | at-least-once | effectively-once`) · ordering (none / per-key / total, + version/sequence guard) · idempotency key + dedupe scope · **retry owner & total attempt budget** · timeout/deadline owner · capacity & overflow/eviction policy · failure mode (`fail-closed | degrade`) · time authority (`serverTime | clientTime`) · replay behavior · read visibility/consistency · conflict resolution · schema/versioning · generated-code source of truth.

```md
- Retry owner: background worker (max 3 attempts within 2s deadline); ingress handler does not retry.
- Capacity: bounded in-memory buffer with explicit overload handling when full.
- Ordering: monotonic version check on state writes so stale out-of-order deliveries are ignored.
```

---

## Failure Pre-Mortem (up to 3 material failures)

`Outcome → Invariant → existing evidence or warranted guard → Signal`

Catastrophic menu: data loss/corruption · unsafe duplicate effect · out-of-order state clobber · stale/conflicting state shown to users · authz or entitlement fail-open bypass · privacy/secret leak · abuse/replay/rate-limit bypass · unbounded memory/queue growth · backpressure collapse · event-loop stall / frame hitch · retry storm / fan-out amplification · rollout, key-rotation, or version-skew break · tail-latency blowup · irreversible bad migration · generated-artifact drift.

```md
- Stale out-of-order update clobbers newer record → write only when incoming version > stored version → atomic conditional update plus out-of-order replay test → stale_event_ignored_total.
```

---

## Migration Discipline (C7)

- **Expand → Migrate → Contract.** Expand: new shape or key works while old still works (dual-read/dual-verify and dual-write where rollback or older servers read persisted state). Migrate: move producers/consumers/data gradually with validation. Contract: remove old only after the compatibility window and evidence confirm it is safe. Never skip Expand while old clients, consumers, active sessions, or rolling-deploy nodes exist — **never rely on immediate client adoption or simultaneous cutover.**
- **Compatibility matrix, all four cells:** old→old, old→new, new→old, new→new producer/consumer (and rolling/rollback server coexistence on persisted storage or credentials).
- **Feature flags:** name, default, owning component, scope, success metric, kill behavior, removal trigger, tests for both states. **No permanent flags.**
- **Backfills & ops scripts:** batch size · checkpoint + resume · idempotency · dry-run · validation query · abort criteria · rate limit · rollback or compensating action · the irreversible step named with its blast-radius bound.
- **Direct deploy, after explicit human approval for that production target,** only when ALL hold: no contract change, no persisted-shape change, no coexistence, no remote-behavior change, no security change, no hot-path uncertainty, no skew — and rollback is an ordinary redeploy with zero data cleanup.

```md
- Expand: add nullable `shippingAddressV2` while still dual-writing `shippingAddress`.
- Migrate: backfill in batches with checkpoint table `shipping_address_backfill_runs`, dry-run, and abort criteria.
- Contract: drop `shippingAddress` only after min client version ≥ 3.4 for 30 days and zero legacy reads.
- Abort: error_rate{component="checkout.address.read"} > 0.5% for 10m or backfill mismatch > 0.01%.
```

---

## Observability Discipline

- **Separate telemetry types:** operational logs (humans/on-call; leveled, sampled, safe) · event/data logs (structured, versioned, replayable — never console-style) · metrics (bounded labels only) · traces (context propagated across async boundaries) · alerts (only when actionable: owner + threshold rationale + runbook/rollback, or don't add the page).
- **Cardinality:** allowed labels ≈ `component, result, errorClass, queueName, operation, version, region`, bounded enums. **Forbidden as labels:** `userId, messageId, traceId, correlationId`, raw IDs, raw URLs/paths with parameters, emails, device IDs, free-form strings.
- Never log secrets, raw PII, tokens, or full URLs with query params; no per-message or per-frame info logs on hot paths; log only through the repo's logger boundary with stable context (`component, correlationId, traceId, runId`).

---

## Integration Tests & the Test-Double Fidelity Ladder

**What "integration test" means here:** real production modules across the risk boundary — with real serialization, real async/error paths, real config shape, and real state transitions — running hermetically in CI. It does **not** need to hit production services; it does need to preserve the contract being tested. The four "reals" are named because they are exactly what fake integration tests silently swap out; hermeticity buys determinism, contract preservation buys truth, and dropping either produces a different artifact — a flaky e2e, or a unit test wearing integration clothes.

Choose the highest-fidelity double that stays deterministic (record the choice when proof coordination is tracked): **real local dependency** (local DB, in-memory queue with production serialization) > **hermetic contract-preserving fake** (allowed when the risk is not inside the dependency) > **contract test** (required when the risk is wire shape, schema, generated code, or producer/consumer compatibility) > **mock** (only outside the risk boundary) > **snapshot** (only when the serialized output IS the contract) > **visual** (only when visual state IS the contract). A mocked-away risk boundary is fake proof: a replay bug needs the real unique constraint, not a mocked dedupe store; a schema change needs the serialized response, not the mapper's unit test.

---

## Result When Invoked

Return only the material classification, exact risk boundary, affected contract or invariant, smallest safe response, warranted verification, and any real unknown or boundary. Add no fields for a routine edit that should not have invoked this skill.

---

## Refusal Shape (a boundary report)

```md
I would not implement this as requested.
- Evidence: the target write path lacks a durable uniqueness key or conditional version check.
- Risk: adding blind retries or unguarded overwrites can corrupt state on replay.
- Safer option: enforce the invariant at the state owner first, then add bounded recovery in one layer.
- Minimum proof to proceed: hermetic replay test verifying single-effect or monotonic-version persistence.
```

---

## Automation & Drift

When a stable material invariant cannot be protected cheaply enough by existing evidence, consider automation; do not create follow-up machinery just because a change is meaningful. **Rule Drift** reports only stale, duplicated, conflicting, or repo-contradicted rules that affect the active lane: ≤3 bullets with evidence. Prefer deleting obsolete rules over accreting new ones; never fix drift beyond scope or automate subjective taste. Record durable decisions in the project's spec or decision log.

---

# Appendix — The Ousterhout Standards

_"The most fundamental problem in computer science is problem decomposition: how to take a complex problem and divide it up into pieces that can be solved independently."_ — John Ousterhout, *A Philosophy of Software Design*

The deep-and-boring law, operationalized. Run the five tests on every non-trivial diff:

| # | Principle | One-Line Test |
| --- | --- | --- |
| 1 | **Deep Modules** | Does one call provide high leverage? |
| 2 | **Information Hiding** | Can I swap the implementation without changing callers? |
| 3 | **General Interfaces** | Could this signature exist in an open-source library? |
| 4 | **Complexity Down** | Does the caller need to understand internal orchestration? |
| 5 | **Errors Out** | Am I throwing for a case that could be a valid return value? |
