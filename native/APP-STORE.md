# Project Signal for iPhone — App Store kit

Everything for the listing, plus the one-time setup you do in your browser. No Mac needed at any step.

---

## Part 1 — One-time setup (after your Apple Developer account is approved)

Do these in order. Each step is a web page. Copy the values into a note as you go; you'll paste them into GitHub in step 6.

### 1. Find your Team ID
1. Go to **developer.apple.com/account** and sign in.
2. Scroll to **Membership details**. Copy the **Team ID** (10 characters, e.g. `A1B2C3D4E5`).

### 2. Register the App Group (lets the widgets read today's puzzle)
1. developer.apple.com/account → **Certificates, IDs & Profiles** → **Identifiers**.
2. Click **+** → choose **App Groups** → Continue.
3. Description: `Project Signal`. Identifier: `group.io.github.cyberameen.projectsignal` → Continue → Register.

### 3. Register the two App IDs
**The app:**
1. Identifiers → **+** → **App IDs** → **App** → Continue.
2. Description `Project Signal`. Bundle ID: **Explicit**, `io.github.cyberameen.projectsignal`.
3. Under Capabilities tick **App Groups** and **Push Notifications**. Continue → Register.
4. Open the new App ID again. Next to App Groups, click **Configure**, tick `group.io.github.cyberameen.projectsignal`, Continue → Save.

**The widgets:**
1. Identifiers → **+** → App IDs → App → Continue.
2. Description `Project Signal Widgets`. Explicit Bundle ID: `io.github.cyberameen.projectsignal.widgets`.
3. Tick **App Groups** only → Register. Then open it, **Configure** App Groups, tick the same group, Save.

### 4. Create the push key (for Gold Signal and breaking-story alerts)
1. Certificates, IDs & Profiles → **Keys** → **+**.
2. Name `Signal Push`. Tick **Apple Push Notifications service (APNs)**. If asked, choose **Sandbox & Production**. Continue → Register.
3. **Download** the `.p8` file. Apple lets you download it only once, so keep it safe.
4. Copy the **Key ID** shown on that page.

### 5. Create the App Store Connect API key (lets GitHub build and upload)
1. Go to **appstoreconnect.apple.com** → **Users and Access** → **Integrations** tab → **App Store Connect API** → **Team Keys**.
2. If asked, click **Request Access**, then accept.
3. Click **+** (Generate API Key). Name `GitHub`. Access: **Admin** (needed so GitHub can create the signing certificate for you). Generate.
4. Copy the **Issuer ID** (top of the page) and the key's **Key ID**.
5. **Download API Key** (`.p8`). Again, only once.

### 6. Put the six values into GitHub (never anywhere else)
1. Open **github.com/cyberameen/project-signal** → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**.
2. Add each of these (name exactly as written):

| Secret name | Value |
|---|---|
| `APPLE_TEAM_ID` | Team ID from step 1 |
| `ASC_KEY_ID` | Key ID from step 5 |
| `ASC_ISSUER_ID` | Issuer ID from step 5 |
| `ASC_KEY_P8` | Open the step 5 `.p8` file in a text editor and paste **all** of it, including the BEGIN/END lines |
| `APNS_KEY_ID` | Key ID from step 4 |
| `APNS_KEY_P8` | Full contents of the step 4 `.p8` file |

Tip from an iPhone: open the `.p8` in the Files app → share → Copy, or open it in a text app and Select All.

### 7. Create the app record
1. appstoreconnect.apple.com → **Apps** → **+** → **New App**.
2. Platform **iOS**. Name **Project Signal**. Primary language **English (U.S.)**. Bundle ID: pick `io.github.cyberameen.projectsignal`. SKU: `project-signal-ios`. User access: Full Access. Create.

### 8. Turn on iPhone alerts in SENTINEL
1. GitHub → **Actions** → **SENTINEL deploy to Cloudflare** → **Run workflow** → Run.
2. It copies the push key into Cloudflare as encrypted secrets. The log should say `APNs secrets set`.

### 9. Build and send to TestFlight
1. GitHub → **Actions** → **iOS app** → **Run workflow** → set **upload** to `true` → Run.
2. About 15–25 minutes later the build shows up in App Store Connect → your app → **TestFlight** (it says "Processing" for a few more minutes).
3. After that, a new TestFlight build is uploaded automatically each night if the app changed that day.

### 10. Install it on your iPhone
1. In App Store Connect → TestFlight → **Internal Testing** → **+** to create a group (e.g. `Me`) → add yourself → add the build.
2. Install **TestFlight** from the App Store on your iPhone, open the invite email, tap **Install**.

