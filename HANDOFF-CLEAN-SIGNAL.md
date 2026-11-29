# CLEAN SIGNAL + BEAM ME UP — handoff notes (2026-11-28)

## Part 1: iPhone glitches (PR #49), root causes

**1. Warped hub scene (planet becomes a tall oval)**
- **Cause:** `hub-spectacle.js` sized the WebGL bitmap and the planet layout from the card once, then again only on `window.resize` (120 ms debounce). The canvas is CSS-sized to the card, and the card keeps growing after load with no window resize:
  - the First Contact tile arrives,
  - the Random Signal bar and the daily strip mount,
  - web fonts load,
  - iOS toolbars change the visual viewport,
  - bfcache restores keep stale sizes.

  The browser then stretched an old bitmap vertically. Measuring with `getBoundingClientRect` also picked up entrance transforms.
- **Fix:**
  - Measure `clientWidth/clientHeight` (untransformed).
  - Re-measure on a ResizeObserver on the card, plus `visualViewport` resize, orientationchange, DPR change and pageshow.
  - Resize and redraw synchronously inside the observer callback, which runs after layout and before paint, so a stretched frame is never painted.
  - Every 16th frame and every loop start also check the size.
- **Test:** 30 cold loads (mixed timing), 5 reloads, 5 back/forward (bfcache), 5 viewport changes and late card growth. Each was sampled at 60/400/1500/3500 ms: **0 of 184 samples stretched** (max 0.13%). The old build: 129 of 184 stretched, up to 192%.

**2. Vault tile content escaping onto the Watch tile**
- **Cause:** the First Contact featured tile was created by a deferred script after the first paint, with its CSS injected by JS. It pushed every tile down while the hub intro was transitioning `transform` + `filter: blur`. iOS WebKit left the Vault tile's composited sub-layers (its animated glyph) at their old position: one tile up, over Watch, with the Vault tile itself left empty.
- **Fix:**
  - The First Contact tile and its CSS are now static, so the grid never shifts after first paint; `first-contact-boot.js` binds to the existing tile.
  - Every tile gets `contain: layout paint style` and `translateZ(0)`.
  - The intro no longer blurs.
- **Test:** 12 loads (36 probes) and 10 round trips through Atlas, Watch, Vault, World and First Contact. **0 elements outside their tile, 0 overlaps.**

**3. Top bar overflow**
- **Fix:** one capsule that never wraps:
  - rank chip,
  - alerts antenna,
  - audio speaker icon (masked SVG),
  - SYSTEM STANDBY as a status light, which keeps its text for VoiceOver.

  The audio script adopts the rank pill and alerts chip if they mount first; that race produced extra rows.
- **Test:** fits at 320, 375, 390, 393, 402, 414, 430 and 440 px in standalone mode with alerts on.

**4. Duplicate "COMMANDER BEAN // MISSION CONTROL"**
- **Fix:** removed from the top bar; the hero keeps it.

**5. First Contact chapter header cramped**
- **Cause:** index.html's site-wide `header { display: flex; justify-content: space-between }` leaked into `<header class="fc-ch-h">`.
- **Fix:** it is now block layout. The new top-bar rules are scoped to `.wrap>header` so they can't leak the same way.

**6. Sweep**
- **Tool:** a geometry checker (narrow text columns, elements past the screen edge, sideways page scroll).
- **Coverage:** every deck state at 375 and 430 px: hub, Atlas, globe and dossier, Watch and entry, Vault and file, First Contact map and all 8 chapters, Decrypt, Agent File.
- **Result:** clean.
- **Also fixed:** the service worker no longer requests 7 bogus template URLs.

## Part 2: the beam-up entrance (`fc-beam.js`, lazy)

**Timeline (~7 s):**

| Time | What happens |
|---|---|
| 0–0.9 s | The hub darkens. |
| 0.35–2.1 s | A saucer glides in; 11 underside lights ripple in sequence. |
| 1.8 s on | A tractor beam falls, with bands sliding up and particles rising (≤160, ≤110 on phones). |
| 2.2 s | The page lifts away up the beam. |
| 3.9–5.6 s | The camera rises through the beam into the saucer (×10 zoom). |
| 4.8–5.6 s | Light bloom. "Welcome aboard, Cadet." appears in the bloom; the deck opens underneath. |
| 5.85 s | The line leaves. |
| 5.8–6.7 s | The veil lifts off the briefing space. |

