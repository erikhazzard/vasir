# Game AI Architecture Skill Package

This package defines a reusable skill for designing, critiquing, and tuning deterministic classical game AI (enemies, companions, NPCs, bots, encounter directors, and scripted/utility autoplay harnesses). It defaults to clear natural-language design specs and implementation-neutral pseudocode, and supports engine-specific code when asked to implement or modify a codebase. Neural/RL policy training loops are outside its scope.

## Files

- `SKILL.md` — core judgment, authority rules, mode routing, and progressive-disclosure map.
- `references/` — core frameworks loaded on demand.
- `modules/` — genre and problem modules (including `autoplay_testing.md`) layered only when relevant.
- `examples/` — full-spec template and concrete contrastive examples.
- `checklists/` — diagnostic and private pre-delivery review rubrics.

## Default design philosophy

- Offline LLM/spec authoring is allowed; runtime AI is deterministic classical AI by default.
- Separate hard legality/fairness invariants from soft scored preferences, and agent-perceived truth from omniscient/debug truth.
- Evaluate agent AI, director AI, and deterministic autoplay/observability proportionally to the task.
- Label claims about existing shipped games as `Observed`, `Inferred`, or `Speculative`.
