import { useQueryClient } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { BackHandler } from "react-native";
import { useTranslation } from "react-i18next";

import { applyFinishedStanding, arenaKeys } from "@entities/arena";
import { arenaMapKeys } from "@entities/arena-map";
import { leaderboardKeys } from "@entities/leaderboard";
import { matchKeys, useMatchDetailsQuery, useMatchStore } from "@entities/match";
import { refreshWallet } from "@entities/wallet";
import { useInterstitial } from "@features/show-interstitial";
import { IS_LEGACY_ADVERTISING_ENABLED } from "@shared/config";
import { playCurrencyReward, playSound } from "@shared/audio";
import { haptic } from "@shared/haptics";
import { useFindMatch } from "@widgets/find-match";

export type ZoomedMap = "mine" | "theirs" | null;

export const useArenaResult = (onToast: (text: string) => void) => {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const queryClient = useQueryClient();
  const stored = useMatchStore((state) =>
    state.view?.id === id && state.view.status === "done" ? state.view : null,
  );
  const details = useMatchDetailsQuery(id);
  const match = stored ?? details.data ?? null;
  const interstitial = useInterstitial();
  const find = useFindMatch({ onError: (messageKey) => onToast(t(messageKey)), isReplacing: true });
  const [zoomed, setZoomed] = useState<ZoomedMap>(null);
  const [isPromotionClosed, setIsPromotionClosed] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const isTraining = match?.kind === "training";
  const finishedMatchId =
    !isTraining && match?.status === "done" && match.result != null ? match.id : null;
  const outcome = match?.result?.reason === "cancelled" ? undefined : match?.result?.outcome;
  const result = match?.result;
  const previousTrophies = result === undefined ? 0 : result.trophyNow - result.trophies;
  const reachedNewStep =
    result !== undefined && result.trophies > 0 && previousTrophies < result.league.min;
  const droppedStep =
    result?.next !== undefined && result.trophies < 0 && previousTrophies >= result.next.min;
  const currencyReward = isTraining ? 0 : (result?.coins ?? 0);
  const liveResult = isTraining || stored?.friendly === true ? undefined : stored?.result;

  useEffect(() => {
    if (stored === null || liveResult === undefined) return;
    void queryClient.cancelQueries({ queryKey: arenaKeys.all });
    applyFinishedStanding(queryClient, {
      id: stored.id,
      serverTime: stored.serverTime,
      trophies: liveResult.trophyNow,
      league: liveResult.league,
      next: liveResult.next,
    });
  }, [liveResult, queryClient, stored]);

  useEffect(() => {
    if (finishedMatchId === null) return;
    void queryClient.invalidateQueries({ queryKey: arenaKeys.all, refetchType: "all" });
    void queryClient.invalidateQueries({ queryKey: leaderboardKeys.all });
    void queryClient.invalidateQueries({ queryKey: arenaMapKeys.all });
    void queryClient.invalidateQueries({ queryKey: matchKeys.history() });
    void refreshWallet(queryClient);
  }, [finishedMatchId, queryClient]);

  useEffect(() => {
    if (outcome === "win") {
      haptic("success");
      playSound("match_win");
    } else if (outcome === "loss") {
      haptic("warning");
      playSound("match_lose");
    } else if (outcome === "draw") playSound("match_draw");
    if (outcome === undefined) return;
    if (reachedNewStep) playSound("league_up", 2000);
    if (droppedStep) playSound("league_down", 2000);
    playCurrencyReward(currencyReward, 1300);
  }, [currencyReward, droppedStep, outcome, reachedNewStep]);

  // A finished match counts towards the interstitial like a finished level (Part 1 §6.5) (завершённый матч считается для межстраничной рекламы как пройденный уровень).
  const leaveWith = async (next: () => void) => {
    if (isLeaving) return;
    setIsLeaving(true);
    if (IS_LEGACY_ADVERTISING_ENABLED) {
      interstitial.finishLevel();
      await interstitial.showIfDue();
    }
    useMatchStore.getState().reset();
    next();
  };

  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (!isTraining) void leaveWith(() => router.back());
      return true;
    });
    return () => subscription.remove();
  });

  return {
    match,
    isFailed: details.isError && stored === null,
    zoomed,
    promotion: isPromotionClosed ? null : (match?.result?.promotion ?? null),
    handleZoom: setZoomed,
    handleRetry: () => void details.refetch(),
    handlePromotionClose: () => setIsPromotionClosed(true),
    handleArena: () => void leaveWith(() => router.back()),
    handleAgain: () => void leaveWith(find.handleFight),
  };
};
