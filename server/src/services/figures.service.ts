import { CATALOG } from "../data/catalog";
import type { Figure, FigureSummary } from "../types/figure.types";

const toSummary = (figure: Figure): FigureSummary => {
  const { episodes, fullAudioUrl, ...rest } = figure;
  return { ...rest, episodeCount: episodes.length };
};

export const getAllFigures = (): readonly FigureSummary[] => CATALOG.map(toSummary);

export const getFigureBySlug = (slug: string): Figure | null =>
  CATALOG.find((figure) => figure.slug === slug) ?? null;
