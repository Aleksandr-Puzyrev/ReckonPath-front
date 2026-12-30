import { fireEvent, render, screen } from "@testing-library/react-native";

import { computeBoardGeometry } from "../model/board-geometry";

import BoardTooltip from "./board-tooltip";

const BOARD_SIZE = 300;
const BUBBLE_WIDTH = 200;
const geometry = computeBoardGeometry(5, 5, BOARD_SIZE);

const renderTooltip = async (idx: number) => {
  await render(<BoardTooltip geometry={geometry} idx={idx} text="A1: пеленг 3" />);
  await fireEvent(screen.getByTestId("board-tooltip"), "layout", {
    nativeEvent: { layout: { x: 0, y: 0, width: BUBBLE_WIDTH, height: 30 } },
  });
  return screen.getByTestId("board-tooltip");
};

describe("BoardTooltip", () => {
  test.each([
    { name: "stays inside the left edge", idx: 0, translateX: 0 },
    { name: "is centred over a middle cell", idx: 2, translateX: (BOARD_SIZE - BUBBLE_WIDTH) / 2 },
    { name: "stays inside the right edge", idx: 4, translateX: BOARD_SIZE - BUBBLE_WIDTH },
  ])("$name (REL-69)", async ({ idx, translateX }) => {
    expect(await renderTooltip(idx)).toHaveStyle({ transform: [{ translateX }], opacity: 1 });
  });
});
