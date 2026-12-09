import { render, screen } from "@testing-library/react-native";

import { i18n } from "@shared/i18n";

import ProfileStats from "./profile-stats";

const mockUnlock = { isUnlocked: true };

jest.mock("@features/arena-access", () => ({ useArenaUnlock: () => mockUnlock }));
jest.mock("@entities/level", () => ({
  useCampaignStats: () => ({ data: { levelsDone: 27, stars: 74 } }),
}));
jest.mock("@entities/streak", () => ({
  useStreakQuery: () => ({ data: { current: 12, best: 19 } }),
}));
jest.mock("@entities/arena", () => ({
  useArenaQuery: () => ({
    data: { stats: { wins: 37, winRate: 61, peak: 2910 }, activeMap: { wins: 14 } },
  }),
}));

describe("ProfileStats (design 23.1, decision 0086 #2)", () => {
  beforeAll(() => i18n.changeLanguage("ru"));

  test("shows the six tiles of the design", async () => {
    await render(<ProfileStats />);

    expect(screen.getByTestId("profile-stat-levels")).toHaveTextContent("Уровни27");
    expect(screen.getByTestId("profile-stat-stars")).toHaveTextContent("Звёзды74");
    expect(screen.getByTestId("profile-stat-wins")).toHaveTextContent(/^Победы37 · 61\s?%$/);
    expect(screen.getByTestId("profile-stat-peak")).toHaveTextContent(/^Пик кубков2\s910$/);
    expect(screen.getByTestId("profile-stat-streak")).toHaveTextContent("Серия12 / 19");
    expect(screen.getByTestId("profile-stat-defended")).toHaveTextContent("Защита14");
  });

  test("shows dashes on the arena tiles while the arena is closed", async () => {
    mockUnlock.isUnlocked = false;
    await render(<ProfileStats />);

    expect(screen.getByTestId("profile-stat-wins")).toHaveTextContent("Победы—");
    expect(screen.getByTestId("profile-stat-peak")).toHaveTextContent("Пик кубков—");
    expect(screen.getByTestId("profile-stat-defended")).toHaveTextContent("Защита—");
    expect(screen.getByTestId("profile-stat-levels")).toHaveTextContent("Уровни27");
  });
});
