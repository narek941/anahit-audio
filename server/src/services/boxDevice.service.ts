import { stat } from "node:fs/promises";
import path from "node:path";
import { and, eq, isNotNull } from "drizzle-orm";
import { db } from "../db/client";
import { boxes, boxPairingCodes, listeningEvents, nfcFigures, playbackPositions } from "../db/schema";
import { getFigureBySlug } from "./figures.service";
import { findActivePairingCode, toBoxSettings } from "./boxes.service";
import { AUDIO_MOUNT_PREFIX, STORY_DIRS, type StorySlug } from "../constants/paths";
import { generateBoxToken, hashBoxToken, normalizeTagUid } from "../utils/boxCredentials";
import { ValidationError } from "../utils/validation";
import type { BoxManifest, ManifestEntry, ManifestTrack } from "../types/box.types";

export type BoxRow = typeof boxes.$inferSelect;

export class PairingError extends Error {}

export const findBoxByToken = async (token: string): Promise<BoxRow | null> => {
  const [row] = await db.select().from(boxes).where(eq(boxes.tokenHash, hashBoxToken(token)));
  return row ?? null;
};

type RegisterInput = {
  readonly pairingCode: string;
  readonly hardwareId: string;
  readonly firmwareVersion: string | null;
};

export const parseRegisterInput = (body: unknown): RegisterInput => {
  const input = (body ?? {}) as Record<string, unknown>;
  const pairingCode = input["pairingCode"];
  const hardwareId = input["hardwareId"];
  const firmwareVersion = input["firmwareVersion"];
  if (typeof pairingCode !== "string" || !/^\d{8}$/.test(pairingCode)) {
    throw new ValidationError("pairingCode must be 8 digits");
  }
  if (typeof hardwareId !== "string" || !/^[A-Za-z0-9:_-]{4,64}$/.test(hardwareId)) {
    throw new ValidationError("hardwareId is required");
  }
  if (firmwareVersion !== undefined && typeof firmwareVersion !== "string") {
    throw new ValidationError("firmwareVersion must be a string");
  }
  return { pairingCode, hardwareId, firmwareVersion: firmwareVersion ?? null };
};

// Exchanges a single-use pairing code for a box token. Re-pairing a box that
// already exists (factory reset, new owner) moves it and issues a new token,
// which revokes the old one.
export const registerBox = async (
  input: RegisterInput
): Promise<{ boxId: string; token: string }> => {
  const code = await findActivePairingCode(input.pairingCode);
  if (!code) throw new PairingError("Pairing code is invalid or expired");

  const token = generateBoxToken();
  const tokenHash = hashBoxToken(token);
  const now = new Date();

  return db.transaction(async (tx) => {
    const [existing] = await tx.select().from(boxes).where(eq(boxes.hardwareId, input.hardwareId));

    let boxId: string;
    if (existing) {
      const [row] = await tx
        .update(boxes)
        .set({
          ownerUserId: code.ownerUserId,
          name: code.boxName,
          tokenHash,
          firmwareVersion: input.firmwareVersion,
          lastSeenAt: now,
          manifestVersion: existing.manifestVersion + 1,
          syncedManifestVersion: 0,
          lastTagUid: null,
          lastTagSeenAt: null,
          updatedAt: now,
        })
        .where(eq(boxes.id, existing.id))
        .returning({ id: boxes.id });
      if (!row) throw new Error("Failed to re-pair box");
      boxId = row.id;
      if (existing.ownerUserId !== code.ownerUserId) {
        // A new family must not see the previous family's listening data.
        await tx.delete(listeningEvents).where(eq(listeningEvents.boxId, boxId));
        await tx.delete(playbackPositions).where(eq(playbackPositions.boxId, boxId));
      }
    } else {
      const [row] = await tx
        .insert(boxes)
        .values({
          ownerUserId: code.ownerUserId,
          name: code.boxName,
          hardwareId: input.hardwareId,
          tokenHash,
          firmwareVersion: input.firmwareVersion,
          lastSeenAt: now,
        })
        .returning({ id: boxes.id });
      if (!row) throw new Error("Failed to register box");
      boxId = row.id;
    }

    const claimed = await tx
      .update(boxPairingCodes)
      .set({ boxId })
      .where(and(eq(boxPairingCodes.code, code.code)))
      .returning({ code: boxPairingCodes.code });
    if (claimed.length === 0) throw new PairingError("Pairing code is invalid or expired");

    return { boxId, token };
  });
};

type HeartbeatInput = {
  readonly firmwareVersion?: string;
  readonly batteryPercent?: number;
  readonly storageFreeMb?: number;
  readonly syncedManifestVersion?: number;
};

const optionalInt = (value: unknown, name: string, min: number, max: number): number | undefined => {
  if (value === undefined) return undefined;
  if (typeof value !== "number" || !Number.isInteger(value) || value < min || value > max) {
    throw new ValidationError(`${name} must be an integer ${min}-${max}`);
  }
  return value;
};

export const parseHeartbeatInput = (body: unknown): HeartbeatInput => {
  const input = (body ?? {}) as Record<string, unknown>;
  const firmwareVersion = input["firmwareVersion"];
  if (firmwareVersion !== undefined && (typeof firmwareVersion !== "string" || firmwareVersion.length > 40)) {
    throw new ValidationError("firmwareVersion must be a short string");
  }
  return {
    ...(firmwareVersion !== undefined ? { firmwareVersion } : {}),
    ...defined("batteryPercent", optionalInt(input["batteryPercent"], "batteryPercent", 0, 100)),
    ...defined("storageFreeMb", optionalInt(input["storageFreeMb"], "storageFreeMb", 0, 1_000_000)),
    ...defined(
      "syncedManifestVersion",
      optionalInt(input["syncedManifestVersion"], "syncedManifestVersion", 0, 2_000_000_000)
    ),
  };
};

