// End-to-end tests for the NFC story box API against a real Postgres.
// Run: DATABASE_URL=postgres://... npm test  (migrations must be applied)
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { after, before, describe, it } from "node:test";
import { createApp } from "../src/app";


let base = "";
let close: () => void = () => undefined;

before(async () => {
  const server = createApp({ resolveUserId: (req) => req.header("x-test-user") ?? null }).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  close = () => server.close();
});
after(() => {
  close();
  // postgres-js keeps the pool open; end the process once tests finish.
  setTimeout(() => process.exit(0), 50).unref();
});

const uniq = Math.random().toString(36).slice(2, 8);
const PARENT = `user_parent_${uniq}`;
const OTHER = `user_other_${uniq}`;

type Res = { status: number; body: any };

const api = async (method: string, path: string, opts: { user?: string; token?: string; body?: unknown } = {}): Promise<Res> => {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(opts.user ? { "X-Test-User": opts.user } : {}),
      ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}),
    },
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
};

describe("NFC story box", () => {
  let code = "";
  let boxId = "";
  let token = "";
  const hardwareId = `HW-${uniq.toUpperCase()}`;
  const tagUid = `04A2${uniq.length}B1C5D6E80`.slice(0, 14).toUpperCase();

  it("requires sign-in for parent routes", async () => {
    assert.equal((await api("GET", "/api/boxes")).status, 401);
  });

  it("pairs a box with a single-use code", async () => {
    const created = await api("POST", "/api/boxes/pairing-codes", { user: PARENT, body: { boxName: "Anahit's box" } });
    assert.equal(created.status, 201);
    code = created.body.code;
    assert.match(code, /^\d{8}$/);
    assert.equal(created.body.boxId, null);

    const bad = await api("POST", "/box-api/v1/register", { body: { pairingCode: "00000000", hardwareId } });
    assert.equal(bad.status, 403);

    const reg = await api("POST", "/box-api/v1/register", { body: { pairingCode: code, hardwareId, firmwareVersion: "1.0.0" } });
    assert.equal(reg.status, 201);
    boxId = reg.body.boxId;
    token = reg.body.token;

    const reused = await api("POST", "/box-api/v1/register", { body: { pairingCode: code, hardwareId } });
    assert.equal(reused.status, 403, "code is single-use");

    const polled = await api("GET", `/api/boxes/pairing-codes/${code}`, { user: PARENT });
    assert.equal(polled.body.boxId, boxId);

    const list = await api("GET", "/api/boxes", { user: PARENT });
    assert.equal(list.body.length, 1);
    assert.equal(list.body[0].name, "Anahit's box");
    assert.equal(list.body[0].isOnline, true);
  });

  it("keeps boxes private to their family", async () => {
    assert.equal((await api("GET", `/api/boxes/${boxId}`, { user: OTHER })).status, 404);
    assert.equal((await api("GET", `/api/boxes/pairing-codes/${code}`, { user: OTHER })).status, 404);
    assert.equal((await api("GET", "/api/boxes", { user: OTHER })).body.length, 0);
  });

  it("rejects box calls without a valid token", async () => {
    assert.equal((await api("GET", "/box-api/v1/manifest")).status, 401);
    assert.equal((await api("GET", "/box-api/v1/manifest", { token: "nope" })).status, 401);
  });

  it("links a scanned figure to a story and syncs it", async () => {
    const since = new Date(Date.now() - 1000).toISOString();
    const empty = await api("GET", `/api/boxes/${boxId}/last-tag?since=${encodeURIComponent(new Date().toISOString())}`, { user: PARENT });
    assert.equal(empty.body.tagUid, null);

    const scan = await api("POST", "/box-api/v1/tag", { token, body: { uid: tagUid.match(/../g)!.join(":").toLowerCase() } });
    assert.equal(scan.status, 200);
    assert.deepEqual(scan.body, { known: false });

    const last = await api("GET", `/api/boxes/${boxId}/last-tag?since=${encodeURIComponent(since)}`, { user: PARENT });
    assert.equal(last.body.tagUid, tagUid, "uid is normalised to upper-case hex");
    assert.equal(last.body.figure, null);

    const beforeLink = await api("POST", "/box-api/v1/heartbeat", { token, body: { syncedManifestVersion: 1 } });
    assert.equal(beforeLink.body.syncNeeded, false);

    const fig = await api("POST", "/api/nfc-figures", { user: PARENT, body: { tagUid, name: "Anahit", storySlug: "anahit" } });
    assert.equal(fig.status, 201);
    assert.equal(fig.body.storyTitle, "Anahit");

    const box = await api("GET", `/api/boxes/${boxId}`, { user: PARENT });
    assert.equal(box.body.syncStatus, "syncing");

    const beat = await api("POST", "/box-api/v1/heartbeat", { token, body: { batteryPercent: 80, syncedManifestVersion: 1 } });
    assert.equal(beat.body.syncNeeded, true);

    const manifest = await api("GET", "/box-api/v1/manifest", { token });
    assert.equal(manifest.body.entries.length, 1);
    assert.equal(manifest.body.entries[0].tagUid, tagUid);
    assert.equal(manifest.body.entries[0].tracks.length, 8);
    assert.equal(manifest.body.settings.volumeCapPercent, 70);

    await api("POST", "/box-api/v1/heartbeat", { token, body: { syncedManifestVersion: manifest.body.version } });
    const synced = await api("GET", `/api/boxes/${boxId}`, { user: PARENT });
    assert.equal(synced.body.syncStatus, "up_to_date");
    assert.equal(synced.body.batteryPercent, 80);

    const known = await api("POST", "/box-api/v1/tag", { token, body: { uid: tagUid } });
    assert.deepEqual(known.body, { known: true, storySlug: "anahit", figureName: "Anahit" });

    const history = await api("GET", `/api/boxes/${boxId}/history`, { user: PARENT });
    assert.equal(history.body.length, 2);
    assert.equal(history.body[0].figureName, "Anahit");
  });

  it("asks before relinking a figure that is already registered", async () => {
    const dup = await api("POST", "/api/nfc-figures", { user: PARENT, body: { tagUid, name: "Davit", storySlug: "sasuntsi_davit" } });
    assert.equal(dup.status, 409);
    assert.equal(dup.body.existing.name, "Anahit");

    const replaced = await api("POST", "/api/nfc-figures", { user: PARENT, body: { tagUid, name: "Davit", storySlug: "sasuntsi_davit", replace: true } });
    assert.equal(replaced.status, 200);
    assert.equal(replaced.body.storySlug, "sasuntsi_davit");
    assert.equal((await api("GET", "/api/nfc-figures", { user: PARENT })).body.length, 1);

    const badStory = await api("POST", "/api/nfc-figures", { user: PARENT, body: { tagUid: "04AABBCCDD", name: "X", storySlug: "nope" } });
    assert.equal(badStory.status, 400);
  });

  it("saves the resume position per figure", async () => {
    const put = await api("PUT", "/box-api/v1/position", { token, body: { uid: tagUid, trackNumber: 3, positionSeconds: 95 } });
    assert.equal(put.status, 204);
    const manifest = await api("GET", "/box-api/v1/manifest", { token });
    assert.deepEqual(manifest.body.entries[0].resume, { trackNumber: 3, positionSeconds: 95 });
  });

  it("validates and applies parental controls", async () => {
    const bad = await api("PATCH", `/api/boxes/${boxId}`, { user: PARENT, body: { volumeCapPercent: 150 } });
    assert.equal(bad.status, 400);
    const badTime = await api("PATCH", `/api/boxes/${boxId}`, { user: PARENT, body: { quietHoursStart: "25:00", quietHoursEnd: "07:00" } });
    assert.equal(badTime.status, 400);

    const ok = await api("PATCH", `/api/boxes/${boxId}`, {
      user: PARENT,
      body: { volumeCapPercent: 55, sleepTimerMinutes: 30, quietHoursStart: "20:30", quietHoursEnd: "07:00", stopAfterStory: true },
    });
    assert.equal(ok.status, 200);
    assert.equal(ok.body.syncStatus, "syncing");

    const manifest = await api("GET", "/box-api/v1/manifest", { token });
    assert.deepEqual(manifest.body.settings, {
      volumeCapPercent: 55,
      sleepTimerMinutes: 30,
      quietHoursStart: "20:30",
      quietHoursEnd: "07:00",
      stopAfterStory: true,
    });

    const renamed = await api("PATCH", `/api/boxes/${boxId}`, { user: OTHER, body: { name: "mine" } });
    assert.equal(renamed.status, 404);
  });

  it("re-pairing to another family moves the box and revokes the old token", async () => {
    const other = await api("POST", "/api/boxes/pairing-codes", { user: OTHER, body: { boxName: "Second hand" } });
    const reg = await api("POST", "/box-api/v1/register", { body: { pairingCode: other.body.code, hardwareId } });
    assert.equal(reg.status, 201);
    assert.equal(reg.body.boxId, boxId);

    assert.equal((await api("GET", "/box-api/v1/manifest", { token })).status, 401, "old token revoked");
    const manifest = await api("GET", "/box-api/v1/manifest", { token: reg.body.token });
    assert.equal(manifest.body.entries.length, 0, "new family sees none of the old figures");
    assert.equal((await api("GET", `/api/boxes/${boxId}/history`, { user: OTHER })).body.length, 0);
    assert.equal((await api("GET", "/api/boxes", { user: PARENT })).body.length, 0);
    token = reg.body.token;
  });

  it("deleting a box revokes its token", async () => {
    assert.equal((await api("DELETE", `/api/boxes/${boxId}`, { user: PARENT })).status, 404);
    assert.equal((await api("DELETE", `/api/boxes/${boxId}`, { user: OTHER })).status, 204);
    assert.equal((await api("POST", "/box-api/v1/heartbeat", { token, body: {} })).status, 401);
  });
});
