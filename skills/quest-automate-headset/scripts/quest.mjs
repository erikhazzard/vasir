#!/usr/bin/env node
/**
 * @fileoverview Portable, zero-dependency Node ESM CLI for pure headless Meta Quest 2,
 * Quest 3, and Quest 3S automation across any repository:
 *   status | prep | restore | vr | exec | capture | perf | keep-awake
 *
 * Uses Node 20+ built-ins only (no npm install, no Playwright, no global WebSocket
 * requirement). Auto-discovers Meta VR Developer Hub `adb` + `metavr` on macOS (or
 * `PATH`), manages temporary CDP forwards safely, persists
 * `#webxr-enforce-user-activation=Disabled` via clean Browser Relaunch, trusts verified
 * private-LAN HTTPS origins, recovers Horizon OS multi-panel paused rAF, captures
 * rectilinear `metacam` / stereo `screencap` screenshots & native Perfetto traces, and
 * measures clean zero-CDP VrApi FPS on any HTTPS WebXR URL.
 */
import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execute = promisify(execFile);
const sleep = (ms, signal = null) => delay(ms, undefined, signal ? { signal } : undefined);
const MACOS_META_HUB_BIN = '/Applications/Meta VR Developer Hub.app/Contents/Resources/bin';
const MACOS_META_HUB_ADB = path.join(MACOS_META_HUB_BIN, 'adb');
const MACOS_META_HUB_METAVR = path.join(MACOS_META_HUB_BIN, 'metavr');
const DEFAULT_EXEC_OPTIONS = { windowsHide: true, timeout: 10_000, maxBuffer: 8 * 1024 * 1024, encoding: 'utf8' };
const SELF_SCRIPT_PATH = fileURLToPath(import.meta.url);

export const OCULUS_BROWSER_PACKAGE = 'com.oculus.browser';
export const WEBXR_USER_ACTIVATION_FLAG_ID = 'webxr-enforce-user-activation';
export const BROWSER_ACTIVITY_PATTERN = /^com\.oculus\.browser\/(?:com\.oculus\.browser)?\.(?:BrowserActivity|WebVRActivity)$/u;
export const WEBVR_ACTIVITY_PATTERN = /^com\.oculus\.browser\/(?:com\.oculus\.browser)?\.WebVRActivity$/u;
export const HORIZON_HOME_SHELL_PATTERN = /^(?:com\.oculus\.(?:vrshell|store|igvr|tv|explore|socialplatform|systemux|horizon|shellenv)|com\.meta\.environment)\//u;
const DUMPSYS_WINDOW_FOCUS_CMD = 'dumpsys window | grep -E "mTopFocusedDisplayId=|Display: mDisplayId=|mCurrentFocus="';
const STOCK_NTP_URL = 'chrome://panel-app-nav/ntp';
const CHROME_NAV_URL = 'chrome://panel-app-nav/';
const STORE_PIN_PATTERN = /^[0-9]{4,12}$/u;
const SAFE_HOSTNAME_PATTERN = /^[A-Za-z0-9.\-:\[\]]+$/u;
const SAFE_VIEW_URL_PATTERN = /^https:\/\/[A-Za-z0-9.\-:\[\]]+\/[A-Za-z0-9._~/-]+$/u;
const SAFE_PREP_FOCUS_KINDS = new Set(['browser', 'vrshell', 'guardian']);
const SAFE_VR_FOCUS_KINDS = new Set(['browser', 'immersive-vr', 'vrshell', 'guardian']);
const KEEP_AWAKE_LABEL = 'com.gc.quest-keep-awake';
const LEGACY_MACOS_KEEP_AWAKE_LABELS = Object.freeze(['com.idavoll.quest-dev-awake']);
export const KEEP_AWAKE_WINDOWS_TASK_NAME = 'GC\\QuestKeepAwake';
const KEEP_AWAKE_DEFAULT_INTERVAL_SEC = 60;
const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

const MODEL_ALIASES = Object.freeze({
  quest2: 'quest2', 'quest-2': 'quest2', quest_2: 'quest2', 'quest 2': 'quest2', hollywood: 'quest2',
  quest3: 'quest3', 'quest-3': 'quest3', quest_3: 'quest3', 'quest 3': 'quest3', eureka: 'quest3',
  quest3s: 'quest3s', 'quest-3s': 'quest3s', quest_3s: 'quest3s', 'quest 3s': 'quest3s', panther: 'quest3s',
  questpro: 'questpro', 'quest-pro': 'questpro', quest_pro: 'questpro', 'quest pro': 'questpro', seacliff: 'questpro',
});

// ---------------------------------------------------------------------------
// Pure helpers (exported for unit tests)
// ---------------------------------------------------------------------------

export function normalizeQuestModel(raw) {
  const cleaned = String(raw ?? '').trim().replace(/^(?:Meta|Oculus)[_\s]+/iu, '').toLowerCase();
  if (!cleaned) return null;
  if (MODEL_ALIASES[cleaned]) return MODEL_ALIASES[cleaned];
  const compact = cleaned.replace(/[\s_-]+/gu, '');
  return MODEL_ALIASES[compact] ?? (compact || null);
}

export function isQuestModelSelector(value) {
  if (typeof value !== 'string') return false;
  const key = value.trim().toLowerCase();
  return key === 'any' || Object.hasOwn(MODEL_ALIASES, key);
}

export function parseAdbDevicesList(listing) {
  return String(listing ?? '')
    .split(/\r?\n/u)
    .map(line => line.trim())
    .filter(line => line && !line.startsWith('List of devices') && !line.startsWith('* '))
    .map(line => {
      const [id, state] = line.split(/\s+/u);
      const modelRaw = /\bmodel:(\S+)/u.exec(line)?.[1] ?? null;
      const deviceCode = /\bdevice:(\S+)/u.exec(line)?.[1] ?? null;
      const productCode = /\bproduct:(\S+)/u.exec(line)?.[1] ?? null;
      const explicitUsb = /\busb:/u.test(line);
      const wifi = !explicitUsb && (/^(?:[\d.]+:\d+|\[[0-9a-fA-F:]+\]:\d+)$/u.test(id ?? '') || /\._adb-tls-/u.test(id ?? ''));
      const emulator = /^emulator-\d+$/u.test(id ?? '');
      // Windows ADB omits `usb:` tokens for USB-attached devices; treat non-Wi-Fi, non-emulator serials as USB.
      const usb = explicitUsb || (!wifi && !emulator && Boolean(id));
      const quest = /\bmodel:(?:(?:Meta|Oculus)_)?Quest(?:_\S+)?\b/u.test(line);
      return {
        id,
        state,
        usb,
        wifi,
        transport: usb ? 'usb' : wifi ? 'wifi' : 'other',
        model: modelRaw ? modelRaw.replace(/_/gu, ' ') : null,
        normalizedModel: normalizeQuestModel(modelRaw || deviceCode || productCode),
        device: deviceCode,
        product: productCode,
        quest,
      };
    });
}

export function selectQuestSerial(listing, selector) {
  const entries = parseAdbDevicesList(listing);
  const rawSelector = typeof selector === 'string' && selector.trim() ? selector.trim() : null;
  const modelSelector = rawSelector && isQuestModelSelector(rawSelector) ? rawSelector.toLowerCase() : null;
  const targetModel = modelSelector && modelSelector !== 'any'
    ? (MODEL_ALIASES[modelSelector] ?? normalizeQuestModel(modelSelector))
    : null;

  let matching;
  if (modelSelector === 'any') matching = entries.filter(d => d.quest);
  else if (targetModel) matching = entries.filter(d => d.quest && d.normalizedModel === targetModel);
  else if (rawSelector) matching = entries.filter(d => d.id === rawSelector);
  else matching = entries.filter(d => d.usb);

  let available = matching.filter(d => d.state === 'device' && d.quest);
  if (available.length > 1 && modelSelector) {
    const usbOnly = available.filter(d => d.usb);
    if (usbOnly.length === 1) available = usbOnly;
  }
  if (available.length === 1) return available[0].id;
  if (available.length > 1) {
    const list = available.map(d => `${d.model ?? 'Quest'} (${d.id}, ${d.transport})`).join(', ');
    throw new Error(`Multiple authorized ${modelSelector ? '' : 'USB '}Quests are connected: ${list}. Select one with --device <quest2|quest3|quest3s|SERIAL>.`);
  }
  const candidates = rawSelector && !modelSelector ? matching : entries;
  if (candidates.some(d => d.state === 'unauthorized')) {
    throw new Error('ADB device is unauthorized. Accept "Allow USB debugging?" in the headset, then retry.');
  }
  if (candidates.some(d => d.state === 'offline')) {
    throw new Error('ADB device is offline. Reconnect USB-C and check `adb devices -l`.');
  }
  if (rawSelector && !modelSelector && matching.length) {
    throw new Error(`Selected ADB device "${rawSelector}" is not an authorized Quest headset.`);
  }
  if (targetModel) {
    const connected = entries.filter(d => d.state === 'device' && d.quest).map(d => `${d.model ?? 'Quest'} (${d.id})`).join(', ');
    throw new Error(`No authorized ${rawSelector} headset found.${connected ? ` Connected: ${connected}.` : ''}`);
  }
  throw new Error(
    rawSelector
      ? `Selected headset serial "${rawSelector}" is absent from adb devices -l.`
      : 'No authorized USB Quest found. Connect a Quest via USB-C (on macOS, click "Allow" if prompted for accessory access) or select a wireless serial with --device SERIAL.',
  );
}

export function isPrivateLanIpv4(hostname) {
  const parts = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/u.exec(String(hostname ?? ''));
  if (!parts) return false;
  const nums = parts.slice(1).map(Number);
  if (nums.some(n => n < 0 || n > 255)) return false;
  const [a, b] = nums;
  return a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
}

export function isPrivateLanHttpsOrigin(urlOrOrigin) {
  if (typeof urlOrOrigin !== 'string' || !URL.canParse(urlOrOrigin)) return false;
  const parsed = new URL(urlOrOrigin);
  return parsed.protocol === 'https:' && !parsed.username && !parsed.password && isPrivateLanIpv4(parsed.hostname);
}

export function parseSafeHttpsUrl(rawUrl) {
  const url = new URL(String(rawUrl ?? '').trim());
  assert(
    url.protocol === 'https:' && !url.username && !url.password && SAFE_HOSTNAME_PATTERN.test(url.hostname),
    `Expected a plain https:// URL with a valid hostname (no credentials or shell characters), got: ${url.href}`,
  );
  return url;
}

export function normalizeCdpWebSocketUrl(rawWsUrl, cdpUrl) {
  const target = new URL(String(rawWsUrl ?? ''));
  const base = new URL(String(cdpUrl ?? ''));
  target.protocol = base.protocol === 'https:' ? 'wss:' : 'ws:';
  target.hostname = base.hostname;
  target.port = base.port || (base.protocol === 'https:' ? '443' : '80');
  return target.href;
}

export function validateStorePin(rawPin) {
  const trimmed = String(rawPin ?? '').trim();
  if (!trimmed) return null;
  assert(STORE_PIN_PATTERN.test(trimmed), 'Meta Store PIN must be 4–12 ASCII digits.');
  return trimmed;
}

export function redactSecret(text, secret) {
  const raw = String(text ?? '');
  if (!secret) return raw;
  return raw.split(secret).join('[REDACTED]');
}

export function parseRequestedHz(raw) {
  if (raw === undefined || raw === null || raw === '') return null;
  const text = String(raw).trim().toLowerCase();
  if (text === 'auto' || text === '0') return null;
  const n = Number(text);
  assert(Number.isInteger(n) && n >= 60 && n <= 120, `--hz must be "auto", 0, or an integer 60..120 (got: ${raw}).`);
  return n;
}

export function parseBoundedNumber(raw, flagName, { min = -Infinity, max = Infinity, integer = false } = {}) {
  assert(typeof raw !== 'boolean' && String(raw ?? '').trim() !== '', `--${flagName} requires a numeric value.`);
  const n = Number(raw);
  assert(
    Number.isFinite(n) && (!integer || Number.isInteger(n)) && n >= min && n <= max,
    `--${flagName} must be ${integer ? 'an integer' : 'a number'} in ${min}..${max} (got: ${raw}).`,
  );
  return n;
}

export function classifyQuestFocus(focusComponent) {
  if (!focusComponent) return { kind: 'unknown', component: null };
  if (WEBVR_ACTIVITY_PATTERN.test(focusComponent)) return { kind: 'immersive-vr', component: focusComponent };
  if (BROWSER_ACTIVITY_PATTERN.test(focusComponent)) return { kind: 'browser', component: focusComponent };
  if (/Guardian/iu.test(focusComponent)) return { kind: 'guardian', component: focusComponent };
  if (/SensorLock|LockScreen|Keyguard/iu.test(focusComponent)) return { kind: 'sensor-lock', component: focusComponent };
  if (HORIZON_HOME_SHELL_PATTERN.test(focusComponent)) return { kind: 'vrshell', component: focusComponent };
  return { kind: 'other-app', component: focusComponent };
}

export function focusedComponent(dump) {
  const top = /^\s*mTopFocusedDisplayId=(\d+)\s*$/mu.exec(dump)?.[1];
  let display = null;
  const components = new Set();
  for (const line of String(dump ?? '').split('\n')) {
    const d = /^\s*Display(?:: mDisplayId=| #)(\d+)\b/u.exec(line);
    if (d) display = d[1];
    const w = /^\s*mCurrentFocus=Window\{\S+ u\d+ ([\w.]+\/[\w.$]+)/u.exec(line);
    if (w && (!top || display === top)) components.add(w[1]);
  }
  return components.size === 1 ? [...components][0] : null;
}

export function parseOculusRcProperties(rawOutput) {
  const text = String(rawOutput ?? '');
  const readBool = (key) => {
    const m = new RegExp(`\\b${key}=(true|false)\\b`, 'u').exec(text);
    return m ? m[1] === 'true' : null;
  };
  return {
    disableGuardian: readBool('disable_guardian'),
    disableDialogs: readBool('disable_dialogs'),
    disableAutosleep: readBool('disable_autosleep'),
    setProximityClose: readBool('set_proximity_close'),
    raw: text.trim() || null,
  };
}

export function partitionBrowserTargets(targetInfos) {
  const rows = Array.isArray(targetInfos) ? targetInfos : [];
  const pages = rows.filter(t => t?.type === 'page');
  const stockPanels = pages.filter(t => t.url === STOCK_NTP_URL);
  const workloadPages = pages.filter(t => t.url !== STOCK_NTP_URL);
  const navTargets = rows.filter(t => t?.url === CHROME_NAV_URL);
  const persistentWorkers = rows.filter(t => ['service_worker', 'shared_worker'].includes(t?.type));
  return { pages, stockPanels, workloadPages, navTargets, persistentWorkers };
}

export function detectImageExtensionFromBuffer(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 4) return '.png';
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return '.jpg';
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) return '.png';
  if (buffer[0] === 0x52 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x46) return '.webp';
  return '.png';
}

export function parseVrApiRow(line) {
  const head = /^\s*(\d+\.\d+)\s+(\d+)\s+(\d+)\s+I\s+VrApi\s*:\s*FPS=(\d+)\/(\d+),(.*)$/u.exec(String(line ?? ''));
  if (!head) return null;
  const [, epochSec, pid, tid, fps, refreshHz, rest] = head;
  const num = (re) => { const m = re.exec(rest); return m ? Number(m[1]) : null; };
  const lvl = /\bCPU\d*\/GPU=(\d+)\/(\d+)\b/u.exec(rest);
  const gpuFrac = num(/\bGPU%=([\d.]+)\b/u);
  const cpuFrac = num(/\bCPU%=([\d.]+)/u);
  return {
    epochMs: Math.round(Number(epochSec) * 1000),
    pid: Number(pid),
    tid: Number(tid),
    fps: Number(fps),
    refreshHz: Number(refreshHz),
    stale: num(/\bStale=(\d+)\b/u),
    tear: num(/\bTear=(\d+)\b/u),
    appGpuMs: num(/\bApp=([\d.]+)ms\b/u),
    cpuLevel: lvl ? Number(lvl[1]) : null,
    gpuLevel: lvl ? Number(lvl[2]) : null,
    gpuPct: gpuFrac != null ? Number((gpuFrac <= 1 ? gpuFrac * 100 : gpuFrac).toFixed(1)) : null,
    cpuPct: cpuFrac != null ? Number((cpuFrac <= 1 ? cpuFrac * 100 : cpuFrac).toFixed(1)) : null,
    tempC: num(/\bTemp=([\d.]+)C/u),
  };
}

