import { and, eq } from "drizzle-orm";
import { db } from "../db/client";
import { nfcFigures } from "../db/schema";
import { getFigureBySlug } from "./figures.service";
import { bumpOwnerManifests } from "./boxes.service";
import { isUuid, ValidationError } from "../utils/validation";
import { normalizeTagUid } from "../utils/boxCredentials";
import type { CreateNfcFigureInput, NfcFigure, UpdateNfcFigureInput } from "../types/box.types";

type NfcFigureRow = typeof nfcFigures.$inferSelect;

export const toNfcFigure = (row: NfcFigureRow): NfcFigure => ({
  id: row.id,
  tagUid: row.tagUid,
  name: row.name,
  photoUrl: row.photoUrl,
  storySlug: row.storySlug,
  storyTitle: row.storySlug ? (getFigureBySlug(row.storySlug)?.title ?? null) : null,
  createdAt: row.createdAt.toISOString(),
});

export class ConflictError extends Error {
  readonly existing: NfcFigure;

  constructor(existing: NfcFigure) {
    super("This figure is already registered");
    this.existing = existing;
  }
}

const validateName = (name: unknown): string => {
  if (typeof name !== "string" || !name.trim() || name.trim().length > 60) {
    throw new ValidationError("name must be 1-60 characters");
  }
  return name.trim();
};

const validateStorySlug = (slug: unknown): string | null => {
  if (slug === null) return null;
  if (typeof slug !== "string" || !getFigureBySlug(slug)) {
    throw new ValidationError("storySlug must be a catalog story or null");
  }
  return slug;
};

const validatePhotoUrl = (url: unknown): string | null => {
  if (url === null || url === undefined) return null;
  if (typeof url !== "string" || !/^https?:\/\//.test(url) || url.length > 500) {
    throw new ValidationError("photoUrl must be an http(s) URL");
  }
  return url;
};

export const parseCreateNfcFigureInput = (body: unknown): CreateNfcFigureInput => {
  const input = (body ?? {}) as Record<string, unknown>;
  const tagUid = typeof input["tagUid"] === "string" ? normalizeTagUid(input["tagUid"]) : null;
  if (!tagUid) throw new ValidationError("tagUid must be 4-10 bytes of hex");

  return {
    tagUid,
    name: validateName(input["name"]),
    storySlug: validateStorySlug(input["storySlug"] ?? null),
    photoUrl: validatePhotoUrl(input["photoUrl"]),
    replace: input["replace"] === true,
  };
};

export const parseUpdateNfcFigureInput = (body: unknown): UpdateNfcFigureInput => {
  const input = (body ?? {}) as Record<string, unknown>;
  const out: { name?: string; storySlug?: string | null; photoUrl?: string | null } = {};
  if (input["name"] !== undefined) out.name = validateName(input["name"]);
  if (input["storySlug"] !== undefined) out.storySlug = validateStorySlug(input["storySlug"]);
  if (input["photoUrl"] !== undefined) out.photoUrl = validatePhotoUrl(input["photoUrl"]);
  return out;
};

export const listNfcFigures = async (ownerUserId: string): Promise<NfcFigure[]> => {
  const rows = await db
    .select()
    .from(nfcFigures)
    .where(eq(nfcFigures.ownerUserId, ownerUserId))
    .orderBy(nfcFigures.createdAt);
  return rows.map(toNfcFigure);
};

export const createNfcFigure = async (
  ownerUserId: string,
  input: CreateNfcFigureInput
): Promise<{ figure: NfcFigure; replaced: boolean }> => {
  const [existing] = await db
    .select()
    .from(nfcFigures)
    .where(and(eq(nfcFigures.ownerUserId, ownerUserId), eq(nfcFigures.tagUid, input.tagUid)));

  if (existing && !input.replace) {
    throw new ConflictError(toNfcFigure(existing));
  }

  let row: NfcFigureRow | undefined;
  if (existing) {
    [row] = await db
      .update(nfcFigures)
      .set({
        name: input.name,
        storySlug: input.storySlug,
        photoUrl: input.photoUrl ?? existing.photoUrl,
        updatedAt: new Date(),
      })
      .where(eq(nfcFigures.id, existing.id))
      .returning();
  } else {
    [row] = await db
      .insert(nfcFigures)
      .values({
        ownerUserId,
        tagUid: input.tagUid,
        name: input.name,
        storySlug: input.storySlug,
        photoUrl: input.photoUrl ?? null,
      })
      .returning();
  }

  if (!row) throw new Error("Failed to save figure");
  await bumpOwnerManifests(ownerUserId);
  return { figure: toNfcFigure(row), replaced: Boolean(existing) };
};

export const updateNfcFigure = async (
  ownerUserId: string,
  figureId: string,
  input: UpdateNfcFigureInput
): Promise<NfcFigure | null> => {
  if (!isUuid(figureId)) return null;
  const [row] = await db
    .update(nfcFigures)
    .set({ ...input, updatedAt: new Date() })
    .where(and(eq(nfcFigures.id, figureId), eq(nfcFigures.ownerUserId, ownerUserId)))
    .returning();
  if (!row) return null;
  await bumpOwnerManifests(ownerUserId);
  return toNfcFigure(row);
};

export const deleteNfcFigure = async (ownerUserId: string, figureId: string): Promise<boolean> => {
  if (!isUuid(figureId)) return false;
  const rows = await db
    .delete(nfcFigures)
    .where(and(eq(nfcFigures.id, figureId), eq(nfcFigures.ownerUserId, ownerUserId)))
    .returning({ id: nfcFigures.id });
  if (rows.length === 0) return false;
  await bumpOwnerManifests(ownerUserId);
  return true;
};
