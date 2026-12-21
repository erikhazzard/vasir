---
name: quest-automate-headset
description: "Operates physical Meta Quest 2, Quest 3, and Quest 3S headsets headlessly via ADB, Oculus Browser CDP, and Meta VR CLI (`metavr`) using a bundled zero-dependency CLI for preflight, prep/restore, keep-awake, zero-gesture WebXR launch, VrApi FPS timing, live JS/console inspection, rectilinear `metacam` screenshots/video, and native Perfetto GPU profiling. Use when setting up, keeping awake, debugging, screenshotting, or profiling WebXR or native apps on a physical Quest headset in any repository; not for desktop-only IWER simulation or 3D GLB mesh optimization."
license: MIT
metadata:
  gc-owner: "erik"
  gc-capability: "xr-tooling"
  gc-engine: "agnostic"
  gc-platforms: "quest, webxr, android"
  gc-status: "draft"
  gc-tags: "quest, webxr, headless, vr, adb, cdp, metavr, perfetto, profiling, screenshots"
  gc-tools: "adb, metavr, oculus-browser"
---

# Headless Meta Quest 2 / Quest 3 / Quest 3S Automation

Operate physical Meta Quest 2, Quest 3, and Quest 3S bench headsets headlessly without reinventing `adb`, CDP, flag, SSL interstitial, or `metavr` loops every session.

## Outcome and scope

**Start with a project-native Quest CLI when the workspace already ships one** (for example, `npm run quest --` in repositories that integrate local dev servers, maps, or game telemetry). In any other repository — or for universal headset setup, multi-headset keep-awake, standalone HTTPS WebXR URLs, screenshots, or native Perfetto traces — run the bundled zero-dependency CLI at [scripts/quest.mjs](scripts/quest.mjs) (`Node >= 20`, no `npm install` or Playwright required).

- **Use physical headless Quest** for real Adreno GPU time, ARM WASM, Oculus Browser multiview, VrApi frame pacing, shader warmup, thermal behavior, and genuine in-VR visual captures.
- **Use desktop WebXR emulation (IWER / Playwright)** for fast functional controller/pose CI without hardware contention.
- **Use a human wearer** for 6DoF comfort, ergonomics, first-time USB debugging trust, macOS USB accessory approval, remote account sign-in, or SensorLock.
- **Nearest sibling handoff:** Pair with `threejs-improve-performance` (when installed) to interpret Adreno GPU counters, App GPU Time, and frame-pacing bottlenecks; if absent, apply standard fixed-quality A/B perturbations on the same scene and clock levels.

## Quick reference (`scripts/quest.mjs`)

Run from this skill directory (or pass its absolute path). Every command auto-discovers Meta VR Developer Hub `adb` + `metavr` on macOS (or `PATH`), never kills a version-mismatched ADB server, outputs JSON, and accepts `--device quest2|quest3|quest3s|questpro|any|<serial>` when multiple headsets are attached.

