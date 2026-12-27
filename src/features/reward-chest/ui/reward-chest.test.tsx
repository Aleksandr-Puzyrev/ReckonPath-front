import { fireEvent, render, screen } from "@testing-library/react-native";
import { http, HttpResponse } from "msw/http";
import type { ReactNode } from "react";

import type * as Ads from "@shared/ads";
import { i18n } from "@shared/i18n";
import { doneMatchMock, setMockMatch, mockServer, mockUrl } from "@shared/test-utils/api-mock";
import { createQueryWrapper } from "@shared/test-utils/query-wrapper";

import { watchReward } from "../api/reward-chest-mutation";

import RewardChest from "./reward-chest";

const mockShow = jest.fn(async (_options: { unitId: string; customData: string }) => ({
  rewarded: true,
}));
jest.mock("@shared/ads", () => ({
  ...jest.requireActual("@shared/ads"),
  rewardAttemptAdsProvider: {
    init: async () => undefined,
    loadRewarded: async () => undefined,
    showRewarded: (options: { unitId: string; customData: string }) => mockShow(options),
  },
}));

jest.mock("@shared/ui/sheet", () => ({
  Sheet: ({ isOpen, children }: { isOpen: boolean; children: ReactNode }) =>
    isOpen ? children : null,
}));

afterEach(() => {
  jest.restoreAllMocks();
  mockServer.reset();
});

test("is hidden while no ad provider is connected", async () => {
  jest.replaceProperty(
    jest.requireMock<typeof Ads>("@shared/ads"),
    "rewardAttemptAdsProvider",
    null,
  );
  await i18n.changeLanguage("ru");
  await render(<RewardChest />, { wrapper: createQueryWrapper() });

  expect(screen.queryByRole("button", { name: /Сундук с наградой/u })).toBeNull();
});

test("passes server custom data to the ad and displays only the verified reward", async () => {
  await i18n.changeLanguage("ru");
  const attempt = {
    id: "attempt",
    purpose: "reward_chest",
    adUnitId: "test-unit",
    expiresAt: "2026-12-15T00:00:00Z",
  };
  mockServer.use(
    http.post(mockUrl("/ads/reward-attempts"), () =>
      HttpResponse.json({ ...attempt, customData: "opaque", status: "pending" }),
    ),
    http.get(mockUrl("/ads/reward-attempts/attempt"), () =>
      HttpResponse.json({ ...attempt, status: "granted", reward: { gems: 15 } }),
    ),
  );
  await render(<RewardChest />, { wrapper: createQueryWrapper() });

  await fireEvent.press(screen.getByRole("button", { name: /Сундук с наградой/u }));
  expect(screen.getByText(/^60\s*%$/u)).toBeOnTheScreen();
  expect(screen.queryByText("Получено изумрудов: 15")).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Смотреть рекламу" }));
  expect(await screen.findByText("Получено изумрудов: 15")).toBeOnTheScreen();
  expect(mockShow).toHaveBeenCalledWith(
    expect.objectContaining({ unitId: "test-unit", customData: "opaque" }),
  );
  expect(screen.getByRole("button", { name: "Смотреть рекламу" })).toBeDisabled();
});

test.each([
  "campaign_extra_moves",
  "daily_extra_moves",
  "pvp_win_double",
  "pvp_loss_restore",
] as const)("binds %s to the verified game", async (purpose) => {
  const attempt = { purpose, targetId: "game", id: "verified", status: "granted" };
  let body: unknown;
  mockServer.use(
    http.post(mockUrl("/ads/reward-attempts"), async ({ request }) => {
      body = await request.json();
      return HttpResponse.json({
        ...attempt,
        status: "pending",
        customData: "token",
        adUnitId: "unit",
      });
    }),
    http.get(mockUrl("/ads/reward-attempts/verified"), () => HttpResponse.json(attempt)),
  );
  await expect(watchReward(purpose, "game")).resolves.toMatchObject(attempt);
  expect(body).toMatchObject({ purpose, targetId: "game" });
  await expect(watchReward(purpose, "other", "verified")).rejects.toThrow();
});

test("restores only the target loss after three distinct losses and consumes the group", async () => {
  const base = doneMatchMock();
  if (!base.result) throw new Error("Missing match result");
  const loss = { ...base.result, outcome: "loss" as const, trophies: -12 };
  const finish = (id: string) => setMockMatch({ ...base, id, result: loss });
  finish("one");
  finish("two");
  await expect(watchReward("pvp_loss_restore", "two")).rejects.toMatchObject({ status: 409 });
  finish("three");
  await expect(watchReward("pvp_loss_restore", "three")).resolves.toMatchObject({
    status: "granted",
    reward: { trophies: 12 },
  });
  finish("four");
  await expect(watchReward("pvp_loss_restore", "four")).rejects.toMatchObject({ status: 409 });
});