### 11. Submit for review (when you're happy)
1. App Store Connect → your app → the **1.0 Prepare for Submission** page.
2. Paste the listing below, upload the 5 screenshots from `native/store/` into the **6.9-inch** slot, fill in Age Rating and App Privacy using the answers below.
3. On the same page, scroll to **Game Center**, tick the box, and add the leaderboard **Best Decrypt Streak** (`ps.decrypt.beststreak`). The build creates the leaderboard for you, but Apple only makes it live when it is attached to the version you submit. If it is missing from the list, the trophy button in the app shows a short note instead of an empty screen, so review is safe either way.
4. Select the build, then **Add for Review** → **Submit**.

---

## Part 2 — The listing

**Name:** Project Signal

**Subtitle (pick one, 30 characters max):**
1. `UFO & UAP Files` (recommended: short, says exactly what it is)
2. `UFO Files, News & Daily Puzzle`
3. `Decode the UFO Record`

**Promotional text (170 max, can change any time without review):**
Today's Daily Decrypt is live. Recover the redacted word from a real declassified record, then open the file it came from in the Vault.

**Description:**
Pilots saw it. Radar tracked it. Governments filed it. Now you can open the file. Project Signal is a home for the real UFO and UAP record: the government files, the history and the news, presented clearly and honestly. Project Signal is independent and is not affiliated with any government agency.

THE VAULT
Sixty-nine real government documents from 1947 to today. Air Force memos, FBI teletypes, CIA panels, cockpit reports and Pentagon briefings, each with the original scanned pages and a plain-English account of why it matters. Save any file for offline reading as a PDF.

THE ATLAS
More than 250 cases from more than 70 countries on a map of the United States and a globe of the world. Every record names its sources and carries an honest status: official record, explained, disputed or unverified claim. Solved cases and hoaxes are included and say so.

THE LONG WATCH
Eighty years of sightings and investigations, told in order, from the 1947 saucer wave to the latest congressional hearings. Save whole chapters to read anywhere.

DAILY DECRYPT
Every day, a new line from a real declassified record with one word blacked out. Recover the redacted word in six tries and build your streak. Your result shows on the Home Screen widget.

INTEL DECK
A daily feed of UFO and UAP news from across the web, grouped by story, with every report linked to its original source. Credibility labels describe who published a story, never whether a claim is true, and unverified reports are marked as unverified.

PERSONS OF INTEREST
Twenty-one people who shaped the record: witnesses, officials, scientists and critics, each with a sourced profile that separates what is documented from what is claimed.

DEEP FILE AND CASE THREADS
Deep File is a daily game: name a real case from its clues, and the rarest right answer scores best. Case Threads are eleven curated trails that walk you through the archive one file at a time. Field Test: an endless, untimed quiz drawn from the files, where every answer opens its source. Surprise me: one tap to a file you have not opened yet.

THE SKY TONIGHT
See what is really overhead where you are: the Moon, the bright planets, the space station and meteor showers, worked out on your iPhone. Each comes with a sourced note on why it gets reported as a UFO. Your location stays on your device, or you can pick a city instead.

OTHER EARTHS
Visit ten real planets beyond our Sun, rendered from published scientific models, with clear labels on what is known and what is artistic interpretation.

HOME SCREEN WIDGETS
Daily Decrypt shows today's puzzle and your streak. On This Day surfaces a real event from the archive that happened on today's date.

ALERTS, ON YOUR TERMS
Optional alerts for Gold Signal stories and major breaking news. At most three a day, and never during your quiet hours.

PRIVATE BY DESIGN
No account, no ads, no tracking. Your progress stays on your devices.

**Keywords (100/100 characters):**
`uap,ufos,roswell,area 51,blue book,pentagon,declassified,archive,sightings,news,puzzle,decrypt,space`
("aliens" and "disclosure" were dropped for "blue book" and "pentagon", which describe content the app really has.)

**Category:** recommended Primary **Reference**, Secondary **News**, because most of the app's depth is the archive and the news feed needs a connection. Keep News as primary only if the Intel Deck is full and fresh on the day you submit. You choose this in App Store Connect.

**Support URL:** https://cyberameen.github.io/PROJECT-SIGNAL/support.html
**Privacy Policy URL:** https://cyberameen.github.io/PROJECT-SIGNAL/privacy.html
**Marketing URL (optional):** https://cyberameen.github.io/PROJECT-SIGNAL/
**Copyright:** 2026 followed by the name on your developer account

