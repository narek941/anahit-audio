import { API_BASE_URL } from "../constants/config";

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const authHeaders = (token?: string | null): HeadersInit =>
  token ? { Authorization: `Bearer ${token}` } : {};

const parseResponse = async <T>(response: Response, path: string): Promise<T> => {
  if (!response.ok) {
    throw new ApiError(response.status, `Request to ${path} failed with ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
};

export const apiGet = async <T>(path: string, token?: string | null): Promise<T> => {
  const response = await fetch(`${API_BASE_URL}${path}`, { headers: authHeaders(token) });
  return parseResponse<T>(response, path);
};

export const apiPost = async <T>(path: string, body: unknown, token?: string | null): Promise<T> => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders(token) },
    body: JSON.stringify(body),
  });
  return parseResponse<T>(response, path);
};

export const apiPatch = async <T>(path: string, body: unknown, token?: string | null): Promise<T> => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", ...authHeaders(token) },
    body: JSON.stringify(body),
  });
  return parseResponse<T>(response, path);
};

export const apiDelete = async (path: string, token?: string | null): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "DELETE",
    headers: authHeaders(token),
  });
  await parseResponse<void>(response, path);
};
