import { render, screen } from "@testing-library/react-native";

import { createBoard, initGame, levelSchema } from "@reckon-path/engine";
import type { ProbeMode } from "@reckon-path/engine";

import { playViewOfGame } from "@entities/level";
import { i18n } from "@shared/i18n";

import Hud from "./hud";

const viewOf = (bombs: [number, number][], probeMode: ProbeMode = "distance") => {
  const level = levelSchema.parse({
    v: 2,
    id: "u-hud-test",
    rows: 5,
    cols: 5,
    targets: [[4, 4]],
    bombs,
    probeMode,
    moveLimit: 12,
    stars: [8, 10],
  });
  const { board, rules } = createBoard(level);
  return playViewOfGame(initGame(board, rules), null);
};

describe("Hud (decision 0092 #4)", () => {
  beforeAll(() => i18n.changeLanguage("ru"));

  test("shrinks counters and labels instead of cutting them at large text (REL-23)", async () => {
    await render(<Hud view={viewOf([])} onModeInfo={jest.fn()} />);

    for (const text of ["Ходы", "12 / 12", "Цели", "0 / 1", "Подсказка"]) {
      expect(screen.getByText(text)).toHaveProp("adjustsFontSizeToFit", true);
    }
  });

  test("turns the hint into the third tile without bombs", async () => {
    await render(<Hud view={viewOf([])} onModeInfo={jest.fn()} />);

    expect(screen.getByText("Подсказка")).toBeOnTheScreen();
    expect(screen.getAllByTestId("mode-info")).toHaveLength(1);
  });

  test("wraps a long hint instead of shrinking it to an unreadable size (REL-66)", async () => {
    await render(<Hud view={viewOf([], "hotcold")} onModeInfo={jest.fn()} />);

    expect(screen.getByText("Горячо-\u200Bхолодно")).toHaveProp("numberOfLines", 2);
  });

  test("keeps a one-word hint on one line (REL-66)", async () => {
    await render(<Hud view={viewOf([])} onModeInfo={jest.fn()} />);

    expect(screen.getByText("Число")).toHaveProp("numberOfLines", 1);
  });

  test("keeps the hint as a chip by the bar with bombs", async () => {
    await render(<Hud view={viewOf([[0, 4]])} onModeInfo={jest.fn()} />);

    expect(screen.queryByText("Подсказка")).toBeNull();
    expect(screen.getByText("Бомбы")).toBeOnTheScreen();
  });
});
