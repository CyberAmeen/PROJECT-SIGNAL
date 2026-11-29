# MISSION REPORT — OTHER EARTHS: TECHNICOLOR

## Needs from you
- **Please look at it on a real iPhone, in both bright and dim light.** I can't test on a device here.
  - The new shader costs about 1.9× the old one per frame. Measured head to head on the same frames with a CPU renderer: 34.2 ms vs 17.6 ms at 430×600.
  - Phone GPUs are far faster than that renderer. The deck also lowers its internal resolution automatically if frames run over 21 ms, and raises it again under 11 ms.
  - If you see a stutter, tell me the model and I'll lower its starting quality.
- **Nothing is blocked.** No new image assets were added, so nothing needs licensing.

## What changed
- **Art direction: space opera.** Each world now has its own palette, signature feature, night look, nebula backdrop and ambient sound tint (the tint plays only when site audio is on).
- **Science still seeds the look:**
  - star colour from Teff;
  - eyeball oceans where tidal locking is likely; spinning worlds where it isn't;
  - dark, red-tuned plant colours on red-dwarf worlds.
- **Render label** is now "ARTISTIC VISUALIZATION — inspired by scientific models; no exoplanet has been photographed in this detail."
- **Facts unchanged.** The facts panel, dials and profile are untouched and stay strictly scientific.
- **One scenario per world.** The scenario toggles are gone. Each world shows its most life-friendly scenario, with one line in the panel: "Shown in its most life-friendly scenario. Some models suggest harsher conditions."
- **No ugly dark sides:**
  - Every world opens lit at a three-quarter angle (about 77% of the disc in daylight), with the star's light leaking in at the frame edge.
  - When idle, the camera drifts gently and eases back to the lit side.
  - The night side is a blue-violet palette under starlight and sibling fill, with aurora curtains, a warm twilight wash and a rim glow. Per-world night features are marked Speculative in a new Signature card.
- **Crisp sun glint.** A tight specular glint on water and sparkle on ice replaces the old glow blob.
- **Render quality:**
  - analytic anti-aliased planet edge;
  - mipmapped surface fields (2048×1024 on desktop, 1024×512 on phones) with procedural close-up detail;
  - bump relief;
  - two drifting cloud layers with soft shadows;
  - per-world storm systems;
  - atmosphere halo and rim;
  - bloom on stars;
  - ACES tone mapping plus a per-world colour grade and saturation.
- **Swiping is a journey.** Light streaks shift from the current world's palette to the next one's, and the new system blooms in. A hop within TRAPPIST-1 now counts in AU ("Same star system"), not "0 light-years".
- **Stand Here** uses each world's palette:
  - sea worlds get a glitter path toward the star;
  - ice worlds get sparkle (and glowing cracks on TRAPPIST-1 f);
  - land worlds get their own ground colours, including the flora;
  - night skies get aurora and the world's nebula;
  - TRAPPIST-1 e's siblings hang large.

## Stand Here variety (follow-up, from your note)
Each world's surface view now has its own scene: horizon silhouettes, sky clouds and ground details.

| World | Stand Here scene |
|---|---|
| Proxima b | Violet ice ridges under a crimson sky; ice floes on the ruby sea when you stand under the star; strong flare aurora at night |
| Teegarden b | The vortex's spiral arms sweeping overhead; a lime sea; lightning at night |
| Wolf 1069 b | Amber canyon walls opening toward the star; glowing geothermal seams at night |
| TRAPPIST-1 e | Turquoise sea, low coral islands and reefs, huge sibling planets; glowing shoreline at night |
| TRAPPIST-1 f | Pearl ice field with luminous cracks and ice mounds |
| LHS 1140 b | Jagged pressure ridges; the cobalt sea when you stand under the star |
| TOI-700 d | A violet-black forest skyline over an emerald sea |
| Kepler-1649 c | A mirror-white salt flat with cyan lakes among rose dunes; no clouds |
| Kepler-186 f | Magenta frond silhouettes on a tangerine shore |
| Kepler-442 b | Storm towers on the horizon and cloud bands overhead over a sapphire sea |

At night, aurora-signature worlds keep strong curtains; the others are led by their own nebula.

## Fix: no more "barrier" stripes (follow-up, from your screenshots)
- **Cause:** four worlds are drawn as tidally locked "eyeball" planets. With the default camera, each one's ocean edge sat almost on the planet's limb, so its ice ring squashed into a straight vertical stripe.
- **One round eye:** only LHS 1140 b keeps a clean, round eye (its signature), and it now opens face-on.
- **Natural edges:** Proxima b, Wolf 1069 b and TRAPPIST-1 f get irregular, floe-strewn ice edges at world scale. Proxima's ice now sits mostly beyond the terminator.
- **Better opening angle:** each of these three opens with its sea turned toward you.
- **Textured ice:** ice now has tone and texture variation instead of a flat white band.