const defined = <K extends string, V>(key: K, value: V | undefined): Partial<Record<K, V>> =>
  value === undefined ? {} : ({ [key]: value } as Record<K, V>);

export const recordHeartbeat = async (
  box: BoxRow,
  input: HeartbeatInput
): Promise<{ manifestVersion: number; syncNeeded: boolean }> => {
  // A box can only confirm versions that exist.
  const synced =
    input.syncedManifestVersion !== undefined
      ? Math.min(input.syncedManifestVersion, box.manifestVersion)
      : undefined;

  await db
    .update(boxes)
    .set({
      ...input,
      ...(synced !== undefined ? { syncedManifestVersion: synced } : {}),
      lastSeenAt: new Date(),
    })
    .where(eq(boxes.id, box.id));

  const effectiveSynced = synced ?? box.syncedManifestVersion;
  return { manifestVersion: box.manifestVersion, syncNeeded: effectiveSynced < box.manifestVersion };
};

const audioFilePath = (url: string): string | null => {
  // url looks like /audio/<slug>/<rest>; map it back onto STORY_DIRS.
  const prefix = `${AUDIO_MOUNT_PREFIX}/`;
  if (!url.startsWith(prefix)) return null;
  const [slug, ...rest] = url.slice(prefix.length).split("/");
  if (!slug || !(slug in STORY_DIRS)) return null;
  return path.join(STORY_DIRS[slug as StorySlug], ...rest);
};

const describeTrack = async (number: number, title: string, url: string): Promise<ManifestTrack> => {
  const file = audioFilePath(url);
  try {
    if (!file) throw new Error("unmapped");
    const info = await stat(file);
    return {
      number,
      title,
      url,
      version: `${info.size}-${Math.floor(info.mtimeMs)}`,
      sizeBytes: info.size,
    };
  } catch {
    return { number, title, url, version: null, sizeBytes: null };
  }
};

export const buildManifest = async (box: BoxRow): Promise<BoxManifest> => {
  const figures = await db
    .select()
    .from(nfcFigures)
    .where(and(eq(nfcFigures.ownerUserId, box.ownerUserId), isNotNull(nfcFigures.storySlug)));

  const positions = await db
    .select()
    .from(playbackPositions)
    .where(eq(playbackPositions.boxId, box.id));
  const positionByFigure = new Map(positions.map((p) => [p.figureId, p]));

  const entries: ManifestEntry[] = [];
  for (const figure of figures) {
    const story = figure.storySlug ? getFigureBySlug(figure.storySlug) : null;
    if (!story) continue;
    const tracks = await Promise.all(
      story.episodes.map((ep) => describeTrack(ep.number, ep.titleHy, ep.audioUrl))
    );
    const pos = positionByFigure.get(figure.id);
    entries.push({
      tagUid: figure.tagUid,
      figureName: figure.name,
      storySlug: story.slug,
      storyTitle: story.title,
      tracks,
      resume: pos ? { trackNumber: pos.trackNumber, positionSeconds: pos.positionSeconds } : null,
    });
  }

  return { boxId: box.id, version: box.manifestVersion, settings: toBoxSettings(box), entries };
};

export type TagScanResult =
  | { readonly known: true; readonly storySlug: string | null; readonly figureName: string }
  | { readonly known: false };

// Called by the box on every figure placed. Unknown figures are remembered so
// the parent can link them in the app ("scan to link").
export const recordTagScan = async (box: BoxRow, rawUid: unknown): Promise<TagScanResult> => {
  const tagUid = typeof rawUid === "string" ? normalizeTagUid(rawUid) : null;
  if (!tagUid) throw new ValidationError("uid must be 4-10 bytes of hex");

  const now = new Date();
  await db
    .update(boxes)
    .set({ lastTagUid: tagUid, lastTagSeenAt: now, lastSeenAt: now })
    .where(eq(boxes.id, box.id));

  const [figure] = await db
    .select()
    .from(nfcFigures)
    .where(and(eq(nfcFigures.ownerUserId, box.ownerUserId), eq(nfcFigures.tagUid, tagUid)));

  await db.insert(listeningEvents).values({
    boxId: box.id,
    figureId: figure?.id ?? null,
    tagUid,
    storySlug: figure?.storySlug ?? null,
  });

  return figure ? { known: true, storySlug: figure.storySlug, figureName: figure.name } : { known: false };
};

export const savePlaybackPosition = async (box: BoxRow, body: unknown): Promise<boolean> => {
  const input = (body ?? {}) as Record<string, unknown>;
  const tagUid = typeof input["uid"] === "string" ? normalizeTagUid(input["uid"]) : null;
  const trackNumber = optionalInt(input["trackNumber"], "trackNumber", 1, 1000);
  const positionSeconds = optionalInt(input["positionSeconds"], "positionSeconds", 0, 86_400);
  if (!tagUid || trackNumber === undefined || positionSeconds === undefined) {
    throw new ValidationError("uid, trackNumber and positionSeconds are required");
  }

  const [figure] = await db
    .select({ id: nfcFigures.id })
    .from(nfcFigures)
    .where(and(eq(nfcFigures.ownerUserId, box.ownerUserId), eq(nfcFigures.tagUid, tagUid)));
  if (!figure) return false;

  await db
    .insert(playbackPositions)
    .values({ boxId: box.id, figureId: figure.id, trackNumber, positionSeconds })
    .onConflictDoUpdate({
      target: [playbackPositions.boxId, playbackPositions.figureId],
      set: { trackNumber, positionSeconds, updatedAt: new Date() },
    });
  return true;
};
