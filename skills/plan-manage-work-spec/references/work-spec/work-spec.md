# Maintain the Work Spec

A Work Spec preserves the product forest across context windows and lets implementation move. It is not a frozen implementation plan, status diary, proof ledger, audit report, or workflow engine.

**Write in plain English for the engineers building the feature.** Keep prose direct, readable, and free of slogan walls, workflow meta-commentary, empty template shells, or speculative deferrals. Aim for crisp, high-signal density (typically ~2,000–3,500 words for a substantial feature—shorter when simpler): state each contract, architectural mechanism, and decision **once** rather than restating it across sections. Do not invent arbitrary magic numbers as hard laws; where a concrete starting parameter helps a team move, mark it briefly as a tunable default with its rationale.

## What must survive

Every substantial lane keeps these load-bearing:

- **Purpose:** what is being built and why.
- **User Journey Unlock:** the concrete experience made possible.
- **Engineering System Unlock:** the capability or reliability truth made possible, when one genuinely exists.
- **vFinal:** the complete intended journey, not a `v0`, `v1`, or MVP substitute.
- **Primary entrypoints:** the exact API, route, event, command, or user action where the journey begins.
- **North Star:** actor, steps, observable success, obvious next action, experience invariants, obviousness assumptions, and the design/UX bar.
- **Non-goals:** explicit scope boundaries that do not weaken the required experience.
- **Request anchor:** the user's required outcomes and prohibitions in semantically faithful, compact language, plus recommended defaults for any genuine product forks.
- **Current truth:** only decision-relevant repo/runtime facts and unknowns that affect the active or next slice; binding decisions live once in §9.
- **Observable contracts:** stable `C-###` statements that can visibly fail, including a scoped failure contract when degradation, denial, unavailability, or an indeterminate effect can materially change the journey.
- **Lasting architecture & core mechanisms:** concrete, domain-proportional engineering design across the full `vFinal` scope—covering whichever technical layers govern quality (client/device runtime and retrofit, data/state authority, workload-matched concurrency and recovery, build compatibility, trust/abuse and ecosystem operations, and core runtime flows).
- **Vertical-slice ladder:** meaningful working experiences leading to `vFinal`; `M1` is the smallest real end-to-end slice on the lasting contract, while later rungs stay lean on speculative file lists without omitting domain architecture.
- **Current motion:** active rung, concrete next engineering action (or real blocker), and honest claim boundary.
- **Acceptance:** real-journey and failure/hostile-path proof plus any genuinely human feel decision.

If compaction makes the file smaller but loses one of these, the compaction failed.

## Product hierarchy

Read and author in this order:

1. `vFinal` and the North Star journey.
2. Required user outcomes and non-goals.
3. Observable contracts, lasting full-`vFinal` architecture, and current truth.
4. Vertical rungs through that same journey.
5. Current motion and proportionate proof.

Administrative neatness never outranks product meaning. A perfectly formatted spec that permits the wrong experience—or defers the hard engineering—is not ready to build.

## Request fidelity

Capture every substantial request before synthesizing it away:

- Use one semantically faithful, compact bullet for a single critical request.
- For multi-item intake, use one bullet per `Must`, `Must Not`, `Preference`, `Permission`, or `Question`.
- `Must` and `Must Not` items must map to the North Star, a `C-###`, or a rung that observably delivers them.
- A required item cannot be omitted, weakened, deferred, made a non-goal, or replaced by an easier non-equivalent proxy without an explicit human product decision addressing that item.
- Preferences, permissions, and questions guide implementation but do not freeze the product boundary unless the user promotes them to a requirement.
- **Reserve `Question` strictly for genuine product forks** where materially different user experiences would result—never for engineering choices you can decide yourself. Keep open forks tight (typically 0–3), and pair **every** `Question` with an explicit **Recommended default** that the rest of the spec commits to and builds on cleanly.

Always ask: **Could an agent complete this spec while visibly failing what the user actually requested?** If yes, fix the product map before implementation. Similar colors, labels, mechanisms, or vibes are not equivalent delivery.

Before settling a product, contract, rung, or engineering decision, apply the expert counterfactual (root `AGENTS.md` `Engineering Doctrine`): ask what a domain expert accountable for this outcome would build and why they would reject the obvious default; fix the choice if that objection is sound, keep the simplest lasting shape that holds under real constraints, and record only the surviving decision, any human-owned fork with its recommended default, and every trade-off the decision takes—never an alternatives ledger.

