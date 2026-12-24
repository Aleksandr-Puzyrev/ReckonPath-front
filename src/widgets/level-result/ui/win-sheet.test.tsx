import { render, screen } from "@testing-library/react-native";
import type { ReactNode } from "react";
import type * as ReactNative from "react-native";

import type { CampaignGameResult } from "@entities/level";
import { i18n } from "@shared/i18n";

import WinSheet from "./win-sheet";

jest.mock("@shared/ui/sheet", () => {
  const { View } = jest.requireActual<typeof ReactNative>("react-native");
  return {
    Sheet: ({
      isOpen,
      isFullWindow,
      children,
    }: {
      isOpen: boolean;
      isFullWindow?: boolean;
      children: ReactNode;
    }) =>
      isOpen ? <View testID={isFullWindow ? "full-window-sheet" : "sheet"}>{children}</View> : null,
  };
});

const RESULT: CampaignGameResult = {
  stars: 3,
  moves: 4,
  bestMoves: 4,
  newRecord: false,
  reward: 50,
  xp: 0,
  canContinue: false,
  continueCost: 15,
  nextLevel: 33,
};

const renderSheet = (result: Partial<CampaignGameResult> = {}, isContinued = false) =>
  render(
    <WinSheet
      isOpen
      levelNumber={32}
      result={{ ...RESULT, ...result }}
      limit={8}
      isContinued={isContinued}
      isTutorial={false}
      onNext={jest.fn()}
      onAgain={jest.fn()}
      onExit={jest.fn()}
    />,
  );

describe("WinSheet", () => {
  beforeAll(() => i18n.changeLanguage("ru"));

  test("opens above the full-screen game on iOS (REL-22)", async () => {
    await renderSheet();

    expect(screen.getByTestId("full-window-sheet")).toBeOnTheScreen();
  });

  test("shows the moves, the best result and the coins in the stats plate", async () => {
    await renderSheet();

    expect(screen.getByText("Уровень 32 пройден")).toBeOnTheScreen();
    expect(screen.getByText("4 / 8")).toBeOnTheScreen();
    expect(screen.getByText("Лучший")).toBeOnTheScreen();
    expect(screen.getByText("+50")).toBeOnTheScreen();
    expect(screen.queryByTestId("win-rewards")).toBeNull();
  });

  test("shows a dash when the win gives no coins (decision 0065)", async () => {
    await renderSheet({ reward: 0 });

    expect(screen.getByText("—")).toBeOnTheScreen();
  });

  test("shows XP and world emeralds as chips under the plate", async () => {
    await renderSheet({ xp: 20, worldGems: 10 });

    expect(screen.getByText("+20 XP")).toBeOnTheScreen();
    expect(screen.getByText("+10")).toBeOnTheScreen();
  });

  test("shows the new-best pill", async () => {
    await renderSheet({ newRecord: true });

    expect(screen.getByText("НОВЫЙ РЕКОРД!")).toBeOnTheScreen();
  });

  test("explains the one-star cap after a continue", async () => {
    await renderSheet({ stars: 1 }, true);

    expect(
      screen.getByText("Уровень пройден с продолжением — максимум 1★. Переиграй без него за 3★."),
    ).toBeOnTheScreen();
  });

  test("hides «Дальше» after the last level", async () => {
    await renderSheet({ nextLevel: undefined });

    expect(screen.queryByText("ДАЛЬШЕ")).toBeNull();
    expect(screen.getByText("Ещё раз")).toBeOnTheScreen();
  });
});
