# MISSION REPORT — OTHER EARTHS

## Needs from you
- **Nothing is blocking.** Everything shipped, merged and deployed on its own.
- **Please check it on a real iPhone (ideally a 120 Hz Pro).** All frame timings below come from headless Chrome on a software (CPU) renderer, which runs slower than a phone GPU. The deck lowers its own resolution when frames run long. A minute on a real device will confirm it holds 60/120 fps.
- **Optional:** no image assets were added, so nothing needs licensing. Every render is procedural WebGL.

## What shipped
| PR | Phase | Contents |
|---|---|---|
| oe-plan | A | Design doc and checklist in PROGRESS.md; data build (tools/oe) |
| #52 | B | Mission Control tile with a live mini planet; deck shell; WebGL orbit + surface views; interstellar jump with light-year counter; scenario toggles; habitability dials with uncertainty bands; profile (fact vs estimate) with sources |
| #53 | C | Stand here (twilight / under the star / night); Earth comparison (true-scale slider, weight + age on-device only); transit and radial-velocity demos with the real dip / wobble; the journey; where in our sky + 3D map; speculative life; SETI record |
| #54 | D | Fullscreen star map (tap to warp); compare mode; 7.2 s entrance (skippable, once per session, reduced-motion version); ambient sound zone; 3 anomalies; cross-deck links |
| (this PR) | E | Both critic passes (24 fixes), a real arrow-button bug found while recording, entrance polish, this report |

Deep links: `#other-earths` and `#other-earths/<world-id>` (for example `#other-earths/trappist-1e`).

## The ten worlds
**How they were chosen:**
- a confirmed planet (NASA Exoplanet Archive);
- rocky or likely rocky (PHL Terran/Subterran, or a density consistent with rock and water);
- inside the habitable zone, with the conservative zone preferred and the optimistic zone only for a top Earth Similarity Index;
- ranked by ESI, measurement quality and relevance to JWST.

**The list:**
1. Proxima Centauri b
2. Teegarden's Star b
3. Wolf 1069 b
4. TRAPPIST-1 e
5. TRAPPIST-1 f
6. LHS 1140 b
7. TOI-700 d
8. Kepler-1649 c
9. Kepler-186 f
10. Kepler-442 b

The full table and per-world sources are in **OE-SOURCES.md**. The underlying sources are:
- NASA Exoplanet Archive (Planetary Systems Composite);
- PHL Habitable Worlds Catalog;
- STScI/NASA (JWST TRAPPIST-1 e);
- Kiang et al. 2007 (photosynthesis under other stars);
- the published SETI searches (Breakthrough Listen BLC1; Tusay et al. 2024 for TRAPPIST-1);
- NASA (Voyager 1 reaching one light-day on 18 Nov 2026).

Where no dedicated technosignature search could be verified, the panel says exactly that.

## How the science is kept honest
- **Label:** every render, orbit and surface alike, carries the permanent label "SCIENTIFIC VISUALIZATION — based on current models; no exoplanet has been photographed in this detail."
- **Star and light:** star colour comes from Teff, and the light falling on the planet is tinted by it. The star's disc is drawn at its true angular size.
- **Tidally locked worlds** use eyeball climates, with a fixed substellar point. Only worlds whose locking is "very likely" or "likely" are drawn locked.
- **Scenario toggles** appear wherever the science allows more than one outcome (eyeball vs dry, ocean vs airless, snowball, greenhouse and so on).
- **No invented moons.** The skies show the real sibling planets at true relative sizes. Their positions are illustrative, their motion is sped up 2,000×, and the panel says so.
- **Every figure is marked Fact or Estimate,** with uncertainty bands where measurements exist. Minimum masses are shown as "≥".
- **The transit demo** uses the real (Rp/Rs)² depth and exact disc overlap, crossing the star's centre, with limb darkening ignored (stated). **The RV demo** uses the measured K.

## Design doc
In PROGRESS.md ("Design doc"). The colourway is deep ocean teal → aurora violet → star-rose (no gold). There is one GL context, a single fragment shader, and a sticky stage with a reading sheet that slides over it (two columns on desktop).

