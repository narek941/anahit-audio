export type ContentCategoryId =
  | "stories"
  | "songs"
  | "educational"
  | "seasonal"
  | "newReleases"
  | "premium"
  | "free";

export type StoreItem = {
  readonly id: string;
  readonly title: string;
  readonly category: ContentCategoryId;
  readonly priceLabel: string;
};

export type GameId =
  | "treasureHunt"
  | "musicalFreeze"
  | "simonSays"
  | "guessTheAnimal"
  | "rhythmChallenge"
  | "memoryGame"
  | "alphabetAdventure"
  | "mathAdventure"
  | "buildAStory";

export type Game = {
  readonly id: GameId;
  readonly title: string;
  readonly description: string;
};

export type MarketplaceItem = {
  readonly id: string;
  readonly title: string;
  readonly creatorName: string;
  readonly category: ContentCategoryId;
  readonly priceLabel: string;
};
