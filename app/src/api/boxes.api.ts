import { apiDelete, apiGet, apiPatch, apiPost } from "./client";
import type {
  Box,
  LastTag,
  ListeningHistoryItem,
  PairingCode,
  UpdateBoxInput,
} from "../types/box.types";

export const listBoxes = (token: string | null): Promise<Box[]> => apiGet<Box[]>("/api/boxes", token);

export const getBox = (id: string, token: string | null): Promise<Box> =>
  apiGet<Box>(`/api/boxes/${id}`, token);

export const updateBox = (id: string, input: UpdateBoxInput, token: string | null): Promise<Box> =>
  apiPatch<Box>(`/api/boxes/${id}`, input, token);

export const deleteBox = (id: string, token: string | null): Promise<void> =>
  apiDelete(`/api/boxes/${id}`, token);

export const createPairingCode = (boxName: string, token: string | null): Promise<PairingCode> =>
  apiPost<PairingCode>("/api/boxes/pairing-codes", { boxName }, token);

export const getPairingCode = (code: string, token: string | null): Promise<PairingCode> =>
  apiGet<PairingCode>(`/api/boxes/pairing-codes/${code}`, token);

export const getLastTag = (boxId: string, since: string, token: string | null): Promise<LastTag> =>
  apiGet<LastTag>(`/api/boxes/${boxId}/last-tag?since=${encodeURIComponent(since)}`, token);

export const getBoxHistory = (boxId: string, token: string | null): Promise<ListeningHistoryItem[]> =>
  apiGet<ListeningHistoryItem[]>(`/api/boxes/${boxId}/history`, token);
