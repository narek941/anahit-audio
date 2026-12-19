import { apiGet, apiPatch } from "./client";
import type { ParentalSettings, UpdateParentalSettingsInput } from "../types/childProfile.types";

export const getParentalSettings = (childId: string, token: string | null): Promise<ParentalSettings> =>
  apiGet<ParentalSettings>(`/api/children/${childId}/settings`, token);

export const updateParentalSettings = (
  childId: string,
  input: UpdateParentalSettingsInput,
  token: string | null
): Promise<ParentalSettings> =>
  apiPatch<ParentalSettings>(`/api/children/${childId}/settings`, input, token);
