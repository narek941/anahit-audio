export type Episode = {
  readonly number: number;
  readonly titleEn: string;
  readonly titleHy: string;
  readonly audioUrl: string;
};

export type Figure = {
  readonly slug: string;
  readonly storyName: string;
  readonly title: string;
  readonly description: string | null;
  readonly priceCents: number | null;
  readonly coverImageUrl: string | null;
  readonly fullAudioUrl: string;
  readonly episodes: readonly Episode[];
};

export type FigureSummary = Omit<Figure, "episodes" | "fullAudioUrl"> & {
  readonly episodeCount: number;
};