export function summarizeVrApiBins(
  rows,
  { pid, requiredHz = null, dropLeadingRow = false, minEpochMs = null, minBins = 1 } = {},
) {
  let filtered = rows
    .map(r => (typeof r === 'string' ? parseVrApiRow(r) : r))
    .filter(r => r && (pid == null || r.pid === pid));
  // Unconditionally drop the leading `logcat -T 1` replayed/partial row when requested so a lone stale pre-window row never qualifies.
  if (dropLeadingRow) filtered = filtered.slice(1);
  if (minEpochMs != null) filtered = filtered.filter(r => r.epochMs >= minEpochMs);
  const bins = filtered;
  const failures = [];
  if (bins.length === 0) failures.push('No fresh VrApi rows captured for Oculus Browser PID.');
  else if (bins.length < minBins) failures.push(`Expected at least ${minBins} VrApi bins, observed ${bins.length}.`);
  const refreshSet = [...new Set(bins.map(b => b.refreshHz))];
  const refreshHz = refreshSet.length === 1 ? refreshSet[0] : null;
  if (bins.length > 0 && refreshSet.length !== 1) {
    failures.push(`Refresh rate shifted during capture (${refreshSet.join(', ')} Hz).`);
  }
  if (requiredHz !== null && refreshHz !== requiredHz) {
    failures.push(`Expected ${requiredHz} Hz refresh, observed ${refreshHz ?? 'none'} Hz.`);
  } else if (requiredHz === null && refreshHz !== null && (refreshHz < 60 || refreshHz > 120)) {
    failures.push(`Observed refresh rate ${refreshHz} Hz is outside 60..120 Hz.`);
  }
  const mean = arr => (arr.length ? Number((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2)) : null);
  const appGpuSamples = bins.map(b => b.appGpuMs).filter(Number.isFinite);
  const gpuPctSamples = bins.map(b => b.gpuPct).filter(Number.isFinite);
  const cpuPctSamples = bins.map(b => b.cpuPct).filter(Number.isFinite);
  const levelCounts = {};
  for (const b of bins) {
    if (b.cpuLevel !== null && b.gpuLevel !== null) {
      const k = `${b.cpuLevel}/${b.gpuLevel}`;
      levelCounts[k] = (levelCounts[k] ?? 0) + 1;
    }
  }
  return {
    status: failures.length === 0 ? 'qualified' : 'invalid',
    failures,
    binsCount: bins.length,
    refreshHz,
    meanAppFps: mean(bins.map(b => b.fps)),
    minBinFps: bins.length ? Math.min(...bins.map(b => b.fps)) : null,
    maxBinFps: bins.length ? Math.max(...bins.map(b => b.fps)) : null,
    perSecondFps: bins.map(b => b.fps),
    staleFrames: bins.reduce((a, b) => a + (b.stale ?? 0), 0),
    tears: bins.reduce((a, b) => a + (b.tear ?? 0), 0),
    meanAppGpuMs: mean(appGpuSamples),
    meanCpuPct: mean(cpuPctSamples),
    meanGpuPct: mean(gpuPctSamples),
    levelBinCounts: levelCounts,
    tempStartC: bins[0]?.tempC ?? null,
    tempEndC: bins.at(-1)?.tempC ?? null,
  };
}

export function promptMentionsExactOriginHost(promptText, originHost) {
  if (!promptText || !originHost) return false;
  const escaped = originHost.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&');
  return new RegExp(`(?<![A-Za-z0-9.:-])${escaped}(?![A-Za-z0-9.:-])`, 'u').test(promptText);
}

/**
 * Classifies a scoped permission prompt container (never full browser chrome) with deny-first safety.
 */
export function classifyOriginPrompt(promptText, originHost) {
  const normalized = String(promptText ?? '').replace(/\s+/gu, ' ').trim();
  if (!normalized || !promptMentionsExactOriginHost(normalized, originHost)) return null;
  if (/\b(?:microphone|camera|audio|location|notifications|midi|bluetooth|usb|serial|hid|clipboard)\b/iu.test(normalized)) {
    return { kind: 'denied-permission', desiredButton: 'deny' };
  }
  if (/\b(?:virtual reality|immersive|enter vr|enter xr|webxr|hand and body)\b/iu.test(normalized)) {
    return { kind: 'immersive-xr', desiredButton: 'allow' };
  }
  return null;
}

function defaultScriptInvokeHint() {
  const rel = path.relative(process.cwd(), SELF_SCRIPT_PATH);
  return rel && !rel.startsWith('..') && !path.isAbsolute(rel) ? rel : SELF_SCRIPT_PATH;
}

export function evaluateHeadlessReadiness({
  mqst, guardianPause, wakefulness, proximityState, focus,
  browserFlag, browserFlagSkipped = false, openWorkloadTabs = [], deviceSelectorFlag = '',
  scriptPath = null,
}) {
  const cli = `node ${scriptPath || defaultScriptInvokeHint()}`;
  const devFlag = deviceSelectorFlag ? ` ${deviceSelectorFlag}` : '';
  const issues = [];
  const nextCommands = [];
  const mqstComplete = Boolean(
    mqst?.disableGuardian && mqst?.disableDialogs && mqst?.disableAutosleep && mqst?.setProximityClose,
  );
  if (!mqstComplete) {
    const missing = [
      !mqst?.disableGuardian && 'disable_guardian',
      !mqst?.disableDialogs && 'disable_dialogs',
      !mqst?.disableAutosleep && 'disable_autosleep',
      !mqst?.setProximityClose && 'set_proximity_close',
    ].filter(Boolean);
    issues.push(`MQST persistent properties incomplete (missing: ${missing.join(', ')}).`);
    nextCommands.push(`METAVR_MQST_PIN=<store-pin> ${cli} prep${devFlag}`);
  }
  if (guardianPause !== '1') {
    issues.push('Per-boot debug.oculus.guardian_pause is not 1.');
    nextCommands.push(`${cli} prep${devFlag}`);
  }
  if (wakefulness && wakefulness !== 'Awake') {
    issues.push(`Headset wakefulness is ${wakefulness} (not Awake).`);
    nextCommands.push(`${cli} prep${devFlag}`);
  }
  if (proximityState && proximityState !== 'CLOSE') {
    issues.push(`Virtual proximity state is ${proximityState} (expected CLOSE).`);
    nextCommands.push(`${cli} prep${devFlag}`);
  }
  if (focus?.kind === 'guardian' || focus?.kind === 'sensor-lock') {
    issues.push(`Foreground focus is blocked by ${focus.kind} (${focus.component}).`);
  }
  if (browserFlag && browserFlag !== 'Disabled') {
    issues.push(`Oculus Browser chrome://flags#${WEBXR_USER_ACTIVATION_FLAG_ID} is "${browserFlag}" (recommended: "Disabled").`);
    nextCommands.push(`${cli} prep${devFlag}`);
  } else if (browserFlag === null && !browserFlagSkipped) {
    issues.push(`Oculus Browser chrome://flags#${WEBXR_USER_ACTIVATION_FLAG_ID} could not be verified.`);
    nextCommands.push(`${cli} prep${devFlag}`);
  }
  if (openWorkloadTabs.length > 0) {
    issues.push(`Oculus Browser has ${openWorkloadTabs.length} open tab(s) (${openWorkloadTabs.map(t => t.url || t.targetId).join(', ')}).`);
    nextCommands.push(`${cli} prep${devFlag} --clean-browser`);
  }
  const hardwareReady = mqstComplete && guardianPause === '1' && wakefulness === 'Awake' &&
    (!proximityState || proximityState === 'CLOSE') &&
    focus?.kind !== 'guardian' && focus?.kind !== 'sensor-lock';
  const flagSatisfied = browserFlag === 'Disabled' || (browserFlag === null && browserFlagSkipped);
  return {
    hardwareReady,
    browserReady: flagSatisfied && openWorkloadTabs.length === 0,
    headlessReady: hardwareReady && flagSatisfied,
    browserFlagVerified: browserFlag === 'Disabled',
    issues,
    nextCommands: [...new Set(nextCommands)],
  };
}

// ---------------------------------------------------------------------------
// ADB / metavr discovery & safe ADB server port matching
// ---------------------------------------------------------------------------

function readAdbServerVersion(port, timeoutMs = 1500) {
  return new Promise((resolve, reject) => {
    const socket = net.createConnection({ host: '127.0.0.1', port });
    let data = '';
    let settled = false;
    const finish = (fn, val) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      fn(val);
    };
    const timer = setTimeout(() => { socket.destroy(); finish(reject, new Error(`ADB server check timed out on port ${port}`)); }, timeoutMs);
    socket.once('connect', () => socket.write('000chost:version'));
    socket.on('data', chunk => {
      data += chunk.toString('ascii');
      if (data.startsWith('FAIL')) {
        socket.end();
        finish(reject, new Error(`ADB server on port ${port} returned FAIL: ${data.slice(4, 120)}`));
        return;
      }
      if (data.length >= 12 && data.startsWith('OKAY')) {
        const len = parseInt(data.slice(4, 8), 16);
        if (data.length >= 8 + len) {
          socket.end();
          finish(resolve, parseInt(data.slice(8, 8 + len), 16));
        }
      }
    });
    socket.once('end', () => finish(reject, new Error(`ADB server on port ${port} closed before returning version.`)));
    socket.once('close', () => finish(reject, new Error(`ADB server on port ${port} closed before returning version.`)));
    socket.once('error', err => finish(reject, err));
  });
}

function parseAdbServerPort() {
  const raw = process.env.ANDROID_ADB_SERVER_PORT;
  if (!raw || !String(raw).trim()) return 5037;
  const port = Number(raw);
  assert(Number.isInteger(port) && port >= 1 && port <= 65535, `ANDROID_ADB_SERVER_PORT must be 1..65535 (got: ${raw}).`);
  return port;
}

async function matchExistingAdbServerPort(adbVersionOutput, adbExecutable) {
  const clientMatch = /Android Debug Bridge version \d+\.\d+\.(\d+)/u.exec(String(adbVersionOutput ?? ''));
  const clientProto = clientMatch ? Number(clientMatch[1]) : null;
  const port = parseAdbServerPort();
  try {
    const serverProto = await readAdbServerVersion(port);
    if (clientProto !== null && serverProto !== clientProto) {
      throw new Error(
        `ADB server protocol mismatch on port ${port} (server=${serverProto}, client=${clientProto}). Refusing to kill an existing ADB server; pass --adb-path matching the running server.`,
      );
    }
    return port;
  } catch (error) {
    if (error?.code === 'ECONNREFUSED') {
      await execute(adbExecutable, ['-H', '127.0.0.1', '-P', String(port), 'start-server'], { ...DEFAULT_EXEC_OPTIONS, timeout: 15_000 });
      return port;
    }
    throw error;
  }
}

async function resolveAbsoluteExecutable(executable) {
  if (path.isAbsolute(executable)) return executable;
  const dirs = String(process.env.PATH ?? '').split(path.delimiter).filter(Boolean);
  const exts = process.platform === 'win32' ? ['', '.exe', '.cmd', '.bat'] : [''];
  for (const dir of dirs) {
    for (const ext of exts) {
      const candidate = path.join(dir, executable + ext);
      const ok = await fs.access(candidate, fs.constants.X_OK).then(() => true, () => false);
      if (ok) return candidate;
    }
  }
  return executable;
}

export function resolveWindowsQuestToolCandidates(toolName, env = process.env) {
  const exe = toolName.endsWith('.exe') ? toolName : `${toolName}.exe`;
  const localAppData = env?.LOCALAPPDATA || '';
  const programFiles = env?.ProgramFiles || env?.PROGRAMFILES || '';
  const programFilesX86 = env?.['ProgramFiles(x86)'] || '';
  const androidHome = env?.ANDROID_HOME || env?.ANDROID_SDK_ROOT || '';
  const raw = [];
  const add = (...parts) => { if (parts[0]) raw.push(path.win32.join(...parts)); };
  if (localAppData) {
    add(localAppData, 'Programs', 'Meta Quest Developer Hub', 'resources', 'bin', exe);
    add(localAppData, 'Programs', 'Meta VR Developer Hub', 'resources', 'bin', exe);
  }
  if (programFiles) {
    add(programFiles, 'Meta Quest Developer Hub', 'resources', 'bin', exe);
    add(programFiles, 'Meta VR Developer Hub', 'resources', 'bin', exe);
  }
  if (programFilesX86) {
    add(programFilesX86, 'Meta Quest Developer Hub', 'resources', 'bin', exe);
    add(programFilesX86, 'Meta VR Developer Hub', 'resources', 'bin', exe);
  }
  if (toolName === 'adb') {
    if (androidHome) add(androidHome, 'platform-tools', exe);
    if (localAppData) add(localAppData, 'Android', 'Sdk', 'platform-tools', exe);
  }
  raw.push(toolName);
  return [...new Set(raw)];
}

export async function resolveQuestTools({ adbPath = null, metavrPath = null } = {}) {
  const adbCandidates = adbPath
    ? [adbPath]
    : process.platform === 'darwin'
      ? [MACOS_META_HUB_ADB, 'adb']
      : process.platform === 'win32'
        ? resolveWindowsQuestToolCandidates('adb')
        : ['adb'];
  let adbExecutable = null;
  let adbVersionOutput = null;
  for (const file of adbCandidates) {
    try {
      adbVersionOutput = (await execute(file, ['version'], DEFAULT_EXEC_OPTIONS)).stdout;
      adbExecutable = await resolveAbsoluteExecutable(file);
      break;
    } catch (err) {
      if (err.code !== 'ENOENT') throw err;
    }
  }
  assert(adbExecutable, 'ADB not found. Install Meta Quest/VR Developer Hub or Android platform-tools, or pass --adb-path.');

  const adbDir = path.isAbsolute(adbExecutable) ? path.dirname(adbExecutable) : null;
  const metavrEnv = adbDir
    ? { ...process.env, PATH: `${adbDir}${path.delimiter}${process.env.PATH ?? ''}` }
    : { ...process.env };
  const metavrCandidates = metavrPath
    ? [metavrPath]
    : process.platform === 'darwin'
      ? [MACOS_META_HUB_METAVR, 'metavr']
      : process.platform === 'win32'
        ? resolveWindowsQuestToolCandidates('metavr')
        : ['metavr'];
  let metavrExecutable = null;
  let metavrVersion = null;
  for (const file of metavrCandidates) {
    try {
      const { stdout } = await execute(file, ['--version'], { ...DEFAULT_EXEC_OPTIONS, env: metavrEnv });
      metavrExecutable = await resolveAbsoluteExecutable(file);
      metavrVersion = stdout.trim().split(/\r?\n/u)[0] || null;
      break;
    } catch (err) {
      if (err.code !== 'ENOENT' && metavrPath) throw err;
    }
  }
  return {
    adbExecutable,
    adbVersionOutput,
    adbVersion: adbVersionOutput?.split(/\r?\n/u)[0]?.trim() ?? null,
    metavrExecutable,
    metavrVersion,
    metavrEnv,
  };
}

