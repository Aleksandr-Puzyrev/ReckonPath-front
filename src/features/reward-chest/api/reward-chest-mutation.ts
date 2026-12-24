import { mutationOptions, useQuery } from "@tanstack/react-query";
import { Platform } from "react-native";
import { uuidv7 } from "uuidv7";

import { AdUnavailableError, rewardAttemptAdsProvider } from "@shared/ads";
import { apiClient, readData } from "@shared/api";
import type { components } from "@shared/api";
import { withAdAudioPaused } from "@shared/audio";

export type RewardAttempt = components["schemas"]["RewardAttempt"];

const MAX_POLLS = 10;
const POLL_DELAY_MS = 1000;

const getAttempt = async (id: string) =>
  readData(await apiClient.GET("/ads/reward-attempts/{id}", { params: { path: { id } } }));

export const placementKey = ["reward-placements"] as const;
export type Purpose = components["schemas"]["AdPurpose"];
export const usePlacement = (purpose: Purpose) =>
  useQuery({
    queryKey: placementKey,
    queryFn: async () => readData(await apiClient.GET("/ads/placements")),
    select: (data) => data.placements?.find((item) => item.purpose === purpose),
    retry: false,
    staleTime: 30000,
    meta: { persist: false },
  });
const beginAttempt = async (purpose: Purpose, targetId?: string) => {
  const platform = Platform.OS === "ios" ? "ios" : "android";
  return readData(
    await apiClient.POST("/ads/reward-attempts", {
      body: { purpose, platform, ...(targetId ? { targetId } : {}) },
      headers: { "Idempotency-Key": uuidv7() },
    }),
  );
};

const wait = () => new Promise((resolve) => setTimeout(resolve, POLL_DELAY_MS));

export const watchReward = async (
  purpose: Purpose,
  targetId?: string,
  previous?: string,
  odds?: RewardAttempt["odds"],
) => {
  const provider = rewardAttemptAdsProvider;
  if (provider === null) throw new AdUnavailableError();
  const check = async (id: string) => {
    const status = await getAttempt(id);
    if (status.id !== id || status.purpose !== purpose || status.targetId !== targetId)
      throw new AdUnavailableError();
    return status;
  };
  if (previous) return check(previous);
  const attempt = await beginAttempt(purpose, targetId);
  if (attempt.purpose !== purpose || attempt.targetId !== targetId) throw new AdUnavailableError();
  if (odds && attempt.odds && JSON.stringify(odds) !== JSON.stringify(attempt.odds))
    return { ...attempt, review: true };
  if (attempt.status !== "pending") return attempt;
  if (attempt.customData === undefined || attempt.customData === "") throw new AdUnavailableError();
  const { adUnitId, customData } = attempt;
  await provider.init();
  await provider.loadRewarded(adUnitId);
  const { rewarded } = await withAdAudioPaused(() =>
    provider.showRewarded({ unitId: adUnitId, customData, isPersonalized: false }),
  );
  if (!rewarded) throw new AdUnavailableError();
  for (let poll = 0; poll < MAX_POLLS; poll += 1) {
    const status = await check(attempt.id).catch(() => null);
    if (status !== null && status.status !== "pending") return status;
    if (poll + 1 < MAX_POLLS) await wait();
  }
  return attempt;
};

export const rewardChestOptions = (odds?: RewardAttempt["odds"]) =>
  mutationOptions({
    mutationKey: ["reward-chest"],
    networkMode: "always",
    mutationFn: (pendingId: string | null) =>
      watchReward("reward_chest", undefined, pendingId ?? undefined, odds),
  });
