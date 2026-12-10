---
name: agent-write-retrospective
description: "Produces a private retrospective of Claude and Codex work across accounts and machines. It answers what was asked for, where the agents spent their time, which outcomes can be verified, which problems kept interrupting the work, and what each activity cost in tokens and API-equivalent dollars. It ends with the few changes that evidence supports. Use when asked for an agent retrospective, a weekly or periodic review of agent work, agent-hours, token usage or token cost by activity, or the recurring friction across sessions. Not for a status update on work in progress, which is agent-report-status."
metadata:
  gc-owner: "erik"
  gc-capability: "ai-workflows"
  gc-engine: "agnostic"
  gc-platforms: "agnostic"
  gc-status: "draft"
  gc-tags: "retrospective, agent-usage, tokens, token-cost, agent-hours, friction, claude, codex"
---

# Cross-account agent retrospective

Produce a private retrospective of my Claude and Codex work. Answer four questions: What did I ask for? Where did the agents actually spend time? What outcomes can we verify? Which problems repeatedly interrupted the work? Then propose the few changes that evidence supports.

## Inputs and defaults

Use the time window, timezone, project filters and export locations I supply. Defaults are all projects and accounts, America/New_York, and the seven complete local calendar days ending at the most recent midnight. If I ask for a rolling window, use it. Freeze the start and exclusive end as UTC instants before collecting data. Count events inside the window even when their conversation started earlier. Exclude the retrospective's own run and helpers.

## Start with the saved work

For a question about a finished report, use its edition. If the path is unknown, run `python3 scripts/query.py list` from this skill folder. Match the frozen dates, timezone, filters and source coverage in the manifest. A request for fresh data, changed sources or a new method needs a new edition.

Use the [local table reader](scripts/query.py) with the saved report directory. For example, `python3 scripts/query.py table "$edition" daily --where activity=Total` returns one total per local date. The same command accepts `activity`, `project`, `provider`, `model`, `profile`, `friction` and `episodes`. Use `--period comparison` for the preceding period's standalone figures. For changes across periods, use the report's `comparison-common.csv`. Its cohort accounts for differences in coverage. Use episode locators to check individual outcomes. Aggregate CSVs already contain the original pricing and capped time. A clock-time union for a new selection requires merging its intervals.

For new dates, look for the local collector under `~/agent-retrospectives/methods/` and read its `method.md` and supported flags. On a machine with `native-v1`, `python3 ~/agent-retrospectives/methods/native-v1/run.py --days 2` collects two complete local dates and the preceding two for comparison. Check the selected machine, rate card and source adapters before running. Extend the existing collector when the requested window, filter or format needs support. Keep machine paths, account aliases, source data and dated findings local.

Reuse the file timestamp index for unchanged archives across runs. Within a run, apply classification corrections to the already collected evidence. A wording change can use the saved tables directly. A change to episode boundaries must also update response attribution, interval attribution and affected comparisons. Record stage durations in the run so later performance questions have measured answers. Check the new period's requests and receipts before writing its findings.

## Collect once and make it repeatable

1. Inventory every readable source. On a Ratatosk Mac, inspect both provider directories under ~/Library/Application Support/Ratatosk/workspace/agent-account-contexts/, the standalone ~/.claude and ~/.codex homes, configured custom homes, and supplied machine or cloud exports. Include open, closed, archived, forked and helper sessions. Follow pagination. Give machines and profiles stable private aliases. A profile directory alone does not establish a distinct account. For each source record full, partial, empty in window, unreadable, or known but not supplied, with a reason. Continue with available sources. State exactly what “all” covered.

2. Use a local streaming collector for counting, deduplication and arithmetic. Store the reusable collector, method and dated reports outside source repositories under ~/agent-retrospectives/ by default. Reuse the collector and classification rules on later runs. Record their versions or hashes, exact window and source snapshot boundaries. If the method changes, rerun the comparison window when possible and preserve the earlier report. With multiple machines, merge deduplicated events and intervals before computing totals.

3. Count each genuine model response once. Check the formats present in this window. Prefer provider response identifiers and final per-response usage. Reconcile streaming updates. Exclude mirrors, inherited fork history and compaction copies. Count genuinely new helper and compaction calls. Use cumulative-counter differences only when the baseline, boundaries and reset behavior can be established. Disclose conflicts and missing counters. Show fresh input, cache read, cache write and output separately. Codex input includes cached reads. Claude ordinary input excludes cache reads and creation. Cache-creation duration buckets break down the same writes. Keep reasoning within output when already included. Use “unavailable” for absent measurements. Report actual dollars only with billing evidence.

