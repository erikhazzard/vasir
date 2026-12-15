---
name: agent-review-process
description: "Reviews an active agent or swarm workflow in flight and proposes up to three concrete ways to iterate faster without weakening verification. Use when asked—by a user, another agent, or a recurring schedule—for a high-level view of your current process and how to improve iteration speed or remove workflow friction. Not for a progress check-in (agent-report-status), a cross-session retrospective (agent-write-retrospective), or auditing code."
metadata:
  gc-owner: "erik"
  gc-capability: "ai-workflows"
  gc-engine: "agnostic"
  gc-platforms: "agnostic"
  gc-status: "draft"
  gc-tags: "process-review, iteration-speed, workflow-optimization, swarm, scheduled-check"
---

# Review Process

Answer from what you already know in context, propose changes only, and continue your work in the same turn. Do not pause running tasks, run commands to investigate, or alter the workflow unasked—especially when triggered by another agent or a schedule.

1. **Actual process (3–6 lines):** What loop you are *actually* running right now (lanes, handoffs, fast vs. slow gates, real waits)—not the idealized plan or `AGENTS.md`.
2. **Up to 3 improvements for right now**, ranked by time or rework saved (or **"No new process improvements right now"** on a quiet or repeated scheduled check—never invent changes to fill a list):
   - **Ground every proposal in observed friction from this run** (slow-loop bug seams, idle lanes, duplicate serial gates, repeated tool/setup friction, quota/capacity stalls, or emerging bureaucracy—stale rules, unasked approval hops, or wrapper paperwork to delete). Cut generic advice.
   - **Never weaken verification for speed.** Prefer shifting real checks earlier, overlapping idle work, or removing duplicate serial passes. Never drop or mock out real proof.
   - **Only propose what pays back in the remaining work**, and state the concrete change, expected speedup, and any accepted tradeoff.

On repeated or scheduled checks, briefly note whether earlier proposals were `adopted`, `in flight`, or `skipped`. For a progress check-in use `agent-report-status`; for a cross-session retrospective use `agent-write-retrospective`.
