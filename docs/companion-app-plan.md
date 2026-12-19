# Companion app plan: NFC story box (Toniebox-style)

Status: draft v2. **Update Dec 19 2026:** phases 1-2 (software side) are built: pairing, boxes, figures, scan-to-link, manifest sync, parental controls, resume, listening history. See [box-api.md](box-api.md). Firmware, BLE provisioning, uploads/transcoding and hardware are not. Based on a read of upstream `lucadentella/NFCMusicPlayer` firmware and the existing `Anahit-Audio/app` (Expo) + `server` (Express/Drizzle/Clerk). Screen mockups: [wireframes.html](wireframes.html).

## 0. Decisions made

1. **This is a product to sell.** Upstream is CC BY-NC-SA, and "non-commercial" blocks selling anything built on its firmware or board files, while "share-alike" would force derivatives onto the same license. So the shipped product needs **its own board design and its own firmware** (or a commercial license from the upstream author). Upstream stays a reference for the idea only: ESP32 + PN532 + I2S audio + SD are generic parts. The app therefore talks to an abstract "box API" and never depends on upstream code. Have a lawyer review this before launch; this is not legal advice.
2. **The box joins the home Wi-Fi** (2.4 GHz only). Cloud sync is therefore the main path, not a later extra. The phone-direct mode is kept only for the pairing step and for developing against the upstream board.
3. **Who is the user?** Parent (setup, content, controls). The child only places a figure. The app is a parent tool.

Assumptions I made that you have not confirmed: three family roles (owner, parent, guest); quiet hours enforced on the box; Armenian, Russian and English UI.

## 1. What upstream gives us (the box)

- ESP32 + PN532 NFC reader + I2S audio + SD card, battery powered.
- Mapping is a flat file `tagid|song.mp3`, capped at `MAX_SLOTS`. A tag UID maps directly to one file. No albums, no tracks, no resume position.
- Built-in web server (the config UI lives on the SD card) with a small JSON API:
  - `GET /tagid` returns the tag currently on the reader. This is what makes "scan to link" possible.
  - `GET /songs`, `GET /mappings`, `POST /addmapping`, `POST /delmapping`, `POST /upload`.
- The server auto-shuts down on inactivity, so the box is only reachable while in config mode. **Still to verify in the firmware:** how config mode is entered, and whether it runs its own Wi-Fi access point or joins home Wi-Fi.

Gaps for a Toniebox-style product: no cloud sync, no playlists, no volume/sleep settings, no resume, no auth on the API, no firmware update path, no multiple boxes.

## 2. Product shape

```
 Phone app (Expo)  <--HTTPS-->  Cloud (existing Express + Postgres + storage)
       |                                   ^
       | local Wi-Fi / BLE                  | box syncs when on Wi-Fi
       v                                   |
   Box (ESP32) ----------------------------+
```

**Recommended model: cloud is the source of truth, box is a cache.** The parent edits in the app; the box pulls its manifest and audio over Wi-Fi when charging. This is how Tonies work, and it avoids the phone having to be on the box's network to upload megabytes of audio.

**Development shortcut:** while the real firmware does not exist, an adapter maps the box API to the upstream-style endpoints on a stock upstream build, so the app and the link flow can be tested early. This is a test harness, not the product path. The product path is cloud sync, and the box only connects to Wi-Fi while charging (see wireframe 1.4) to save battery.

**Pairing:** the phone must hand the home Wi-Fi name and password to a box that has no network yet. Two options, to be decided in the firmware spike: Bluetooth LE provisioning (smoother, standard on ESP32) or a temporary access point on the box (simpler, but phones show "no internet" warnings). I lean towards BLE.

## 3. Core concepts (data model)

| Concept | Meaning |
|---|---|
| Box | A physical player. Paired to a family. Has a name, firmware version, volume cap, sleep timer. |
| Figure | A physical NFC figure or card. Has a UID, a name, a photo. This already exists in the app as "figure". |
| Story | A playlist of one or more audio tracks (an episode, an album, a lullaby set). |
| Link | Figure -> Story, optionally per box. One figure plays one story. |

Upstream's one-tag-one-file becomes one-figure-one-story with ordered tracks and a saved resume position per figure per box.

Server tables (Drizzle) to add or extend: `boxes`, `figures` (UID, family), `stories`, `story_tracks`, `figure_links`, `box_sync_state`. Auth stays Clerk; boxes authenticate with a per-box token issued at pairing.

## 4. Screens (Expo Router)

```
(tabs)
  Home        Box status, "Now on the box", quick play-from-phone
  Library     Stories: browse, add from catalog, upload own audio
  Figures     All figures, link status, "Add figure"
  Settings    Boxes, family, account
box/[id]      Volume cap, sleep timer, bedtime hours, storage, firmware, sync
figure/[id]   Photo, name, linked story, history
story/[id]    Tracks, reorder, cover, assign to figure
pair          Box pairing wizard
link          "Scan to link" flow
```

