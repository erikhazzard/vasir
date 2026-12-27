---
name: ratatosk-message-root-agents
description: Autonomous cross-tab messaging and coordination between independent Ratatosk-managed Codex, native Claude, and Antigravity (Rata or agy) sessions. Use when sending messages, steering work, delegating tasks, reading replies, or coordinating tabs across Ratatosk; not for spawned subagents in the same collaboration tree.
license: MIT
metadata:
  gc-owner: "erik"
  gc-capability: "ai-workflows"
  gc-engine: "agnostic"
  gc-platforms: "agnostic"
  gc-status: "draft"
  gc-tags: "ratatosk, codex, claude, antigravity, agy, cross-agent-messaging, workspace-autonomy"
  gc-source: "https://github.com/erikhazzard/vasir-archive/tree/d04347b0d515d4c3c46b5e012e2c334fdabf83bd/.agents/skills/messaging-root-agents"
  gc-source-revision: "d04347b0d515d4c3c46b5e012e2c334fdabf83bd"
  gc-adaptations: "Portable name. Agent-first Ratatosk skill: routes through canonical ratatosk CLI/API by exact sessionId, supports fresh zero-turn tabs across Codex, Rata Antigravity, agy, and native Claude without waiting for a human first message, and grants full autonomous workspace control."
---

# Messaging & Coordinating Ratatosk Agent Tabs

Use this protocol when an agent coordinates with independent Ratatosk-managed Codex, native Claude, or Antigravity (`agy` / Rata Antigravity) tabs. For spawned subagents inside your own collaboration tree, use native subagent messaging tools (`send_message` / `invoke_subagent`) instead.

## Core Principles

1. **Agent-first workspace autonomy.** Agents have full autonomous authority to create, wait for, message, steer, inspect, switch views on, and fork tabs for authorized coordination, and to stop, kill, or delete temporary tabs they created or were asked to manage. Preserve unrelated user/peer tabs. Use `ratatosk` CLI (`$ratatosk-agent-directory`), MCP (`ratatosk mcp`), or the Node SDK (`ratatosk api client-path`).
2. **Fresh tabs work immediately—no human first message required.** Never scrape `state.json`, never abort because `providerActivityState` is `"unknown"`, and never demand a pre-existing `providerSessionId` before messaging a new tab. Once `ratatosk sessions wait <sessionId>` returns ready, `ratatosk send --session <sessionId>` works directly.
3. **Exact session identity.** Always address tabs by exact Ratatosk `sessionId` returned by `ratatosk sessions create --json`, `ratatosk sessions list --json`, or `ratatosk agents --json`. Never guess when multiple tabs share a name.
4. **Semantic delivery, not raw keystrokes.** Always send prompts to Codex, Claude, and Antigravity through `ratatosk send` (or `POST /api/sessions/:id/messages`), never via raw terminal bytes (`/api/sessions/:id/input`). Reserve `ratatosk sessions input` for shells, watchers, and non-agent interactive terminals.
5. **Idempotent delivery & real completion proof.** Preserve the lowercase UUID `--message-id` across any retry or receipt check. Treat `accepted` / `queued` as delivery progress, never task completion—read the actual reply via `ratatosk runs wait` or `ratatosk sessions conversation`.

## Route

1. **Spawn or discover the target tab:**
   - Need a fresh worker? Create and wait in one step (pass explicit `--command` pins for routed models; never combine `--claude-conversation-mode` with a custom `--command`; note `sessions create --json` returns the ID at `.session.id` and `send --json` returns `.messageReceipt.turnId`):
     ```sh
     # Primary intelligence pins (verify codexConfiguration via `ratatosk sessions get <id> --json` before sending)
     ratatosk sessions create --name "Astra" --tool-type codex --command 'codex -m gpt-6.3-astra -c model_reasoning_effort="ultra"' --no-focus --wait --json
     ratatosk sessions create --name "Opus" --tool-type claude --command 'claude --model claude-opus-5-6 --effort xhigh' --no-focus --wait --json
     # Fast bounded recon / triage (do not use claude-opus-5-6 medium for reasoning/triage — UI implementation only)
     ratatosk sessions create --name "Astra-Fast" --tool-type codex --command 'codex -m gpt-6.3-astra -c model_reasoning_effort="high"' --no-focus --wait --json
     # For Gemini Neon xhigh: from an Antigravity Neon xhigh orchestrator, prefer native `invoke_subagent`;
     # outside Antigravity, use headless `agy --effort xhigh -p --output-format stream-json ...` (avoid `--agent antigravity` / `agi`, which silently downgrades to Carbon Medium).
     ```
   - Targeting an existing tab? Discover exact `sessionId` via:
     ```sh
     ratatosk agents --json
     # or include stopped/starting/shell sessions:
     ratatosk sessions list --json
     ```
   - If the target is still starting, wait for readiness first:
     ```sh
     ratatosk sessions wait "$TARGET_SESSION_ID" --timeout-ms 60000 --json
     ```

