import { http, HttpResponse } from "msw/http";
import { z } from "zod";

import type { components } from "../generated/schema";

import { currentMockMatch, canRestoreLoss, consumeLosses } from "./match-handlers";
import { creditMockTrophies } from "./mock-arena";
import { getMockGame, continueMockGame } from "./mock-campaign-play";
import { grantDailyMoves } from "./mock-daily";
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
let chestAttempts = new Map<
  string,
  components["schemas"]["RewardAttempt"] & { grantedDay?: number }
>();

export const resetMockAds = () => {
  intents = new Map();
  used = {};
  intentCount = 0;
  chestAttempts = new Map();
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

type Purpose = components["schemas"]["AdPurpose"];
const caps: Record<Purpose, number> = {
  reward_chest: 1,
  pvp_win_double: 5,
  pvp_loss_restore: 3,
  daily_extra_moves: 1,
  campaign_extra_moves: 2,
};
const odds = [
  { coins: 50, gems: 0, weight: 60 },
  { coins: 100, gems: 0, weight: 25 },
  { coins: 0, gems: 5, weight: 12 },
  { coins: 0, gems: 15, weight: 3 },
];
const targetSchema = z.object({
  purpose: z.enum([
    "reward_chest",
    "campaign_extra_moves",
    "daily_extra_moves",
    "pvp_loss_restore",
    "pvp_win_double",
  ]),
  targetId: z.string().optional(),
});
const remaining = (purpose: Purpose, now: number) =>
  Math.max(
    0,
    caps[purpose] -
      [...chestAttempts.values()].filter(
        (a) => a.purpose === purpose && a.status === "granted" && a.grantedDay === dayOf(now),
      ).length,
  );
const grantTarget = (purpose: Purpose, id: string) => {
  if (purpose === "campaign_extra_moves") {
    const game = getMockGame(id);
    if ("data" in game && "data" in continueMockGame(id, game.data.seq, true)) return { moves: 3 };
  }
  if (purpose === "daily_extra_moves" && grantDailyMoves(id)) return { moves: 3 };
  const match = currentMockMatch();
  if (purpose === "pvp_loss_restore" && match?.id === id && match.result && consumeLosses(id))
    return { trophies: -match.result.trophies };
  if (
    match?.id === id &&
    !match.friendly &&
    match.result &&
    purpose === "pvp_win_double" &&
    match.result.trophies > 0
  )
    return { trophies: match.result.trophies };
  return undefined;
};
export const adsHandlers = [
  http.get(mockUrl("/ads/placements"), () => {
    const now = Date.now();
    return HttpResponse.json({
      serverTime: new Date(now).toISOString(),
      placements: targetSchema.shape.purpose.options.map((purpose) => ({
        purpose,
        enabled: true,
        dailyCap: caps[purpose],
        remaining: remaining(purpose, now),
        resetAt: resetAtOf(now),
        configVersion: "economy_v2",
        ...(purpose === "reward_chest" ? { odds } : {}),
      })),
    });
  }),
  http.post(mockUrl("/ads/reward-attempts"), async ({ request }) => {
    const parsed = targetSchema.safeParse(await request.json());
    if (!parsed.success)
      return HttpResponse.json({ error: { code: "validation_failed" } }, { status: 400 });
    const { purpose, targetId } = parsed.data;
    const now = Date.now();
    if (purpose === "pvp_loss_restore" && (!targetId || !canRestoreLoss(targetId)))
      return HttpResponse.json({ error: { code: "ad_reward_unavailable" } }, { status: 409 });
    const list = [...chestAttempts.values()].filter(
      (a) => a.purpose === purpose && a.targetId === targetId,
    );
    if (
      !remaining(purpose, now) ||
      !targetId !== (purpose === "reward_chest") ||
      (targetId && list.some((a) => a.status === "granted"))
    )
      return HttpResponse.json({ error: { code: "ad_reward_limit" } }, { status: 409 });
    const pending = list.find((a) => a.status === "pending" && Date.parse(a.expiresAt) > now);
    if (pending) return HttpResponse.json(pending);
    const id = "reward-" + ++intentCount;
    const attempt = {
      id,
      purpose,
      ...(targetId ? { targetId } : { odds }),
      adUnitId: "mock-reward-chest",
      customData: id,
      expiresAt: new Date(now + 30 * 60_000).toISOString(),
      status: "pending" as const,
    };
    chestAttempts.set(id, attempt);
    return HttpResponse.json(attempt);
  }),
  http.get<{ id: string }>(mockUrl("/ads/reward-attempts/:id"), ({ params }) => {
    const a = chestAttempts.get(params.id);
    if (!a) return HttpResponse.json({ error: { code: "ad_attempt_not_found" } }, { status: 404 });
    if (a.status === "pending") {
      const now = Date.now();
      if (Date.parse(a.expiresAt) <= now) a.status = "expired";
      else if (!remaining(a.purpose, now)) a.status = "rejected";
      else {
        const reward = a.targetId ? grantTarget(a.purpose, a.targetId) : { coins: 50 };
        if (reward) {
          a.reward = reward;
          a.status = "granted";
          a.grantedDay = dayOf(now);
          if ("coins" in reward) creditCoins(reward.coins);
          if ("trophies" in reward && reward.trophies) creditMockTrophies(reward.trophies);
        } else a.status = "rejected";
      }
    }
    return HttpResponse.json(a);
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