When failure behavior is material (root `AGENTS.md` `Engineering Doctrine`), define it once at the contract boundary: begin with the exact independently meaningful subject, name what is isolated, preserve selected verified state and independent behavior, expose the scoped non-success outcome (degraded, pending/unknown, denied, unavailable, or failed), and name the recovery owner. A broader collection, service, startup, health-check, or process boundary requires current evidence that every independent result would itself perform the same named unsafe effect. A preserved control, completed handler, empty response, hidden action, or successful no-op never satisfies the rung unless that exact denial or emptiness is the promised terminal outcome.

## The map is not the territory

Approval protects product meaning, not guesses:

- **Human decision required:** a materially different `vFinal`; a changed `Must` or `Must Not`; a non-goal reversal; a materially different user/consumer promise; violation of an existing external contract; a new externally owned authority or safety/data-integrity boundary; an irreversible operation; or reversal of an explicit product decision.
- **Adaptive by default:** files, symbols, internal architecture, technical schema details that preserve the same external promise, sequencing, estimates, implementation notes, discovered touchpoints, proof mechanics, and splitting/merging/reordering equivalent rungs.

Change adaptive details as implementation teaches you more. Update the spec immediately only when product meaning, a load-bearing contract, the observable rung boundary, a blocker, or a load-bearing product decision changes. Otherwise batch useful implementation truth at a coherent checkpoint or rung close. Never stop delivery for wording polish or mechanical synchronization.

## Greenfield and design-only requests

When the user asks to plan or describe how to build a feature—including when the workspace has no existing repository or codebase yet:

