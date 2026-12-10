---
name: plan-manage-work-spec
description: Create, maintain, review, or implement a work spec that preserves the requested outcome across substantial work and context changes. Use when asked to plan a substantial feature, revise or audit its spec, or begin, continue, or resume implementation from a spec. Also use to design the proof for a spec, build a proof harness an eval plan names, recover where the work stands after lost context, or give an independent ship or no-ship judgment. Small self-contained tasks do not require a work spec.
license: MIT
metadata:
  gc-owner: "erik"
  gc-engine: "agnostic"
  gc-platforms: "agnostic"
  gc-status: "draft"
  gc-tags: "planning, work-spec, implementation, product-review, continuity, proof-gates, eval-plan"
  gc-source: "https://github.com/erikhazzard/vasir-archive/tree/d04347b0d515d4c3c46b5e012e2c334fdabf83bd/.agents/skills"
  gc-source-skills: "plan__maintain-work-spec, plan__question-spec, plan__implement-work-spec, eval__design-proof-gates, eval__implement-proof-gate, handoff__final-quality-gate, plan__prepare-summary"
  gc-source-revision: "d04347b0d515d4c3c46b5e012e2c334fdabf83bd"
  gc-adaptations: "Single-procedure routing guard against pre-reading unrelated procedures; silent fallback when root AGENTS.md is absent; greenfield/design-request mode delivering concrete, domain-proportional full-vFinal architecture directly in a crisp plain-English work-spec.md with minimal M1 slices, workload-matched concurrency, epistemic honesty, earned supporting files, recommended defaults on genuine product forks, and concise non-repetitive output."
---

# Manage a Work Spec

**Read only the ONE procedure below that matches the user's request.** Do **not** open other procedures or their sub-references (`eval-cases.md`, examples, templates) unless the user specifically asks for that operation.

For planning a feature, describing how to build one, or creating or updating a work spec, open **only** [the work-spec procedure](references/work-spec/work-spec.md). It creates and maintains the one product map the work is built from: `vFinal`, the North Star journey, observable contracts, lasting architecture, the vertical-slice ladder, and real-journey proof.

## Choose ONE procedure

| When the user asks to... | Open ONLY |
| --- | --- |
| Plan a feature, describe how to build one, create a work spec, or update its journey, contracts, active rung, or load-bearing decisions. | **[The work-spec procedure](references/work-spec/work-spec.md)** |
| Design a separate multi-session or multi-actor eval plan / proof-gate suite (only when explicitly asked, or when inline proof in `work-spec.md` cannot coordinate the risk). | [The proof-gates procedure](references/proof-gates/proof-gates.md) |
| Build or repair a runnable proof harness named in an existing `eval-plan.md`. | [The proof-harness procedure](references/proof-harness/proof-harness.md) |
| Challenge or audit an existing drafted spec before building from it. | [The question-the-spec procedure](references/question-spec/question-spec.md) |
| Begin, continue, resume, or finish implementing code from a spec. | [The implement procedure](references/implement.md) |
| Recover status or next action after lost context. | [The summary procedure](references/summary.md) |
| Deliver an independent ship or no-ship judgment on a high-regret lane. | [The final-gate procedure](references/final-gate.md) |

## Operating rules

- **Do not vacuum unrelated procedures.** A link to another procedure in this package is a local file—open it **only** when the user's request actually calls for that operation. Never pre-read `implement.md`, `summary.md`, `final-gate.md`, `question-spec.md`, `proof-harness.md`, `proof-gates.md`, or any `eval-cases.md` / example file during an ordinary feature-planning or design request.
- **Deliver the concrete spec directly, even without a codebase.** When asked to plan or describe how to build a feature—including in an empty or greenfield workspace with no repository yet—always write `<feature-slug>/work-spec.md` (or use the repo's existing spec folder) with concrete architectural decisions across the full `vFinal` scope. Never skip creating the spec because no repo exists yet, and never reply with a meta-essay describing how this skill's workflow works.
- **Write for the team building the feature, not about this skill.** Keep internal skill names, procedure filenames, and absolute or temporary local paths (`file:///...`, `.agents/skills/...`) out of the spec and reply; refer to created files by clean workspace-relative paths (such as `<feature-slug>/work-spec.md`).
- **Silent fallback when root `AGENTS.md` is absent.** Procedures may cite "Root `AGENTS.md` §N" (1 Constraint Precedence, 2 Project-Specific Non-Obvious Constraints, 3 The Working Relationship, 4 Lanes & Work Artifacts, 5 Proof Doctrine, 6 Audits & Postmortems Are Exceptional, 7 Multi-Agent & Model Routing, 8 Custody, 9 Engineering Doctrine; shipped in `templates/agents/engineering/AGENTS.md`). Where a project has no root `AGENTS.md` or lacks a cited section, apply the rule as stated in the procedure directly and silently—never add disclaimers about missing root instructions or section numbers.
- **Keep planning and implementation boundaries clear.** If the user asked to both plan and build a feature in a codebase, author or update the spec as needed and then open the implement procedure listed above to build; if the user asked only to plan or describe the design, stop after delivering the spec and concise summary.
- **Sibling skills and relative paths.** A skill named with a dollar sign (such as `$code-audit-codebase`) is another optional package; if it is not installed, carry on without mentioning it unless a requested specialist judgment was genuinely unavailable. Each procedure uses "this skill" to mean itself, and paths inside a procedure are relative to that procedure's file.
