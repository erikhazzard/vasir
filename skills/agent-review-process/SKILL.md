---
name: agent-review-process
description: "Reviews an active agent or swarm workflow in flight and proposes up to three concrete ways to shorten verified feedback cycles and iterate faster without weakening verification. Use when asked—by a user, another agent, or a recurring schedule—for a high-level view of your current process and how to improve iteration speed, shorten feedback loops, or remove workflow friction. Not for a progress check-in (agent-report-status), a cross-session retrospective (agent-write-retrospective), or auditing code."
metadata:
  gc-owner: "erik"
  gc-capability: "ai-workflows"
  gc-engine: "agnostic"
  gc-platforms: "agnostic"
  gc-status: "draft"
  gc-tags: "process-review, iteration-speed, cycle-time, feedback-loop, workflow-optimization, swarm, scheduled-check"
---

# Review Process

Answer from what you already know in context, propose changes only, and continue your work in the same turn. Do not pause running tasks, run commands to investigate, or alter the workflow unasked—especially when triggered by another agent or a schedule.

1. **Actual process (3–6 lines):** What loop you are *actually* running right now—lanes, handoffs, fast vs. slow gates, real waits, and the repeating `change → real check → next attempt` cycle (roughly how long one takes, what dictates its slowest step, and roughly how many remain; label guesses)—not the idealized plan or `AGENTS.md`.
2. **Up to 3 improvements for right now**, ranked by net time or rework saved across all remaining cycles after setup cost (or **"No new process improvements right now"** on a quiet or repeated scheduled check—never invent changes to fill a list):
   - **Shorten the repeating verified cycle before chasing bigger single passes.** Raising verified cycle rate compounds across every remaining pass and beats hero-batching more work or review into one slow turn. Prefer cutting recurring per-cycle delays (smaller verifiable slices, moving real checks earlier, carrying failure/setup context across retries so nothing resets, overlapping work during irreducible waits, removing duplicate serial passes) over one-off saves—except when a one-off unblock saves more in total (a hard blocker or only 1–2 cycles left).
   - **Ground every proposal in friction observed in this run** (slow-loop bug seams, cold setup or context resets between tries, idle lanes, repeated tool friction, quota/capacity stalls, or emerging bureaucracy—stale rules, unasked approval hops, or wrapper paperwork to delete). Cut generic advice.
   - **Never weaken verification or lose learning for speed.** Cadence only compounds while every cycle ends in real proof and shapes the next attempt—never drop/mock proof or count unverified micro-turns or amnesiac retries as cycles.
   - **Only propose what pays back before the remaining work ends.** Prefer deleting steps, reordering, reusing warm state, or narrowing commands over building new harnesses or meta-tooling. State the concrete change, whether it cuts recurring cycle time or a one-off wait, the expected speedup, and any accepted tradeoff.

On repeated or scheduled checks, briefly note whether earlier proposals were `adopted` (and whether they actually shortened the cycle—propose reverting any that did not), `in flight`, or `skipped`. For a progress check-in use `agent-report-status`; for a cross-session retrospective use `agent-write-retrospective`.
