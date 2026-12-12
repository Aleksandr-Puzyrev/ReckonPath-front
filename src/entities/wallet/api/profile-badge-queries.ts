import { mutationOptions, queryOptions, useMutation, useQuery } from "@tanstack/react-query";

import { apiClient, readData, useHasAccount } from "@shared/api";
import type { components } from "@shared/api";

import { walletKeys } from "./wallet-queries";

export type ProfileBadge = components["schemas"]["ProfileBadge"];

const BADGES_STALE_MS = 60_000;

export const profileBadgesOptions = () =>
  queryOptions({
    queryKey: walletKeys.badges(),
    queryFn: async () => readData(await apiClient.GET("/me/badges")),
    staleTime: BADGES_STALE_MS,
  });

export const selectProfileBadgesOptions = () =>
  mutationOptions({
    mutationFn: async (ids: string[]) =>
      readData(await apiClient.PUT("/me/badges", { body: { ids } })),
    onSuccess: async ({ badges }, _ids, _result, { client }) => {
      const queryKey = walletKeys.badges();
      await client.cancelQueries({ queryKey });
      client.setQueryData(profileBadgesOptions().queryKey, (previous) =>
        previous === undefined ? undefined : { ...previous, selected: badges },
      );
    },
  });

export const useProfileBadges = () =>
  useQuery({ ...profileBadgesOptions(), enabled: useHasAccount() });

export const useSelectProfileBadges = () => useMutation(selectProfileBadgesOptions());