function runAdbShellScriptViaStdin(executable, serverArgs, serial, scriptText, { timeout = 15_000 } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(executable, [...serverArgs, '-s', serial, 'shell', '-T', 'sh'], {
      windowsHide: true,
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    let settled = false;
    const finish = (fn, val) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      fn(val);
    };
    const timer = setTimeout(() => {
      child.kill('SIGTERM');
      finish(reject, new Error(`adb shell stdin command timed out (${timeout}ms)`));
    }, timeout);
    child.stdout.on('data', c => { if (stdout.length < 1_000_000) stdout += c.toString('utf8'); });
    child.stderr.on('data', c => { if (stderr.length < 256_000) stderr += c.toString('utf8'); });
    child.once('error', err => finish(reject, err));
    child.once('close', code => {
      if (code === 0) finish(resolve, stdout.trim());
      else finish(reject, new Error(stderr.trim() || stdout.trim() || `adb shell exited with code ${code}`));
    });
    child.stdin.end(`${scriptText}\n`);
  });
}

async function listDevices(opts = {}) {
  const tools = await resolveQuestTools(opts);
  const port = await matchExistingAdbServerPort(tools.adbVersionOutput, tools.adbExecutable);
  const serverArgs = ['-H', '127.0.0.1', '-P', String(port)];
  const listing = (await execute(tools.adbExecutable, [...serverArgs, 'devices', '-l'], DEFAULT_EXEC_OPTIONS)).stdout.trim();
  const devices = parseAdbDevicesList(listing);
  return { tools, port, serverArgs, listing, devices, quests: devices.filter(d => d.quest) };
}

async function selectDevice(selector = null, opts = {}) {
  const inv = await listDevices(opts);
  const serial = selectQuestSerial(inv.listing, selector);
  const entry = inv.devices.find(d => d.id === serial) ?? null;
  const call = async (execOpts, ...args) =>
    (await execute(inv.tools.adbExecutable, [...inv.serverArgs, '-s', serial, ...args], { ...DEFAULT_EXEC_OPTIONS, ...execOpts })).stdout.trim();

  const metavr = async (args, { timeout = 30_000 } = {}) => {
    assert(inv.tools.metavrExecutable, 'Meta VR CLI (`metavr`) is required for this command. Install Meta VR Developer Hub or `metavr`.');
    const { stdout, stderr } = await execute(
      inv.tools.metavrExecutable,
      ['-d', serial, ...args],
      { ...DEFAULT_EXEC_OPTIONS, env: inv.tools.metavrEnv, timeout, maxBuffer: 16 * 1024 * 1024 },
    );
    return { stdout: stdout.trim(), stderr: stderr.trim() };
  };
  const metavrJson = async (args, metavrOpts = {}) => {
    const finalArgs = [...args];
    if (!finalArgs.includes('--color')) finalArgs.push('--color', 'never');
    if (!finalArgs.includes('--json')) finalArgs.push('--json');
    const { stdout } = await metavr(finalArgs, metavrOpts);
    const lineMatch = /^[\[{]/mu.exec(stdout);
    const idx = lineMatch ? lineMatch.index : stdout.search(/[\[{]/u);
    assert(idx >= 0, `metavr did not return JSON: ${stdout.slice(0, 240)}`);
    return JSON.parse(stdout.slice(idx));
  };
  return {
    serial,
    model: entry?.model ?? null,
    normalizedModel: entry?.normalizedModel ?? null,
    transport: entry?.transport ?? 'unknown',
    executable: inv.tools.adbExecutable,
    metavrExecutable: inv.tools.metavrExecutable,
    metavrVersion: inv.tools.metavrVersion,
    serverArgs: inv.serverArgs,
    inventory: inv,
    adb: (...args) => call({}, ...args),
    adbWithTimeout: (timeout, ...args) => call({ timeout }, ...args),
    adbShellStdin: (scriptText, execOpts) => runAdbShellScriptViaStdin(inv.tools.adbExecutable, inv.serverArgs, serial, scriptText, execOpts),
    metavr,
    metavrJson,
  };
}

// ---------------------------------------------------------------------------
// Minimal RFC 6455 WebSocket client over node:http (works on Node 20, 22, 24)
// ---------------------------------------------------------------------------

function buildMaskedClientFrame(opcode, payloadBuf) {
  const len = payloadBuf.length;
  const mask = crypto.randomBytes(4);
  let header;
  if (len < 126) {
    header = Buffer.alloc(6);
    header[0] = 0x80 | (opcode & 0x0f);
    header[1] = 0x80 | len;
    mask.copy(header, 2);
  } else if (len < 65536) {
    header = Buffer.alloc(8);
    header[0] = 0x80 | (opcode & 0x0f);
    header[1] = 0x80 | 126;
    header.writeUInt16BE(len, 2);
    mask.copy(header, 4);
  } else {
    header = Buffer.alloc(14);
    header[0] = 0x80 | (opcode & 0x0f);
    header[1] = 0x80 | 127;
    header.writeBigUInt64BE(BigInt(len), 2);
    mask.copy(header, 10);
  }
  const masked = Buffer.allocUnsafe(len);
  for (let i = 0; i < len; i++) masked[i] = payloadBuf[i] ^ mask[i & 3];
  return Buffer.concat([header, masked]);
}

export function connectLocalWebSocket(wsUrl, { timeoutMs = 10_000, signal = null } = {}) {
  const url = new URL(wsUrl);
  assert(url.protocol === 'ws:', `Local CDP client only supports ws:// URLs (got ${url.protocol}).`);
  const key = crypto.randomBytes(16).toString('base64');
  const expectedAccept = crypto.createHash('sha1').update(key + WS_GUID).digest('base64');

  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason ?? new Error('Aborted'));
    let settled = false;
    let socket = null;
    let closed = false;
    let buffer = Buffer.alloc(0);
    let fragOpcode = null;
    let fragChunks = [];
    const messageListeners = new Set();
    const closeListeners = new Set();

    const req = http.request({
      hostname: url.hostname,
      port: Number(url.port || 80),
      path: `${url.pathname}${url.search}`,
      method: 'GET',
      headers: {
        Connection: 'Upgrade',
        Upgrade: 'websocket',
        'Sec-WebSocket-Version': '13',
        'Sec-WebSocket-Key': key,
      },
    });

    const failConnect = (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(connectTimer);
      signal?.removeEventListener('abort', onAbortBeforeOpen);
      req.destroy();
      reject(err);
    };
    const onAbortBeforeOpen = () => failConnect(signal?.reason ?? new Error('Aborted'));
    signal?.addEventListener('abort', onAbortBeforeOpen, { once: true });
    const connectTimer = setTimeout(() => failConnect(new Error(`CDP WebSocket open timed out (${timeoutMs}ms)`)), timeoutMs);

    const notifyClose = () => {
      if (closed) return;
      closed = true;
      for (const fn of closeListeners) { try { fn(); } catch {} }
      closeListeners.clear();
      messageListeners.clear();
    };

    const sendFrame = (opcode, payload) => {
      if (closed || !socket || socket.destroyed || !socket.writable) throw new Error('WebSocket is not open.');
      const buf = Buffer.isBuffer(payload) ? payload : Buffer.from(String(payload), 'utf8');
      socket.write(buildMaskedClientFrame(opcode, buf));
    };

    const closeWs = () => {
      if (closed) return;
      try { if (socket && socket.writable) socket.write(buildMaskedClientFrame(0x8, Buffer.alloc(0))); } catch {}
      try { socket?.end(); } catch {}
      notifyClose();
    };

    const pumpFrames = () => {
      while (buffer.length >= 2) {
        const b0 = buffer[0];
        const b1 = buffer[1];
        const fin = Boolean(b0 & 0x80);
        const opcode = b0 & 0x0f;
        const masked = Boolean(b1 & 0x80);
        let payloadLen = b1 & 0x7f;
        let offset = 2;
        if (payloadLen === 126) {
          if (buffer.length < 4) return;
          payloadLen = buffer.readUInt16BE(2);
          offset = 4;
        } else if (payloadLen === 127) {
          if (buffer.length < 10) return;
          const bigLen = buffer.readBigUInt64BE(2);
          assert(bigLen <= BigInt(Number.MAX_SAFE_INTEGER), 'WebSocket frame length overflow.');
          payloadLen = Number(bigLen);
          offset = 10;
        }
        const maskOffset = offset;
        if (masked) offset += 4;
        if (buffer.length < offset + payloadLen) return;
        const maskKey = masked ? Buffer.from(buffer.subarray(maskOffset, maskOffset + 4)) : null;
        const payload = Buffer.from(buffer.subarray(offset, offset + payloadLen));
        buffer = buffer.subarray(offset + payloadLen);
        if (maskKey) {
          for (let i = 0; i < payload.length; i++) payload[i] ^= maskKey[i & 3];
        }
        if (opcode === 0x8) {
          closeWs();
          return;
        }
        if (opcode === 0x9) {
          try { sendFrame(0xA, payload); } catch {}
          continue;
        }
        if (opcode === 0xA) continue;
        if (opcode !== 0x0) {
          fragOpcode = opcode;
          fragChunks = [payload];
        } else if (fragOpcode !== null) {
          fragChunks.push(payload);
        }
        if (fin && fragOpcode !== null) {
          const full = fragChunks.length === 1 ? fragChunks[0] : Buffer.concat(fragChunks);
          const doneOpcode = fragOpcode;
          fragOpcode = null;
          fragChunks = [];
          if (doneOpcode === 0x1) {
            const text = full.toString('utf8');
            for (const fn of messageListeners) { try { fn(text); } catch {} }
          }
        }
      }
    };

    req.once('response', res => {
      res.resume();
      failConnect(new Error(`CDP WebSocket upgrade rejected with HTTP ${res.statusCode}`));
    });
    req.once('error', err => failConnect(err));
    req.once('upgrade', (res, sock, head) => {
      const accept = res.headers['sec-websocket-accept'];
      if (accept !== expectedAccept) {
        sock.destroy();
        failConnect(new Error('CDP WebSocket Sec-WebSocket-Accept mismatch.'));
        return;
      }
      settled = true;
      clearTimeout(connectTimer);
      signal?.removeEventListener('abort', onAbortBeforeOpen);
      socket = sock;
      socket.setNoDelay(true);
      socket.on('data', chunk => {
        buffer = buffer.length ? Buffer.concat([buffer, chunk]) : chunk;
        try { pumpFrames(); } catch { closeWs(); }
      });
      socket.once('close', notifyClose);
      socket.once('end', notifyClose);
      socket.once('error', notifyClose);

      const client = {
        get isOpen() { return !closed && Boolean(socket && !socket.destroyed && socket.writable); },
        sendText: (text) => sendFrame(0x1, text),
        onMessage: (fn) => { messageListeners.add(fn); return () => messageListeners.delete(fn); },
        onClose: (fn) => { closeListeners.add(fn); return () => closeListeners.delete(fn); },
        close: closeWs,
      };
      resolve(client);
      if (head && head.length) {
        buffer = Buffer.from(head);
        try { pumpFrames(); } catch { closeWs(); }
      }
    });
    req.end();
  });
}

// ---------------------------------------------------------------------------
// Zero-dependency Browser CDP client
// ---------------------------------------------------------------------------

async function waitForCdpReady(cdpUrl, signal = null, timeoutMs = 15_000) {
  const base = cdpUrl.replace(/\/+$/u, '');
  const deadline = performance.now() + timeoutMs;
  while (performance.now() < deadline) {
    signal?.throwIfAborted();
    try {
      const resp = await fetch(`${base}/json/version`, {
        signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(1_500)]) : AbortSignal.timeout(1_500),
      });
      if (resp.ok) return await resp.json();
    } catch {}
    await sleep(300, signal);
  }
  throw new Error(`Oculus Browser DevTools at ${base} did not answer /json/version within ${timeoutMs}ms.`);
}

async function withCdpForward(device, { cdpUrl = null, signal = null } = {}, fn) {
  let port = null;
  let activeUrl = cdpUrl;
  try {
    if (!activeUrl) {
      signal?.throwIfAborted();
      const portText = await device.adb('forward', 'tcp:0', 'localabstract:chrome_devtools_remote');
      assert(/^\d+$/u.test(portText), `Failed to allocate ADB CDP forward: ${portText}`);
      port = portText;
      activeUrl = `http://127.0.0.1:${port}`;
    }
    return await fn(activeUrl);
  } finally {
    if (port) await device.adb('forward', '--remove', `tcp:${port}`).catch(() => {});
  }
}

async function openCdpClient(cdpUrl, { timeoutMs = 10_000, signal = null } = {}) {
  const version = await waitForCdpReady(cdpUrl, signal, timeoutMs);
  assert(typeof version?.webSocketDebuggerUrl === 'string', 'Missing browser webSocketDebuggerUrl.');
  const wsUrl = normalizeCdpWebSocketUrl(version.webSocketDebuggerUrl, cdpUrl);
  const ws = await connectLocalWebSocket(wsUrl, { timeoutMs, signal });

  let nextId = 1;
  const pending = new Map();
  const eventListeners = new Set();
  const abortAll = () => {
    for (const entry of pending.values()) { clearTimeout(entry.timer); entry.reject(signal?.reason ?? new Error('Aborted')); }
    pending.clear();
    ws.close();
  };
  signal?.addEventListener('abort', abortAll, { once: true });

  ws.onMessage(rawText => {
    try {
      const msg = JSON.parse(rawText);
      if (msg.id && pending.has(msg.id)) {
        const entry = pending.get(msg.id);
        pending.delete(msg.id);
        clearTimeout(entry.timer);
        if (msg.error) entry.reject(new Error(msg.error.message || 'CDP command failed'));
        else entry.resolve(msg.result);
      } else if (msg.method) {
        for (const fn of eventListeners) fn(msg);
      }
    } catch {}
  });
  ws.onClose(() => {
    signal?.removeEventListener('abort', abortAll);
    for (const entry of pending.values()) { clearTimeout(entry.timer); entry.reject(new Error('CDP WebSocket closed before reply.')); }
    pending.clear();
  });

  const send = (method, params = {}, sessionId = undefined, cmdTimeoutMs = timeoutMs) => new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason ?? new Error(`CDP ${method} aborted.`));
    if (!ws.isOpen) return reject(new Error(`CDP WebSocket is not open for ${method}.`));
    const id = nextId++;
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(`CDP ${method} timed out (${cmdTimeoutMs}ms)`)); }, cmdTimeoutMs);
    pending.set(id, { resolve, reject, timer });
    try {
      ws.sendText(JSON.stringify(sessionId ? { id, method, params, sessionId } : { id, method, params }));
    } catch (err) {
      pending.delete(id);
      clearTimeout(timer);
      reject(err);
    }
  });
  const onEvent = (fn) => { eventListeners.add(fn); return () => eventListeners.delete(fn); };
  const close = () => { signal?.removeEventListener('abort', abortAll); eventListeners.clear(); ws.close(); };
  return { version, send, onEvent, close };
}

async function listTargets(cdpUrl, { signal = null } = {}) {
  const client = await openCdpClient(cdpUrl, { timeoutMs: 6_000, signal });
  try {
    const { targetInfos } = await client.send('Target.getTargets');
    return (targetInfos ?? []).map(t => ({ targetId: t.targetId, type: t.type, title: t.title ?? '', url: t.url ?? '' }));
  } finally {
    client.close();
  }
}

async function closeTarget(cdpUrl, targetId) {
  if (!cdpUrl || !targetId) return false;
  const client = await openCdpClient(cdpUrl, { timeoutMs: 5_000 }).catch(() => null);
  if (!client) return false;
  try {
    const res = await client.send('Target.closeTarget', { targetId });
    return res?.success !== false;
  } catch { return false; } finally { client.close(); }
}

async function evalInSession(client, sessionId, expression, { awaitPromise = false, timeoutMs = 10_000 } = {}) {
  const res = await client.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise }, sessionId, timeoutMs);
  if (res?.exceptionDetails) {
    throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text || 'Runtime.evaluate exception');
  }
  return res?.result?.value;
}