## Critic pass 1 — designer (12)
1. The planet now clears the Orbit / Stand-here controls on portrait screens (framing comes from the aspect ratio).
2. The dial "EARTH" tick label no longer collides with the value at the ends of an arc.
3. The swipe hint is simplified to "Swipe to jump to the next star".
4. The reading sheet fades during a jump instead of swapping abruptly.
5. The previous / next arrows announce their destination world (screen readers).
6. A dashed ring marks the tiny planet in the transit demo so you can find it.
7. Star-map labels avoid overlapping each other near the Sun.
8. The top bar names the current world, so you keep your place while reading.
9. The Mission Control tile says which world is in the porthole.
10. Tapping the region card dismisses it.
11. The hint text matches the mode ("Drag to look around the sky" in surface view).
12. A scenario switch gets a brief crossfade on the render, so the change reads as deliberate.
- Plus: the entrance Earth limb now stays in frame long enough to read, the Milky Way band is denser, and the ten points are bigger.

## Critic pass 2 — planetary scientist (12)
1. Equilibrium-temperature wording: a blackbody estimate whose assumed reflectivity differs by study. It no longer claims "like Earth", and it notes Earth's 255 K vs a 288 K surface.
2. Fixed an inverted year-length sentence ("one Earth year lasts N of its years").
3. Day length no longer claims locking as fact ("if locked, as expected" / "may be locked").
4. The surface sky states what is to scale (the star) and what is illustrative (sibling positions, ×2000 motion).
5. The Voyager 1 line is verified against NASA (one light-day on 18 Nov 2026) and sourced.
6. "At least" gravity for minimum-mass worlds now explains why.
7. Radius estimates for radial-velocity worlds say they come from the minimum mass and carry no error bar.
8. Only "very likely" / "likely" locked worlds render locked. Kepler-186 f ("possible") now spins.
9. The Milky Way caption reads "hundreds of billions of suns", not "a hundred billion".
10. The star maps state their frame (equatorial) and the log distance scale.
11. The transit geometry is stated (central crossing, limb darkening ignored).
12. The region name for spinning worlds reads "Night side", not "Permanent night side".

## Bug found while recording
- **Problem:** pressing a stage arrow dropped its centring transform, so the button jumped 38 px mid-press and the click could land on the canvas.
- **Fix:** the arrow now keeps its centring transform while pressed. A regression check is in hk-test/s_nav.mjs.

## Performance
- **Weight added:**
  - Eager: other-earths-boot.js (6.0 KB raw / 2.3 KB gzip), plus the tile CSS and HTML (about 3 KB).
  - Lazy: about 141.6 KB raw / 44.7 KB gzip. That is other-earths.js 69.0 / 22.6, other-earths-gl.js 23.0 / 9.1, other-earths-data.js 28.6 / 7.6 and other-earths.css 21.0 / 5.4.
  - The service worker precaches the lazy files with the boot stamp.
- **Memory:** flat. The JS heap measured 6.41 MB before; 6.84 MB after the first open/close; then 6.86, 6.87, 6.89, 6.90 and 6.90 MB over five more cycles. No DOM is left behind, and the GL context is lost/disposed on close.
- **Frames:** 30 fps (median 33.2 ms) in headless Chrome with *software* GL at quality 0.5. This is a CPU stand-in, not a phone GPU.
- **Built-in safeguards:**
  - DPR is capped at 1.25 on phones and 1.5 on desktop.
  - Adaptive resolution steps down at frames over 21 ms and back up under 11 ms.
  - Rendering pauses when the tab is hidden or the sheet covers the stage.
  - The tile's mini planet only renders while visible and while no deck covers the hub. It is released when the deck opens and capped at 30 fps.
  - Reduced motion: no idle drift, no streaks, a still entrance composition, and a crossfade for jumps.
- **Console errors:** none across every scenario at 430×932 and desktop.

## Recordings
At 430×932 and 1280×800, boot trimmed:
- entrance;
- swiping;
- surface view;
- transit demo (plus the RV demo);
- Earth comparison;
- overview map.

## Handoff notes
- **Version stamps:** the boot's internal `V` must equal the `other-earths-boot.js?v=` stamp in index.html, because the service worker precaches the lazy files with it. It is currently 20261128o4.
- **Updating the data:** edit tools/oe/nea.json and hwc.json, or refetch them, then run `python3 tools/oe/build.py` to regenerate other-earths-data.js and OE-SOURCES.md.
- **Tests:** hk-test/s_oe1 (shell, jump, surface), s_oe2 (panels), s_oe3 (entrance, map, compare, anomalies), s_oeperf (heap / frames), r_oe (recordings).
- **Renderer API:** `OEGL.create(canvas)` provides setWorld, setView, setMode, pick, render, resize, quality, setScenario, dispose.

## Revert
- To remove the whole deck, revert the merge commits of PRs #52–#55 in reverse order: `git revert -m 1 <merge>` for each.
- To hide only the tile, delete the `#oe-launch` button from index.html. The deck stays reachable by deep link.
