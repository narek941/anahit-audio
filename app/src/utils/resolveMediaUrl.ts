import { API_BASE_URL } from "../constants/config";

// The catalog API returns media paths relative to the API server (e.g.
// "/audio/anahit/ep01/..."). On web these must be resolved against
// API_BASE_URL explicitly — left relative, they'd resolve against the app's
// own origin (the Metro dev server) instead of the API server.
export const resolveMediaUrl = (path: string): string => `${API_BASE_URL}${path}`;