| Job | Command | Notes |
| --- | --- | --- |
| Preflight / doctor | `node scripts/quest.mjs status` | Single batched `adb shell` check: Quest 2/3/3S devices, MQST, prox/guardian/wake/battery, Browser tabs (canonical CDP GUIDs), `#webxr-enforce-user-activation` (auto-skipped during live VR). |
| Pure headless prep | `node scripts/quest.mjs prep` | Applies per-boot `guardian_pause=1`, `prox_close`, `stayon true`, wakes headset, sets `#webxr-enforce-user-activation=Disabled` via clean Browser Relaunch, auto-installs background `keep-awake` on macOS & Windows (unless `--skip-keep-awake`), and optionally pre-trusts `--trust-origin https://<lan-ip>:<port>`. Pass `METAVR_MQST_PIN=<pin>` on first setup to persist all 4 `com.oculus.rc` flags across reboots. Add `--clean-browser` on owned bench headsets to close stale tabs. |
| Launch & measure any WebXR URL | `node scripts/quest.mjs vr --url https://<lan-ip>:<port>/ --seconds 10` | Auto-trusts private-LAN HTTPS cert, recovers Horizon OS multi-panel paused `Panel0` `rAF`, enters VR headlessly (zero user gesture when flag is `Disabled`), records zero-CDP VrApi FPS bins (`--hz auto` or pinned `72|80|90|120`), saves `metacam` (or `screencap`/`both`) screenshot, and closes tab cleanly. Add `--keep-open` to iterate, then `--attach-target-id <id> --seconds 0 --close`. |
| Inspect / drive live VR tab | `node scripts/quest.mjs exec --eval "<js>"` | Pure CDP WebSocket: evaluate JS, stream `--console-seconds 5`, or click `--enter-vr` / `--exit-vr`. |
| VR screenshot, video, UI dump | `node scripts/quest.mjs capture --method metacam` | Rectilinear single-eye VR view (`metacam`, auto-normalized `.jpg`), raw two-eye stereo (`screencap`), `--method both`, `--video-seconds 8`, or `--ui-dump`. |
| Native Perfetto / memory / VrRuntime | `node scripts/quest.mjs perf --capture-seconds 8 --analyze` | Captures Horizon OS Perfetto traces + Adreno GPU counter reports, app-scoped `--memory` snapshots, or `--vrruntime` / `--cpu-level` / `--gpu-level` / `--foveation` locks. |
| macOS & Windows auto keep-awake | `node scripts/quest.mjs keep-awake install` | Installs a hidden per-user background scheduler (macOS `launchd` `com.gc.quest-keep-awake` or Windows Task Scheduler `GC\QuestKeepAwake` via `wscript.exe //B //Nologo` — zero console flash, no admin required) that refreshes `guardian_pause=1`, `svc power stayon true`, and `prox_close` every 60s across **all** USB-plugged Quest headsets (survives headset reboots & replugs; expires automatically when unplugged). Supports `status`, `tick`, and `remove`. |
| Restore physical wear *(opt-in only)* | `node scripts/quest.mjs restore` | Only run when explicitly asked to re-enable Guardian, physical proximity sensor, and normal sleep on a headset (pass `METAVR_MQST_PIN=<pin>` to also reset persistent MQST flags). |

## Standard workflow

1. **Preflight:** Run `node scripts/quest.mjs status` (add `--device quest3s` / `quest2` when multiple headsets are connected).
   - On Apple Silicon macOS, if USB is plugged in but `connectedQuests` is empty, check whether macOS gated the accessory (`!registered, !matched` in `ioreg -r -n "Quest 3S"`) and unplug/replug to click **Allow** on macOS before looking inside the headset.
   - If `readiness.headlessReady` is `false`, run `node scripts/quest.mjs prep` (pass `METAVR_MQST_PIN=<4-12 digits>` via env var only when persistent MQST properties are missing; add `--clean-browser` only on an owned bench headset). `prep` also ensures cross-platform background `keep-awake` is installed on macOS and Windows so any USB-plugged Quest stays awake with Guardian paused automatically across reboots and replugs. Do not run or suggest `restore` unless the user explicitly asks to re-enable Guardian or autosleep.
2. **Measure or capture:**
   - Use **zero-CDP VrApi timing** (no active DevTools/CDP session attached during VrApi logcat collection) for honest FPS, stale frames, and App GPU ms baselines.
   - Use `perf --capture-seconds 8 --analyze` for native Horizon OS Perfetto GPU/CPU breakdown, or `exec --console-seconds 5` for live JS/WebGL errors.
   - Always inspect captured screenshots (`in-vr.jpg` by default, or `in-vr-metacam.jpg` + `in-vr-stereo.png` with `--screenshot-method both`) directly before claiming visual pass.
3. **Clean up:** Close `--keep-open` tabs with `--attach-target-id <id> --seconds 0 --close` and verify `forwards: []` and zero stray workload tabs in `status`.

## Hard-won Horizon OS & Oculus Browser scars