### Key flows

**A. Pair a box (first run).** Put the box in config mode (hold button) -> app finds it -> choose home Wi-Fi -> box registers with the cloud -> named "Anahit's box". Needs a defined provisioning method (BLE or the box's own access point). Decide which in the firmware spike.

**B. Link a figure to a story (the signature flow).**
1. Parent opens Link, picks a story (or starts from a figure).
2. App says "Place the figure on the box".
3. App polls `GET /tagid` (local) or listens to a box event (cloud) and gets the UID.
4. UID is shown with a figure photo prompt; parent names it.
5. Confirm -> link created -> box sync starts. Empty, duplicate and "figure already linked, replace?" states handled.

Do not use phone NFC to read the figure: the box reader is the source of truth, and not every phone or tag type behaves the same. Phone NFC can be a later "tap to name" shortcut.

**C. Add a story.** Pick from the catalog or upload a file or recording -> trim -> cover -> tracks ordered -> it appears in Library. Transcode to a small MP3/AAC on the server so SD cards go further.

**D. Sync.** Status chip per box: *Up to date / Syncing 3 of 5 / Box offline / SD full*. Never block the parent; sync is background and resumable.

**E. Parental controls.** Volume ceiling, sleep timer, quiet hours, and "stop after story". These are box settings written through the manifest.

## 5. Design direction

- Audience is parents, with a warm, calm feel suited to a children's brand. Large cover art; the figure photo is the hero of each row.
- Two states always visible: *what is on the box* and *is it in sync*.
- Armenian first with English as a second language. i18n from day one (the content project is Armenian).
- Accessibility: tap targets of 44pt or more, no color-only status, and VoiceOver labels on the link flow.
- Offline-tolerant: the library reads from cache; writes queue.

Next design step: low-fi wireframes for Home, Link and Box settings, then a clickable prototype.

## 6. Box API contract (abstracted)

The app depends on this, not on upstream paths. A thin adapter maps it to upstream's endpoints for the MVP.

```
GET  /box/info            id, name, fw, battery, storage
GET  /box/tag             current UID or null
GET  /box/manifest        figures -> story/tracks + hashes
PUT  /box/manifest        replace mapping
PUT  /box/tracks/:hash    upload audio (resumable)
PUT  /box/settings        volume cap, sleep, quiet hours
POST /box/ota             firmware update
```

Required firmware changes before this is safe to ship: authentication on every endpoint (upstream has none), HTTPS or a signed local token, per-track hashes so sync can diff, and storing a resume position.

## 7. Phases

| Phase | Outcome | Notes |
|---|---|---|
| 0. Spike (2-3 d) | Flash upstream on a dev board, hit the endpoints from a script, prototype BLE Wi-Fi provisioning on an ESP32 | De-risks pairing |
| 1. App on a harness (2-3 wk) | Sign-in, pairing, Library, Figures, link flow, against the upstream-style adapter | Wireframe sections 1-4; extend the existing Expo app |
| 2. Cloud sync | Boxes, stories, figures and links in Postgres; box token auth; storage bucket; server-side transcoding; box pulls manifest and audio on charge | Needs own firmware sync client |
| 3. Controls and polish | Volume cap, sleep timer, quiet hours, resume, firmware OTA, family roles | Wireframe section 5 |
| 4. Product hardware | Own board and firmware (license), certification, production provisioning, packaging, store | Runs in parallel from phase 1; gates sale |

## 8. Risks

- **License and hardware path** (section 0): own board and firmware are on the critical path to selling.
- **Children's data:** voice recordings and listening history of a child are sensitive. Plan for GDPR/COPPA-style consent, deletion and minimal data from the start.
- **Wi-Fi setup is the top support cost** for connected toys: 5 GHz networks, captive portals and wrong passwords need clear errors (wireframe 1.6).
- **SD and bandwidth:** audio uploads over ESP32 Wi-Fi are slow; transcode small and resume on failure.
- **Tag types:** some NFC tags use random UIDs; test the exact tags you will sell.
- **Safety:** child product means cap the max volume in firmware, not just in the app. Check toy and battery regulation for the target market before selling.
- **Unauthenticated box API** in upstream is not acceptable for a product.

## 9. Open questions

Answered: product to sell; box joins home Wi-Fi.

1. BLE or a temporary access point for pairing? (firmware spike)
2. Extend the existing Anahit-Audio app (figures and families already exist) or build a separate app? I recommend extending it.
3. Content: only your Armenian stories, or user uploads and voice recordings too? The wireframes include them; they add moderation, storage and privacy work (a child's audio stored in the cloud).
4. Hardware path: commission or design your own board, or ask the upstream author for a commercial license?
5. Target markets and regulation: child-product safety (toy rules, battery, radio certification) depends on where you sell. Decide before hardware work starts.
6. Business model: one-off box, paid story catalog, or subscription? It decides whether the app needs payments in the first release.
