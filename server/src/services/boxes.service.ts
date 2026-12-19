import { and, desc, eq, gt, isNull, sql } from "drizzle-orm";
import { db } from "../db/client";
import { boxes, boxPairingCodes, listeningEvents, nfcFigures } from "../db/schema";
import { getFigureBySlug } from "./figures.service";
import { toNfcFigure } from "./nfcFigures.service";
import { generatePairingCode, PAIRING_CODE_TTL_MS } from "../utils/boxCredentials";
import { isUuid, ValidationError } from "../utils/validation";
import type {
  Box,
  BoxSettings,
  LastTag,
  PairingCode,
  SyncStatus,
  UpdateBoxInput,
} from "../types/box.types";

// A box heartbeats every few minutes while it is on the charger and has Wi-Fi.
export const ONLINE_WINDOW_MS = 10 * 60 * 1000;

type BoxRow = typeof boxes.$inferSelect;

export const toBoxSettings = (row: BoxRow): BoxSettings => ({
  volumeCapPercent: row.volumeCapPercent,
  sleepTimerMinutes: row.sleepTimerMinutes,
  quietHoursStart: row.quietHoursStart,
  quietHoursEnd: row.quietHoursEnd,
  stopAfterStory: row.stopAfterStory,
});

const syncStatusOf = (row: BoxRow, isOnline: boolean): SyncStatus => {
  if (!row.lastSeenAt) return "never_connected";
  if (row.syncedManifestVersion >= row.manifestVersion) return "up_to_date";
  return isOnline ? "syncing" : "offline";
};

export const toBox = (row: BoxRow, now: Date = new Date()): Box => {
  const isOnline =
    row.lastSeenAt !== null && now.getTime() - row.lastSeenAt.getTime() < ONLINE_WINDOW_MS;

  return {
    id: row.id,
    name: row.name,
    firmwareVersion: row.firmwareVersion,
    batteryPercent: row.batteryPercent,
    storageFreeMb: row.storageFreeMb,
    lastSeenAt: row.lastSeenAt?.toISOString() ?? null,
    isOnline,
    syncStatus: syncStatusOf(row, isOnline),
    settings: toBoxSettings(row),
    createdAt: row.createdAt.toISOString(),
  };
};

const TIME_OF_DAY = /^([01]\d|2[0-3]):[0-5]\d$/;

const isIntInRange = (value: unknown, min: number, max: number): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;

// Validates the parts of a PATCH body that are present; unknown keys are dropped.
export const parseUpdateBoxInput = (body: unknown): UpdateBoxInput => {
  const input = (body ?? {}) as Record<string, unknown>;
  const out: Record<string, unknown> = {};

  if (input["name"] !== undefined) {
    if (typeof input["name"] !== "string" || !input["name"].trim() || input["name"].length > 60) {
      throw new ValidationError("name must be 1-60 characters");
    }
    out["name"] = input["name"].trim();
  }
  if (input["volumeCapPercent"] !== undefined) {
    // Safety: the firmware also enforces a hard ceiling; the app can only lower it.
    if (!isIntInRange(input["volumeCapPercent"], 10, 100)) {
      throw new ValidationError("volumeCapPercent must be an integer 10-100");
    }
    out["volumeCapPercent"] = input["volumeCapPercent"];
  }
  if (input["sleepTimerMinutes"] !== undefined) {
    const v = input["sleepTimerMinutes"];
    if (v !== null && !isIntInRange(v, 1, 240)) {
      throw new ValidationError("sleepTimerMinutes must be null or 1-240");
    }
    out["sleepTimerMinutes"] = v;
  }
  for (const key of ["quietHoursStart", "quietHoursEnd"] as const) {
    if (input[key] !== undefined) {
      const v = input[key];
      if (v !== null && (typeof v !== "string" || !TIME_OF_DAY.test(v))) {
        throw new ValidationError(`${key} must be null or HH:MM`);
      }
      out[key] = v;
    }
  }
  if (input["stopAfterStory"] !== undefined) {
    if (typeof input["stopAfterStory"] !== "boolean") {
      throw new ValidationError("stopAfterStory must be a boolean");
    }
    out["stopAfterStory"] = input["stopAfterStory"];
  }

  const start = "quietHoursStart" in out ? out["quietHoursStart"] : undefined;
  const end = "quietHoursEnd" in out ? out["quietHoursEnd"] : undefined;
  if ((start === null) !== (end === null) && start !== undefined && end !== undefined) {
    throw new ValidationError("quietHoursStart and quietHoursEnd must be set together");
  }

  return out as UpdateBoxInput;
};

export const listBoxes = async (ownerUserId: string): Promise<Box[]> => {
  const rows = await db
    .select()
    .from(boxes)
    .where(eq(boxes.ownerUserId, ownerUserId))
    .orderBy(boxes.createdAt);
  return rows.map((row) => toBox(row));
};

const getBoxRow = async (ownerUserId: string, boxId: string): Promise<BoxRow | null> => {
  if (!isUuid(boxId)) return null;
  const [row] = await db
    .select()
    .from(boxes)
    .where(and(eq(boxes.id, boxId), eq(boxes.ownerUserId, ownerUserId)));
  return row ?? null;
};

export const getBox = async (ownerUserId: string, boxId: string): Promise<Box | null> => {
  const row = await getBoxRow(ownerUserId, boxId);
  return row ? toBox(row) : null;
};