async function readBrowserFlag(cdpUrl, flagId = WEBXR_USER_ACTIVATION_FLAG_ID, signal = null) {
  const client = await openCdpClient(cdpUrl, { timeoutMs: 10_000, signal });
  let targetId = null;
  try {
    ({ targetId } = await client.send('Target.createTarget', { url: 'chrome://flags' }));
    const { sessionId } = await client.send('Target.attachToTarget', { targetId, flatten: true });
    const deadline = performance.now() + 8_000;
    while (performance.now() < deadline) {
      signal?.throwIfAborted();
      const val = await evalInSession(client, sessionId, `(() => {
        const walk = (r, o = []) => { if (!r) return o; if (r.nodeType === 1) o.push(r); if (r.shadowRoot) walk(r.shadowRoot, o); for (const c of r.children || []) walk(c, o); return o; };
        const exp = walk(document.documentElement).find(el => el.tagName === 'FLAGS-EXPERIMENT' && el.id === ${JSON.stringify(flagId)});
        const sel = exp?.shadowRoot?.querySelector('select');
        return sel ? { id: exp.id, value: sel.value } : null;
      })()`).catch(() => null);
      if (val) return val;
      await sleep(250, signal);
    }
    return { id: flagId, value: null };
  } finally {
    if (targetId) await client.send('Target.closeTarget', { targetId }).catch(() => {});
    client.close();
  }
}

async function setBrowserFlag(device, cdpUrl, { flagId = WEBXR_USER_ACTIVATION_FLAG_ID, value = 'Disabled', signal = null } = {}) {
  const pidBefore = (await device.adb('shell', 'pidof', OCULUS_BROWSER_PACKAGE).catch(() => '')).trim();
  const client = await openCdpClient(cdpUrl, { timeoutMs: 15_000, signal });
  let targetId = null;
  let before = null;
  let relaunchClicked = false;
  try {
    ({ targetId } = await client.send('Target.createTarget', { url: 'chrome://flags' }));
    const { sessionId } = await client.send('Target.attachToTarget', { targetId, flatten: true });
    const deadline = performance.now() + 8_000;
    let current = null;
    while (performance.now() < deadline && !current) {
      current = await evalInSession(client, sessionId, `(() => {
        const walk = (r, o = []) => { if (!r) return o; if (r.nodeType === 1) o.push(r); if (r.shadowRoot) walk(r.shadowRoot, o); for (const c of r.children || []) walk(c, o); return o; };
        const exp = walk(document.documentElement).find(el => el.tagName === 'FLAGS-EXPERIMENT' && el.id === ${JSON.stringify(flagId)});
        const sel = exp?.shadowRoot?.querySelector('select');
        return sel ? { value: sel.value } : null;
      })()`).catch(() => null);
      if (!current) await sleep(250, signal);
    }
    assert(current, `Oculus Browser chrome://flags#${flagId} not found.`);
    before = current.value;
    if (before === value) {
      return { flagId, changed: false, before, after: value, relaunchClicked: false, restarted: false, pidBefore: pidBefore || null, pidAfter: pidBefore || null, persisted: true };
    }
    const mutated = await evalInSession(client, sessionId, `(() => {
      const walk = (r, o = []) => { if (!r) return o; if (r.nodeType === 1) o.push(r); if (r.shadowRoot) walk(r.shadowRoot, o); for (const c of r.children || []) walk(c, o); return o; };
      const all = walk(document.documentElement);
      const exp = all.find(el => el.tagName === 'FLAGS-EXPERIMENT' && el.id === ${JSON.stringify(flagId)});
      const sel = exp?.shadowRoot?.querySelector('select');
      if (!sel) return { ok: false, reason: 'select missing' };
      const idx = [...sel.options].findIndex(o => o.value === ${JSON.stringify(value)} || o.text === ${JSON.stringify(value)});
      if (idx < 0) return { ok: false, reason: 'option not found' };
      sel.selectedIndex = idx;
      sel.value = sel.options[idx].value;
      sel.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
      return { ok: true };
    })()`);
    assert(mutated?.ok, `Failed to update chrome://flags#${flagId}: ${JSON.stringify(mutated)}`);
    // Allow Chromium WebUI IPC to flush flag to Local State before Relaunch.
    await sleep(1_200, signal);
    const clickRes = await evalInSession(client, sessionId, `(() => {
      const walk = (r, o = []) => { if (!r) return o; if (r.nodeType === 1) o.push(r); if (r.shadowRoot) walk(r.shadowRoot, o); for (const c of r.children || []) walk(c, o); return o; };
      const btn = walk(document.documentElement).find(el => el.id === 'experiment-restart-button');
      if (!btn) return { clicked: false };
      btn.click();
      return { clicked: true };
    })()`).catch(() => ({ clicked: true }));
    relaunchClicked = Boolean(clickRes?.clicked);
    if (relaunchClicked) targetId = null;
  } finally {
    if (targetId) await client.send('Target.closeTarget', { targetId }).catch(() => {});
    client.close();
  }

  let pidAfter = pidBefore;
  let restarted = false;
  const pidDeadline = performance.now() + 10_000;
  while (performance.now() < pidDeadline) {
    await sleep(400, signal);
    const cur = (await device.adb('shell', 'pidof', OCULUS_BROWSER_PACKAGE).catch(() => '')).trim();
    if (cur && pidBefore && cur !== pidBefore) { pidAfter = cur; restarted = true; break; }
  }
  if (!restarted) {
    await device.adb('shell', 'am', 'start', '-a', 'android.intent.action.MAIN', '-c', 'android.intent.category.LAUNCHER', '-p', OCULUS_BROWSER_PACKAGE);
  }
  await waitForCdpReady(cdpUrl, signal, 15_000);
  pidAfter = (await device.adb('shell', 'pidof', OCULUS_BROWSER_PACKAGE).catch(() => pidAfter)).trim();
  restarted = Boolean(pidAfter && pidBefore && pidAfter !== pidBefore);
  const verified = await readBrowserFlag(cdpUrl, flagId, signal);
  return { flagId, changed: true, before, after: verified.value, relaunchClicked, restarted, pidBefore: pidBefore || null, pidAfter: pidAfter || null, persisted: restarted && verified.value === value };
}

async function ensurePrivateLanCertTrusted(cdpUrl, origin, signal = null) {
  assert(isPrivateLanHttpsOrigin(origin), `Refusing to accept SSL interstitial for non-private-LAN origin: ${origin}`);
  const targetOrigin = new URL(origin).origin;
  const client = await openCdpClient(cdpUrl, { timeoutMs: 12_000, signal });
  let targetId = null;
  try {
    ({ targetId } = await client.send('Target.createTarget', { url: 'about:blank' }));
    const { sessionId } = await client.send('Target.attachToTarget', { targetId, flatten: true });
    const nav = await client.send('Page.navigate', { url: `${targetOrigin}/` }, sessionId);
    if (nav?.errorText && !/ERR_CERT_|ERR_SSL_/iu.test(nav.errorText)) {
      return { origin: targetOrigin, status: 'unreachable', error: nav.errorText };
    }
    let outcome = { status: 'unknown' };
    const deadline = performance.now() + 8_000;
    while (performance.now() < deadline) {
      await sleep(400, signal);
      // Verify the actual failing URL from CDP TargetInfo because SSL interstitials report location.href='chrome-error://chromewebdata/'.
      const info = await client.send('Target.getTargetInfo', { targetId }).catch(() => null);
      const actualUrl = info?.targetInfo?.url ?? '';
      const probe = await evalInSession(client, sessionId, `(() => {
        const href = location.href, title = document.title, org = location.origin;
        const hasCtrl = typeof window.certificateErrorPageController?.proceed === 'function';
        const proceed = document.querySelector('#proceed-link');
        const isInterstitial = hasCtrl || Boolean(proceed) || /privacy error/i.test(title);
        const isErrorPage = href.startsWith('chrome-error://') || Boolean(document.querySelector('.error-code, #main-frame-error'));
        return { href, title, org, hasCtrl, hasProceed: Boolean(proceed), isInterstitial, isErrorPage };
      })()`).catch(() => null);
      if (!probe) { outcome = { status: 'unknown' }; continue; }
      if (probe.isInterstitial) {
        if (!URL.canParse(actualUrl) || new URL(actualUrl).origin !== targetOrigin || !isPrivateLanHttpsOrigin(actualUrl)) {
          return { origin: targetOrigin, status: 'blocked', reason: 'origin-mismatch', actualUrl };
        }
        outcome = await evalInSession(client, sessionId, `(() => {
          if (typeof window.certificateErrorPageController?.proceed === 'function') {
            window.certificateErrorPageController.proceed();
            return { status: 'proceeded', method: 'certificateErrorPageController.proceed' };
          }
          const details = document.querySelector('#details-button');
          const proceed = document.querySelector('#proceed-link');
          if (details && proceed && proceed.offsetParent === null) details.click();
          if (proceed) { proceed.click(); return { status: 'proceeded', method: 'proceed-link.click' }; }
          return { status: 'blocked', reason: 'no-proceed-control' };
        })()`).catch(err => ({ status: 'blocked', reason: String(err?.message ?? err) }));
        break;
      }
      if (probe.href === 'about:blank') { outcome = { status: 'pending' }; continue; }
      if (probe.isErrorPage) { outcome = { status: 'unreachable', error: probe.title || 'chrome-error', actualUrl }; break; }
      if (probe.org !== targetOrigin) { outcome = { status: 'redirected', href: probe.href }; break; }
      outcome = { status: 'already-trusted', href: probe.href, title: probe.title };
      break;
    }
    if (outcome.status === 'proceeded') {
      await sleep(1_500, signal);
      const verify = await evalInSession(client, sessionId, `(() => ({
        stillBlocked: Boolean(document.querySelector('#proceed-link') || typeof window.certificateErrorPageController?.proceed === 'function'),
        href: location.href,
        org: location.origin,
      }))()`).catch(err => ({ evalError: String(err?.message ?? err) }));
      if (verify.evalError || verify.stillBlocked || verify.href?.startsWith('chrome-error://')) {
        return { origin: targetOrigin, status: 'still-blocked', method: outcome.method, verify };
      }
      return { origin: targetOrigin, status: 'trusted', method: outcome.method };
    }
    return { origin: targetOrigin, ...outcome };
  } finally {
    if (targetId) await client.send('Target.closeTarget', { targetId }).catch(() => {});
    client.close();
  }
}

async function handleOriginNavPrompts(cdpUrl, originHost, { acceptPrompts = true, signal = null } = {}) {
  const handled = [];
  const targets = await listTargets(cdpUrl, { signal }).catch(() => []);
  const navs = targets.filter(t => t.url === CHROME_NAV_URL);
  if (!navs.length) return handled;
  const client = await openCdpClient(cdpUrl, { timeoutMs: 6_000, signal }).catch(() => null);
  if (!client) return handled;
  try {
    for (const nav of navs) {
      const { sessionId } = await client.send('Target.attachToTarget', { targetId: nav.targetId, flatten: true }).catch(() => ({}));
      if (!sessionId) continue;
      // Scope strictly to the permission dialog container rather than document.body (which includes address bar & tab titles).
      const res = await evalInSession(client, sessionId, `(() => {
        const host = ${JSON.stringify(originHost)};
        const esc = host.replace(/[.*+?^\${}()|[\\]\\\\]/g, '\\\\$&');
        const hostRe = new RegExp('(?<![A-Za-z0-9.:-])' + esc + '(?![A-Za-z0-9.:-])');
        const isVisible = el => Boolean(el && !el.disabled && el.offsetParent !== null);
        const allowRe = /^Allow$/i;
        const denyRe = /^Don['’]t allow$/i;
        const findPromptContainer = () => {
          const dialogs = [...document.querySelectorAll('[role="dialog"], [role="alertdialog"], dialog[open]')].filter(el => el.offsetParent !== null);
          for (const d of dialogs) {
            const btns = [...d.querySelectorAll('button')].filter(isVisible);
            if (btns.some(b => allowRe.test((b.innerText || '').trim()) || denyRe.test((b.innerText || '').trim()))) return d;
          }
          const actionBtns = [...document.querySelectorAll('button')].filter(b => isVisible(b) && (allowRe.test((b.innerText || '').trim()) || denyRe.test((b.innerText || '').trim())));
          for (const b of actionBtns) {
            let cur = b.parentElement;
            for (let depth = 0; cur && cur !== document.body && depth < 6; depth++, cur = cur.parentElement) {
              if (cur.querySelector('input[type="url"], input[type="search"], [role="tablist"]')) break;
              const txt = (cur.innerText || '').replace(/\\s+/g, ' ').trim();
              if (txt.length <= 600 && hostRe.test(txt)) return cur;
            }
          }
          return null;
        };
        const box = findPromptContainer();
        if (!box) return null;
        const text = (box.innerText || '').replace(/\\s+/g, ' ').trim();
        if (!hostRe.test(text)) return null;
        const isDeniedPerm = /\\b(?:microphone|camera|audio|location|notifications|midi|bluetooth|usb|serial|hid|clipboard)\\b/i.test(text);
        const isXrPerm = !isDeniedPerm && /\\b(?:virtual reality|immersive|enter vr|enter xr|webxr|hand and body)\\b/i.test(text);
        if (!isDeniedPerm && !isXrPerm) return null;
        const kind = isDeniedPerm ? 'denied-permission' : 'immersive-xr';
        const labelRe = isXrPerm ? allowRe : denyRe;
        const matches = [...box.querySelectorAll('button')].filter(b => isVisible(b) && labelRe.test((b.innerText || '').trim()));
        if (matches.length !== 1) return { kind, action: 'observed', promptText: text.slice(0, 200) };
        if (${JSON.stringify(acceptPrompts)}) {
          matches[0].click();
          return { kind, action: 'clicked', buttonLabel: (matches[0].innerText || '').trim(), promptText: text.slice(0, 200) };
        }
        return { kind, action: 'observed', promptText: text.slice(0, 200) };
      })()`).catch(() => null);
      if (res) handled.push({ targetId: nav.targetId, ...res });
    }
  } finally {
    client.close();
  }
  return handled;
}

// ---------------------------------------------------------------------------
// Screenshot capture (`metacam` / `screencap` / `both`)
// ---------------------------------------------------------------------------

async function captureScreenshot(device, targetPath, { method = 'metacam', width = 1024, height = 1024, fallbackToScreencap = true } = {}) {
  const resolved = path.resolve(targetPath);
  await fs.mkdir(path.dirname(resolved), { recursive: true });
  const screencap = async (dest) => {
    const pngDest = `${dest.replace(/\.(?:png|jpe?g|webp)$/iu, '')}.png`;
    const { stdout } = await execute(
      device.executable,
      [...device.serverArgs, '-s', device.serial, 'exec-out', 'screencap', '-p'],
      { encoding: 'buffer', maxBuffer: 25 * 1024 * 1024, timeout: 15_000, windowsHide: true },
    );
    assert(
      Buffer.isBuffer(stdout) && stdout.length >= 8 && detectImageExtensionFromBuffer(stdout) === '.png',
      `adb screencap did not return valid PNG data (${stdout?.length ?? 0} bytes).`,
    );
    await fs.writeFile(pngDest, stdout);
    return { path: pngDest, method: 'screencap', format: 'png', bytes: stdout.length };
  };
  if (method === 'screencap') return await screencap(resolved);
  if (method === 'metacam') {
    if (!device.metavrExecutable) {
      if (fallbackToScreencap) return await screencap(resolved);
      throw new Error('metacam screenshot requires `metavr` CLI.');
    }
    const tmp = `${resolved}.metacam.tmp`;
    try {
      await device.metavr(['capture', 'screenshot', '--method', 'metacam', '--width', String(width), '--height', String(height), '-o', tmp, '--json'], { timeout: 25_000 });
      const bytes = await fs.readFile(tmp);
      const ext = detectImageExtensionFromBuffer(bytes);
      const finalPath = resolved.replace(/\.(?:png|jpe?g|webp)$/iu, '') + ext;
      await fs.rename(tmp, finalPath);
      return { path: finalPath, method: 'metacam', format: ext.slice(1), bytes: bytes.length };
    } catch (err) {
      await fs.rm(tmp, { force: true }).catch(() => {});
      if (fallbackToScreencap) return { ...(await screencap(resolved)), fallbackReason: String(err?.message ?? err) };
      throw err;
    }
  }
  if (method === 'both') {
    const stem = resolved.replace(/\.(?:png|jpe?g|webp)$/iu, '');
    // Capture SurfaceFlinger screencap BEFORE metacam so metacam teardown never blanks screencap.
    const sc = await screencap(`${stem}-stereo.png`);
    const mc = device.metavrExecutable
      ? await captureScreenshot(device, `${stem}-metacam.jpg`, { method: 'metacam', width, height, fallbackToScreencap: false })
        .catch(err => ({ path: null, method: 'metacam', error: String(err?.message ?? err) }))
      : { path: null, method: 'metacam', error: 'metavr CLI not found' };
    return { method: 'both', metacam: mc, screencap: sc, path: mc.path ?? sc.path };
  }
  throw new Error(`Unsupported screenshot method "${method}". Choose metacam, screencap, or both.`);
}

