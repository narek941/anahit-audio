# Story box: cloud API for the firmware

Status: implemented in `server/` (Dec 2026). The app side is in `app/src/features/box`.
This is the contract the box firmware has to implement. Until real firmware exists,
`server/scripts/box-simulator.ts` plays the box.

Base URL: `https://<server>/box-api/v1`. JSON bodies. Every call except `/register`
sends `Authorization: Bearer <box token>`. A `401` means the token was revoked (box
removed in the app, or paired to another family): the firmware forgets the token
and goes back to pairing mode.

| Call | Body | Answer |
|---|---|---|
| `POST /register` | `{ pairingCode: "12345678", hardwareId, firmwareVersion }` | `201 { boxId, token }`, `403` if the code is wrong, used or expired (15 min) |
| `POST /heartbeat` | `{ firmwareVersion?, batteryPercent?, storageFreeMb?, syncedManifestVersion? }` | `{ manifestVersion, syncNeeded }` |
| `GET /manifest` | | `{ boxId, version, settings, entries[] }` (below) |
| `POST /tag` | `{ uid: "04:A2:3B:..." }` (any hex form) | `{ known: true, storySlug, figureName }` or `{ known: false }` |
| `PUT /position` | `{ uid, trackNumber, positionSeconds }` | `204`, `404` for an unknown figure |

Manifest entry: `{ tagUid, figureName, storySlug, storyTitle, tracks: [{ number, title, url, version, sizeBytes }], resume }`.
`url` is relative to the server (`/audio/...`). `version` changes when the file changes;
download only tracks whose version differs from the cached one. `null` means the
file is missing on the server: skip it.

Settings: `{ volumeCapPercent (10-100), sleepTimerMinutes | null, quietHoursStart, quietHoursEnd ("HH:MM" | null), stopAfterStory }`.
The firmware must still enforce its own hard volume ceiling; the app can only lower it.

## Firmware loop

1. No token: open the setup access point or BLE, receive home Wi-Fi + pairing code, call `/register`, store the token.
2. On charger with Wi-Fi: `/heartbeat` every 5 minutes. If `syncNeeded`, `GET /manifest`, download changed tracks
   (resumable), delete tracks no longer listed, then `/heartbeat` with `syncedManifestVersion = manifest.version`.
   The app shows "Syncing" until that confirmation, and "Box offline" when no heartbeat came in 10 minutes.
3. Figure placed: play from the local cache using the cached manifest (works offline). If online, also `POST /tag`
   (this is what powers "scan to link" in the app and the listening history).
4. Every ~15 s while playing and on stop: `PUT /position` (if online; otherwise keep locally and send later).

## Trying it without hardware

```
cd server
npm run db:migrate
npm run dev
# In the app: Box tab -> Add a box -> note the 8-digit code
npm run box:sim -- pair 12345678
# In the app: Link a figure -> pick a story -> Next, then:
npm run box:sim -- tag 04A23B1C5D6E80
npm run box:sim -- sync
```

Tests: `DATABASE_URL=postgres://... npm test` (needs a migrated Postgres database).