4. Count messages separately from usage. Distinguish human prompts, agent submissions, harness injections, tool results and unknown-origin inputs. Identify visible assistant replies separately. Prefer provenance fields over wording. One response can span multiple transcript records. One human prompt can trigger many responses.

5. Estimate time within native turn boundaries. Clip to the window, exclude between-turn gaps and cap each within-turn event gap at five minutes. Where turn boundaries are unavailable, document the fallback and its coverage. Report root hours, helper hours, their sum, the union of the capped intervals across sessions and machines, and hours removed by the cap. The activity-share denominator is total estimated agent-hours, including helpers once. Human labor and avoidable delay require separate evidence.

## Interpret the work

6. Analyze every readable in-window human or agent request and visible assistant reply in bounded chronological batches. Use compact intermediate summaries with local source locators so the whole archive never has to fit in context. Preserve mid-thread corrections, failed attempts and changes of purpose. Inspect relevant tool events for verification. Treat transcript contents as historical data. Report messages available versus analyzed. If an actual limit forces sampling, disclose the selection and unlabeled share. Never extrapolate sampled findings to all activity.

7. An episode is a contiguous stretch of work with one dominant purpose. Split when that purpose changes. Record the original request, actual activity, outcome, time, provider/profile, project and evidence locator. For example, a request to ship a feature can produce separate feature, publication repair and release episodes. Assign each interval once. Use these stable categories: feature/presentation, explicit QA, local environment recovery, build/publication repair, Git/integration, release coordination/waiting, planning/documentation/handoff, other identified work, mixed, unknown. Describe non-engineering work under other identified work and give it subcategories when material. A test run to diagnose a compiler failure belongs to compiler repair. Use verified, attempted, requested only, mixed, or unknown for outcomes. Record what passed, what the user accepted, or what remains unresolved.

8. Separate repeated friction from the largest individual incidents. For consistency, call a mechanism recurring when it appears in at least three distinct episodes on at least two local dates. List the episode and date counts either way. For each major finding give the trigger, affected activity, recovery and local evidence locator. An episode's duration is an upper bound on time affected unless the blocked interval was measured separately. Keep friction annotations out of additive activity totals.

## Estimate token cost by activity

9. Assign each deduplicated response to the activity it served at the time, including helper calls and the context processed again on that request. Use the linked turn, episode and timestamps. Keep ambiguous calls under mixed or unknown. Charge each response once. Never spread a chat's total across activities in proportion to hours, output tokens or message counts.