// ---------------------------------------------------------------------------
// Subcommands
// ---------------------------------------------------------------------------

async function cmdStatus(flags, signal = null) {
  const inv = await listDevices({ adbPath: flags['adb-path'], metavrPath: flags['metavr-path'] });
  const base = {
    status: 'ok',
    tools: { adb: inv.tools.adbExecutable, adbVersion: inv.tools.adbVersion, metavr: inv.tools.metavrExecutable, metavrVersion: inv.tools.metavrVersion, adbServerPort: inv.port },
    connectedQuests: inv.quests,
    selected: null,
    readiness: null,
  };
  if (inv.quests.length === 0) {
    const unauth = inv.devices.filter(d => d.state === 'unauthorized');
    const offline = inv.devices.filter(d => d.state === 'offline');
    if (unauth.length > 0) {
      base.status = 'unauthorized';
      base.pendingDevices = unauth;
      base.readiness = { hardwareReady: false, browserReady: false, headlessReady: false, issues: [`${unauth.length} ADB device(s) unauthorized (${unauth.map(d => d.id).join(', ')}).`], nextCommands: ['Accept "Allow USB debugging?" inside the headset, then re-run status.'] };
      return base;
    }
    if (offline.length > 0) {
      base.status = 'offline';
      base.pendingDevices = offline;
      base.readiness = { hardwareReady: false, browserReady: false, headlessReady: false, issues: [`${offline.length} ADB device(s) offline (${offline.map(d => d.id).join(', ')}).`], nextCommands: ['Reconnect USB-C and check `adb devices -l`.'] };
      return base;
    }
    base.status = 'no-device';
    base.readiness = { hardwareReady: false, browserReady: false, headlessReady: false, issues: ['No authorized Quest headset detected via ADB.'], nextCommands: ['Connect a Quest 2/3/3S via USB-C and accept accessory + USB debugging prompts.'] };
    return base;
  }
  let device;
  try {
    device = await selectDevice(flags.device ?? flags['adb-device'], { adbPath: flags['adb-path'], metavrPath: flags['metavr-path'] });
  } catch (err) {
    base.status = 'selection-required';
    base.error = String(err?.message ?? err);
    return base;
  }
  const SEP = '__GC_QUEST__';
  const batchCmd = [
    `echo "${SEP}model"`, 'getprop ro.product.model',
    `echo "${SEP}device"`, 'getprop ro.product.device',
    `echo "${SEP}release"`, 'getprop ro.build.version.release',
    `echo "${SEP}guardian"`, 'getprop debug.oculus.guardian_pause',
    `echo "${SEP}pid"`, `pidof ${OCULUS_BROWSER_PACKAGE}`,
    `echo "${SEP}rc"`, 'content call --uri content://com.oculus.rc --method GET_PROPERTY',
    `echo "${SEP}power"`, 'dumpsys power | grep -E "mWakefulness=|mStayOn="',
    `echo "${SEP}prox"`, 'dumpsys oculus.internal.power.IVrPowerManager/default | grep -E "Virtual proximity state:|State: HEADSET_|isAutosleepDisabled:"',
    `echo "${SEP}battery"`, 'dumpsys battery',
    `echo "${SEP}window"`, DUMPSYS_WINDOW_FOCUS_CMD,
    `echo "${SEP}browserVer"`, `dumpsys package ${OCULUS_BROWSER_PACKAGE} | grep -m1 "versionName="`,
    'true',
  ].join('; ');
  const [batchRaw, forwardListRaw] = await Promise.all([
    device.adb('shell', batchCmd).catch(() => ''),
    device.adb('forward', '--list').catch(() => ''),
  ]);
  const sec = {};
  const parts = batchRaw.split(new RegExp(`^${SEP}([A-Za-z]+)\\r?\\n?`, 'gmu'));
  for (let i = 1; i + 1 < parts.length; i += 2) sec[parts[i]] = parts[i + 1].trim();
  const mqst = parseOculusRcProperties(sec.rc ?? '');
  const guardianPause = (sec.guardian ?? '').trim() || null;
  const wakefulness = /mWakefulness=(\w+)/u.exec(sec.power ?? '')?.[1] ?? null;
  const stayOn = /mStayOn=(true|false)/u.exec(sec.power ?? '')?.[1] === 'true';
  const proximityState = /Virtual proximity state:\s*(\S+)/u.exec(sec.prox ?? '')?.[1] ?? null;
  const headsetPowerState = /State:\s*(HEADSET_\S+)/u.exec(sec.prox ?? '')?.[1] ?? null;
  const batteryLevel = Number(/^\s*level:\s*(\d+)\s*$/mu.exec(sec.battery ?? '')?.[1] ?? NaN);
  const batteryTemp = Number(/^\s*temperature:\s*(\d+)\s*$/mu.exec(sec.battery ?? '')?.[1] ?? NaN);
  const focus = classifyQuestFocus(focusedComponent(sec.window ?? ''));
  const browserPid = /^\d+$/u.test((sec.pid ?? '').trim()) ? Number(sec.pid.trim()) : null;
  const browserVersion = /^\s*versionName=(\S+)/mu.exec(sec.browserVer ?? '')?.[1] ?? null;
  const forwards = forwardListRaw.split(/\r?\n/u).map(l => l.trim()).filter(l => l.startsWith(`${device.serial} `));

  const skipFlag = flags['no-check-browser-flag'] === true || focus.kind === 'immersive-vr';
  let browserCdp = { reachable: false, stockPanelCount: 0, workloadTabs: [], persistentWorkerCount: 0, webxrUserActivationFlag: null, webxrUserActivationFlagSkipped: skipFlag };
  if (browserPid) {
    try {
      await withCdpForward(device, { signal }, async (cdpUrl) => {
        const ver = await waitForCdpReady(cdpUrl, signal, 4_000);
        const parted = partitionBrowserTargets(await listTargets(cdpUrl, { signal }));
        const flagVal = skipFlag ? null : (await readBrowserFlag(cdpUrl, WEBXR_USER_ACTIVATION_FLAG_ID, signal).catch(() => null))?.value ?? null;
        browserCdp = {
          reachable: true,
          version: ver?.Browser ?? null,
          stockPanelCount: parted.stockPanels.length,
          workloadTabs: parted.workloadPages.map(t => ({ targetId: t.targetId, title: t.title, url: t.url })),
          persistentWorkerCount: parted.persistentWorkers.length,
          webxrUserActivationFlag: flagVal,
          webxrUserActivationFlagSkipped: skipFlag,
        };
      });
    } catch (err) { browserCdp.error = String(err?.message ?? err); }
  }
  const wifi = device.metavrExecutable ? await device.metavrJson(['device', 'wifi', 'status'], { timeout: 6_000 }).catch(() => null) : null;
  const sameModelCount = inv.quests.filter(q => q.normalizedModel && q.normalizedModel === device.normalizedModel).length;
  const deviceSelectorFlag = inv.quests.length > 1 ? `--device ${sameModelCount === 1 && device.normalizedModel ? device.normalizedModel : device.serial}` : '';
  base.selected = {
    serial: device.serial, model: sec.model || device.model, normalizedModel: device.normalizedModel, deviceCode: sec.device || null,
    transport: device.transport, androidRelease: sec.release || null, wifiIp: wifi?.ip ?? null,
    battery: { levelPct: Number.isFinite(batteryLevel) ? batteryLevel : null, tempC: Number.isFinite(batteryTemp) ? Number((batteryTemp / 10).toFixed(1)) : null },
    power: { wakefulness, stayOn, proximityState, headsetPowerState },
    guardian: { guardianPauseProp: guardianPause, disabled: guardianPause === '1' || mqst.disableGuardian === true },
    mqst, focus, browser: { pid: browserPid, versionName: browserVersion, ...browserCdp }, forwards,
  };
  base.readiness = evaluateHeadlessReadiness({
    mqst, guardianPause, wakefulness, proximityState, focus,
    browserFlag: browserCdp.webxrUserActivationFlag, browserFlagSkipped: skipFlag,
    openWorkloadTabs: browserCdp.workloadTabs, deviceSelectorFlag,
  });
  return base;
}

async function applyMqstPropertiesViaStdin(device, pin, enable) {
  const val = enable ? 'true' : 'false';
  const script = `content call --uri content://com.oculus.rc --method SET_PROPERTY --extra disable_guardian:b:${val} --extra disable_dialogs:b:${val} --extra disable_autosleep:b:${val} --extra set_proximity_close:b:${val} --extra PIN:s:${pin}`;
  try {
    return await device.adbShellStdin(script, { timeout: 15_000 });
  } catch (err) {
    throw new Error(`MQST SET_PROPERTY failed: ${redactSecret(err?.message ?? err, pin)}`);
  }
}

async function cmdPrep(flags, signal = null) {
  assert(flags.pin === undefined, 'Do not pass --pin on the command line (visible in shell history / ps); pass METAVR_MQST_PIN=<pin> via environment variable.');
  const device = await selectDevice(flags.device ?? flags['adb-device'], { adbPath: flags['adb-path'], metavrPath: flags['metavr-path'] });
  const pin = validateStorePin(process.env.METAVR_MQST_PIN ?? '');
  const cleanBrowser = flags['clean-browser'] === true;
  const actions = [];
  const warnings = [];

  const mqst = parseOculusRcProperties(await device.adb('shell', 'content', 'call', '--uri', 'content://com.oculus.rc', '--method', 'GET_PROPERTY').catch(() => ''));
  if (!(mqst.disableGuardian && mqst.disableDialogs && mqst.disableAutosleep && mqst.setProximityClose)) {
    if (!pin) {
      warnings.push('MQST persistent properties incomplete and no Store PIN provided (set METAVR_MQST_PIN=<pin> via env var); continuing with per-boot controls.');
    } else {
      const setOut = await applyMqstPropertiesViaStdin(device, pin, true);
      assert(/Success=true/u.test(setOut), `MQST SET_PROPERTY did not return Success=true: ${redactSecret(setOut, pin).slice(0, 200)}`);
      actions.push('configured persistent MQST headless properties');
    }
  } else {
    actions.push('verified persistent MQST headless properties already enabled');
  }

  await device.adb('shell', 'setprop', 'debug.oculus.guardian_pause', '1');
  await device.adb('shell', 'am', 'broadcast', '--user', '0', '-a', 'com.oculus.vrpowermanager.prox_close', '--ei', 'duration', '600000');
  await device.adb('shell', 'svc', 'power', 'stayon', 'true');
  actions.push('applied per-boot guardian_pause=1, prox_close (600s), stayon=true');
  const wake = /mWakefulness=(\w+)/u.exec(await device.adb('shell', 'dumpsys', 'power').catch(() => ''))?.[1];
  if (wake && wake !== 'Awake') {
    await device.adb('shell', 'input', 'keyevent', 'KEYCODE_WAKEUP');
    await sleep(1_000, signal);
    actions.push(`woke headset from ${wake}`);
  }
  if (flags['configure-testing'] === true) {
    assert(device.metavrExecutable, '--configure-testing requires `metavr`.');
    await device.metavr(['device', 'configure-testing', 'setup', '--json'], { timeout: 20_000 });
    actions.push('applied metavr configure-testing setup');
  }

  const focusClass = classifyQuestFocus(focusedComponent(await device.adb('shell', DUMPSYS_WINDOW_FOCUS_CMD).catch(() => '')));
  let flagResult = null;
  let certResult = null;
  if (!SAFE_PREP_FOCUS_KINDS.has(focusClass.kind) && !(focusClass.kind === 'immersive-vr' && cleanBrowser)) {
    warnings.push(`Foreground focus is ${focusClass.kind} (${focusClass.component ?? 'none'}); skipped Oculus Browser launch/flag changes.`);
  } else {
    await device.adb('shell', 'am', 'start', '-a', 'android.intent.action.MAIN', '-c', 'android.intent.category.LAUNCHER', '-p', OCULUS_BROWSER_PACKAGE);
    await sleep(1_200, signal);
    await withCdpForward(device, { signal }, async (cdpUrl) => {
      await waitForCdpReady(cdpUrl, signal, 15_000);
      if (cleanBrowser) {
        const parted = partitionBrowserTargets(await listTargets(cdpUrl, { signal }));
        let closed = 0;
        for (const tab of parted.workloadPages) { if (await closeTarget(cdpUrl, tab.targetId)) closed++; }
        if (closed) actions.push(`cleaned Oculus Browser (${closed} tab(s) closed)`);
      }
      if (flags['skip-browser-flag'] !== true) {
        const parted = partitionBrowserTargets(await listTargets(cdpUrl, { signal }));
        const cur = await readBrowserFlag(cdpUrl, WEBXR_USER_ACTIVATION_FLAG_ID, signal).catch(() => null);
        if (cur?.value === 'Disabled') {
          flagResult = { flagId: WEBXR_USER_ACTIVATION_FLAG_ID, changed: false, after: 'Disabled', persisted: true };
          actions.push(`verified chrome://flags#${WEBXR_USER_ACTIVATION_FLAG_ID}=Disabled`);
        } else if (!cleanBrowser && parted.workloadPages.length > 0) {
          warnings.push(`Skipped Browser Relaunch for flag change because ${parted.workloadPages.length} user tab(s) are open; pass --clean-browser on an owned bench headset.`);
        } else {
          flagResult = await setBrowserFlag(device, cdpUrl, { value: 'Disabled', signal });
          if (flagResult.persisted) actions.push(`set chrome://flags#${WEBXR_USER_ACTIVATION_FLAG_ID}=Disabled and verified persistence across Relaunch`);
          else warnings.push(`Flag readback after Relaunch was "${flagResult.after}" (restarted=${String(flagResult.restarted)}).`);
        }
      }
      if (flags['trust-origin']) {
        certResult = await ensurePrivateLanCertTrusted(cdpUrl, flags['trust-origin'], signal);
        if (certResult.status === 'trusted' || certResult.status === 'already-trusted') actions.push(`private-LAN HTTPS cert ${certResult.status} for ${certResult.origin}`);
        else warnings.push(`Could not trust ${flags['trust-origin']}: ${JSON.stringify(certResult)}`);
      }
    });
  }
  if (flags['wifi-adb'] === true) {
    const wifi = await device.metavrJson(['device', 'wifi', 'enable'], { timeout: 20_000 });
    actions.push(`enabled wireless ADB (${wifi?.ip ?? 'connected'})`);
  }
  let keepAwake = null;
  if (flags['skip-keep-awake'] !== true && (process.platform === 'darwin' || process.platform === 'win32')) {
    try {
      const st = await cmdKeepAwake('status', flags);
      if (st.installed && st.loaded) {
        keepAwake = st;
        actions.push(`verified background keep-awake active (${st.platform})`);
      } else {
        keepAwake = await cmdKeepAwake('install', { ...flags, interval: flags.interval ?? KEEP_AWAKE_DEFAULT_INTERVAL_SEC });
        actions.push(`installed automatic background keep-awake (${keepAwake.platform}, ${keepAwake.intervalSeconds}s)`);
      }
    } catch (err) {
      warnings.push(`Could not ensure background keep-awake: ${String(err?.message ?? err)}`);
    }
  }
  const finalStatus = await cmdStatus({ ...flags, device: device.serial }, signal);
  return { status: finalStatus.readiness?.hardwareReady ? 'ready' : 'partial', deviceSerial: device.serial, deviceModel: device.model, actions, warnings, browserFlag: flagResult, certResult, keepAwake, readiness: finalStatus.readiness };
}

