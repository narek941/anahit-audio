// Physical devices/Android emulators can't reach "localhost" on the dev machine —
// override via EXPO_PUBLIC_API_BASE_URL (see .env.example) when not using the
// iOS Simulator or web, which can usually resolve localhost directly.
export const API_BASE_URL =
  process.env["EXPO_PUBLIC_API_BASE_URL"] ?? "http://localhost:3001";

const clerkPublishableKey = process.env["EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY"];

if (!clerkPublishableKey) {
  throw new Error("EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY is not set");
}

export const CLERK_PUBLISHABLE_KEY = clerkPublishableKey;

export const QUERY_KEYS = {
  figures: ["figures"] as const,
  figureDetail: (slug: string) => ["figures", slug] as const,
  childProfiles: ["childProfiles"] as const,
  parentalSettings: (childId: string) => ["parentalSettings", childId] as const,
  boxes: ["boxes"] as const,
  box: (id: string) => ["boxes", id] as const,
  boxHistory: (id: string) => ["boxes", id, "history"] as const,
  nfcFigures: ["nfcFigures"] as const,
} as const;