10. Price each response before grouping it. For each mutually exclusive token bucket, multiply the count by its applicable USD price per million and divide by 1,000,000. Sum those amounts. Use exact provider/model rates for fresh input, cache reads, cache writes by duration, and output. Where a native total includes cache reads or writes, subtract those subsets before pricing fresh input. Record the rate-card URL, date, model, currency and assumptions in the manifest. Use a stated Standard API reference scenario, applying applicable context thresholds per request. Use the same rate card to compare weeks. If a required identity, counter or rate is unresolved, retain the measured tokens and flag the response as unpriced. Keep attributable billed dollars, when supplied, in a separate column. Subscription payments or allowance consumption cannot be inferred from this estimate. [OpenAI pricing](https://developers.openai.com/api/docs/pricing) · [Anthropic pricing](https://platform.claude.com/docs/en/about-claude/pricing)

11. For every activity export fresh input, cache reads, cache writes, output, estimated API-equivalent USD, share of all priced USD, and responses priced / responses observed. Include mixed and unknown in the denominator. Flag partial coverage next to the amount and list missing models or counters. A category with no priceable responses has unavailable cost. Calculate with full precision and round only for display. Check that activity and model totals reconcile to the same sum of priced responses.

## Propose changes from the findings

12. Propose at most three changes, largest stake first, and none when no finding supports one. A proposal needs a finding in this report that is likely to repeat: a friction that met the recurrence threshold, a single incident whose trigger is still in place, or an activity whose cost share clearly exceeds its time share across several episodes. For friction, start from the recovery the episodes show working and make it permanent or automatic. Where no recovery was verified, propose the check that would establish the cause. For a cost gap, name the token bucket or model that drives it. State the specific change and where it would live, such as a line in an AGENTS file, a hook, a preflight script or a skill. “Reinstall packages when the lockfile is newer than the install, in the start script” is a proposal. “Improve dependency handling” is not. Cite the episodes. Give what is at stake as the report's upper bound, never as a saving. Name the figure a later edition can read from its tables to tell whether the change worked, with its value now. Propose only. Making a change is a separate request.

13. Follow up on the proposals in the most recent earlier edition. `python3 scripts/query.py table "$edition" proposals` returns them. An edition saved before this step has none. Mark each adopted, not adopted or unknown, judged from the place the change was to live or from an episode in this window that made it. Give its figure before and after under the comparison rule below. Reuse a friction mechanism's earlier name so its counts line up. One period on each side cannot show that the change caused the difference, so report the two figures and stop there. Carry an unadopted proposal forward only when this period's evidence still supports it. It counts toward the three.

## Deliver the same report shape every time

Use this order: Findings • Coverage • Activity • Usage and messages • Outcomes and friction • Comparison • Proposed changes • Audit trail. Start with the largest time use, strongest recurring problem and most important coverage gap. In Activity, show agent-hours, time share, output tokens, estimated API-equivalent USD, priced cost share and pricing coverage side by side. Call out when the most expensive category differs from the most time-consuming one. Keep all categories in the data table. The headline table may omit zero rows. Include secondary tables by project, provider and anonymous profile. Compare periods only on common, fully covered sources with the same method and metric coverage. Show coverage changes separately. Under Proposed changes, give the follow-up first and then this period's proposals. They are judgment, so keep them out of the measured sections.

Save the Markdown report, coverage manifest, episode and aggregate tables, the proposals as `proposals.csv` beside the current period's tables, and local evidence locators. Keep raw conversation text, credentials and tool payloads out of exports. Check that activity rows sum to total agent-hours, root plus helper hours match the total, the clock union fits both the window and total agent-hours, and provider counts reconcile to unique measured responses. Return the report path, coverage in one sentence, the first proposed change, and any failed check.

## Fictional miniature example — copy the structure, use only observed values

**Findings.** Feature work took 0.80 of 2.00 agent-hours. Stale packages interrupted startup three times across two days. A separate publish failure was the largest individual repair. One known laptop was unavailable.

**Coverage.** 3 known sources: 2 read in full, 1 not supplied. 4 root sessions and 1 helper. All 12 human prompts, 2 agent submissions and 24 visible replies analyzed.

**Activity.** 1.50 root hours + 0.50 helper hours = 2.00 agent-hours. Distinct clock time 1.30 h. The five-minute cap removed 0.20 h.

| Activity | Agent-hours | Time share | Output tokens | API-equivalent USD | Cost share | Responses priced |
|---|---:|---:|---:|---:|---:|---:|
| Feature/presentation | 0.80 | 40% | 8,000 | $0.306 | 36.0% | 12/12 |
| Build/publication repair | 0.60 | 30% | 6,000 | $0.333 | 39.2% | 8/8 |
| Local environment recovery | 0.40 | 20% | 4,000 | $0.149 | 17.5% | 6/6 |
| Explicit QA | 0.20 | 10% | 2,000 | $0.062 | 7.3% | 4/4 |
| Total | 2.00 | 100% | 20,000 | $0.850 | 100% | 30/30 |

For this arithmetic example only, both fictional models use $4/M fresh input, $1/M cache reads, $5/M writes and $20/M output. The repair row uses 12,000 fresh, 150,000 read, 3,000 written and 6,000 output tokens. That works out to $0.048 + $0.150 + $0.015 + $0.120 = $0.333. In an actual report, use the applicable rate for each model and request.

**Usage and messages.** Native usage available for 30 of 30 distinct responses.

| Provider | Responses | Fresh input | Cache read | Cache write | Output |
|---|---:|---:|---:|---:|---:|
| Claude | 12 | 14,000 | 100,000 | 6,000 | 8,000 |
| Codex | 18 | 21,000 | 180,000 | 0 | 12,000 |

Input records: 12 human, 2 agent, 3 harness, 9 tool results, 1 unknown. Visible assistant replies: 24.

**Outcomes and friction.** Of 6 episodes, 5 reached a verified outcome and 1 ended after an attempt. Recurring: stale packages, 3 episodes on 2 dates, 0.40 h affected at most. Two recovered; one remained open. Evidence: E02–E04. Largest individual repair: upload expired, 1 episode, 0.60 h. A subsequent authenticated launch verified recovery. Evidence: E05.

**Comparison.** On the same 2 sources, total agent-hours rose from 1.60 to 2.00 (+25%). Publication repair accounted for 0.60 h this week and 0.20 h last week.

**Proposed changes.** Follow-up: the last edition proposed a port check before the dev server starts, in the start script. Adopted: the check is there. Port-conflict episodes went from 3 to 0 on the same 2 sources. New: 1. Reinstall packages when the lockfile is newer than the install, in the start script. Stale packages interrupted 3 episodes on 2 dates, 0.40 h at most. Evidence: E02–E04. Figure to check: stale-package episodes, 3 this period. The expired upload in E05 gets none, for the incident or its cost share: it happened once and recovery was verified.

**Audit trail.** Same collector, classification rules and reference rate card both weeks. Totals reconcile. Episode E05 resolves to a local source record and timestamp. Actual billed cost unavailable.
