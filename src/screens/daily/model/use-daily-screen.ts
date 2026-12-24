import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { AdMessageKey } from "@entities/ad";
import {
  REPLAY_PARAM,
  dailyLevelId,
  dayResultOf,
  todayOf,
  useDailyHistoryQuery,
  useDailyLeaderboardQuery,
  useDailyQuery,
} from "@entities/daily";
import type { DailyLeaderboardScope } from "@entities/daily";
import { ADD_FRIEND_PARAM, useFriendsQuery } from "@entities/friend";
import { openPlayerProfile } from "@entities/player";
import { useAccountStore } from "@entities/session";
import { streakSummaryOf, useStreakQuery } from "@entities/streak";
import { useMeQuery } from "@entities/wallet";
import { useDailyToday } from "@features/daily-today";
import { restoreOfferOf, useRestoreStreak } from "@features/restore-streak";
import { errorMessageKey, isApiError, useIsOnline } from "@shared/api";
import type { ErrorMessageKey } from "@shared/api";
import type { ToastMessage } from "@shared/ui/toast";

import { isRestoreFirst } from "./restore-first";

export type DailyScreenState =
  | { kind: "loading" }
  | { kind: "ready" }
  | { kind: "unavailable" }
  | { kind: "offline" }
  | { kind: "failed"; messageKey: ErrorMessageKey };

// Without a connection the query waits paused, so a missing day then means no network (без связи запрос ждёт на паузе, поэтому отсутствие дня тогда означает «нет сети»).
const stateOf = (hasDay: boolean, isPaused: boolean, error: unknown): DailyScreenState => {
  if (hasDay) return { kind: "ready" };
  if (isPaused) return { kind: "offline" };
  if (error === null) return { kind: "loading" };
  if (!isApiError(error)) return { kind: "offline" };
  if (error.code === "daily_unavailable") return { kind: "unavailable" };
  return { kind: "failed", messageKey: errorMessageKey(error) };
};

export const useDailyScreen = () => {
  const { t } = useTranslation();
  const { todayKey } = useDailyToday();
  const daily = useDailyQuery();
  const { data: streakView } = useStreakQuery();
  const history = useDailyHistoryQuery();
  const [scope, setScope] = useState<DailyLeaderboardScope>("all");
  const leaderboard = useDailyLeaderboardQuery(scope);
  const { data: friends } = useFriendsQuery();
  const me = useMeQuery();
  const isOnline = useIsOnline();
  const hasLogin = useAccountStore((state) => state.hasLogin);
  const [restoredDays, setRestoredDays] = useState<number | null>(null);
  const [isRestoreFirstOpen, setIsRestoreFirstOpen] = useState(false);
  const [earnShortBy, setEarnShortBy] = useState<number | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const streak = streakView ?? daily.data?.streak;
  const restoreOffer = restoredDays === null ? restoreOfferOf(streak) : null;
  const day = todayOf(daily.data?.day, todayKey);
  const board = todayOf(leaderboard.data, todayKey);

  const showToast = (text: string) => setToast((current) => ({ id: (current?.id ?? 0) + 1, text }));
  const restoreCallbacks = {
    onRestored: (days: number) => {
      setRestoredDays(days);
      showToast(t("streak.restoredToast", { count: days }));
    },
    onShortOfEmeralds: setEarnShortBy,
    onError: (messageKey: AdMessageKey) => showToast(t(messageKey)),
  };
  const restore = useRestoreStreak(streak?.restoreCost ?? 0, restoreCallbacks);

  const startPlay = () =>
    router.push({
      pathname: "/play/[mode]/[id]",
      params: { mode: "daily", id: dailyLevelId(todayKey) },
    });
  const startReplay = () =>
    router.push({
      pathname: "/play/[mode]/[id]",
      params: { mode: "daily", id: dailyLevelId(todayKey), replay: REPLAY_PARAM },
    });

  return {
    state: stateOf(day !== undefined, daily.fetchStatus === "paused", daily.error),
    hasLogin,
    todayKey,
    day,
    activity: day ? daily.data?.activity : undefined,
    rewards: daily.data?.rewards,
    streak: streakSummaryOf(
      streak && daily.data?.activity ? { ...streak, milestones: [] } : streak,
    ),
    wonDays: new Set(
      (history.data?.days ?? []).filter(({ status }) => status !== "lost").map(({ date }) => date),
    ),
    lostDays: new Set(
      (history.data?.days ?? []).filter(({ status }) => status === "lost").map(({ date }) => date),
    ),
    leaderboard: board,
    scope,
    hasFriends: friends?.counts.friends !== 0,
    hasCountry: me.data?.country !== undefined,
    isOnline,
    hasWon: dayResultOf(day) !== null,
    restoreOffer,
    restoredDays,
    restoreCallbacks,
    isRestoreFirstOpen,
    earnShortBy,
    toast,
    handleEarnClose: () => setEarnShortBy(null),
    handleToastHide: () => setToast(null),
    handleRetry: () => void daily.refetch(),
    handlePlay: () => {
      if (isRestoreFirst(streak)) setIsRestoreFirstOpen(true);
      else startPlay();
    },
    handleReplay: startReplay,
    handleRestoreFirst: () => {
      setIsRestoreFirstOpen(false);
      restore.handleRestore();
    },
    handlePlayAnyway: () => {
      setIsRestoreFirstOpen(false);
      startPlay();
    },
    handleRestoreFirstClose: () => setIsRestoreFirstOpen(false),
    handleScopeChange: setScope,
    handleAddFriends: () =>
      router.push({ pathname: "/friends", params: { add: ADD_FRIEND_PARAM } }),
    handleOpenProfile: openPlayerProfile,
    handleBack: () => (router.canGoBack() ? router.back() : router.replace("/")),
  };
};
