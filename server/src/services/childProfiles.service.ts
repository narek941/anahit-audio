import { and, eq } from "drizzle-orm";
import { db } from "../db/client";
import { childrenProfiles, parentalSettings } from "../db/schema";
import type { ChildProfile, CreateChildProfileInput } from "../types/childProfile.types";

const toChildProfile = (row: typeof childrenProfiles.$inferSelect): ChildProfile => ({
  id: row.id,
  parentUserId: row.parentUserId,
  displayName: row.displayName,
  birthYear: row.birthYear,
  avatarColor: row.avatarColor,
  createdAt: row.createdAt.toISOString(),
  updatedAt: row.updatedAt.toISOString(),
});

export const listChildProfiles = async (parentUserId: string): Promise<ChildProfile[]> => {
  const rows = await db
    .select()
    .from(childrenProfiles)
    .where(eq(childrenProfiles.parentUserId, parentUserId));

  return rows.map(toChildProfile);
};

export const getChildProfile = async (
  parentUserId: string,
  childId: string
): Promise<ChildProfile | null> => {
  const [row] = await db
    .select()
    .from(childrenProfiles)
    .where(and(eq(childrenProfiles.id, childId), eq(childrenProfiles.parentUserId, parentUserId)));

  return row ? toChildProfile(row) : null;
};

export const createChildProfile = async (
  parentUserId: string,
  input: CreateChildProfileInput
): Promise<ChildProfile> => {
  const [row] = await db
    .insert(childrenProfiles)
    .values({
      parentUserId,
      displayName: input.displayName,
      birthYear: input.birthYear ?? null,
      avatarColor: input.avatarColor ?? null,
    })
    .returning();

  if (!row) {
    throw new Error("Failed to create child profile");
  }

  // Every child profile gets a settings row up front so GET .../settings
  // never has to special-case "not created yet" on the client.
  await db.insert(parentalSettings).values({ childProfileId: row.id });

  return toChildProfile(row);
};

export const deleteChildProfile = async (parentUserId: string, childId: string): Promise<boolean> => {
  const deleted = await db
    .delete(childrenProfiles)
    .where(and(eq(childrenProfiles.id, childId), eq(childrenProfiles.parentUserId, parentUserId)))
    .returning({ id: childrenProfiles.id });

  return deleted.length > 0;
};
