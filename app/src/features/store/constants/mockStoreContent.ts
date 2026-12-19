import type { ContentCategoryId, StoreItem } from "../../../types/storeContent.types";

export const CATEGORY_LABELS: Record<ContentCategoryId, string> = {
  stories: "Stories",
  songs: "Songs",
  educational: "Educational packs",
  seasonal: "Seasonal content",
  newReleases: "New releases",
  premium: "Premium collections",
  free: "Free downloads",
} as const;

export const CATEGORY_ORDER: readonly ContentCategoryId[] = [
  "newReleases",
  "stories",
  "songs",
  "educational",
  "seasonal",
  "premium",
  "free",
];

// Mock catalog — no backend/payment wiring yet (Phase 2). Anahit/Sasuntsi Davit
// are the only real figures today; everything else here is placeholder content
// to make the full store shape visible.
export const MOCK_STORE_ITEMS: readonly StoreItem[] = [
  { id: "s1", title: "Anahit", category: "newReleases", priceLabel: "Free" },
  { id: "s2", title: "Sasuntsi Davit", category: "newReleases", priceLabel: "Free" },
  { id: "s3", title: "The Fox and the Grapes", category: "stories", priceLabel: "$2.99" },
  { id: "s4", title: "Nane's Garden", category: "stories", priceLabel: "$2.99" },
  { id: "s5", title: "Sleepy Duduk Lullabies", category: "songs", priceLabel: "$1.99" },
  { id: "s6", title: "Counting with Kanun", category: "songs", priceLabel: "$1.99" },
  { id: "s7", title: "Armenian Alphabet Adventures", category: "educational", priceLabel: "$4.99" },
  { id: "s8", title: "Numbers of Ararat", category: "educational", priceLabel: "$4.99" },
  { id: "s9", title: "Navasard New Year Tales", category: "seasonal", priceLabel: "$3.99" },
  { id: "s10", title: "Trndez Fire Festival", category: "seasonal", priceLabel: "$3.99" },
  { id: "s11", title: "Legends of Sasun (Collection)", category: "premium", priceLabel: "$9.99" },
  { id: "s12", title: "Bedtime Classics (Collection)", category: "premium", priceLabel: "$9.99" },
  { id: "s13", title: "Morning Birdsong", category: "free", priceLabel: "Free" },
  { id: "s14", title: "Rainy Day Sounds", category: "free", priceLabel: "Free" },
];
