import { createHash, randomBytes, randomInt } from "node:crypto";

// Box bearer token: 32 random bytes, base64url. Only its sha256 is stored.
export const generateBoxToken = (): string => randomBytes(32).toString("base64url");

export const hashBoxToken = (token: string): string =>
  createHash("sha256").update(token).digest("hex");

// Pairing code typed on, or sent over BLE to, the box. Eight digits keeps it
// easy to read aloud; it is single-use and expires after PAIRING_CODE_TTL_MS.
export const generatePairingCode = (): string =>
  String(randomInt(0, 100_000_000)).padStart(8, "0");

export const PAIRING_CODE_TTL_MS = 15 * 60 * 1000;

// NFC UIDs arrive as "04:A2:3B:..", "04a23b.." etc. Store one canonical form.
export const normalizeTagUid = (raw: string): string | null => {
  const hex = raw.replace(/[\s:-]/g, "").toUpperCase();
  return /^[0-9A-F]{8,20}$/.test(hex) ? hex : null;
};
