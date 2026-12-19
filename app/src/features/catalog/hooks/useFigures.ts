import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { getAllFigures } from "../../../api/figures.api";
import { QUERY_KEYS } from "../../../constants/config";
import type { FigureSummary } from "../../../types/figure.types";

export const useFigures = (): UseQueryResult<FigureSummary[]> =>
  useQuery({
    queryKey: QUERY_KEYS.figures,
    queryFn: getAllFigures,
  });