**App Review notes (paste into "Notes"):**
No sign-in is required. Native features to try: the Daily Decrypt and On This Day Home Screen widgets; haptics when solving the Daily Decrypt, capturing an anomaly and opening the Vault door; SAVE on any Vault file or SAVE CHAPTER in The Long Watch creates an offline PDF, listed under SAVED in the Vault and in the Files app; the Share buttons use the iOS share sheet; ALERTS (radio-wave button) registers for push notifications. All archive content is bundled and works offline.
Tap paths: Game Center leaderboard: home screen → Daily Decrypt → the trophy button at the top of the puzzle (signs in to Game Center only when tapped). iCloud: progress syncs automatically through the iCloud key-value store when the person is signed in to iCloud; it is optional and needs no setup. Widgets: long-press the Home Screen → + → Project Signal. Alerts: the radio-wave ALERTS button on the home screen. Offline PDFs: The Vault → any file → SAVE, then SAVED.
Location: The Sky Tonight asks for location only after the user taps "Use my location"; a city can be chosen instead, and the feature is fully usable without location. The position is rounded to about 11 km and used on the device only; it is never transmitted.
The Signal is a clearly labelled original fiction serial. Anomalies are a collectible mini-game. The news feed links to publishers and requires a connection; everything else works offline. Project Signal is independent and is not affiliated with any government agency.

---

## Part 3 — Age rating answers

Answer **None** / **No** to everything, except:

| Question | Answer | Why |
|---|---|---|
| Horror/Fear Themes | **Infrequent/Mild** | Some witness accounts (e.g. abduction claims) are mildly unsettling |

Everything else: Cartoon/Realistic violence None; Profanity None; Sexual content/Nudity None; Alcohol, tobacco, drugs None; Medical None; Gambling/Contests None; Unrestricted web access **No** (links to sources open in Safari, there is no in-app browser; checked in code on 2026-12-04: capacitor.config.json allows no outside navigation, so every external link leaves the app); User-generated content **No** (there is no posting, commenting or profile of any kind); Messaging/chat **No**; Advertising **No**; Parental controls / Age assurance **No**.

Expected result: **9+** (or 4+ if you answer None for Horror/Fear, which is also defensible).

---

## Part 4 — App Privacy ("nutrition label") answers

**Do you or your third-party partners collect data from this app?** Yes (two small optional items, below).

| Data type | Collected? | Linked to the user? | Used for tracking? | Purpose |
|---|---|---|---|---|
| Identifiers → **Device ID** | Yes, only if alerts are turned on (the Apple push token) | **No** | **No** | App Functionality |
| Other Data → **Other Data Types** | Yes, only if you vote in First Contact (a random device code + the vote) | **No** | **No** | App Functionality |

Everything else (contact info, location, contacts, health, financial, browsing history, search history, usage data, diagnostics, purchases, user content): **Not collected.**

The label will read: **Data Not Linked to You: Identifiers, Other Data.** No "Data Used to Track You".

**Location:** stays **Not collected**. Apple's definition of "collect" is transmitting data off the device; The Sky Tonight uses an approximate position on the device only and never sends it, so no Location entry is added to the label. (The privacy policy describes this under "Location (optional)".)

**Game Center:** the best Decrypt streak is submitted to Apple's Game Center only when the person opens the leaderboard. Apple handles that data under its own Game Center terms, so Gameplay Content needs no label entry from us.

**iCloud:** progress syncs through iCloud key-value storage in the person's own iCloud account. It is the user's own storage, the developer cannot read it, and it is not "collected" for the label.

**Third-party image hosts:** record images load from Wikimedia Commons and video preview images from YouTube; nothing is sent beyond the request itself. These are named in the privacy policy (5 December 2026 edition).

**Encryption:** already answered in the build (`ITSAppUsesNonExemptEncryption = NO`, the app only uses standard HTTPS), so TestFlight won't ask.

---

## Part 5 — Screenshots

Five 1290 × 2796 images in `native/store/` (6.9-inch / 6.7-inch slot; App Store Connect scales them down for smaller iPhones):

1. **Observation Network:** "The unknown, in your pocket."
2. **The Vault:** "Read the real government UFO files."
3. **The Long Watch:** "Eighty years of sightings, told in order."
4. **Daily Decrypt:** "A new redacted record every day."
5. **Other Earths:** "Explore real worlds beyond our Sun."

To regenerate: `python3 native/store/capture.py` with the site served on `localhost:8765`, then `python3 native/store/frame.py`.

---

## Cost

- GitHub Actions macOS builds: **$0**. The repo is public, and standard GitHub-hosted runners (macOS included) are free for public repositories. (If the repo were ever made private, macOS minutes count 10× against the 2,000 free monthly minutes, about 200 macOS minutes, roughly 8–10 builds.)
- Cloudflare (SENTINEL + Apple push): stays on the free plan.
- Apple Developer Program: $99/year (the only cost).