## The ten worlds
| World | Palette | Signature feature (artistic) | At night |
|---|---|---|---|
| Proxima Centauri b | Crimson & ember | A ruby ocean under a huge flaring red sun, ringed by violet ice | Flare-driven aurora curtains |
| Teegarden's Star b | Lime & gold | A planet-sized cloud vortex spinning forever beneath the star | Lightning in the vortex (speculative) |
| Wolf 1069 b | Amber & gold | Glittering canyons cut through amber ice, around one warm sea | Geothermal glow along the canyons (speculative) |
| TRAPPIST-1 e | Turquoise & coral | A jewel ocean world with its six sibling planets hanging huge in the sky | Bioluminescent coastlines (speculative) |
| TRAPPIST-1 f | Pearl & aquamarine | A glowing sea open beneath the star, framed by crackled, luminous ice | Light glowing up through the ice cracks (speculative) |
| LHS 1140 b | Ice-white & cobalt | One vast round ocean staring out of a frozen shell | Starlit ice under polar aurora |
| TOI-700 d | Emerald & violet | Continents dark with purple-black forests, tuned to a red star | Bioluminescent coastlines (speculative) |
| Kepler-1649 c | Rose & copper | Pink deserts, white salt flats and brilliant cyan lakes | Lakes glowing faintly with life (speculative) |
| Kepler-186 f | Tangerine & magenta | Warm seas edged with magenta-red flora | Bioluminescent magenta shores (speculative) |
| Kepler-442 b | Deep sapphire | Towering white storm spirals over bright cloud bands | Lightning inside the storms (speculative) |

- **No shared dominant colour.** The dominant hues run crimson, tangerine, amber, lime, emerald, turquoise, pearl, sapphire, ice-white and rose, so no two worlds share one.
- **No invented moons or rings.** Only real sibling planets appear in the sky.

## Critic passes
**Designer**
1. Removed the nebula overkill. Space is now dark with nebula wisps.
2. Replaced the thick orange terminator stripe with a soft warm wash.
3. The halo is thinner and calmer.
4. The glint is now a crisp highlight, not a blob.
5. Auroras became vertical curtains instead of a flat line.
6. Night sides gained texture and contrast instead of a flat tint.
7. The star's light leak is subtler and no longer a muddy edge.
8. Stand Here skies keep their palette: the glow around the sun is narrowed and atmosphere-tinted, and sky saturation is restored.
9. Sibling discs are lit and tinted.
10. Ice cracks glow in the TRAPPIST-1 f surface view.
11. The bloom flash on arrival is softened.
12. The sheet's accent and title gradient follow the world's palette.
13. The swipe dots preview every world's colour.
14. The entrance's ten points ignite in each world's own colour.
15. The tile porthole shows the new looks.

**Planetary scientist**
1. Every render now says ARTISTIC; facts, dials and profile are untouched.
2. Night features are labelled Speculative where they are.
3. A same-system hop is measured in AU (TRAPPIST-1 e to f is about 0.009 AU), not "0 light-years".
4. Locking stays seeded by the data: Kepler-186 f and Kepler-442 b spin; the likely-locked worlds don't.
5. The Stand Here note discloses that the star is drawn larger than its true size, sibling positions are illustrative, TRAPPIST-1 e's siblings are enlarged, and orbital motion is sped up 2,000×.
6. The Signature card explains what is artistic and what science seeded it.
7. No invented moons or rings.
8. Each world shows the "most life-friendly" scenario its own data lists first.

## Performance
- **Weight:** the lazy deck grows from about 141.6 KB to 157 KB raw (44.7 → 50.4 KB gzip). The renderer is 36.5 KB / 14.0 KB gzip. The eager boot is unchanged at 6.0 KB.
- **Memory:** flat. The JS heap measured 6.89, 6.91, 6.93, 6.93, 6.95 and 6.95 MB over six open/close cycles, with no leftover DOM.
- **Disposal:** GL textures (surface field + backdrop) and programs are disposed on close.
- **Safeguards:** pixel ratio is capped at 1.5, adaptive resolution is on, and rendering pauses when hidden or covered.
- **Frame cost:** relative CPU-renderer numbers are above. Real-device fps still needs checking.
- **Console errors:** none in any test at 430×932 or desktop.

## Deliverables
- `oe-technicolor-contact-sheet.png` (all ten worlds, day and night, with palettes and features)
- `oe-technicolor-swipe-iphone.mp4` (a full swipe-through at iPhone size)
- Stand Here clips for TRAPPIST-1 e, LHS 1140 b and Kepler-442 b

## Handoff
- **Looks live in one place:** `LOOK` in other-earths-gl.js holds each world's palette, flags, swatches and text. The deck, tile, entrance and sound read them from there (`OEGL.look(id)`).
- **Version stamp:** other-earths-boot `V` must match its `?v=` stamp in index.html. It is now 20261128t1, and sound-barrier is t1.
- **Tests:** hk-test s_tc (day/night renders), s_tc2 (zoom + surface), s_tc3 (same-system hop), plus s_oe1–3 and s_oeperf.

## Revert
- To restore the previous scientific look and the scenario toggles, run `git revert -m 1 <merge of this PR>`.
