# Module: Development / Autoplay / QA AI

Use when designing agents that test games, tune systems, find exploits, simulate player cohorts, or generate regression scenarios. This is development AI, not necessarily player-facing AI.

**Contents:** 1. Purpose & Agent Types · 2. Core Primitives & Architecture · 3. Headless Harness & Parity Verification · 4. Determinism & Multi-Tick Invariants · 5. Evaluation Hygiene & Replay Forensics · 6. Pseudocode & Exploit-Seeking Pattern · 7. Outputs, Metrics & Self-Tests

---

## 1. Purpose & Autoplay Agent Types

Autoplay agents are for repeated measurement, not fun. They should expose structural failures, regressions, exploits, bottlenecks, difficulty spikes, economy issues, and unreachable states.

```text
Smoke tester: verifies basic completion and no crashes.
Progression tester: plays through content to detect gates and spikes.
Exploit seeker: maximizes reward through degenerate strategies.
Coverage explorer: visits many states and interactions.
Skill profile simulator: approximates novice/normal/expert behavior.
Economy simulator: runs long-session resource/progression loops.
Regression sentinel: replays known problematic seeds/scenarios.
```

---

## 2. Core Primitives & Architecture

```text
Coverage: states, locations, mechanics, events, branches visited.
Progress: objective completion, level advancement, economy milestones.
Failure: death, softlock, timeout, stuck path, invalid state, crash.
Exploit value: reward per effort, risk-free gain, loop repeatability.
Difficulty: fail count, time-to-complete, input precision, resource margin.
Divergence: replay mismatch, unexpected metric drift.
```

Recommended defaults:

```text
Scripted goal policies + utility action selection + scenario generator + verified deterministic replay harness.
```

Most useful autoplay begins with simple scripted/utility agents that run cheaply and deterministically. Use ML/RL autoplay only when the team explicitly wants learned exploit discovery and has an RL training workflow outside this skill to own training cost, variance, and reproducibility.

---

## 3. Headless Harness & Parity Verification

Before trusting autoplay numbers—especially when detaching simulation from rendering or building a faster test harness—prove the harness matches the real game.

1. **Assess native headless speed before rewriting.** Benchmark the real game's simulation loop with rendering/audio stripped first. Only build a separate headless simulator when the real code cannot be decoupled from rendering/DOM or cannot feed the required scenario volume.
2. **Drive the public action API.** Test bots must act through the same legal inputs and perception boundaries as real players (zero hidden debug cheats), unless a specific invariant test explicitly declares privileged setup.
3. **Require a reset & state-fingerprint acceptance test.** Before running large suites, verify:
   ```text
   reset(seed) → pause → SHA-256 state fingerprint A
   → execute scripted real actions with exact tick deltas
   → reset(seed) → SHA-256 state fingerprint B
   assert A == B
   ```
   This catches leaked globals, dirty caches, unreset RNG streams, and leftover pooled entities across episodes.
4. **Guard against two named parity traps** whenever a headless harness or alternate simulator stands in for the real game:
   - **Shallow Passive Oracle:** checking only startup state or a few idle frames. Instead, drive active multi-step trajectories (movement, combat, economy, boundary collisions, stochastic rolls) through both the real game and the headless harness and compare state fingerprints or distributions.
   - **Library Parity Illusion:** unit-testing standalone helper functions while the live tick loop still calls stubs or skips integration wiring. Always verify parity through the live step loop.
5. **Version-check out-of-process or async bridges.** When an external test runner drives a headless game process, pass `expectedVersion` (or tick/step counter) on every command so stale, dropped, or desynced actions fail loudly instead of corrupting traces.

---

## 4. Determinism & Multi-Tick Invariants

A "deterministic replay harness" is a claim until tested under the exact conditions that break determinism in production:

