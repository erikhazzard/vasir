# Interface: expressive, playful, and live surfaces

Read with [interface.md](interface.md), and with [app.md](app.md) whenever the surface has forms, dialogs, menus, components, or touch. For a game's interface, use [game-ui.md](../game-ui.md) instead.

These rules govern consumer, social, collaborative, creative, and playful web interfaces — not routine utility dashboards or enterprise CRUD forms. Every choice here stays subordinate to the Quality Ladder in [interface.md](interface.md): tactile craft never breaks task completion, keyboard access, stability, or `prefers-reduced-motion`.

## Graduated live presence

When real-time presence actually exists and changes what the user does next, treat it as a spectrum instead of a binary dot or a static timestamp. Never fake presence or inject live urgency into async tools.

- **Distinguish four states:** arriving (brief, noticeable entry cue), active here (solid, foregrounded), present elsewhere in the app (a quieter partial-attention cue such as a muted or outlined ring), and departing (a brief contextual exit cue). Never encode state in color alone; pair it with shape, ring style, or an accessible label.
- **Handle mid-session departures cleanly.** In shared live modes (co-editing, live prompts, collaborative sessions), pause or freeze the shared state immediately when a participant leaves and offer an explicit wait, continue solo, or exit path rather than leaving the remaining user in an ambiguous stall.

## Spatially anchored shared feedback

When users react to, point at, or annotate shared content, anchor the feedback where the user acted rather than detaching it into a generic footer counter or activity log.

- **Choose the anchor to match the layout.** On reflowing prose or structured UI, anchor to the semantic element or text range with a relative offset; inside fixed-aspect media or canvases, store normalized coordinates (`% x, % y`) so placement holds across screen sizes. Clamp anchored pins inside container bounds so nothing clips off-screen.
- **Keep UI chrome icons clean.** User-authored reactions and stickers may be expressive, including emoji, while the surrounding UI chrome still obeys the entry file's rule against emoji as icons, bullets, or section markers.

## Direct manipulation, morphs, and tactile feedback

Prefer making the object itself responsive over wrapping every interaction in modals, forms, or hard page cuts.

- **Direct manipulation over modal proxies.** Where an adjustment is continuous or exploratory (scrubbing a rating, dragging to sort, cycling options), let the user manipulate the surface directly with velocity-preserving spring settle (`bounce: 0.1–0.2`) and an equal keyboard/button path. Keep standard forms for precise multi-field or high-stakes edits.
- **In-place morphs over abrupt view swaps.** Transition between closely related local states (editing inline, expanding a card, closing a live session) with compositor-safe FLIP, layout animation, or View Transitions so spatial continuity holds. Keyboard-triggered and high-frequency switches stay instant (`0ms`).
- **Non-blocking micro-feedback on committed actions.** Reward pointer/touch taps, threshold crossings, and committed actions with crisp, localized feedback (subtle press spring, reaction ripple, elastic edge resistance) that adds zero input latency and reverses cleanly on interruption. Never animate individual keystrokes, focus rings, or rapid keyboard navigation.
- **Carry user identity into incidental surfaces.** Reflect the user's chosen accent, avatar styling, or preferences inside shared cursors, reaction marks, and milestone surfaces instead of falling back to generic chrome.
- **Earn rare anticipation pacing.** For low-frequency reveals, matches, or discovery moments, a short anticipation beat (cycling states or accelerating motion resolving cleanly into the result) builds suspense. Every beat must show visible progressive state, stay immediately skippable or interruptible, simplify to an instant or calm opacity reveal under `prefers-reduced-motion`, and never pad routine loading or ready utility actions.

## Synchronized sound and haptics

Audio and haptics sharpen physical feel only when choreographed to the visual motion. If you cannot match the timing, leave them out.

- **Compose to the motion curve.** Design the visual interaction first, then match sound attack, duration, and weight to that exact timing — grouped into one coherent sonic family by action type (arrival, departure, confirm, toggle, alert) rather than mismatched stock beeps. Fire paired visual and haptic cues simultaneously.
- **Layered, opt-out, and quiet by default.** Audio and haptics never carry meaning alone; always pair them with visual state. Keep frequent cues ultra-short and quiet, respect tab visibility and user mute preferences, provide an obvious mute control, and keep desktop productivity surfaces silent unless the user enables sound.
- **Respect web-platform limits.** Feature-detect `'vibrate' in navigator` (iOS Safari does not support the Vibration API), unlock `AudioContext` only inside a direct user gesture, and never emit broken `<audio>` references to unbundled asset paths — use lightweight Web Audio synthesis only when no audio assets ship and sound genuinely serves the experience, or omit it cleanly.