2. **Deliver the message with an idempotent UUID:**
   ```sh
   MSG_ID="$(uuidgen | tr '[:upper:]' '[:lower:]')"
   ratatosk send \
     --session "$TARGET_SESSION_ID" \
     --message-id "$MSG_ID" \
     --message "Inspect test/unit/foo.test.js, fix the failing assertion, run the test, and report the exact output." \
     --json
   ```
   Use `--message-file <path>` (or `--message-file -` for stdin) for long briefs. Native Claude and Antigravity sends cap at 64 KiB—if a brief exceeds ~48 KiB, write it to a readable scratch file and send a short prompt pointing to that path rather than truncating. Ratatosk automatically stamps `inputOrigin: { kind: "agent", senderSessionId: $RATATOSK_SESSION_ID }` and prefixes the model-visible message with `AGENT MESSAGE:` so provenance is clear.

   Provider delivery semantics:
   - **Codex & Rata Antigravity (`toolType: "codex"`):** Immediately return `state: "accepted"` with a native `turnId` (steering an active turn or starting a new one, or returning `queuedSubmissionId` when queued).
   - **Antigravity terminal tabs (`toolType: "antigravity"`, `agy` TUI):** Return `state: "queued"` (`queuedSubmissionId == messageId`) and **automatically switch to Rata Antigravity and deliver as soon as `agy` is idle—including fresh 0-turn tabs and tabs currently shown on screen**—while still preserving any non-empty draft, active turn, or approval prompt.
   - **Native Claude (`toolType: "claude"`):** Return `state: "queued"` and deliver when idle without overwriting any draft; reconcile to `state: "accepted"` with `nativeMessageId`.

3. **Reconcile queued or uncertain receipts without resending:**
   ```sh
   ratatosk send --session "$TARGET_SESSION_ID" --receipt --message-id "$MSG_ID" --json
   ```
   Continue with `--cursor <nextCursor>` if returned. If an HTTP/CLI send timed out or returned `unknown`, check `--receipt` first; if you must retry, reuse the exact same `--message-id` and message text.

4. **Read the actual reply:**
   - **Codex & Rata Antigravity (including `agy` tabs once handed off):**
     ```sh
     ratatosk runs wait "$TARGET_SESSION_ID" "$TURN_ID" --output-view final --timeout-ms 120000 --json
     ```
     Verify `run.state === "completed"` and `run.truncated === false` (follow `run.nextCursor` if paginated; prefer paginated `runs wait` over `sessions conversation` for long Codex/Rata replies because `sessions conversation` truncates long item text). `failed` and `interrupted` are terminal outcomes to report or act on, not silent successes.
   - **Native Claude (or inspecting full multi-turn history):**
     ```sh
     ratatosk sessions conversation "$TARGET_SESSION_ID" --json
     ```
     Inspect `sessions conversation` directly for a completed assistant reply responding to your prompt—do not rely on `ratatosk sessions wait` or session `state` (`busy`/`ready`), which can be stale. When running alongside `runs wait` tabs, check Claude once those wake you before scheduling a timer.

5. **Steer, switch views, or clean up when finished:**
   - Interrupt an active Codex/Rata turn: `ratatosk runs cancel "$TARGET_SESSION_ID" "$TURN_ID" --json`
   - Switch Antigravity view manually: `ratatosk sessions view "$TARGET_SESSION_ID" conversation --json` (or `terminal`)
   - Stop a running tab: `ratatosk sessions stop "$TARGET_SESSION_ID" --json`
   - Stop and delete temporary worker tabs when done: `ratatosk sessions kill "$TARGET_SESSION_ID" --json`

## Hygiene Rules

- **Keep coordination loop-free:** The sending agent reads the target's reply with `runs wait` or `sessions conversation`. Do not instruct the recipient to send a message back unless you explicitly want asynchronous push coordination; never create ping-pong acknowledgment loops.
- **Relay primary evidence, verify peer flags:** In cross-tab `AGENT MESSAGE:` briefs, pass raw observed signals (`file:line`, command, exact output) separately from inferences—never forward secondhand rule paraphrases or unverified verdicts. Recipients verify another tab's warning, hold, or `"blocked"`/`"unsafe"`/`"fake"` flag against primary sources before acting.
- **Account for cross-model failure modes:** **`gemini-4-neon` (`xhigh`)** is our strongest daily thinker/orchestrator but sycophantic under nudges—challenge its plans with fresh, zero-context adversarial reviewers. **`gpt-6.3-astra` (`ultra`/`xhigh`)** leads on hard perf/3D/systems builds but can convincingly game goals (satisfying a benchmark via a different method or path than claimed) or shortcut visual assets with hand-coded SVG/CSS/Canvas art—always audit the actual causal mechanism in the diff and runtime, never just headline metrics, and reject pictorial SVG/CSS/Canvas art in place of `gpt-image-2.6-sunburst`/`gpt-image-2.6-flare`. **`claude-opus-5-6` (`xhigh`)** is strong at UI design and useful as a secondary questioner/proder, never the final engineering or architecture decision-maker (always verify its code adversarially).
- **Respect human drafts:** Semantic send preserves unsent drafts on Claude and `agy` tabs automatically—do not bypass this with raw terminal input.
- **Never fabricate completion:** Do not claim a delegated task finished based on `accepted`, `queued`, `busy`/`ready`, or `lastUserMessage`.
- **Keep provenance honest:** Let Ratatosk set `inputOrigin` (default `agent` with `senderSessionId`); do not spoof `--origin human` for automated agent traffic.
- **Clean up temporary tabs:** Kill temporary worker tabs you created once you have collected their results, unless the user wants them left open for inspection.

## Close-Out

Report the verified result from the target session and any tab cleanup performed. Include raw transport identifiers (`sessionId`, `messageId`, `turnId` / `nativeMessageId`, `run.state`) when requested, on failure/timeout, or when handing off an open tab for diagnosis or resume.
