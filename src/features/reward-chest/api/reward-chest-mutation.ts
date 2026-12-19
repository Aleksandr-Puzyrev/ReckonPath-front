import { mutationOptions } from "@tanstack/react-query";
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

const beginAttempt = async () => {
  const platform = Platform.OS === "ios" ? "ios" : "android";
  return readData(
    await apiClient.POST("/ads/reward-attempts", {
      body: { purpose: "reward_chest", platform },
      headers: { "Idempotency-Key": uuidv7() },
    }),
  );
};

const wait = () => new Promise((resolve) => setTimeout(resolve, POLL_DELAY_MS));

const watchChestAd = async () => {
  const provider = rewardAttemptAdsProvider;
  if (provider === null) throw new AdUnavailableError();
  const attempt = await beginAttempt();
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
    const status = await getAttempt(attempt.id).catch(() => null);
    if (status !== null && status.status !== "pending") return status;
    if (poll + 1 < MAX_POLLS) await wait();
  }
  return attempt;
};

export const rewardChestOptions = () =>
  mutationOptions({
    mutationKey: ["reward-chest"],
    networkMode: "always",
    mutationFn: (pendingId: string | null) =>
      pendingId === null ? watchChestAd() : getAttempt(pendingId),
  });