- **Never use `svc power stayon usb` on Quest** — Quest 2/3/3S over USB-C PD or powered hubs reports `AC powered: true, USB powered: false`, so `stayon usb` lets the headset sleep while plugged in. Always use `svc power stayon true` (all plugged power sources; still turns off automatically when unplugged on battery) paired with USB-only `keep-awake` ticks so unplugged Wi-Fi headsets never drain on the shelf.
- **Hide every Windows background `keep-awake` tick** — Running `node.exe` directly from Windows Task Scheduler flashes a console window every minute. Always launch through `wscript.exe //B //Nologo <vbs>` (`WScript.Shell.Run ..., 0, False`) with `windowsHide: true` on child `adb.exe` calls (`keep-awake install` does this automatically without admin elevation).
- **Never `am force-stop com.oculus.browser` right after changing `chrome://flags`** — Chromium gets killed before `Local State` flushes, silently reverting `#webxr-enforce-user-activation` back to `Default`. Always trigger `#experiment-restart-button` (`Relaunch`) and verify both a PID change and readback persistence (`prep` does this automatically).
- **Private-LAN local HTTPS certs (`ERR_CERT_AUTHORITY_INVALID`) reset on every Browser restart** — You do not need to put on the headset to click *Proceed*; call `window.certificateErrorPageController.proceed()` over CDP strictly on verified private-LAN RFC 1918 HTTPS origins (never public domains).
- **Horizon OS multi-panel `Panel0` pauses `requestAnimationFrame`** — `Target.createTarget` attaches to `Panel0`, which may be an inactive window when extra Browser panels exist, causing `rAF` and WebXR startup to stall even after restarting Browser. Opening a lightweight same-origin seed URL via Android `am start -a android.intent.action.VIEW` routes straight into the active focused panel with live `rAF` and zero Browser restart (preserving local HTTPS cert trust).
- **Horizon OS Home World panels hold focus** — Built-in panels like `com.oculus.store/StoreActivity` or `com.oculus.igvr/IgvrHomeWorldCanvasActivity` are Horizon Home shell windows, not blocking third-party user games; still refuse to interrupt real third-party apps, `unknown` focus, or `sensor-lock`.
- **Capture `screencap` BEFORE `metacam` when taking both** — Tearing down `metacam`'s VR compositor capture pipeline can briefly blank SurfaceFlinger's display buffer, turning an immediately subsequent `adb exec-out screencap -p` solid black. Also normalize `metacam` output by magic bytes (it writes JPEG bytes even when passed a `.png` filename).
- **Do not saturate Quest `adbd` with 15 parallel `adb shell` calls** — Batch fast property/dumpsys reads into one `adb shell` round-trip and filter megabyte dumpsys outputs on-device (`grep`).
- **Use canonical CDP `Target.getTargets` GUIDs, not HTTP `/json/list` IDs** — Oculus Browser's `/json/list` returns short Android tab numbers (`"983"`) that do not match CDP `Target.getTargetInfo` GUIDs used for attaching or closing tabs.
- **Do not hardcode 72 Hz across Quest 2 / Quest 3 / Quest 3S** — Horizon OS 2.10 WebXR defaults to 90 Hz (and supports 72/80/90/120 Hz); use `--hz auto` for discovery and pin explicit `--hz` only for matched A/B arms.
- **Retry `metavr perf analyze-trace` once on macOS cold launch** — `trace_processor_shell` can exceed `metavr`'s 3 s readiness check on first cold start and succeed immediately on retry. Always pass `--app <pkg>` and `--output <dir>` to `metavr perf memory-snapshot` so it never drops `memory-snapshots/` in the repo root.
- **Protect Store PINs and user custody** — Validate Store PINs as ASCII digits before passing to `adb shell`, redact them from all errors/output, never persist them in logs or commits, and never close user tabs without explicit `--clean-browser`.

## Check the result

Report the exact headset model & serial, refresh rate (`Hz`), qualified VrApi bin count, key metrics (mean/min FPS, stale frames, tears, App GPU ms), and inspectable artifact paths (`summary.json`, `in-vr.jpg` or `in-vr-metacam.jpg` / `in-vr-stereo.png`, Perfetto analysis JSON/Markdown). State explicitly when a headset was not physically tested or when only standalone URL / generic WebXR (not game-internal counters) was measured.