- **Plays:** once per session, on the first launch from Mission Control.
- **Skip:** the Skip button (focused for VoiceOver and the keyboard) or Escape.
- **Reduced motion:** an opaque beam-of-light fade with the line, about 1.9 s.

**Audio:**
- a hum (saw + sine through an opening lowpass, with a 6 Hz ripple),
- 26 beam tones in E Lydian,
- a whoosh into the ship,
- a warm E-major arrival chime.

**Zones and crossfades:**
- New zones: `beam` (the hub music fades under the beam-up) and `fc` (the theme rises under the arrival chime).
- `fc-open` is checked before `fc-beaming`, so there is no silent gap.

**Performance:**
- The beam canvas alone holds 60 fps (p50 16.7 ms) even on the CPU-only headless renderer.
- The hub WebGL pauses once the page lifts, so the GPU is free for the beam.

## Part 3: "First Light", the First Contact theme (`sound-barrier.js`, `fcTheme`)

An original generative score, synthesized live with no audio files:
- **Mode, tempo, cycle:** E Lydian, 66 BPM, a 16-bar cycle (~58 s).
- **Harmony:** Emaj9 → F#/E (the Lydian lift) → C#m9 → Amaj9.
- **Layers:**
  - breathing pads,
  - a triangle arpeggio through the echo,
  - a bell melody every other half-cycle,
  - a deep sine root,
  - signal textures: distant pings, telemetry chirps, filtered breaths.
- **No drums.**
- **Playback rules:**
  - plays only when site audio is on, after a tap;
  - fades in over 3.5 s;
  - sits below the hub music (RMS 0.017 vs 0.022).

**Events:**
- `SignalAudio.fcEvent('swell')` on a chapter's first completion: the filter opens, a bell cascade, a lift.
- `fcEvent('flourish')` at Cadet → Agent: a two-octave run, a pad bloom, a bell chord.

**Crossfades** use the zone system: the old bed fades over 1.4 s while the new one fades in. Every envelope is ramped, so there are no clicks.

## Part 4: living space (`first-contact.js`, `starfield`)

**What's on the canvas:**
- **Layers:** a pre-rendered far star layer and nebula (half resolution), plus up to 90 twinkling near stars. All three parallax with the page scroll.
- **Events:** a shooting star every 9–20 s, a slow comet every 55–80 s, a distant saucer silhouette once per chapter.
- **Reactions:**
  - a 22-star shimmer from the card on a correct answer;
  - the sky brightens on chapter completion;
  - the sky lights up at promotion.

**Performance:**
- one canvas, 30 fps;
- 15 fps with no new events while a card is dragged or the story rail scrolls;
- paused when the deck is hidden or closed (the old loop never stopped);
- DPR capped at 1.5.

**Reduced motion:** a still frame.

## Also fixed
- The hub WebGL kept rendering under First Contact, the Vault, the globe, Decrypt, the Agent File and reconstructions. It now pauses under every full-screen deck.
- First Contact's lazy files used a stamp different from the HTML stamp, so the service worker precached the wrong URLs. Both now match.

## Critic pass (implemented)
1. Hub paused under every deck.
2. First Contact star loop no longer leaks after close.
3. Stamp mismatch with the service worker fixed.
4. Theme crossfades under the chime (no silent gap).
5. Theme level set below the hub.
6. Welcome line shown only in the bloom; Skip hides on arrival.
7. Reduced-motion overlay is opaque and readable.
8. Capsule adopts late pills.
9. Header rules scoped.
10. Tiles get their own layer and paint containment.
11. Sky calms during swipes and rail scrolls.
12. Star and nebula visibility tuned.
13. Hub paused during the beam lift.
14. Escape listener cleaned up; Skip focused.

## Recordings (iPhone size)
- `beam-up-with-audio.mp4` — the hub theme, then the beam-up with its audio crossfading into First Light.
- `chapter.mp4` — swipes with shimmer, then a chapter completing with the sky brightening.
- `hub.mp4` — the hub after the fixes.

## Revert
- **Whole mission:** `git revert -m 1 <merge sha>` for this PR and for #49, then push; Pages redeploys.
- **Beam-up only:** delete `fc-beam.js`. The boot falls back to the old entrance.
