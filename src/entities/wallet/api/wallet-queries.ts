import { queryOptions, useQuery } from "@tanstack/react-query";
import type { QueryClient } from "@tanstack/react-query";

import { apiClient, readData, useHasAccount } from "@shared/api";
import type { components } from "@shared/api";

import { mapMe } from "../model/map-me";

export type Wallet = components["schemas"]["Wallet"];

const ME_STALE_MS = 60_000;
const WALLET_STALE_MS = 60_000;

// The wallet lives under the player's prefix, so refreshing the player refreshes it too (кошелёк живёт под префиксом игрока, поэтому обновление игрока обновляет и его).
export const walletKeys = {
  all: ["me"] as const,
  wallet: () => [...walletKeys.all, "wallet"] as const,
  badges: () => [...walletKeys.all, "badges"] as const,
};

export const meQueryOptions = () =>
  queryOptions({
    queryKey: walletKeys.all,
    queryFn: async () => mapMe(readData(await apiClient.GET("/me"))),
    staleTime: ME_STALE_MS,
  });

export const walletQueryOptions = () =>
  queryOptions({
    queryKey: walletKeys.wallet(),
    queryFn: async (): Promise<Wallet> => {
      const { gems, coins } = readData(await apiClient.GET("/wallet"));
      return { emeralds: gems, coins };
    },
    staleTime: WALLET_STALE_MS,
  });

export const useMeQuery = () => useQuery({ ...meQueryOptions(), enabled: useHasAccount() });

export const useWalletQuery = () => useQuery({ ...walletQueryOptions(), enabled: useHasAccount() });

export const refreshWallet = async (queryClient: QueryClient) => {
  const filters = { queryKey: walletKeys.all };
  await queryClient.cancelQueries(filters);
  await queryClient.invalidateQueries(filters);
};

// A balance from a completed action takes precedence over a read started before it.
export const applyWallet = (queryClient: QueryClient, wallet: Wallet) => {
  const queryKey = walletKeys.wallet();
  void queryClient.cancelQueries({ queryKey, exact: true });
  queryClient.setQueryData(queryKey, wallet);
  void queryClient.invalidateQueries({ queryKey: walletKeys.all, exact: true });
};
