import { useAuth } from "@clerk/expo";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createPairingCode,
  deleteBox,
  getBox,
  getBoxHistory,
  getLastTag,
  getPairingCode,
  listBoxes,
  updateBox,
} from "../../../api/boxes.api";
import { QUERY_KEYS } from "../../../constants/config";
import type { Box, UpdateBoxInput } from "../../../types/box.types";

// Sync status changes on the box side, so keep polling while a screen is open.
const STATUS_POLL_MS = 15_000;

export const useBoxes = () => {
  const { getToken } = useAuth();
  return useQuery({
    queryKey: QUERY_KEYS.boxes,
    queryFn: async () => listBoxes(await getToken()),
    refetchInterval: STATUS_POLL_MS,
  });
};

export const useBox = (id: string) => {
  const { getToken } = useAuth();
  return useQuery({
    queryKey: QUERY_KEYS.box(id),
    queryFn: async () => getBox(id, await getToken()),
    enabled: Boolean(id),
    refetchInterval: STATUS_POLL_MS,
  });
};

export const useBoxHistory = (id: string) => {
  const { getToken } = useAuth();
  return useQuery({
    queryKey: QUERY_KEYS.boxHistory(id),
    queryFn: async () => getBoxHistory(id, await getToken()),
    enabled: Boolean(id),
  });
};

export const useUpdateBox = (id: string) => {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: UpdateBoxInput) => updateBox(id, input, await getToken()),
    onSuccess: (box: Box) => {
      queryClient.setQueryData(QUERY_KEYS.box(id), box);
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.boxes });
    },
  });
};

export const useDeleteBox = () => {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => deleteBox(id, await getToken()),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.boxes });
    },
  });
};

export const useCreatePairingCode = () => {
  const { getToken } = useAuth();
  return useMutation({
    mutationFn: async (boxName: string) => createPairingCode(boxName, await getToken()),
  });
};

// Polls until the box has registered with the code (boxId is set).
export const usePairingStatus = (code: string | null) => {
  const { getToken } = useAuth();
  return useQuery({
    queryKey: ["pairingCode", code],
    queryFn: async () => getPairingCode(code ?? "", await getToken()),
    enabled: Boolean(code),
    refetchInterval: (query) => (query.state.data?.boxId ? false : 2_000),
  });
};

// Polls for a figure placed on the box after `since` (scan-to-link).
export const useLastTag = (boxId: string | null, since: string | null) => {
  const { getToken } = useAuth();
  return useQuery({
    queryKey: ["lastTag", boxId, since],
    queryFn: async () => getLastTag(boxId ?? "", since ?? "", await getToken()),
    enabled: Boolean(boxId && since),
    refetchInterval: (query) => (query.state.data?.tagUid ? false : 1_500),
  });
};
