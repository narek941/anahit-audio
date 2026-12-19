import { useAuth } from "@clerk/expo";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createNfcFigure,
  deleteNfcFigure,
  listNfcFigures,
  updateNfcFigure,
} from "../../../api/nfcFigures.api";
import { QUERY_KEYS } from "../../../constants/config";
import type { CreateNfcFigureInput, UpdateNfcFigureInput } from "../../../types/box.types";

export const useNfcFigures = () => {
  const { getToken } = useAuth();
  return useQuery({
    queryKey: QUERY_KEYS.nfcFigures,
    queryFn: async () => listNfcFigures(await getToken()),
  });
};

// Figure changes alter every box's manifest, so box sync status changes too.
const useInvalidateFiguresAndBoxes = () => {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.nfcFigures });
    void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.boxes });
  };
};

export const useCreateNfcFigure = () => {
  const { getToken } = useAuth();
  const invalidate = useInvalidateFiguresAndBoxes();
  return useMutation({
    mutationFn: async (input: CreateNfcFigureInput) => createNfcFigure(input, await getToken()),
    onSuccess: invalidate,
  });
};

export const useUpdateNfcFigure = () => {
  const { getToken } = useAuth();
  const invalidate = useInvalidateFiguresAndBoxes();
  return useMutation({
    mutationFn: async ({ id, input }: { id: string; input: UpdateNfcFigureInput }) =>
      updateNfcFigure(id, input, await getToken()),
    onSuccess: invalidate,
  });
};

export const useDeleteNfcFigure = () => {
  const { getToken } = useAuth();
  const invalidate = useInvalidateFiguresAndBoxes();
  return useMutation({
    mutationFn: async (id: string) => deleteNfcFigure(id, await getToken()),
    onSuccess: invalidate,
  });
};
