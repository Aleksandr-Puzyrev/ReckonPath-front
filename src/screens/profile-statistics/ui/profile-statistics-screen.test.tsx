import { fireEvent, render, screen } from "@testing-library/react-native";
import { http, HttpResponse } from "msw/http";

import { i18n } from "@shared/i18n";
import { mockServer, mockUrl } from "@shared/test-utils/api-mock";
import { createQueryWrapper } from "@shared/test-utils/query-wrapper";

import ProfileStatisticsScreen from "./profile-statistics-screen";

jest.mock("expo-router", () => ({ router: { back: jest.fn(), canGoBack: () => true } }));

afterEach(() => mockServer.reset());

test("loads the campaign, arena and Daily summaries for their respective tabs", async () => {
  await i18n.changeLanguage("ru");
  mockServer.use(
    http.get(mockUrl("/campaign/stats"), () =>
      HttpResponse.json({
        levelsDone: 10,
        levelsTotal: 100,
        stars: 25,
        starsMax: 300,
        perfect: 4,
        coinsEarned: 100,
        averageMoves: 7.5,
        bombHits: 8,
        recentLevels: [{ level: 10, moves: 6, stars: 3 }],
      }),
    ),
    http.get(mockUrl("/arena/stats"), () =>
      HttpResponse.json({
        period: "all_time",
        averageMovesToWin: 8,
        bombHits: 2,
        timeouts: 1,
        trophyHistory: [
          { date: "2026-12-10", trophies: 123 },
          { date: "2026-12-11", trophies: null },
        ],
      }),
    ),
    http.get(mockUrl("/daily/stats"), () =>
      HttpResponse.json({
        period: "all_time",
        bestRank: 4,
        bestRankDate: "2026-12-11",
        daysPlayed: 15,
        daysWon: 10,
        top10: 5,
        streakRestores: 1,
      }),
    ),
  );
  await render(<ProfileStatisticsScreen />, { wrapper: createQueryWrapper() });

  expect(await screen.findByText("7,5")).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId("statistics-tabs-arena"));
  expect(await screen.findByText("Кубки · 7 дней")).toBeOnTheScreen();
  expect(screen.getByText("123")).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId("statistics-tabs-daily"));
  expect(await screen.findByText("#4")).toBeOnTheScreen();
  expect(screen.getByText("Восстановлений серии")).toBeOnTheScreen();
});
