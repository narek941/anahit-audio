/*
 * Box simulator: plays the role of the ESP32 firmware against the real
 * /box-api/v1 endpoints, so pairing, scan-to-link and sync can be tested in
 * the app before hardware exists.
 *
 *   npm run box:sim -- pair 12345678        # register with a code from the app
 *   npm run box:sim -- tag 04A23B1C5D6E80    # place a figure on the box
 *   npm run box:sim -- sync                  # heartbeat + pull manifest
 *   npm run box:sim -- run                   # heartbeat/sync loop every 30 s
 *
 * State (token, applied manifest version) is kept in .box-sim.json.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";

const API = process.env["BOX_API_URL"] ?? "http://localhost:3001/box-api/v1";
const STATE_FILE = process.env["BOX_SIM_STATE"] ?? ".box-sim.json";

type State = { hardwareId: string; token?: string; syncedManifestVersion: number };

const load = (): State =>
  existsSync(STATE_FILE)
    ? (JSON.parse(readFileSync(STATE_FILE, "utf8")) as State)
    : { hardwareId: `SIM-${randomBytes(4).toString("hex").toUpperCase()}`, syncedManifestVersion: 0 };

const save = (state: State): void => writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));

const call = async (state: State, method: string, path: string, body?: unknown): Promise<unknown> => {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(state.token ? { Authorization: `Bearer ${state.token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  if (res.status === 401) {
    delete state.token;
    save(state);
    throw new Error("Box token rejected: box is unpaired. Run `pair <code>` again.");
  }
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status} ${text}`);
  return text ? JSON.parse(text) : null;
};

const sync = async (state: State): Promise<void> => {
  const beat = (await call(state, "POST", "/heartbeat", {
    firmwareVersion: "sim-0.1.0",
    batteryPercent: 87,
    storageFreeMb: 3100,
    syncedManifestVersion: state.syncedManifestVersion,
  })) as { manifestVersion: number; syncNeeded: boolean };

  if (!beat.syncNeeded) {
    console.log(`Up to date (manifest v${beat.manifestVersion}).`);
    return;
  }

  const manifest = (await call(state, "GET", "/manifest")) as {
    version: number;
    settings: unknown;
    entries: { tagUid: string; figureName: string; storyTitle: string; tracks: unknown[] }[];
  };
  console.log(`Applying manifest v${manifest.version}:`, JSON.stringify(manifest.settings));
  for (const entry of manifest.entries) {
    console.log(`  ${entry.tagUid}  ${entry.figureName} -> ${entry.storyTitle} (${entry.tracks.length} tracks)`);
  }
  // Real firmware downloads changed tracks here before confirming.
  state.syncedManifestVersion = manifest.version;
  save(state);
  await call(state, "POST", "/heartbeat", { syncedManifestVersion: manifest.version });
  console.log("Synced.");
};

const main = async (): Promise<void> => {
  const [command, arg] = process.argv.slice(2);
  const state = load();

  switch (command) {
    case "pair": {
      if (!arg) throw new Error("Usage: pair <8-digit code>");
      const result = (await call(state, "POST", "/register", {
        pairingCode: arg,
        hardwareId: state.hardwareId,
        firmwareVersion: "sim-0.1.0",
      })) as { boxId: string; token: string };
      state.token = result.token;
      state.syncedManifestVersion = 0;
      save(state);
      console.log(`Paired as box ${result.boxId} (hardware ${state.hardwareId}).`);
      await sync(state);
      break;
    }
    case "tag": {
      if (!arg) throw new Error("Usage: tag <uid hex>");
      const result = await call(state, "POST", "/tag", { uid: arg });
      console.log(JSON.stringify(result));
      break;
    }
    case "sync":
      await sync(state);
      break;
    case "run":
      for (;;) {
        await sync(state).catch((err: unknown) => console.error(String(err)));
        await new Promise((resolve) => setTimeout(resolve, 30_000));
      }
    default:
      console.log("Commands: pair <code> | tag <uid> | sync | run");
  }
};

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
