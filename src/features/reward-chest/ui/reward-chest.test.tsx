import { fireEvent, render, screen } from "@testing-library/react-native";
import { http, HttpResponse } from "msw/http";
import type { ReactNode } from "react";

import { i18n } from "@shared/i18n";
import { mockServer, mockUrl } from "@shared/test-utils/api-mock";
import { createQueryWrapper } from "@shared/test-utils/query-wrapper";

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

afterEach(() => mockServer.reset());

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
