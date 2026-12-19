import { http, HttpResponse } from "msw/http";
import { z } from "zod";

import type { components } from "../generated/schema";

import { mockUrl } from "./mock-url";
import { creditCoins, creditEmeralds, mockWallet } from "./mock-wallet";

type Placement = components["schemas"]["AdPlacement"];

const DAY_MS = 86_400_000;
const INTENT_TTL_MS = 15 * 60_000;
const GEMS_REWARD = 5;
const HTTP_BAD_REQUEST = 400;
const HTTP_NOT_FOUND = 404;
const HTTP_UNPROCESSABLE = 422;
// Remote-config defaults of Part 6 §7.4; streak and event have none there, one and five are mock choices (значения remote config из Части 6 §7.4; для серии и события их нет, один и пять — выбор мока).
const DAILY_LIMITS: Record<Placement, number> = {
  gems: 5,
  continue: 2,
  double: 5,
  streak: 1,
  event: 5,
};

interface Intent {
  placement: Placement;
  createdAt: number;
  isRewarded: boolean;
}

const intentSchema = z.object({
  placement: z.enum(["gems", "continue", "double", "streak", "event"]),
  ref: z.string().optional(),
});

let intents = new Map<string, Intent>();
let used: Partial<Record<Placement, { day: number; count: number }>> = {};
let intentCount = 0;
let chestAttempts = new Map<string, components["schemas"]["RewardAttempt"]>();
let lastChestDay: number | null = null;

export const resetMockAds = () => {
  intents = new Map();
  used = {};
  intentCount = 0;
  chestAttempts = new Map();
  lastChestDay = null;
};

const dayOf = (now: number) => Math.floor(now / DAY_MS);

const usedToday = (placement: Placement, now: number) => {
  const record = used[placement];
  return record === undefined || record.day !== dayOf(now) ? 0 : record.count;
};

const resetAtOf = (now: number) => new Date((dayOf(now) + 1) * DAY_MS).toISOString();

const limitOf = (placement: Placement, now: number) => ({
  used: usedToday(placement, now),
  max: DAILY_LIMITS[placement],
  resetAt: resetAtOf(now),
});

// The mock plays the network's SSV callback: the first poll after the ad credits the reward once (мок играет роль SSV-колбэка сети: первый опрос после рекламы начисляет награду один раз).
const reward = (intent: Intent, now: number) => {
  if (intent.isRewarded) return;
  intent.isRewarded = true;
  used[intent.placement] = { day: dayOf(now), count: usedToday(intent.placement, now) + 1 };
  if (intent.placement === "gems") creditEmeralds(GEMS_REWARD);
};

export const adsHandlers = [
  http.post(mockUrl("/ads/reward-attempts"), () => {
    const now = Date.now();
    if (lastChestDay === dayOf(now)) {
      return HttpResponse.json({ error: { code: "ad_reward_limit" } }, { status: 409 });
    }
    const pending = Array.from(chestAttempts.values()).find(
      (attempt) => attempt.status === "pending" && Date.parse(attempt.expiresAt) > now,
    );
    if (pending !== undefined) return HttpResponse.json(pending);
    const id = `chest-${++intentCount}`;
    const attempt = {
      id,
      purpose: "reward_chest",
      adUnitId: "mock-reward-chest",
      customData: id,
      expiresAt: new Date(now + INTENT_TTL_MS).toISOString(),
      status: "pending",
    } as const;
    chestAttempts.set(id, attempt);
    return HttpResponse.json(attempt);
  }),
  http.get<{ id: string }>(mockUrl("/ads/reward-attempts/:id"), ({ params }) => {
    const attempt = chestAttempts.get(params.id);
    if (attempt === undefined) {
      return HttpResponse.json(
        { error: { code: "ad_attempt_not_found" } },
        { status: HTTP_NOT_FOUND },
      );
    }
    if (attempt.status === "pending") {
      const now = Date.now();
      if (Date.parse(attempt.expiresAt) <= now) attempt.status = "expired";
      else if (lastChestDay === dayOf(now)) attempt.status = "rejected";
      else {
        lastChestDay = dayOf(now);
        attempt.status = "granted";
        attempt.reward = { coins: 50 };
        creditCoins(50);
      }
    }
    return HttpResponse.json(attempt);
  }),
  http.get(mockUrl("/ads/limits"), () => {
    const now = Date.now();
    return HttpResponse.json({
      gems: limitOf("gems", now),
      continue: limitOf("continue", now),
      streak: limitOf("streak", now),
    });
  }),
  http.post(mockUrl("/ads/intent"), async ({ request }) => {
    const body = intentSchema.safeParse(await request.json().catch(() => null));
    if (!body.success) {
      return HttpResponse.json(
        { error: { code: "validation_failed" } },
        { status: HTTP_BAD_REQUEST },
      );
    }
    const { placement } = body.data;
    const now = Date.now();
    const left = DAILY_LIMITS[placement] - usedToday(placement, now);
    if (left <= 0) {
      return HttpResponse.json(
        { error: { code: "limit_reached", details: { kind: placement, resetAt: resetAtOf(now) } } },
        { status: HTTP_UNPROCESSABLE },
      );
    }
    intentCount += 1;
    const adIntentId = `intent_${intentCount}`;
    intents.set(adIntentId, { placement, createdAt: now, isRewarded: false });
    return HttpResponse.json({
      adIntentId,
      customData: adIntentId,
      network: "mock",
      unitId: `mock-${placement}`,
      leftToday: left,
    });
  }),
  http.get(mockUrl("/ads/intent/:id"), ({ params }) => {
    const intent = intents.get(String(params.id));
    if (intent === undefined) {
      return HttpResponse.json({ error: { code: "not_found" } }, { status: HTTP_NOT_FOUND });
    }
    const now = Date.now();
    if (!intent.isRewarded && now - intent.createdAt > INTENT_TTL_MS) {
      return HttpResponse.json({ status: "expired" });
    }
    reward(intent, now);
    return HttpResponse.json({
      status: "rewarded",
      ...(intent.placement === "gems"
        ? { reward: { currency: "emerald", amount: GEMS_REWARD } }
        : {}),
      wallet: mockWallet(),
    });
  }),
];
