import { apiGet } from "./client";
import { resolveMediaUrl } from "../utils/resolveMediaUrl";
import type { Figure, FigureSummary } from "../types/figure.types";

export const getAllFigures = (): Promise<FigureSummary[]> => apiGet<FigureSummary[]>("/api/figures");

export const getFigureBySlug = async (slug: string): Promise<Figure> => {
  const figure = await apiGet<Figure>(`/api/figures/${slug}`);

  return {
    ...figure,
    fullAudioUrl: resolveMediaUrl(figure.fullAudioUrl),
    episodes: figure.episodes.map((episode) => ({
      ...episode,
      audioUrl: resolveMediaUrl(episode.audioUrl),
    })),
  };
};
