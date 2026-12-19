import { useAuth } from "@clerk/expo";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createChildProfile,
  deleteChildProfile,
  getChildProfiles,
} from "../../../api/childProfiles.api";
import { QUERY_KEYS } from "../../../constants/config";
import type { CreateChildProfileInput } from "../../../types/childProfile.types";

export const useChildProfiles = () => {
  const { getToken } = useAuth();

  return useQuery({
    queryKey: QUERY_KEYS.childProfiles,
    queryFn: async () => getChildProfiles(await getToken()),
  });
};

export const useCreateChildProfile = () => {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateChildProfileInput) => createChildProfile(input, await getToken()),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.childProfiles });
    },
  });
};

export const useDeleteChildProfile = () => {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (childId: string) => deleteChildProfile(childId, await getToken()),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.childProfiles });
    },
  });
};
