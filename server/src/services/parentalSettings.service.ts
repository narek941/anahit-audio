import { eq } from "drizzle-orm";
import { db } from "../db/client";
import { parentalSettings } from "../db/schema";
import { getChildProfile } from "./childProfiles.service";
import type { ParentalSettings, UpdateParentalSettingsInput } from "../types/childProfile.types";

const toParentalSettings = (row: typeof parentalSettings.$inferSelect): ParentalSettings => ({
  id: row.id,
  childProfileId: row.childProfileId,
  volumeLimitPercent: row.volumeLimitPercent,
  sleepTimerMinutes: row.sleepTimerMinutes,
  dailyListeningLimitMinutes: row.dailyListeningLimitMinutes,
  createdAt: row.createdAt.toISOString(),
  updatedAt: row.updatedAt.toISOString(),
});

// Every read/write here first confirms the child profile belongs to the
// authenticated parent — parental_settings has no parent_user_id of its own,
// so ownership is only provable by way of children_profiles.
export const getParentalSettings = async (
  parentUserId: string,
  childId: string
): Promise<ParentalSettings | null> => {
  const child = await getChildProfile(parentUserId, childId);
  if (!child) {
    return null;
  }

  const [row] = await db
    .select()
    .from(parentalSettings)
    .where(eq(parentalSettings.childProfileId, childId));

  return row ? toParentalSettings(row) : null;
};

export const updateParentalSettings = async (
  parentUserId: string,
  childId: string,
  input: UpdateParentalSettingsInput
): Promise<ParentalSettings | null> => {
  const child = await getChildProfile(parentUserId, childId);
  if (!child) {
    return null;
  }

  const [row] = await db
    .update(parentalSettings)
    .set({ ...input, updatedAt: new Date() })
    .where(eq(parentalSettings.childProfileId, childId))
    .returning();

  return row ? toParentalSettings(row) : null;
};