export const updateBox = async (
  ownerUserId: string,
  boxId: string,
  input: UpdateBoxInput
): Promise<Box | null> => {
  if (!isUuid(boxId)) return null;
  const { name, ...settings } = input;
  const touchesManifest = Object.keys(settings).length > 0;

  const [row] = await db
    .update(boxes)
    .set({
      ...input,
      updatedAt: new Date(),
      ...(touchesManifest ? { manifestVersion: sql`${boxes.manifestVersion} + 1` } : {}),
    })
    .where(and(eq(boxes.id, boxId), eq(boxes.ownerUserId, ownerUserId)))
    .returning();

  return row ? toBox(row) : null;
};

export const deleteBox = async (ownerUserId: string, boxId: string): Promise<boolean> => {
  if (!isUuid(boxId)) return false;
  // Deleting revokes the box token: the next request from that box gets 401
  // and the firmware falls back to pairing mode.
  const rows = await db
    .delete(boxes)
    .where(and(eq(boxes.id, boxId), eq(boxes.ownerUserId, ownerUserId)))
    .returning({ id: boxes.id });
  return rows.length > 0;
};

const toPairingCode = (row: typeof boxPairingCodes.$inferSelect): PairingCode => ({
  code: row.code,
  boxName: row.boxName,
  expiresAt: row.expiresAt.toISOString(),
  boxId: row.boxId,
});

export const createPairingCode = async (
  ownerUserId: string,
  boxName: string
): Promise<PairingCode> => {
  // Drop this parent's unused codes so only the latest one works.
  await db
    .delete(boxPairingCodes)
    .where(and(eq(boxPairingCodes.ownerUserId, ownerUserId), isNull(boxPairingCodes.boxId)));

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const [row] = await db
      .insert(boxPairingCodes)
      .values({
        code: generatePairingCode(),
        ownerUserId,
        boxName,
        expiresAt: new Date(Date.now() + PAIRING_CODE_TTL_MS),
      })
      .onConflictDoNothing()
      .returning();
    if (row) return toPairingCode(row);
  }
  throw new Error("Could not allocate a pairing code");
};

export const getPairingCode = async (
  ownerUserId: string,
  code: string
): Promise<PairingCode | null> => {
  const [row] = await db
    .select()
    .from(boxPairingCodes)
    .where(and(eq(boxPairingCodes.code, code), eq(boxPairingCodes.ownerUserId, ownerUserId)));
  return row ? toPairingCode(row) : null;
};

// "Scan to link": the app polls this while the parent holds a figure on the box.
// Only scans newer than `since` count, so a figure scanned earlier is not
// mistaken for the one the parent is placing now.
export const getLastTag = async (
  ownerUserId: string,
  boxId: string,
  since: Date | null
): Promise<LastTag | null> => {
  const row = await getBoxRow(ownerUserId, boxId);
  if (!row) return null;

  if (!row.lastTagUid || !row.lastTagSeenAt || (since && row.lastTagSeenAt <= since)) {
    return { tagUid: null, seenAt: null, figure: null };
  }

  const [figure] = await db
    .select()
    .from(nfcFigures)
    .where(and(eq(nfcFigures.ownerUserId, ownerUserId), eq(nfcFigures.tagUid, row.lastTagUid)));

  return {
    tagUid: row.lastTagUid,
    seenAt: row.lastTagSeenAt.toISOString(),
    figure: figure ? toNfcFigure(figure) : null,
  };
};

export type ListeningHistoryItem = {
  readonly at: string;
  readonly tagUid: string;
  readonly storySlug: string | null;
  readonly storyTitle: string | null;
  readonly figureName: string | null;
};

export const getListeningHistory = async (
  ownerUserId: string,
  boxId: string,
  limit = 30
): Promise<ListeningHistoryItem[] | null> => {
  const row = await getBoxRow(ownerUserId, boxId);
  if (!row) return null;

  const events = await db
    .select({
      at: listeningEvents.createdAt,
      tagUid: listeningEvents.tagUid,
      storySlug: listeningEvents.storySlug,
      figureName: nfcFigures.name,
    })
    .from(listeningEvents)
    .leftJoin(nfcFigures, eq(nfcFigures.id, listeningEvents.figureId))
    .where(eq(listeningEvents.boxId, boxId))
    .orderBy(desc(listeningEvents.createdAt))
    .limit(limit);

  return events.map((e) => ({
    at: e.at.toISOString(),
    tagUid: e.tagUid,
    storySlug: e.storySlug,
    storyTitle: e.storySlug ? (getFigureBySlug(e.storySlug)?.title ?? null) : null,
    figureName: e.figureName,
  }));
};

// Any change to figures or links changes every one of the owner's manifests.
export const bumpOwnerManifests = async (ownerUserId: string): Promise<void> => {
  await db
    .update(boxes)
    .set({ manifestVersion: sql`${boxes.manifestVersion} + 1`, updatedAt: new Date() })
    .where(eq(boxes.ownerUserId, ownerUserId));
};

export const findActivePairingCode = async (code: string) => {
  const [row] = await db
    .select()
    .from(boxPairingCodes)
    .where(
      and(
        eq(boxPairingCodes.code, code),
        isNull(boxPairingCodes.boxId),
        gt(boxPairingCodes.expiresAt, new Date())
      )
    );
  return row ?? null;
};
