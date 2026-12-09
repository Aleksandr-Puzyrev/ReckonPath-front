import { fireEvent, render, screen } from "@testing-library/react-native";
import { Text } from "react-native";

import type { DailyDay } from "@entities/daily";
import { i18n } from "@shared/i18n";

import DailyTodayCard from "./daily-today-card";

const DAY: DailyDay = {
  date: "2026-09-28",
  today: true,
  title: "Штиль",
  size: [7, 8],
  players: 1240,
  nextDayAt: "2026-09-29T00:00:00Z",
};

const renderCard = (day: DailyDay, onPlay = jest.fn(), onReplay = jest.fn()) =>
  render(
    <DailyTodayCard day={day} preview={<Text>preview</Text>} onPlay={onPlay} onReplay={onReplay} />,
  );

describe("DailyTodayCard", () => {
  beforeAll(() => i18n.changeLanguage("ru"));

  test("previews the day with its board, title and size, without rewards (decision 0083 #1)", async () => {
    const onPlay = jest.fn();
    await renderCard(DAY, onPlay);

    expect(screen.getByText("preview")).toBeOnTheScreen();
    expect(screen.getByText("Штиль")).toBeOnTheScreen();
    expect(screen.getByText("7×8")).toBeOnTheScreen();
    expect(screen.queryByText("+15 XP")).toBeNull();
    await fireEvent.press(screen.getByText("ИГРАТЬ"));
    expect(onPlay).toHaveBeenCalled();
  });

  test("continues a game of the day that is running", async () => {
    await renderCard({ ...DAY, gameId: "game-1", status: "play", attempts: 1 });

    expect(screen.getByText("ПРОДОЛЖИТЬ")).toBeOnTheScreen();
  });

  test("shows the won result with the place and a practice replay (decision 0087)", async () => {
    const onReplay = jest.fn();
    await renderCard(
      { ...DAY, status: "won", mine: { rank: 4, stars: 3, moves: 7, attempts: 2 } },
      jest.fn(),
      onReplay,
    );

    expect(screen.getByText("Сыграно: 7 ходов")).toBeOnTheScreen();
    expect(screen.getByText("Место 4 из 1240")).toBeOnTheScreen();
    expect(screen.queryByTestId("daily-play")).toBeNull();
    await fireEvent.press(screen.getByText("Сыграть ещё (без награды)"));
    expect(onReplay).toHaveBeenCalled();
  });

  test("describes the day's board from the server (decision 0087)", async () => {
    await renderCard({
      ...DAY,
      board: {
        rows: 7,
        cols: 8,
        terrain: Array.from({ length: 7 }, () => "........"),
        fences: [],
        beacons: [],
        mode: "number",
        fog: 0,
        order: false,
        limit: 12,
        stars: [7, 9],
        targets: 2,
        bombs: 1,
        buoys: 0,
      },
    });

    expect(screen.getByText("7×8 · 2 цели")).toBeOnTheScreen();
    expect(screen.getByText("1 бомба")).toBeOnTheScreen();
    expect(screen.getByText("лимит 12 ходов · 3★ до 7")).toBeOnTheScreen();
  });
});