async function cmdRestore(flags, signal = null) {
  assert(flags.pin === undefined, 'Do not pass --pin on the command line (visible in shell history / ps); pass METAVR_MQST_PIN=<pin> via environment variable.');
  const device = await selectDevice(flags.device ?? flags['adb-device'], { adbPath: flags['adb-path'], metavrPath: flags['metavr-path'] });
  const pin = validateStorePin(process.env.METAVR_MQST_PIN ?? '');
  const actions = [];
  const warnings = [];
  await device.adb('shell', 'setprop', 'debug.oculus.guardian_pause', '0');
  if (device.metavrExecutable) {
    await device.metavr(['device', 'proximity', 'enable', '--json'], { timeout: 15_000 })
      .catch(() => device.adb('shell', 'am', 'broadcast', '--user', '0', '-a', 'com.oculus.vrpowermanager.prox_far'));
  } else {
    await device.adb('shell', 'am', 'broadcast', '--user', '0', '-a', 'com.oculus.vrpowermanager.prox_far');
  }
  await device.adb('shell', 'svc', 'power', 'stayon', 'false');
  actions.push('restored guardian_pause=0, proximity sensor, stayon=false');
  if (flags['configure-testing'] === true) {
    assert(device.metavrExecutable, '--configure-testing requires `metavr`.');
    await device.metavr(['device', 'configure-testing', 'restore', '--json'], { timeout: 15_000 });
    actions.push('restored metavr configure-testing defaults');
  }
  if (pin) {
    const setOut = await applyMqstPropertiesViaStdin(device, pin, false);
    if (/Success=true/u.test(setOut)) actions.push('restored persistent MQST properties to false');
    else warnings.push(`MQST restore did not return Success=true: ${redactSecret(setOut, pin).slice(0, 200)}`);
  }
  if (flags['keep-browser-flag'] !== true) {
    const focusClass = classifyQuestFocus(focusedComponent(await device.adb('shell', DUMPSYS_WINDOW_FOCUS_CMD).catch(() => '')));
    const pid = await device.adb('shell', 'pidof', OCULUS_BROWSER_PACKAGE).catch(() => '');
    if (SAFE_PREP_FOCUS_KINDS.has(focusClass.kind) && /^\d+$/u.test(pid.trim())) {
      await withCdpForward(device, { signal }, async (cdpUrl) => {
        const parted = partitionBrowserTargets(await listTargets(cdpUrl, { signal }));
        if (parted.workloadPages.length > 0) {
          warnings.push(`Skipped resetting Browser flag while ${parted.workloadPages.length} user tab(s) are open.`);
          return;
        }
        const res = await setBrowserFlag(device, cdpUrl, { value: 'Default', signal });
        if (res.changed) actions.push(`restored chrome://flags#${WEBXR_USER_ACTIVATION_FLAG_ID}=Default`);
      });
    }
  }
  return { status: 'restored', deviceSerial: device.serial, deviceModel: device.model, actions, warnings };
}

async function acquireActiveTabCdp(device, cdpUrl, targetUrl, actions, signal = null) {
  const probeRaf = async (client, sessionId) => {
    try {
      return await evalInSession(client, sessionId, `new Promise(res => { let ok = false; requestAnimationFrame(() => { ok = true; res(true); }); setTimeout(() => { if (!ok) res(false); }, 600); })`, { awaitPromise: true, timeoutMs: 2_000 });
    } catch { return false; }
  };

  // Strategy 1: CDP Target.createTarget('about:blank')
  const client = await openCdpClient(cdpUrl, { timeoutMs: 10_000, signal });
  let s1TargetId = null;
  try {
    ({ targetId: s1TargetId } = await client.send('Target.createTarget', { url: 'about:blank' }));
    await client.send('Target.activateTarget', { targetId: s1TargetId }).catch(() => {});
    const { sessionId } = await client.send('Target.attachToTarget', { targetId: s1TargetId, flatten: true });
    if (await probeRaf(client, sessionId)) {
      const winner = s1TargetId;
      s1TargetId = null;
      return winner;
    }
  } finally {
    if (s1TargetId) await client.send('Target.closeTarget', { targetId: s1TargetId }).catch(() => {});
    client.close();
  }

  // Strategy 2: Horizon OS multi-panel active foreground tab via Android VIEW intent (no Browser restart)
  const beforeIds = new Set((await listTargets(cdpUrl, { signal })).filter(t => t.type === 'page').map(t => t.targetId));
  const seedUrl = new URL('/__gc_quest_panel_seed__', targetUrl.origin).href;
  assert(SAFE_VIEW_URL_PATTERN.test(seedUrl), `Refusing unsafe Android VIEW URL: ${seedUrl}`);
  const quoted = `'${seedUrl.replace(/'/gu, "'\\''")}'`;
  await device.adb('shell', 'am', 'start', '-a', 'android.intent.action.VIEW', '-d', quoted, '-p', OCULUS_BROWSER_PACKAGE);
  const deadline = performance.now() + 8_000;
  let viewTargetId = null;
  while (performance.now() < deadline && !viewTargetId) {
    await sleep(300, signal);
    const added = (await listTargets(cdpUrl, { signal })).find(t => t.type === 'page' && !beforeIds.has(t.targetId));
    if (added) viewTargetId = added.targetId;
  }
  assert(viewTargetId, 'Failed to open active tab in Oculus Browser via Android VIEW intent.');
  const checkClient = await openCdpClient(cdpUrl, { timeoutMs: 10_000, signal });
  let ok = false;
  try {
    const { sessionId } = await checkClient.send('Target.attachToTarget', { targetId: viewTargetId, flatten: true });
    ok = Boolean(await probeRaf(checkClient, sessionId));
    assert(ok, 'Oculus Browser requestAnimationFrame is paused on both Panel0 and active VIEW panel.');
  } finally {
    if (!ok) await checkClient.send('Target.closeTarget', { targetId: viewTargetId }).catch(() => {});
    checkClient.close();
  }
  actions.push('opened tab in active foreground panel via VIEW intent (Panel0 rAF was paused)');
  return viewTargetId;
}

async function cmdVr(flags, signal = null) {
  const device = await selectDevice(flags.device ?? flags['adb-device'], { adbPath: flags['adb-path'], metavrPath: flags['metavr-path'] });
  const seconds = flags.seconds === undefined ? 10 : parseBoundedNumber(flags.seconds, 'seconds', { min: 0, max: 300, integer: true });
  const requestedHz = parseRequestedHz(flags.hz);
  const attachTargetId = flags['attach-target-id'] ? String(flags['attach-target-id']).trim() : null;
  const keepOpen = flags['keep-open'] === true;
  const closeAttached = flags.close === true;
  const cleanBrowser = flags['clean-browser'] === true;
  const screenshotMethod = String(flags['screenshot-method'] ?? 'metacam').toLowerCase();
  const takeShot = flags['no-screenshot'] === true
    ? false
    : (flags.screenshot === true ? true : !(attachTargetId && closeAttached && seconds === 0));
  const targetUrl = flags.url ? parseSafeHttpsUrl(flags.url) : null;
  if (!attachTargetId) assert(targetUrl, 'Pass --url <https://...> (or --attach-target-id <id> --seconds 0 --close).');

  const needsRunDir = Boolean(flags['run-dir'] || seconds > 0 || takeShot || !attachTargetId);
  const runDir = flags['run-dir']
    ? path.resolve(flags['run-dir'])
    : needsRunDir ? await fs.mkdtemp(path.join(os.tmpdir(), 'gc-quest-vr-')) : null;
  if (flags['run-dir']) await fs.mkdir(runDir, { recursive: true, mode: 0o700 });

  const actions = [];
  const handledPrompts = [];
  let createdTargetId = null;
  let activeTargetId = attachTargetId;
  const result = { status: 'failed', deviceSerial: device.serial, deviceModel: device.model, url: targetUrl?.href ?? null, pageTargetId: activeTargetId, runDir, actions, handledPrompts, native: null, artifacts: {}, error: null };

  try {
    const focusNow = classifyQuestFocus(focusedComponent(await device.adb('shell', DUMPSYS_WINDOW_FOCUS_CMD).catch(() => '')));
    assert(SAFE_VR_FOCUS_KINDS.has(focusNow.kind), `Foreground focus is held by ${focusNow.component ?? focusNow.kind}; refusing to interrupt.`);
    if (focusNow.kind !== 'browser' && focusNow.kind !== 'immersive-vr') {
      await device.adb('shell', 'am', 'start', '-a', 'android.intent.action.MAIN', '-c', 'android.intent.category.LAUNCHER', '-p', OCULUS_BROWSER_PACKAGE);
      await sleep(1_200, signal);
      actions.push('foregrounded com.oculus.browser');
    }

    await withCdpForward(device, { signal }, async (cdpUrl) => {
      await waitForCdpReady(cdpUrl, signal, 15_000);
      if (!attachTargetId) {
        if (cleanBrowser) {
          const parted = partitionBrowserTargets(await listTargets(cdpUrl, { signal }));
          for (const t of parted.workloadPages) await closeTarget(cdpUrl, t.targetId);
        }
        const existing = partitionBrowserTargets(await listTargets(cdpUrl, { signal }));
        assert(existing.workloadPages.length === 0, `Oculus Browser has open tab(s): ${existing.workloadPages.map(t => t.url).join(', ')}. Pass --clean-browser on an owned bench headset.`);
        if (isPrivateLanHttpsOrigin(targetUrl.origin)) {
          const trust = await ensurePrivateLanCertTrusted(cdpUrl, targetUrl.origin, signal);
          if (trust.status === 'trusted') actions.push(`trusted private-LAN local HTTPS cert for ${trust.origin}`);
          else if (['blocked', 'still-blocked', 'unreachable'].includes(trust.status)) {
            throw new Error(`Private-LAN HTTPS pre-trust failed for ${targetUrl.origin} (${trust.status}: ${trust.reason ?? trust.error ?? 'blocked'}).`);
          }
        }
        activeTargetId = await acquireActiveTabCdp(device, cdpUrl, targetUrl, actions, signal);
        createdTargetId = activeTargetId;
        result.pageTargetId = activeTargetId;

        // Navigate and retry clicking Enter VR / Enter XR while polling for WebVRActivity & exact-origin prompts.
        const client = await openCdpClient(cdpUrl, { timeoutMs: 15_000, signal });
        let inVr = false;
        try {
          const { sessionId } = await client.send('Target.attachToTarget', { targetId: activeTargetId, flatten: true });
          await client.send('Page.navigate', { url: targetUrl.href }, sessionId);
          const vrDeadline = performance.now() + 25_000;
          let lastClickMs = 0;
          while (performance.now() < vrDeadline) {
            signal?.throwIfAborted();
            const f = classifyQuestFocus(focusedComponent(await device.adb('shell', DUMPSYS_WINDOW_FOCUS_CMD).catch(() => '')));
            if (f.kind === 'immersive-vr') { inVr = true; break; }
            const now = performance.now();
            if (now - lastClickMs >= 1_500) {
              lastClickMs = now;
              await evalInSession(client, sessionId, `(() => { const b = [...document.querySelectorAll('button')].find(el => !el.disabled && el.offsetParent !== null && /^Enter (?:VR|XR)$/i.test((el.innerText || el.textContent || '').trim())); b?.click(); return Boolean(b); })()`).catch(() => {});
            }
            const rows = await handleOriginNavPrompts(cdpUrl, targetUrl.host, { acceptPrompts: flags['no-accept-prompts'] !== true, signal });
            handledPrompts.push(...rows);
            await sleep(350, signal);
          }
        } finally {
          // Detach all CDP sessions before zero-CDP VrApi capture begins.
          client.close();
        }
        assert(inVr, 'Page did not enter Oculus Browser WebVRActivity within 25s.');
      }

      if (seconds > 0) {
        // Zero-CDP VrApi capture: no active DevTools client attached during measurement.
        await sleep(1_500, signal);
        const pidText = (await device.adb('shell', 'pidof', OCULUS_BROWSER_PACKAGE)).trim();
        assert(/^\d+$/u.test(pidText), 'Oculus Browser PID unavailable.');
        const pid = Number(pidText);
        const deviceEpochSec = Number((await device.adb('shell', 'date', '+%s').catch(() => '')).trim());
        const minEpochMs = Number.isFinite(deviceEpochSec) && deviceEpochSec > 0 ? deviceEpochSec * 1000 : null;
        const rawLogPath = path.join(runDir, 'native-vrapi.log');
        const out = await fs.open(rawLogPath, 'w', 0o600);
        let child = null;
        let stderrBuf = '';
        try {
          child = spawn(
            device.executable,
            [...device.serverArgs, '-s', device.serial, 'logcat', `--pid=${pid}`, '-v', 'epoch', '-T', '1', 'VrApi:I', '*:S'],
            { windowsHide: true, stdio: ['ignore', out.fd, 'pipe'] },
          );
          const closed = new Promise(resolve => child.once('close', resolve));
          child.once('error', () => {});
          child.stderr.on('data', chunk => {
            if (stderrBuf.length < 8_192) stderrBuf += chunk.toString('utf8');
          });
          try {
            await sleep((seconds + 2) * 1000, signal);
          } finally {
            if (child.exitCode === null && child.signalCode === null) {
              child.kill('SIGTERM');
              const exited = await Promise.race([closed.then(() => true), delay(2_000).then(() => false)]);
              if (!exited && child.exitCode === null && child.signalCode === null) {
                child.kill('SIGKILL');
                await closed;
              }
            }
          }
        } finally {
          await out.close().catch(() => {});
        }
        result.artifacts.nativeVrApiLog = rawLogPath;
        const lines = (await fs.readFile(rawLogPath, 'utf8')).split(/\r?\n/u);
        result.native = summarizeVrApiBins(lines, {
          pid,
          requiredHz: requestedHz,
          dropLeadingRow: true,
          minEpochMs,
          minBins: Math.max(1, Math.floor(seconds * 0.5)),
        });
        if (result.native.status !== 'qualified') {
          const detail = stderrBuf.trim() ? ` (logcat stderr: ${stderrBuf.trim().slice(0, 200)})` : '';
          throw new Error(`VrApi window did not qualify: ${result.native.failures.join(' ')}${detail}`);
        }
      }

      if (takeShot) {
        const shot = await captureScreenshot(device, path.join(runDir, 'in-vr.png'), { method: screenshotMethod, fallbackToScreencap: screenshotMethod === 'metacam' });
        result.artifacts.inVrScreenshot = shot.path;
        result.artifacts.inVrScreenshotMeta = shot;
      }

      if ((createdTargetId && !keepOpen) || (attachTargetId && closeAttached)) {
        const closed = await closeTarget(cdpUrl, activeTargetId);
        if (attachTargetId && closeAttached) assert(closed, `Failed to close attached browser target ${activeTargetId}.`);
        createdTargetId = null;
      }
      result.status = seconds > 0 ? 'qualified' : closeAttached ? 'closed' : 'xr-active';
    });
  } catch (err) {
    result.error = String(err?.message ?? err);
    if (createdTargetId) {
      await withCdpForward(device, {}, cdpUrl => closeTarget(cdpUrl, createdTargetId)).catch(() => {});
    }
  } finally {
    if (runDir) {
      const summaryPath = path.join(runDir, 'summary.json');
      result.artifacts.summary = summaryPath;
      await fs.writeFile(summaryPath, JSON.stringify(result, null, 2) + '\n', { mode: 0o600 }).catch(() => {});
    }
  }
  return result;
}

