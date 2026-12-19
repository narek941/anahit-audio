import { ApiError, apiDelete, apiGet, apiPatch } from "./client";
import { API_BASE_URL } from "../constants/config";
import type { CreateNfcFigureInput, NfcFigure, UpdateNfcFigureInput } from "../types/box.types";

export const listNfcFigures = (token: string | null): Promise<NfcFigure[]> =>
  apiGet<NfcFigure[]>("/api/nfc-figures", token);

export class FigureAlreadyLinkedError extends Error {
  readonly existing: NfcFigure;

  constructor(existing: NfcFigure) {
    super("Figure already linked");
    this.existing = existing;
  }
}

// Not apiPost: a 409 carries the existing figure, which the link flow shows
// in its "replace?" prompt.
export const createNfcFigure = async (
  input: CreateNfcFigureInput,
  token: string | null
): Promise<NfcFigure> => {
  const response = await fetch(`${API_BASE_URL}/api/nfc-figures`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(input),
  });

  if (response.status === 409) {
    const body = (await response.json()) as { existing: NfcFigure };
    throw new FigureAlreadyLinkedError(body.existing);
  }
  if (!response.ok) {
    throw new ApiError(response.status, `Saving the figure failed with ${response.status}`);
  }
  return (await response.json()) as NfcFigure;
};

export const updateNfcFigure = (
  id: string,
  input: UpdateNfcFigureInput,
  token: string | null
): Promise<NfcFigure> => apiPatch<NfcFigure>(`/api/nfc-figures/${id}`, input, token);

export const deleteNfcFigure = (id: string, token: string | null): Promise<void> =>
  apiDelete(`/api/nfc-figures/${id}`, token);
