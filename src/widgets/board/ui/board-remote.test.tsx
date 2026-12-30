import { fireEvent, render, screen } from "@testing-library/react-native";
import { AccessibilityInfo } from "react-native";

import { i18n } from "@shared/i18n";

import type { BoardFx } from "../model/use-board-fx";

import BoardRemote from "./board-remote";

jest.mock("./board-canvas", () => ({ __esModule: true, default: () => null }));

const LAYOUT = {
  v: 2,
  id: "u-arena-match",
  rows: 5,
  cols: 5,
  targets: [],
  streams: [[0, 1]],
  probeMode: "distance",
} satisfies Parameters<typeof BoardRemote>[0]["layout"];

const renderBoard = async (isScreenReader: boolean) => {
  jest.spyOn(AccessibilityInfo, "isScreenReaderEnabled").mockResolvedValue(isScreenReader);
  const onCellPress = jest.fn();
  const onCellLongPress = jest.fn();
  await render(
    <BoardRemote
      layout={LAYOUT}
      size={300}
      // The mocked canvas is the only reader of fx (fx читает только замоканный канвас).
      fx={{} as BoardFx}
      taps={[{ cell: 0, outcome: "pelang", value: 4, bombNear: false }]}
      flags={[2]}
      pendingCell={null}
      isDimmed={false}
      ownerSkins={[]}
      hasEquippedEffects={false}
      onCellPress={onCellPress}
      onCellLongPress={onCellLongPress}
    />,
  );
  return { onCellPress, onCellLongPress };
};

describe("BoardRemote with a screen reader", () => {
  beforeAll(() => i18n.changeLanguage("ru"));

  test("names every cell of the opponent's map and opens it", async () => {
    const { onCellPress } = await renderBoard(true);

    expect(await screen.findAllByRole("button")).toHaveLength(25);
    expect(screen.getByLabelText("Клетка A1, A1: пеленг 4")).toBeOnTheScreen();
    expect(screen.getByLabelText("Клетка C1, флажок")).toBeOnTheScreen();
    await fireEvent.press(screen.getByLabelText("Клетка B1, ручей, закрыта"));
    expect(onCellPress).toHaveBeenCalledWith(1);
  });

  test("puts a flag with the flag action", async () => {
    const { onCellLongPress } = await renderBoard(true);

    await fireEvent(await screen.findByLabelText("Клетка D1, закрыта"), "accessibilityAction", {
      nativeEvent: { actionName: "flag" },
    });

    expect(onCellLongPress).toHaveBeenCalledWith(3);
  });

  test("keeps the cells out of the way without a screen reader", async () => {
    await renderBoard(false);

    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });
});
