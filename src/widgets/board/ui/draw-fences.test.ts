import type { SkCanvas } from "@shopify/react-native-skia";

import type { BoardScene } from "../model/board-scene";
import { boardSkinFor } from "../model/board-skin";

import { drawFences } from "./draw-fences";
import { drawTexture } from "./draw-helpers";

jest.mock("./draw-helpers", () => ({
  drawTexture: jest.fn(() => true),
  roundRect: jest.fn(),
  solidPaint: jest.fn(),
  glowPaint: jest.fn(),
}));

const imageOf = (width: number, height: number) => ({ width: () => width, height: () => height });
const HORIZONTAL = imageOf(512, 64);
const VERTICAL = imageOf(128, 512);

const draw = (
  fence: { x: number; y: number; width: number; height: number },
  textures: Record<string, unknown>,
) => {
  const canvas = { save: jest.fn(), restore: jest.fn(), rotate: jest.fn(), drawRRect: jest.fn() };
  drawFences(
    canvas as unknown as SkCanvas,
    { skin: boardSkinFor("dark"), fences: [fence], textures } as unknown as BoardScene,
  );
  return canvas;
};

describe("drawFences", () => {
  beforeEach(() => jest.clearAllMocks());

  test("turns the horizontal picture for a vertical fence without its own (REL-84)", () => {
    const canvas = draw(
      { x: 60, y: 10, width: 5, height: 40 },
      { fence: HORIZONTAL, fenceVertical: null },
    );

    expect(canvas.rotate).toHaveBeenCalledWith(90, 62.5, 30);
    expect(drawTexture).toHaveBeenCalledWith(canvas, HORIZONTAL, {
      x: 42.5,
      y: 27.5,
      width: 40,
      height: 5,
    });
    expect(canvas.restore).toHaveBeenCalledTimes(1);
  });

  test("keeps the vertical picture as it is", () => {
    const canvas = draw(
      { x: 60, y: 10, width: 10, height: 40 },
      { fence: HORIZONTAL, fenceVertical: VERTICAL },
    );

    expect(canvas.rotate).not.toHaveBeenCalled();
    expect(drawTexture).toHaveBeenCalledWith(canvas, VERTICAL, {
      x: 60,
      y: 10,
      width: 10,
      height: 40,
    });
  });

  test("keeps the horizontal picture for a horizontal fence", () => {
    const canvas = draw(
      { x: 10, y: 60, width: 40, height: 5 },
      { fence: HORIZONTAL, fenceVertical: null },
    );

    expect(canvas.rotate).not.toHaveBeenCalled();
    expect(drawTexture).toHaveBeenCalledWith(canvas, HORIZONTAL, {
      x: 10,
      y: 60,
      width: 40,
      height: 5,
    });
  });
});
