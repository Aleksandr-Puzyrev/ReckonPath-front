import { queryOptions, useQuery } from "@tanstack/react-query";
import type { QueryClient } from "@tanstack/react-query";

import { apiClient, readData, useHasAccount } from "@shared/api";
import { HAS_ARENA_SERVER } from "@shared/config";

import type { ArenaHome, LeagueStep, SeasonView } from "../model/arena-type";

const ARENA_STALE_MS = 30_000;

export const arenaKeys = {
  all: ["arena"] as const,
  statistics: () => [...arenaKeys.all, "statistics"] as const,
};

export const arenaStatisticsOptions = () =>
  queryOptions({
    queryKey: arenaKeys.statistics(),
    queryFn: async ({ signal }) => readData(await apiClient.GET("/arena/stats", { signal })),
    staleTime: ARENA_STALE_MS,
  });

export const useArenaStatistics = () =>
  useQuery({ ...arenaStatisticsOptions(), enabled: useHasAccount() });

export const arenaQueryOptions = () =>
  queryOptions({
    queryKey: arenaKeys.all,
    queryFn: async ({ client }) => {
      const overview = readData(await apiClient.GET("/arena", { cache: "no-store" }));
      const current = client.getQueryData<ArenaHome>(arenaKeys.all);
      return current !== undefined &&
        Date.parse(current.serverTime) > Date.parse(overview.serverTime)
        ? current
        : overview;
    },
    staleTime: ARENA_STALE_MS,
  });

export const useArenaQuery = (isEnabled = true) =>
  useQuery({ ...arenaQueryOptions(), enabled: useHasAccount() && HAS_ARENA_SERVER && isEnabled });

// A claim answers with the whole season, which replaces the home's season block (забор награды отвечает сезоном целиком, и он заменяет блок сезона на главной).
export const applySeason = (queryClient: QueryClient, season: SeasonView) =>
  queryClient.setQueryData(arenaQueryOptions().queryKey, (current) =>
    current === undefined ? current : { ...current, season },
  );

type FinishedStanding = {
  id: string;
  serverTime: string;
  trophies: number;
  league: LeagueStep;
  next?: LeagueStep;
};

export const applyFinishedStanding = (
  queryClient: QueryClient,
  { id, serverTime, trophies, league, next }: FinishedStanding,
) => {
  queryClient.setQueryData<ArenaHome>(arenaKeys.all, (current) => {
    if (current === undefined || Date.parse(current.serverTime) > Date.parse(serverTime)) {
      return current;
    }
    return {
      ...current,
      serverTime,
      trophies,
      league: { ...current.league, ...league, next },
      match: current.match?.id === id ? undefined : current.match,
    };
  });
};
