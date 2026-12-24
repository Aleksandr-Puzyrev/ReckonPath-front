import { render, screen } from "@testing-library/react-native";

import { i18n } from "@shared/i18n";

import DailyAttempt from "./daily-attempt";

describe("DailyAttempt", () => {
  beforeAll(() => i18n.changeLanguage("ru"));

  test("counts the ranked attempt", async () => {
    await render(<DailyAttempt attempt={2} isPractice={false} />);

    expect(screen.getByText("Попытка 2 — чем меньше попыток, тем выше место")).toBeOnTheScreen();
  });

  test("says a replay has no reward and no leaderboard instead of counting attempts (REL-32)", async () => {
    await render(<DailyAttempt attempt={2} isPractice />);

    expect(screen.getByText("Переигровка — без награды и лидерборда")).toBeOnTheScreen();
    expect(screen.queryByText(/Попытка 2/)).toBeNull();
  });
});