- **Always author `<feature-slug>/work-spec.md` directly** (using the repo's existing spec path when one exists, or `<feature-slug>/work-spec.md` at the workspace root in an empty workspace). Never skip writing the spec because no codebase exists yet, and never reply with a meta-essay describing how you would run this workflow once code exists.
- **Make every engineering call concretely across the full `vFinal` scope.** Choose the simplest lasting authority and topology that fits the actual problem—avoid mandating heavy server simulation, extra services, caches, or queues when a simpler design satisfies the requirements. Explicitly account for the real retrofit work when adding a cross-cutting capability to an existing single-user or local codebase (such as decoupling singleton state, lifecycle hooks, or existing save formats). Never punt engineering decisions to option lists, `TBD` stubs, or "depends on the repo" hand-waves; record only the small set of runtime assumptions to verify on entering the repo in §4.
- **Do not stall in `Blocked`.** Set `Lane state: Proposed`, commit every genuine product fork in §3 to a concrete **Recommended default**, and name a concrete first engineering `Next action` (such as inspecting the real client/server entrypoints and existing persistence/runtime formats to start `M1`). Reserve `Lane state: Blocked` for active implementation stopped by a real missing credential, broken dependency, or unresolvable live conflict.

## Rungs are working experiences

Every rung:

- begins at a real user, developer, operator, or system entrypoint;
- crosses the real path needed for that slice;
- ends in an observable outcome worth having;
- uses the lasting shape we intend to extend;
- leaves the repo coherent;
- makes the next rung additive.

A rung may defer capability. It may not fake the core experience, substitute a proxy, or create work expected to be replaced. Backend, schema, tests, polish, and bounded feasibility investigation are work inside a rung, not milestones by themselves.

Every user-facing rung states one **Real journey proof** (who uses the normal entrypoint to achieve what observable outcome, plus the most tempting proxy that does not count) and its **Failure / hostile-path proof** (the concrete fault, race, retry, skew, or adversarial condition exercised). The rung stays open until that exact journey passes.

**Separate the full `vFinal` architecture (§5.B) from the first working slice (`M1`):**

- Put the full-`vFinal` system design concretely in §5.B so `M1` builds on the true lasting contract boundary.
- Keep `M1` the **smallest real end-to-end slice** on that lasting boundary (including essential existing-codebase retrofit), while keeping secondary transports, scale caches/projections/queues, and extra modes in `M2–M4` until earned. Do not front-load every `vFinal` subsystem into `M1`.
- Later rungs stay thin **only on speculative file paths, symbol names, and task-level checklists**—never on domain architecture. Each later rung briefly cites the §5.B mechanisms and `C-###` contracts it activates plus its real-journey/failure proof without repeating §5.B prose.

**Engineering rigor, epistemic honesty, and internal consistency:**

- **Match concurrency control to workload.** Use strict transactional boundaries, atomic compare-and-swap, or consistent lock ordering where exclusive ownership, scarce inventory, or value-bearing mutations can race—and on those mutations, keep state checks, writes, and idempotency/deduplication inside one atomic boundary (never check-then-act across an unlocked gap). For high-fanout reads, counters, or telemetry, use lock-free, idempotent append, or buffered/async aggregation—never serialize hot reads or counters behind a single contended row lock.
- **Indeterminate outcomes stay indeterminate until fenced.** Never treat a client timeout, dropped connection, or missing lookup (`404` / absent record) as proof that an in-flight write rolled back or never happened unless the authoritative owner explicitly fences or cancels that operation ID so a late commit is impossible. Report unfenced ambiguity honestly as pending/unknown until reconciled.
- **Separate guarantees from heuristics.** Clearly distinguish hard invariants enforced by construction from heuristic or best-effort defenses (such as timing bounds, anomaly detection, or client-reported telemetry), and name each defense's blind spot rather than overclaiming what it proves.
- **Check cross-section consistency.** Verify that schemas, column/key names, endpoints, write ordering (such as quota/validation before external storage writes), and policies (such as offline retries vs real-time bounds) agree across every section with no self-contradictions.

## Proof serves implementation

Start with direct inspection, current source, and existing checks. Keep verification concrete and inline in `work-spec.md`: every rung pairs its real-journey proof with the hostile/failure-path checks that falsify its critical invariants (including a negative/mutation check where a subtle bug could otherwise pass a happy-path test).

Add a durable test, separate `eval-plan.md`, harness, artifact bundle, or independent audit **only** when explicitly requested or when a specific multi-session / multi-actor risk cannot be credibly handled inline. Do **not** create an `eval-plan.md` by default on a fresh feature spec. The work spec records the surviving conclusion and honest claim boundary, not a second proof system.

Subjective feel, taste, readability, motion, and fun remain human decisions. Record the verdict and affected acceptance or rejection criterion when they matter; do not invent automated acceptance.

## One product file, progressively disclosed depth

The work spec remains the sole required file and only home for product commitments, contracts, lasting architecture, active-rung judgment, current motion, and completion truth. State each contract, mechanism, and decision **once** in crisp, plain-English prose—never repeat the same design across multiple sections or files.

Add supporting files **only when their content earns a separate home**—never create empty, speculative, or template-filler files:

- `references/implementation-map.md` (from `templates/references/implementation-map.md`): create **only** when inspecting an existing repository produces bulky code-level touchpoint maps (files, symbols, call flows, large payload examples) that would clutter `work-spec.md`. On a greenfield or design-only spec with no codebase to map, keep the architecture directly in `work-spec.md` §5.B and do **not** create `implementation-map.md`. Repository and runtime truth win when an existing map drifts.
- `references/provenance.md` (from `templates/references/provenance.md`): create **only** when genuine retired history, completed-rung detail, or costly-to-rediscover investigation findings exist. **Never** create `provenance.md` on a brand-new lane; concise trade-offs and rejected defaults live briefly in §9 (1–2 lines per decision), not a separate file. Git owns exhaustive history.

When `implementation-map.md` exists, the active rung keeps its compact direction in `work-spec.md` and links the exact headings needed to build it, with each link stating when to read it. Product commitments, requirements, contracts, rung state, `Done when`, approvals, blockers, acceptance, and completion never move into references.

A distinct postmortem, authored brief, research corpus, diagnosis, runbook, dataset card, human-review packet, or media index keeps an earned semantic filename. Do not create a generic research/context bucket or a reference index; the work spec is the router.

On rung advance, refresh or prune any existing implementation map instead of accumulating a shadow plan. Preserve only historical context costly to rediscover in provenance. Existing lanes are not mass-migrated; split obvious non-normative depth on their next substantive touch.

## Workflow

1. Read the current user request, any existing work spec, and any repo-configured team decision log (for example, `hive decisions list --json` when present). If a repository exists, inspect the smallest repo/runtime path that can confirm or change the product map; if the workspace is empty/greenfield, proceed directly without stalling.
2. Re-derive `vFinal`, the North Star, non-goals, required intake (with recommended defaults for any genuine product forks), observable contracts, domain-proportional full-`vFinal` architecture (§5.B), and the vertical-slice ladder.
3. Repair any missing required outcome, proxy substitution, horizontal milestone, oversized `M1`, concurrency/indeterminate-outcome flaw, overclaimed heuristic, internal contradiction, or stale product assumption.
4. Keep §4 Current Truth tight and decision-relevant. Split bulky code-level touchpoints into `references/implementation-map.md` only when mapping an existing codebase earns it, and create `references/provenance.md` only when genuine retired history exists.
5. If the product spine and active rung are coherent, implementation is the next action. Do not create another summary, eval plan, or planning artifact by default.
6. Edit the spec only for durable judgment: changed product meaning, contract, architecture, rung boundary, blocker, load-bearing decision, or coherent rung-close evidence. Single-home each binding decision in §9; Facts and provenance never restate it.
7. Re-read immediately before writing when updating an existing spec and merge concurrent changes without losing either writer's load-bearing judgment.
8. Return the concise result below. This procedure maintains the map; open [the implement procedure](../implement.md) only when the user also asked to write or continue implementation.

## Canonical template

~~~markdown
# WORK SPEC — <FEATURE_NAME>

**Purpose:** <what is being built and why>
**User Journey Unlock:** <the concrete player/user/developer experience this unlocks>
**Engineering System Unlock:** <capability, contract, reliability, or operational truth; omit when genuinely none>
**vFinal:** <the complete intended journey when this lane succeeds>
**Primary entrypoint(s):** <exact API/event/command/route/user action>
**Reference routing:** *(omit this block unless supporting reference files were actually created)*
- [Implementation map](references/implementation-map.md) — follow only the headings linked by the active rung before building.
- [Provenance](references/provenance.md) — read only when prior rationale, retired paths, or retained source evidence matters.
- <earned semantic reference and exactly when to read it>

## 1) North Star — vFinal

*(Keep §1 focused on the human journey and UX bar—do not duplicate §5.B engineering mechanics here.)*

### 1.A Journey
- **Actor:** <user / developer / service / operator>
- **Entry point:** <what they hit first>
- **Steps:** <3–5 maximum>
- **Success:** <observable terminal result>
- **Next thing they will try:** <the obvious next action>

### 1.B Experience invariants — “it is not real unless…”
- `C-###` — <one-line gloss; full contract text lives once in §5.A>

### 1.C Obviousness audit
- **Assumption:** <what a reasonable user assumes> → **Implication:** <what must therefore be built or proven>

### 1.D Design / UX bar
- **Experience target:** <what it should feel like or enable>
- **Reference bar:** <specific artifact/product/clip, or an explicit rung where it will be established>
- **Must feel:** <3–5>
- **Must not feel:** <3–5>
- **Human rejection criteria:** <what makes the experience unacceptable>

## 2) Non-Goals

- <explicitly out of scope without weakening the required journey>

## 3) Request Anchor

- **Must:** <semantically faithful, compact required outcome>
- **Must Not:** <semantically faithful, compact prohibition>
- **Preference:** <guidance, only when material>
- **Permission:** <allowed option, not a requirement>
- **Question:** <genuine unresolved product fork only — never an engineering decision> → **Recommended default:** <concrete choice the rest of this spec builds on>

Omit unused force types. Keep genuine product forks tight (typically 0–3); a changed required item needs an explicit human product decision.

## 4) Current Truth

- **Fact:** <decision-relevant repo/runtime evidence> — <source>
- **Unknown / confirm on repo entry:** <what is not yet observed> — matters because <concrete effect on active or next rung>

Keep brief and scoped to the active and next rung (2–5 bullets on a greenfield spec; never treat an absent repo as a blocker to laying out the engineering).

## 5) Contracts, Invariants & Lasting Architecture

### 5.A Observable contracts
- `[C-001 | Must]` If <condition>, then <observable result>, otherwise the feature is broken.
- `[C-002 | Must Not]` <forbidden observable outcome>.
- `[C-003 | Failure]` If <material failure condition affects exact subject>, then <isolate/report that subject with an honest degraded / pending-or-unknown / denied / unavailable / failed outcome>; preserve <selected verified state and named independent behavior>; recover by <owner/action>. Cite the named unsafe effect and evidence only if a wider boundary is unavoidable. Omit when no material failure contract is needed.

Contracts live here once. Elsewhere cite their IDs.

### 5.B Lasting architecture & core mechanisms (full vFinal scope)
Not a uniform backend checklist—match engineering depth to the layers that actually govern quality for this feature, write in plain English, state each mechanism once, and omit bullets that genuinely do not apply:
- **Client / device runtime, feel & retrofit:** <frame/latency/memory/GC budgets, input/physics/rendering feel, platform or browser quirks, and concrete refactoring of existing single-user or local-only assumptions>
- **Data / state model & authority:** <canonical entities, keys, durability, and client vs server ownership—choosing the simplest lasting topology over premature server simulation, caches, or queues>
- **Concurrency, ordering & failure recovery:** <workload-matched concurrency: atomic boundaries or consistent lock order for exclusive/value-bearing writes vs lock-free or buffered/async aggregation for hot reads/counters; idempotency; conflict/offline reconciliation; unfenced timeout/404 remains pending/unknown>
- **Compatibility & skew:** <how older/newer builds, schemas, or protocol versions coexist safely>
- **Trust, abuse & ecosystem operations:** <hard guarantees enforced by construction vs heuristics with named blind spots; proportional abuse/moderation containment without brittle fixed thresholds; cold-start/discovery/ranking and platform compliance realities>
- **Core runtime & interaction flows:** <concrete APIs, wire messages, state transitions, or gameplay/system rules across `vFinal`>

## 6) Vertical-Slice Ladder to vFinal

### <FEATURE-SLUG>__M1 — <valuable slice name> — Active
*(Smallest working end-to-end slice on the lasting contract boundary + required existing-codebase retrofit; keep secondary transports, scale caches/queues, and extra modes for later rungs.)*
- **Unlock:** <valuable part of vFinal now made real>
- **Working slice:** <actor → real entrypoint → real path → observable success → obvious next action>
- **vFinal advance:** <what becomes genuinely true and what remains>
- **Experience bar:** <rung-specific quality/rejection criteria when needed>
- **Lasting shape:** <which §5.B contract boundary and retrofit steps are laid down now so later rungs extend rather than replace—reference concisely without restating §5.B>
- **Implementation map:** <compact build direction; link exact headings in `references/implementation-map.md` only if that file exists>
- **Not in this rung:** <capability and secondary-infra boundary>
- **Contracts:** <C-###>
- **Material risk:** <only a failure that could meaningfully break this slice>
- **Real journey proof:** <who uses the normal entrypoint to achieve what observable outcome; name the most tempting proxy that does not count>
- **Failure / hostile-path proof:** <concrete fault, race, duplicate, skew, or adversarial case exercised—and negative/mutation check where a happy-path test could miss a bug>
- **Done when:** <the actor can complete and observe the slice>

### <FEATURE-SLUG>__M2 — <next valuable slice>
- **Unlock / vFinal advance:** <what it adds>
- **Mechanisms & contracts activated:** <concise references to §5.B mechanisms and C-### contracts delivered>
- **Real journey & failure proof:** <normal-entrypoint check + key hostile/failure case>
- **Dependency or decision deadline:** <only what shapes M1 or must be confirmed before starting>
- **Not in this rung:** <boundary>

Keep later rungs lean on speculative file lists and task steps, while ensuring every load-bearing `vFinal` mechanism is concretely specified once in §5.B and mapped to its rung here. Split, merge, reorder, or rewrite rungs when implementation truth changes while preserving the approved product boundary.

Collapse completed rungs so the active rung remains richest:

### <FEATURE-SLUG>__M0 — <completed slice> — Complete
- **Unlock / surviving result:** <what now works, including any load-bearing figure>
- **Regenerate / inspect:** <shortest command, action, or durable pointer when the evidence is ephemeral>
- **Claim boundary:** <what this result does and does not establish>

## 7) Current Motion

- **Lane state:** Proposed | Active | Blocked | Parked | Complete | Superseded *(use `Proposed` for a new design spec; reserve `Blocked` for active implementation stopped by a real missing credential, broken dependency, or unresolvable live conflict)*
- **Active rung:** <ID> | None
- **Next action:** <one concrete engineering action> | Blocked by <condition> | None
- **Claim boundary:** <plain-language statement of what is specified vs implemented/verified>

## 8) Proof & Human Acceptance

- **Terminal value-path observation:** <actor → entrypoint → terminal result, or pending implementation>
- **Material unproven risk:** <key risk and cheapest credible next check> | None
- **Human acceptance:** <specific feel/UX criterion a human reviews on the live build> | None required
- **Optional proof artifact:** <path and why it is necessary; omit if inline rung proofs are sufficient>

## 9) Decisions & Supporting References

- **Decision (<ID>):** <resulting choice> — *Rationale & trade-off:* <why this beats the obvious alternative and what trade-off it accepts> — *Reopen if:* <condition>
- **Supporting reference:** *(omit unless supporting files exist)* <path / surviving conclusion / when to read>
~~~

Delete empty optional lines and sections rather than filling them with `N/A` or `None`. Write in direct, plain engineering prose—avoid dense slogan/jargon walls, unexplained magic numbers, and internal workflow jargon (`UNVERIFIED`, `NO_SIGNAL`, `ProductClaim`, `Waiting Human`, missing-`AGENTS.md` notices, or internal skill filenames). Existing specs may keep stable IDs and a different rendering; do not rewrite them merely to resemble the template.

## Final check

Before writing, confirm privately (do not print as a completion ritual):

- the request anchor, `vFinal`, North Star, non-goals, contracts, architecture, and ladder describe the same product with zero cross-section contradictions (schemas, keys, endpoints, write ordering, and offline/retry policies all agree);
- every required item maps to an observable contract or rung, and every genuine product fork in §3 (if any) carries a concrete Recommended default that the spec builds on;
- §5.B covers the layers that actually govern quality for this feature (including client/device runtime, existing-codebase retrofit, and ecosystem/product realities where relevant) using the simplest lasting topology—not a uniform backend checklist;
- concurrency control matches the workload (atomic/lock boundaries for exclusive or value-bearing mutations with no check-then-act gaps; lock-free or buffered/async aggregation for hot reads/counters with no contended hot-row serialization);
- epistemic claims are honest: unfenced timeouts or missing lookups (`404`/absent records) remain pending/unknown rather than proved rollback, and hard invariants are clearly separated from heuristic defenses with named blind spots;
- every material failure contract distinguishes containment from delivered value, isolates only the failed subject, preserves verified state and independent work, and never counts a no-op or empty response as completion;
- `M1` is the smallest working end-to-end slice on the lasting contract (with real retrofit priced and secondary infra/modes deferred to `M2+`), and every rung has a concrete Real journey proof (naming the tempting proxy that does not count) and Failure / hostile-path proof;
- prose is plain-English, crisp, and non-repetitive (~2,000–3,500 words for a substantial feature, no arbitrary unexplained constants, no duplicate §5.B recaps in §1/§6), and no empty or speculative supporting files (`implementation-map.md`, `provenance.md`, `eval-plan.md`) were created unnecessarily;
- current motion names a concrete next engineering action (using `Proposed` rather than `Blocked` for a new design spec);
- no workflow meta-narration, missing-`AGENTS.md` disclaimers, internal skill paths, or absolute `file:///` paths appear in the spec or reply.

## Skill result

Keep the chat reply concise and readable (~150–300 words, plain engineering language—never repeat the full spec body):

- **Core design & `vFinal`:** 2–4 sentences explaining the main architectural call and complete player/user outcome in plain English.
- **Build order (`M1` → `vFinal`):** brief list of the vertical slices and what the first slice proves end-to-end.
- **Key trade-offs & recommended defaults:** any major trade-off taken and any genuine product forks with your recommended default (omit if none).
- **Next engineering step & spec path:** the concrete first action in the codebase, an honest note if source/runtime has not yet been inspected or verified, and the clean workspace-relative path to `work-spec.md` (no absolute or `file:///` paths, no internal skill filenames, no missing-`AGENTS.md` disclaimers).

Keep spec authoring distinct from implementation unless implementation was also requested; do not claim code was written or verified when only the spec was authored.
