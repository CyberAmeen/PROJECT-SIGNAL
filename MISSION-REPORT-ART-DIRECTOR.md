# MISSION REPORT — ART DIRECTOR

_2 December 2026. Live at https://cyberameen.github.io/PROJECT-SIGNAL/_

## 1. Needs from the owner (read this first)

1. **Look at the type on your phone.** 267 text sizes were raised to the 11 px floor in one sweep. Six decks were checked at iPhone size and nothing clipped, but two hub labels now wrap onto a second line (the "Observation Deck / Online" strip and the First Contact tile eyebrow). Intel stories could not be checked without the live feed.
2. **Art Bible audit (section 11): closed except two items.** Still open: glass on glass in Intel (15), which needs the live feed to check, and multi-value corner radii. Closed in the last passes: type floor, one green, corner radii, hub tiles, tap targets, button tracking capped at .16em, near-white text unified in First Contact, Other Earths and the Codex, scan lines off the Atlas dossier, glow off hub body text.
3. **Phase 5 illustration upgrade: two items not done.** The capture card now wears the same five rarity frames as the Codex. Not done: redrawing the 27 older Long Watch renderings, and a new scene family for Intel. Both are fresh illustration work, not fixes, and Intel cannot be checked without the live feed.
4. **Real images for the Long Watch** need commons.wikimedia.org and upload.wikimedia.org allowed in your network settings.

## 2. What shipped

| Phase | Result |
|---|---|
| 1. Art Bible | `PROJECT-SIGNAL-ART-BIBLE.md`: the BEACON mark, palettes, type, five radii, glass and glow rules, icon rules, rarity tiers, motion (now restraint-first), share cards, and a measured audit. |
| 2. Icon system | 63 glyphs in one family (`ps-icons.js`) with a deck accent each; rank insignia and the Bean crest (`ps-insignia.js`); medallion emblems on the hub tiles. |
| 3. Identity art | App icon, maskable icons and eight iPhone launch screens carry the BEACON mark (already in `app/`, confirmed this pass). Codex rarity cards. Vault folders with real page thumbnails, stamps and steel chrome. |
| 4. Share images | 252 share cards (1200 × 630) with a share page each: decks, 10 planets, 69 Vault files, 92 Long Watch records, Atlas cases, Daily Decrypt. Planet cards now take their colours from the data: the planet from its equilibrium temperature, the star from its temperature. |
| 4b. Share buttons | One Share action (`ps-share.js`) on every Long Watch record, Atlas case and Vault file. It opens the phone's share sheet, or copies the link on desktop. |
| 5. Illustration | See needs, item 3. |
| Audit fixes | 11 px type floor in the stylesheets; one signal green; Vault viewer controls at 44 px; earlier: icon mix-ups, Unicode shapes as icons, tap targets on hub, Intel and Atlas. |

All art is original. No real organisation's logo, no real person's likeness, no copyrighted character. Renderings are labelled on the image, and hoax renderings say so.

## 3. Critic pass (as a studio art director)

1. Too much moved at once. Fixed by the motion-restraint pass (`calm.css`).
2. Four greens read as four brands. Fixed.
3. 8 px eyebrows were unreadable on a phone. Fixed in CSS.
4. Planet share cards all looked like the same planet. Fixed: three planet palettes and three star glows from the data.
5. Records had no way out to a friend. Fixed: Share on every record.
6. The Atlas radar band sat frozen on the map after the motion pass. Fixed: removed.
7. Hub labels wrap after the type bump. Open: needs a letter-spacing or copy trim.
8. Deck tiles still use five unrelated gradients. Open.
9. Corner radii still vary from 6 to 30. Open.
10. New Long Watch renderings are simpler than the best older ones (Rendlesham, Hessdalen). Open: a second art pass.
11. Share cards for Long Watch records use the deck emblem, not the record's own picture. Open.
12. Body fonts differ between decks. Open.

## 4. Performance

- Nothing added to the first load except `ps-share.js` (0.6 KB gzip) and `calm.css` (2 KB gzip).
- Share images and pages (23 MB in `share/`, plus `s/`) are never loaded by the app; only link previews fetch them.
- Fewer running animations than before the mission: the hub went from dozens of looping CSS animations to 2.
- Long Watch scroll: 60 frames per second in headless Chrome at iPhone size (a desktop emulating a phone, not a real iPhone).

## 5. How to revert

Each shipment is one merge commit; `git revert -m 1 <sha>`.

| Shipment | Merge commit |
|---|---|
| Art Director 1 (bible, icons) | 12944b4 |
| Art Director 2 | 09ce49d |
| Art Director 3 | b62c008 |
| Art Director 4 (share cards) | f728365 |
| Vault textures | 16256f9 |
| Motion restraint 1 / 2 | d96479b / 84592f2 |
| Art Director 5 (this pass) | see PROGRESS.md |

To undo only the type-size sweep or the green change, revert Art Director 5.
