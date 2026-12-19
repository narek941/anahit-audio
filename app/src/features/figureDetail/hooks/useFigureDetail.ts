import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { getFigureBySlug } from "../../../api/figures.api";
import { QUERY_KEYS } from "../../../constants/config";
import type { Figure } from "../../../types/figure.types";

export const useFigureDetail = (slug: string): UseQueryResult<Figure> =>
  useQuery({
    queryKey: QUERY_KEYS.figureDetail(slug),
    queryFn: () => getFigureBySlug(slug),
    enabled: Boolean(slug),
  });