async function cmdExec(flags, signal = null) {
  const device = await selectDevice(flags.device ?? flags['adb-device'], { adbPath: flags['adb-path'], metavrPath: flags['metavr-path'] });
  const consoleSec = flags['console-seconds'] === undefined ? 0 : parseBoundedNumber(flags['console-seconds'], 'console-seconds', { min: 0, max: 120 });
  return await withCdpForward(device, { signal }, async (cdpUrl) => {
    const parted = partitionBrowserTargets(await listTargets(cdpUrl, { signal }));
    const target = flags['target-id']
      ? parted.pages.find(p => p.targetId === flags['target-id'])
      : (parted.workloadPages.length === 1 ? parted.workloadPages[0] : null);
    assert(target, flags['target-id'] ? `No page found with --target-id ${flags['target-id']}.` : `Expected 1 open workload tab (found ${parted.workloadPages.length}); pass --target-id <id>.`);
    const client = await openCdpClient(cdpUrl, { timeoutMs: 12_000, signal });
    try {
      const { sessionId } = await client.send('Target.attachToTarget', { targetId: target.targetId, flatten: true });
      const out = { status: 'ok', deviceSerial: device.serial, deviceModel: device.model, pageTargetId: target.targetId, pageUrl: target.url };
      if (flags['exit-vr'] === true) {
        out.exitVr = await evalInSession(client, sessionId, `(() => { const b = [...document.querySelectorAll('button')].find(el => /^Exit (?:VR|XR)$/i.test((el.innerText || el.textContent || '').trim())); if (!b) return { exited: false }; b.click(); return { exited: true }; })()`);
      }
      if (flags['enter-vr'] === true) {
        const host = URL.canParse(target.url) ? new URL(target.url).host : null;
        const deadline = performance.now() + 20_000;
        let entered = false;
        let lastClickMs = 0;
        while (performance.now() < deadline) {
          signal?.throwIfAborted();
          if (classifyQuestFocus(focusedComponent(await device.adb('shell', DUMPSYS_WINDOW_FOCUS_CMD).catch(() => ''))).kind === 'immersive-vr') { entered = true; break; }
          const now = performance.now();
          if (now - lastClickMs >= 1_500) {
            lastClickMs = now;
            await evalInSession(client, sessionId, `(() => { const b = [...document.querySelectorAll('button')].find(el => !el.disabled && el.offsetParent !== null && /^Enter (?:VR|XR)$/i.test((el.innerText || el.textContent || '').trim())); b?.click(); })()`).catch(() => {});
          }
          if (host) await handleOriginNavPrompts(cdpUrl, host, { acceptPrompts: flags['no-accept-prompts'] !== true, signal });
          await sleep(350, signal);
        }
        assert(entered, 'Page did not enter WebVRActivity within 20s.');
        out.enterVr = { entered: true };
      }
      if (flags.eval) {
        out.evalResult = await evalInSession(client, sessionId, `(async () => (${flags.eval}))()`, { awaitPromise: true, timeoutMs: 15_000 });
      }
      if (consoleSec > 0) {
        await client.send('Runtime.enable', {}, sessionId);
        const events = [];
        const off = client.onEvent(msg => {
          if (msg.sessionId !== sessionId || events.length >= 200) return;
          if (msg.method === 'Runtime.consoleAPICalled') {
            events.push({ kind: 'console', type: msg.params?.type, text: (msg.params?.args ?? []).map(a => a.value ?? a.description ?? '').join(' ').slice(0, 400) });
          } else if (msg.method === 'Runtime.exceptionThrown') {
            events.push({ kind: 'exception', text: (msg.params?.exceptionDetails?.exception?.description ?? msg.params?.exceptionDetails?.text ?? '').slice(0, 400) });
          }
        });
        try { await sleep(consoleSec * 1000, signal); } finally { off(); }
        out.consoleCapture = { seconds: consoleSec, count: events.length, events };
      }
      return out;
    } finally {
      client.close();
    }
  });
}

async function cmdCapture(flags, signal = null) {
  const device = await selectDevice(flags.device ?? flags['adb-device'], { adbPath: flags['adb-path'], metavrPath: flags['metavr-path'] });
  const outBase = flags.out ? path.resolve(flags.out) : path.join(os.tmpdir(), `gc-quest-capture-${Date.now()}`);
  const result = { status: 'ok', deviceSerial: device.serial, deviceModel: device.model, focus: classifyQuestFocus(focusedComponent(await device.adb('shell', DUMPSYS_WINDOW_FOCUS_CMD).catch(() => ''))) };
  if (flags['ui-dump'] === true) {
    if (device.metavrExecutable) {
      const [windowFocus, actions] = await Promise.all([
        device.metavrJson(['window', 'focus'], { timeout: 10_000 }).catch(() => null),
        device.metavrJson(['ui', 'actions'], { timeout: 15_000 }).catch(() => null),
      ]);
      result.uiDump = { source: 'metavr', windowFocus, actions };
    } else {
      const remote = '/data/local/tmp/gc-quest-ui-dump.xml';
      await device.adb('shell', 'uiautomator', 'dump', remote);
      result.uiDump = { source: 'uiautomator', xmlPreview: (await device.adb('shell', 'cat', remote).catch(() => '')).slice(0, 8_000) };
    }
    if (flags['video-seconds'] === undefined && !flags.method) return result;
  }
  const videoSec = flags['video-seconds'] === undefined ? 0 : parseBoundedNumber(flags['video-seconds'], 'video-seconds', { min: 1, max: 180 });
  if (videoSec > 0) {
    const videoPath = outBase.endsWith('.mp4') ? outBase : `${outBase}.mp4`;
    await fs.mkdir(path.dirname(videoPath), { recursive: true });
    if (device.metavrExecutable) {
      await device.metavr(['capture', 'video', 'start', '--json'], { timeout: 15_000 });
      try {
        await sleep(videoSec * 1000, signal);
      } finally {
        await device.metavr(['capture', 'video', 'stop', '--pull', videoPath, '--json'], { timeout: 30_000 });
      }
      result.video = { path: videoPath, method: 'metavr', seconds: videoSec, bytes: (await fs.stat(videoPath)).size };
    } else {
      const remote = `/data/local/tmp/gc-quest-rec-${Date.now()}.mp4`;
      try {
        await device.adbWithTimeout((Math.round(videoSec) + 25) * 1000, 'shell', 'screenrecord', '--time-limit', String(Math.round(videoSec)), remote);
        await device.adbWithTimeout(60_000, 'pull', remote, videoPath);
      } finally { await device.adb('shell', 'rm', '-f', remote).catch(() => {}); }
      result.video = { path: videoPath, method: 'screenrecord', seconds: videoSec, bytes: (await fs.stat(videoPath)).size };
    }
    if (!flags.method) return result;
  }
  const method = String(flags.method ?? 'metacam').toLowerCase();
  const width = flags.width === undefined ? 1024 : parseBoundedNumber(flags.width, 'width', { min: 64, max: 4096, integer: true });
  const height = flags.height === undefined ? 1024 : parseBoundedNumber(flags.height, 'height', { min: 64, max: 4096, integer: true });
  const defaultExt = method === 'screencap' ? '.png' : '.jpg';
  const shotPath = /\.(?:png|jpe?g|webp)$/iu.test(outBase) ? outBase : `${outBase}${defaultExt}`;
  result.screenshot = await captureScreenshot(device, shotPath, { method, width, height, fallbackToScreencap: method === 'metacam' });
  return result;
}

async function cmdPerf(flags, signal = null) {
  const device = await selectDevice(flags.device ?? flags['adb-device'], { adbPath: flags['adb-path'], metavrPath: flags['metavr-path'] });
  assert(device.metavrExecutable, '`perf` requires Meta VR CLI (`metavr`).');
  const app = String(flags.app ?? OCULUS_BROWSER_PACKAGE);
  const result = { status: 'ok', deviceSerial: device.serial, deviceModel: device.model };
  if (flags['reset-vrruntime'] === true) result.vrruntimeReset = await device.metavrJson(['device', 'vrruntime', 'reset'], { timeout: 15_000 });
  const setArgs = [];
  if (flags['cpu-level'] !== undefined) setArgs.push('--cpu-level', String(flags['cpu-level']));
  if (flags['gpu-level'] !== undefined) setArgs.push('--gpu-level', String(flags['gpu-level']));
  if (flags.foveation !== undefined) setArgs.push('--foveation-level', String(flags.foveation));
  if (flags.asw !== undefined) setArgs.push('--asw-mode', String(flags.asw));
  if (setArgs.length) result.vrruntimeSet = await device.metavrJson(['device', 'vrruntime', 'set', ...setArgs], { timeout: 15_000 });
  if (flags.vrruntime === true || setArgs.length || flags['reset-vrruntime'] === true) result.vrruntime = await device.metavrJson(['device', 'vrruntime', 'get'], { timeout: 10_000 });
  if (flags.memory === true) {
    const memDir = flags.out ? path.join(path.resolve(flags.out), 'memory-snapshot') : path.join(os.tmpdir(), `gc-quest-mem-${Date.now()}`);
    await fs.mkdir(memDir, { recursive: true });
    result.memory = await device.metavrJson(['perf', 'memory-snapshot', '--app', app, '--output', memDir], { timeout: 30_000 });
    result.memoryDir = memDir;
  }
  const capSec = flags['capture-seconds'] === undefined ? 0 : parseBoundedNumber(flags['capture-seconds'], 'capture-seconds', { min: 1, max: 120 });
  if (capSec > 0) {
    const name = `gc-quest-perf-${Date.now()}`;
    result.perfetto = await device.metavrJson(['perf', 'capture', '--mode', String(flags['perf-mode'] ?? 'vr'), '--duration', String(Math.round(capSec * 1000)), '--app', app, '--output', name], { timeout: (capSec + 45) * 1000 });
    if (flags.analyze === true) {
      const outDir = flags.out ? path.resolve(flags.out) : path.join(os.tmpdir(), `gc-quest-perf-${Date.now()}`);
      await fs.mkdir(outDir, { recursive: true });
      result.outDir = outDir;
      const sid = result.perfetto?.session_id ?? result.perfetto?.sessionId ?? name;
      const jsonOut = path.join(outDir, 'analysis.json');
      const reportOut = path.join(outDir, 'analysis.md');
      const args = ['perf', 'analyze-trace', String(sid), '--app', app, '--focus', String(flags.focus ?? 'overview'), '--json-out', jsonOut, '--report-out', reportOut];
      try {
        result.analysis = await device.metavrJson(args, { timeout: 60_000 });
      } catch (err) {
        const combined = `${err?.message ?? ''}\n${err?.stdout ?? ''}\n${err?.stderr ?? ''}`;
        if (!/trace_processor_shell did not become ready/iu.test(combined)) throw err;
        await sleep(500, signal);
        result.analysis = await device.metavrJson(args, { timeout: 60_000 });
      }
      result.analysisFiles = { json: jsonOut, report: reportOut };
    }
  }
  if (!result.vrruntime && !result.memory && !result.perfetto) result.vrruntime = await device.metavrJson(['device', 'vrruntime', 'get'], { timeout: 10_000 });
  return result;
}

