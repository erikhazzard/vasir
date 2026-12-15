# Question the Spec

This is an independent, read-only product challenge under root `AGENTS.md` (`Work Specs & Proof` / `Model Pins & Helpers`). Freshness, bounded reviewer inputs, and exactly-once delegation follow root; this skill never creates its own review hop. It asks whether the team is about to build the right thing, not whether the document has enough sections.

Do not edit the spec, invent a review stack, or delay a coherent lane to manufacture alternatives. Accepted changes route through [the work-spec procedure](../work-spec/work-spec.md).

## Core question

> Is `vFinal` the complete journey the user actually asked for, and does every rung make a valuable part of that journey genuinely work?

Also ask:

> Could the team implement this spec perfectly and still visibly fail the user?

## First-principles compression & defensive audit bloat

**Hold the required user outcome fixed; treat every proposed capability, requirement, and mechanism as replaceable.**

1. **State the 5–7 line bare-bones mental model** for the locked outcome without solution jargon—everything outside it must earn its existence.
2. **Inspect what the existing repositories already provide** (citing `file:line`) before accepting any proposed rewrite, new runtime, recovery subsystem, lifecycle wrapper, or compatibility layer.
3. **Hunt defensive audit bloat in strict order (Question → Delete → Simplify):** Iterated specs accumulate defensive machinery bolted on to appease earlier review comments—speculative historical recovery, multi-generation state policies, hidden dual lifecycles, broad draft/compat surfaces, premature production rewrites, and proof requirements for mechanisms that shouldn't exist. Every retained mechanism must trace to a locked user outcome, observable contract, or real external, authority, safety, data-integrity, compatibility, or measured constraint—not merely another proposed mechanism. If B, C, and D exist only because of A, challenge A first: if the outcome survives without A, delete the whole chain and name the simpler existing behavior plus the deliberate trade-off. **No deletion quota—a clean spec passes as written; never cut a real invariant.**

## Review priorities

Inspect only dimensions capable of changing the product:

- **Request fidelity:** Every `Must` and `Must Not` reaches an observable contract or rung. Flag omissions, weakening, contradictory non-goals, and non-equivalent proxies.
- **vFinal and unlock:** The final journey is complete and valuable rather than a mechanism, `v0`, `v1`, MVP, or reduced substitute.
- **Rung integrity:** Every milestone is a working vertical slice through a real entrypoint and path, uses the lasting shape, and makes the next rung additive. Backend/schema/test/polish/discovery phases are not product milestones.
- **Experience quality:** The obviousness assumptions and design/UX bar are concrete enough to prevent a technically present but visibly wrong result.
- **Learning latitude:** Files, symbols, sequencing, internal design, technical schema details that preserve the external promise, and equivalent rung decomposition remain adaptive.
- **Material correctness:** Examine only failure, authority, security, persistence, performance, cost, or reversibility risks that could materially change the chosen product or make the active slice unsafe.
- **Failure-contract truth:** Against root `AGENTS.md` (`Engineering Doctrine`), challenge any spec that turns containment, an empty response, hidden capability, blocked proof, or a successful no-op into delivered value. Material failures name the affected subject/scope, surviving value, honest non-success outcome, and recovery; a rung remains open when its promised terminal outcome did not occur.
- **Proof restraint:** The proposed evidence observes the real slice and does not become a parallel product.

A non-equivalent substitute for a required outcome is a blocker. A formatting preference, missing optional section, or alternative that does not change value is not a finding.

## Output

Lead with the single biggest product gap or bloat verdict, or say no material gap was found.

When the spec carries cuttable complexity or defensive audit bloat, include:
- **Bare-bones mental model:** 5–7 lines describing the smallest faithful system for the locked unlock.
- **Ranked Cut List** (ordered by complexity/effort saved): each cut (`spec:line`), what the existing repos already provide (`file:line`), the simpler replacement, the deliberate trade-off, and the minimal invariants that must survive.

For each real product/correctness finding, provide:

- **Verdict:** Needs work | Blocker
- **User impact:** how the current spec could visibly fail
- **Smallest correction:** the minimum product-level change

Finish with:

- **Recommendation:** Implement as written | Implement after the named correction | Fix spec first
- **Required changes before implementation:** up to three (plus any accepted cuts), or `None`
- **Biggest remaining product risk:** one, or `None`

Do not produce a mandatory concern ledger, rejected-alternative inventory, specialist audit, or proof plan.

## References

- [references/eval-cases.md](references/eval-cases.md) — use only when validating this skill's routing, first-principles rewrite, fresh-review topology, or sibling boundaries.
