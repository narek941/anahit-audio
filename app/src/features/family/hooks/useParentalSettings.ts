import { useAuth } from "@clerk/expo";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getParentalSettings, updateParentalSettings } from "../../../api/parentalSettings.api";
import { QUERY_KEYS } from "../../../constants/config";
import type { UpdateParentalSettingsInput } from "../../../types/childProfile.types";

export const useParentalSettings = (childId: string) => {
  const { getToken } = useAuth();

  return useQuery({
    queryKey: QUERY_KEYS.parentalSettings(childId),
    queryFn: async () => getParentalSettings(childId, await getToken()),
    enabled: Boolean(childId),
  });
};

export const useUpdateParentalSettings = (childId: string) => {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: UpdateParentalSettingsInput) =>
      updateParentalSettings(childId, input, await getToken()),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.parentalSettings(childId) });
    },
  });
};