function xmlEscape(value) {
  return String(value).replace(/&/gu, '&amp;').replace(/</gu, '&lt;').replace(/>/gu, '&gt;').replace(/"/gu, '&quot;');
}

function assertSafeSchedulerArg(value, label) {
  const s = String(value ?? '');
  assert(s.length > 0 && !/[\r\n\0]/u.test(s), `Unsafe ${label} value for background keep-awake scheduler.`);
  return s;
}

export function buildKeepAwakeDeviceCommand(durationMs = 180_000) {
  const ms = Math.max(180_000, Math.round(Number(durationMs) || 180_000));
  return [
    'setprop debug.oculus.guardian_pause 1',
    'svc power stayon true',
    `am broadcast --user 0 -a com.oculus.vrpowermanager.prox_close --ei duration ${ms}`,
  ].join('; ');
}

export function buildKeepAwakeLaunchAgentPlist({
  label = KEEP_AWAKE_LABEL,
  nodeExecutable,
  scriptPath,
  adbExecutable,
  intervalSeconds = KEEP_AWAKE_DEFAULT_INTERVAL_SEC,
  adbServerPort = null,
  includeWifi = false,
}) {
  const safeNode = assertSafeSchedulerArg(nodeExecutable, 'nodeExecutable');
  const safeScript = assertSafeSchedulerArg(scriptPath, 'scriptPath');
  const safeAdb = assertSafeSchedulerArg(adbExecutable, 'adbExecutable');
  const interval = parseBoundedNumber(intervalSeconds, 'interval', { min: 30, max: 3600, integer: true });
  const envBlock = adbServerPort
    ? `  <key>EnvironmentVariables</key>\n  <dict>\n    <key>ANDROID_ADB_SERVER_PORT</key><string>${xmlEscape(adbServerPort)}</string>\n  </dict>\n`
    : '';
  const extraArgs = includeWifi ? '\n    <string>--include-wifi</string>' : '';
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>${xmlEscape(label)}</string>
  <key>ProcessType</key><string>Background</string>
${envBlock}  <key>ProgramArguments</key>
  <array>
    <string>${xmlEscape(safeNode)}</string>
    <string>${xmlEscape(safeScript)}</string>
    <string>keep-awake</string>
    <string>tick</string>
    <string>--interval</string>
    <string>${interval}</string>
    <string>--adb-path</string>
    <string>${xmlEscape(safeAdb)}</string>${extraArgs}
  </array>
  <key>RunAtLoad</key><true/>
  <key>StartInterval</key><integer>${interval}</integer>
</dict>
</plist>
`;
}

export function buildWindowsKeepAwakeVbs({
  nodeExecutable,
  scriptPath,
  adbExecutable,
  intervalSeconds = KEEP_AWAKE_DEFAULT_INTERVAL_SEC,
  adbServerPort = null,
  includeWifi = false,
}) {
  const safeNode = assertSafeSchedulerArg(nodeExecutable, 'nodeExecutable');
  const safeScript = assertSafeSchedulerArg(scriptPath, 'scriptPath');
  const safeAdb = assertSafeSchedulerArg(adbExecutable, 'adbExecutable');
  const interval = parseBoundedNumber(intervalSeconds, 'interval', { min: 30, max: 3600, integer: true });
  const vbsQuoteArg = s => `""${String(s).replace(/"/gu, '""')}""`;
  const parts = [
    vbsQuoteArg(safeNode),
    vbsQuoteArg(safeScript),
    'keep-awake',
    'tick',
    '--interval',
    String(interval),
    '--adb-path',
    vbsQuoteArg(safeAdb),
    ...(includeWifi ? ['--include-wifi'] : []),
  ];
  const envLine = adbServerPort
    ? `sh.Environment("PROCESS")("ANDROID_ADB_SERVER_PORT") = "${String(adbServerPort).replace(/"/gu, '""')}"\r\n`
    : '';
  return `Option Explicit\r\nDim sh\r\nSet sh = CreateObject("WScript.Shell")\r\n${envLine}sh.Run "${parts.join(' ')}", 0, False\r\n`;
}

export function buildWindowsKeepAwakeTaskXml({
  vbsPath,
  intervalMinutes = 1,
}) {
  const safeVbs = assertSafeSchedulerArg(vbsPath, 'vbsPath');
  const mins = parseBoundedNumber(intervalMinutes, 'intervalMinutes', { min: 1, max: 60, integer: true });
  return `<?xml version="1.0" encoding="UTF-16"?>
<Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">
  <RegistrationInfo>
    <Description>Keeps plugged-in Meta Quest headsets awake with Guardian paused (hidden background tick).</Description>
  </RegistrationInfo>
  <Triggers>
    <LogonTrigger>
      <Repetition>
        <Interval>PT${mins}M</Interval>
        <StopAtDurationEnd>false</StopAtDurationEnd>
      </Repetition>
      <Enabled>true</Enabled>
    </LogonTrigger>
    <TimeTrigger>
      <Repetition>
        <Interval>PT${mins}M</Interval>
        <StopAtDurationEnd>false</StopAtDurationEnd>
      </Repetition>
      <StartBoundary>2025-01-01T00:00:00</StartBoundary>
      <Enabled>true</Enabled>
    </TimeTrigger>
  </Triggers>
  <Principals>
    <Principal id="Author">
      <LogonType>InteractiveToken</LogonType>
      <RunLevel>LeastPrivilege</RunLevel>
    </Principal>
  </Principals>
  <Settings>
    <MultipleInstancesPolicy>IgnoreNew</MultipleInstancesPolicy>
    <DisallowStartIfOnBatteries>false</DisallowStartIfOnBatteries>
    <StopIfGoingOnBatteries>false</StopIfGoingOnBatteries>
    <AllowHardTerminate>true</AllowHardTerminate>
    <StartWhenAvailable>true</StartWhenAvailable>
    <RunOnlyIfNetworkAvailable>false</RunOnlyIfNetworkAvailable>
    <AllowStartOnDemand>true</AllowStartOnDemand>
    <Enabled>true</Enabled>
    <Hidden>true</Hidden>
    <ExecutionTimeLimit>PT45S</ExecutionTimeLimit>
    <Priority>7</Priority>
  </Settings>
  <Actions Context="Author">
    <Exec>
      <Command>wscript.exe</Command>
      <Arguments>//B //Nologo "${xmlEscape(safeVbs)}"</Arguments>
    </Exec>
  </Actions>
</Task>
`;
}

function resolveWindowsKeepAwakePaths() {
  const baseDir = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
  const dir = path.join(baseDir, 'gc-quest-keep-awake');
  return { dir, vbsPath: path.join(dir, 'run-hidden.vbs'), xmlPath: path.join(dir, 'task.xml') };
}

/**
 * Installs/checks/runs/removes a hidden cross-platform background scheduler (macOS LaunchAgent
 * or Windows per-user Scheduled Task via `wscript.exe //B //Nologo`) that keeps ALL USB-plugged
 * authorized Quest headsets awake (`svc power stayon true` + `prox_close`) with Guardian paused
 * (`debug.oculus.guardian_pause=1`) automatically across headset reboots and replugs.
 */
async function cmdKeepAwake(action, flags) {
  const sub = action || 'status';
  const includeWifi = flags['include-wifi'] === true;
  if (sub === 'tick') {
    const interval = flags.interval === undefined
      ? KEEP_AWAKE_DEFAULT_INTERVAL_SEC
      : parseBoundedNumber(flags.interval, 'interval', { min: 30, max: 3600, integer: true });
    const durationMs = Math.max(180_000, (interval + 120) * 1000);
    const inv = await listDevices({ adbPath: flags['adb-path'] });
    const targets = inv.quests.filter(d => d.state === 'device' && (includeWifi || d.usb));
    const deviceCmd = buildKeepAwakeDeviceCommand(durationMs);
    const results = [];
    for (const q of targets) {
      try {
        await execute(
          inv.tools.adbExecutable,
          [...inv.serverArgs, '-s', q.id, 'shell', deviceCmd],
          { ...DEFAULT_EXEC_OPTIONS, timeout: 15_000 },
        );
        results.push({ serial: q.id, model: q.model, transport: q.transport, ok: true });
      } catch (err) {
        results.push({ serial: q.id, model: q.model, transport: q.transport, ok: false, error: String(err?.message ?? err) });
      }
    }
    return { status: 'ok', intervalSeconds: interval, durationMs, includeWifi, refreshed: results };
  }

  if (process.platform === 'darwin') {
    const launchAgentsDir = path.join(os.homedir(), 'Library', 'LaunchAgents');
    const plistPath = path.join(launchAgentsDir, `${KEEP_AWAKE_LABEL}.plist`);
    if (sub === 'status') {
      const exists = await fs.access(plistPath).then(() => true, () => false);
      const loaded = await execute('launchctl', ['list', KEEP_AWAKE_LABEL], DEFAULT_EXEC_OPTIONS).then(() => true, () => false);
      return { status: 'ok', platform: 'macos-launchd', label: KEEP_AWAKE_LABEL, plistPath, installed: exists, loaded };
    }
    if (sub === 'remove') {
      await execute('launchctl', ['unload', plistPath], DEFAULT_EXEC_OPTIONS).catch(() => {});
      await fs.rm(plistPath, { force: true });
      return { status: 'removed', platform: 'macos-launchd', label: KEEP_AWAKE_LABEL, plistPath };
    }
    if (sub === 'install') {
      const tools = await resolveQuestTools({ adbPath: flags['adb-path'] });
      const absAdb = await resolveAbsoluteExecutable(tools.adbExecutable);
      assert(path.isAbsolute(absAdb), `Could not resolve absolute path for adb (${absAdb}); pass --adb-path /abs/path/to/adb.`);
      const interval = flags.interval === undefined
        ? KEEP_AWAKE_DEFAULT_INTERVAL_SEC
        : parseBoundedNumber(flags.interval, 'interval', { min: 30, max: 3600, integer: true });
      const plist = buildKeepAwakeLaunchAgentPlist({
        label: KEEP_AWAKE_LABEL,
        nodeExecutable: process.execPath,
        scriptPath: SELF_SCRIPT_PATH,
        adbExecutable: absAdb,
        intervalSeconds: interval,
        adbServerPort: process.env.ANDROID_ADB_SERVER_PORT ? parseAdbServerPort() : null,
        includeWifi,
      });
      await fs.mkdir(launchAgentsDir, { recursive: true });
      const replacedLegacyLabels = [];
      for (const legacyLabel of LEGACY_MACOS_KEEP_AWAKE_LABELS) {
        const legacyPath = path.join(launchAgentsDir, `${legacyLabel}.plist`);
        const hadLegacy = await fs.access(legacyPath).then(() => true, () => false);
        if (hadLegacy) {
          await execute('launchctl', ['unload', legacyPath], DEFAULT_EXEC_OPTIONS).catch(() => {});
          await fs.rm(legacyPath, { force: true }).catch(() => {});
          replacedLegacyLabels.push(legacyLabel);
        }
      }
      await execute('launchctl', ['unload', plistPath], DEFAULT_EXEC_OPTIONS).catch(() => {});
      await fs.writeFile(plistPath, plist, 'utf8');
      await execute('launchctl', ['load', plistPath], DEFAULT_EXEC_OPTIONS);
      const initialTick = await cmdKeepAwake('tick', { ...flags, interval, 'adb-path': absAdb }).catch(err => ({ status: 'error', error: String(err?.message ?? err) }));
      return {
        status: 'installed',
        platform: 'macos-launchd',
        label: KEEP_AWAKE_LABEL,
        plistPath,
        nodeExecutable: process.execPath,
        adbExecutable: absAdb,
        intervalSeconds: interval,
        includeWifi,
        replacedLegacyLabels,
        initialTick,
      };
    }
    throw new Error(`Unknown keep-awake action "${sub}". Use: install | status | tick | remove.`);
  }

  if (process.platform === 'win32') {
    const { dir, vbsPath, xmlPath } = resolveWindowsKeepAwakePaths();
    if (sub === 'status') {
      const vbsExists = await fs.access(vbsPath).then(() => true, () => false);
      const query = await execute('schtasks.exe', ['/Query', '/TN', KEEP_AWAKE_WINDOWS_TASK_NAME, '/FO', 'LIST', '/V'], DEFAULT_EXEC_OPTIONS)
        .then(r => ({ ok: true, out: r.stdout }))
        .catch(() => ({ ok: false, out: '' }));
      const taskState = /^\s*Status:\s*(.+)$/imu.exec(query.out)?.[1]?.trim() ?? null;
      return {
        status: 'ok',
        platform: 'windows-task-scheduler',
        taskName: KEEP_AWAKE_WINDOWS_TASK_NAME,
        vbsPath,
        installed: query.ok && vbsExists,
        loaded: query.ok && taskState !== 'Disabled',
        taskState,
      };
    }
    if (sub === 'remove') {
      await execute('schtasks.exe', ['/Delete', '/TN', KEEP_AWAKE_WINDOWS_TASK_NAME, '/F'], DEFAULT_EXEC_OPTIONS).catch(() => {});
      await fs.rm(dir, { recursive: true, force: true });
      return { status: 'removed', platform: 'windows-task-scheduler', taskName: KEEP_AWAKE_WINDOWS_TASK_NAME, vbsPath };
    }
    if (sub === 'install') {
      const tools = await resolveQuestTools({ adbPath: flags['adb-path'] });
      const absAdb = await resolveAbsoluteExecutable(tools.adbExecutable);
      assert(path.isAbsolute(absAdb), `Could not resolve absolute path for adb (${absAdb}); pass --adb-path C:\\path\\to\\adb.exe.`);
      const interval = flags.interval === undefined
        ? KEEP_AWAKE_DEFAULT_INTERVAL_SEC
        : parseBoundedNumber(flags.interval, 'interval', { min: 60, max: 3600, integer: true });
      const intervalMinutes = Math.max(1, Math.round(interval / 60));
      const vbs = buildWindowsKeepAwakeVbs({
        nodeExecutable: process.execPath,
        scriptPath: SELF_SCRIPT_PATH,
        adbExecutable: absAdb,
        intervalSeconds: intervalMinutes * 60,
        adbServerPort: process.env.ANDROID_ADB_SERVER_PORT ? parseAdbServerPort() : null,
        includeWifi,
      });
      const xml = buildWindowsKeepAwakeTaskXml({ vbsPath, intervalMinutes });
      await fs.mkdir(dir, { recursive: true });
      await fs.writeFile(vbsPath, vbs, 'utf8');
      const utf16Xml = Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(xml, 'utf16le')]);
      await fs.writeFile(xmlPath, utf16Xml);
      try {
        await execute('schtasks.exe', ['/Create', '/TN', KEEP_AWAKE_WINDOWS_TASK_NAME, '/XML', xmlPath, '/F'], { ...DEFAULT_EXEC_OPTIONS, timeout: 15_000 });
      } finally {
        await fs.rm(xmlPath, { force: true }).catch(() => {});
      }
      await execute('schtasks.exe', ['/Run', '/TN', KEEP_AWAKE_WINDOWS_TASK_NAME], DEFAULT_EXEC_OPTIONS).catch(() => {});
      const initialTick = await cmdKeepAwake('tick', { ...flags, interval: intervalMinutes * 60, 'adb-path': absAdb })
        .catch(err => ({ status: 'error', error: String(err?.message ?? err) }));
      return {
        status: 'installed',
        platform: 'windows-task-scheduler',
        taskName: KEEP_AWAKE_WINDOWS_TASK_NAME,
        vbsPath,
        nodeExecutable: process.execPath,
        adbExecutable: absAdb,
        intervalSeconds: intervalMinutes * 60,
        includeWifi,
        initialTick,
      };
    }
    throw new Error(`Unknown keep-awake action "${sub}". Use: install | status | tick | remove.`);
  }

  throw new Error('keep-awake scheduler install/status/remove is supported on macOS (launchd) and Windows (Task Scheduler). On Linux, run `keep-awake tick` from cron or a systemd user timer.');
}

// ---------------------------------------------------------------------------
// Minimal zero-dependency CLI arg parser & entrypoint
// ---------------------------------------------------------------------------

const BOOLEAN_FLAGS = new Set([
  'json', 'no-check-browser-flag', 'clean-browser', 'skip-browser-flag', 'skip-keep-awake', 'include-wifi',
  'configure-testing', 'wifi-adb',
  'keep-browser-flag', 'keep-open', 'close', 'no-accept-prompts', 'no-screenshot', 'screenshot', 'enter-vr', 'exit-vr',
  'ui-dump', 'vrruntime', 'reset-vrruntime', 'memory', 'analyze', 'help', 'h',
]);

function parseBooleanFlagValue(key, raw) {
  const v = String(raw).trim().toLowerCase();
  if (v === 'true' || v === '1' || v === 'yes') return true;
  if (v === 'false' || v === '0' || v === 'no') return false;
  throw new Error(`Boolean flag --${key} must be true/false (got: ${raw}).`);
}

export function parseCliArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '-h') { flags.h = true; continue; }
    if (!token.startsWith('--')) { positional.push(token); continue; }
    const eq = token.indexOf('=');
    const key = eq > 0 ? token.slice(2, eq) : token.slice(2);
    if (eq > 0) {
      const val = token.slice(eq + 1);
      flags[key] = BOOLEAN_FLAGS.has(key) ? parseBooleanFlagValue(key, val) : val;
      continue;
    }
    if (BOOLEAN_FLAGS.has(key)) { flags[key] = true; continue; }
    assert(i + 1 < argv.length, `Flag --${key} requires a value.`);
    flags[key] = argv[++i];
  }
  return { command: positional[0] ?? 'help', rest: positional.slice(1), flags };
}

const USAGE = `Portable Headless Meta Quest 2 / Quest 3 / Quest 3S CLI (Node 20+ built-ins only)

Usage: node scripts/quest.mjs <command> [options]

Commands:
  status      Inspect Quest 2/3/3S devices, MQST/power/guardian state, Browser flag & open tabs
  prep        Idempotent headless prep (MQST, guardian/prox/stayon, #webxr-enforce-user-activation=Disabled, --trust-origin)
  restore     Restore Quest back to physical wear (guardian, proximity, stayon, optional MQST & Browser flag)
  vr          Open any https:// WebXR URL headlessly, measure zero-CDP VrApi FPS, capture metacam/screencap screenshot
  exec        Evaluate JS, stream console/errors, or trigger Enter/Exit VR on a live Quest Browser tab
  capture     Capture rectilinear metacam screenshot, stereo screencap, MP4 video, or Android UI dump
  perf        Capture native Perfetto traces + analysis, memory snapshots, or VrRuntime clock/foveation locks
  keep-awake  Manage macOS LaunchAgent / Windows hidden Task Scheduler keep-awake (install | status | tick | remove)

Common options:
  --device <quest2|quest3|quest3s|questpro|any|SERIAL>   Target headset when multiple are connected
  --adb-path <path>  --metavr-path <path>                Override Meta Hub / PATH tool discovery
`;

async function main() {
  const { command, rest, flags } = parseCliArgs(process.argv.slice(2));
  if (command === 'help' || flags.help || flags.h) {
    process.stdout.write(USAGE);
    return;
  }
  const controller = new AbortController();
  let signalExitCode = 0;
  const onSignal = (sig, code) => {
    if (controller.signal.aborted) { process.exit(code); }
    signalExitCode = code;
    controller.abort(new Error(`Interrupted by ${sig}`));
  };
  const onSigInt = () => onSignal('SIGINT', 130);
  const onSigTerm = () => onSignal('SIGTERM', 143);
  process.on('SIGINT', onSigInt);
  process.on('SIGTERM', onSigTerm);

  try {
    let res;
    if (command === 'status') res = await cmdStatus(flags, controller.signal);
    else if (command === 'prep') res = await cmdPrep(flags, controller.signal);
    else if (command === 'restore') res = await cmdRestore(flags, controller.signal);
    else if (command === 'vr') res = await cmdVr(flags, controller.signal);
    else if (command === 'exec') res = await cmdExec(flags, controller.signal);
    else if (command === 'capture') res = await cmdCapture(flags, controller.signal);
    else if (command === 'perf') res = await cmdPerf(flags, controller.signal);
    else if (command === 'keep-awake') res = await cmdKeepAwake(rest[0], flags);
    else throw new Error(`Unknown command "${command}". Run with --help.`);

    process.stdout.write(JSON.stringify(res, null, 2) + '\n');
    if (signalExitCode) process.exitCode = signalExitCode;
    else if (['failed', 'invalid', 'no-device', 'unauthorized', 'offline', 'selection-required'].includes(res?.status)) process.exitCode = 1;
  } finally {
    process.off('SIGINT', onSigInt);
    process.off('SIGTERM', onSigTerm);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === SELF_SCRIPT_PATH) {
  main().catch(err => {
    process.stderr.write(`${err?.message ?? err}\n`);
    process.exitCode = process.exitCode || 1;
  });
}
