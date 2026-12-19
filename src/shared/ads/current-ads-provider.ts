import { HAS_BACKEND } from "@shared/config";

import type { AdsProvider } from "./ads-provider";
import { mockAdsProvider } from "./mock-ads-provider";

// TODO: pick the AdMob or Yandex provider by bootstrap adsNetwork once the SDKs and unit IDs exist
export const adsProvider = mockAdsProvider;

export const rewardAttemptAdsProvider: AdsProvider | null =
  __DEV__ && !HAS_BACKEND ? mockAdsProvider : null;