- **Multi-tick step equivalence:** If the harness supports tick-skipping or multi-tick strides (`ticks_per_step > 1`), verify `step_ticks(N) == N × step_single_tick()` across both calm and high-action scenarios. Explicitly test cooldown and timer boundary values (`0`, `stride - 1`, `stride`, `stride + 1`) against the engine's actual command-acceptance tick rather than assuming `cooldown == 0` fires cleanly on every stride.
- **Parallel == sequential determinism:** Verify multi-worker or batched runners produce the exact same outputs as single-threaded execution across odd and large worker counts (`1, 3, 7, 16+`) to catch shared-state races, thread-local RNG bleed, and seed-assignment drift.
- **Cross-architecture check (when lockstep or cross-platform replay matters):** Verify identical state fingerprints between developer and CI machines (e.g., ARM64 vs x86-64). Where physics or floating-point differences prevent bitwise identity, state the exact tolerance and distributional invariants upfront instead of claiming bit-exactness.

---

## 5. Evaluation Hygiene & Replay Forensics

Scalar pass rates and average scores routinely improve while real gameplay gets worse. Build these checks into the autoplay loop:

- **Disjoint seed partitions:** Keep development/tuning seeds separate from held-out regression seeds so scripted thresholds or exploit rules do not overfit a small fixture set.
- **Run both deterministic (`greedy` / fixed tie-break) and stochastic (`sampled` / seeded-variation) evaluations:**
  - *Deterministic* evaluation exposes infinite loops, zero-time action stalls, and brittle hysteresis traps that tiny random jitter hides.
  - *Stochastic* evaluation exposes tail-risk failures and variance across near-equal choices.
- **Shadow-log new metrics or exploit scores before gating on them:** Log candidate scoring terms passively across baseline runs to inspect their real range and unintended side effects before turning them into exploit-seeker objectives or CI fail thresholds.
- **Forensic replay audit (run on uncherry-picked failed *and* top-scoring seeds):**
  - *Action histograms:* catch click-spam, idempotent toggle loops, zero-time pauses, and dead/unused mechanics.
  - *Truncation / timeout share:* separate genuine softlocks/stalls from artificial test step caps; never count a truncated timeout as a clean survival or completion win.
  - *Spatial & resource heatmaps:* catch border camping, spawner farming, nav-seam kiting, and progression dead zones.
  - *Paired-seat & forfeit accounting (competitive / multi-bot tests):* swap seats/spawns across the same seeds so map/side bias cancels, and record crashed, timed-out, or illegal-action runs as explicit failures/forfeits rather than dropping them from averages.

---

## 6. Pseudocode & Exploit-Seeking Pattern

```text
for scenario in scenario_suite:
    for seed in scenario.seeds:
        world = initialize_world(scenario, seed)
        agent = create_autoplay_agent(scenario.profile)

        while not scenario.finished(world):
            observation = world.observe_for_test_agent()
            action = agent.choose_action(observation)
            world.step(action)

            assert_invariants(world)
            record_metrics(world, action)

        compare_metrics_to_expected_ranges(scenario, seed)
        store_replay_if_failed_or_interesting()
```

### Exploit-seeking pattern

```text
agent objective:
    maximize reward_per_minute
    minimize risk
    repeat successful loops
    test boundary conditions
    prefer actions that produce high reward with low state change
```

---

## 7. Required Outputs, Metrics & Self-Tests

### Required outputs

```text
Scenario suite (with disjoint dev vs held-out seeds)
Agent profiles (deterministic and stochastic eval modes)
Parity & determinism acceptance checks
Metrics & shadow-logged candidate terms
Expected ranges & regression thresholds
Replay capture & forensic audit rules
Failure triage categories
Known blind spots
```

### Metrics

```text
Completion rate (clean completion vs truncation/timeout share)
Time to complete
Death/failure count
Softlock / stall count
Invalid state / illegal action count (counted as failures, never dropped)
Action histogram entropy & zero-progress loop rate
Reward per minute
Resource surplus/deficit
State coverage
Mechanic coverage
Replay divergence rate
Exploit loop score
Difficulty spike score
```

### Tests for autoplay itself

```text
Passes reset -> scripted actions -> reset SHA-256 fingerprint parity.
Matches real game on active multi-step trajectories (not idle frames alone).
Passes multi-tick step equivalence and parallel == sequential determinism (1, 3, 7+ workers).
Can reproduce a known failure and find a seeded exploit in a calibration scenario.
Does not require hidden abilities unless the profile explicitly allows them.
Does not falsely fail a stable baseline scenario.
Reports actionable decision traces and forensic replay summaries for triage.
```
