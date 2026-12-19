import { apiDelete, apiGet, apiPost } from "./client";
import type { ChildProfile, CreateChildProfileInput } from "../types/childProfile.types";

export const getChildProfiles = (token: string | null): Promise<ChildProfile[]> =>
  apiGet<ChildProfile[]>("/api/children", token);

export const createChildProfile = (
  input: CreateChildProfileInput,
  token: string | null
): Promise<ChildProfile> => apiPost<ChildProfile>("/api/children", input, token);

export const deleteChildProfile = (childId: string, token: string | null): Promise<void> =>
  apiDelete(`/api/children/${childId}`, token);
