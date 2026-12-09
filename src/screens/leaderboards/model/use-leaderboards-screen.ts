import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { useServerMinute } from "@entities/app-config";
import { useDailyLeaderboardQuery } from "@entities/daily";
import { ADD_FRIEND_PARAM, useFriendsQuery } from "@entities/friend";
import { leaderboardTimerOf, useLeaderboardQuery } from "@entities/leaderboard";
import type { LeaderboardScope } from "@entities/leaderboard";
import { openPlayerProfile } from "@entities/player";
import { useMeQuery } from "@entities/wallet";
import { useIsOnline } from "@shared/api";

import { arenaBoardOf, dailyBoardOf } from "./board-rows";

export type BoardTab = "week" | "season" | "daily";

export const useLeaderboardsScreen = () => {
  const { t } = useTranslation();
  const [tab, setTab] = useState<BoardTab>("week");
  const [chosenScope, setScope] = useState<LeaderboardScope>("all");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const me = useMeQuery();
  const hasCountry = me.data?.country !== undefined;
  // Without a country in the profile the country tab is hidden, so a chosen one falls back to all (без страны в профиле вкладка «Страна» скрыта, поэтому выбранная откатывается на «Все»).
  const scope = chosenScope === "country" && !hasCountry ? "all" : chosenScope;
  const isDaily = tab === "daily";
  const arena = useLeaderboardQuery(isDaily ? "week" : tab, scope, !isDaily);
  const daily = useDailyLeaderboardQuery(scope, isDaily);
  const board = isDaily ? daily : arena;
  const { data: friends } = useFriendsQuery();
  const isOnline = useIsOnline();
  const now = useServerMinute();
  const isNoFriends = scope === "friends" && friends?.counts.friends === 0;
  const rows = (() => {
    if (isDaily) return daily.data === undefined ? null : dailyBoardOf(daily.data);
    return arena.data === undefined ? null : arenaBoardOf(arena.data);
  })();

  return {
    tab,
    scope,
    hasCountry,
    nickname: me.data?.nickname ?? "",
    rows: rows === null || isNoFriends ? [] : rows.rows,
    mine: rows?.mine ?? null,
    timer:
      isDaily || arena.data === undefined
        ? null
        : leaderboardTimerOf(tab, arena.data.endsAt, now, t),
    hasData: board.data !== undefined,
    isNoFriends,
    isPending: board.isPending,
    error: board.error,
    isOnline,
    isRefreshing,
    handleTabChange: setTab,
    handleScopeChange: setScope,
    handleRetry: () => void board.refetch(),
    handleRefresh: async () => {
      setIsRefreshing(true);
      await board.refetch();
      setIsRefreshing(false);
    },
    handleInvite: () => router.push({ pathname: "/friends", params: { add: ADD_FRIEND_PARAM } }),
    handleOpenProfile: openPlayerProfile,
    handleBack: () => router.back(),
  };
};
