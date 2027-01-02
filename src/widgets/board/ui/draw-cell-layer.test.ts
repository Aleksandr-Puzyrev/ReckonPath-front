import type { SkCanvas } from "@shopify/react-native-skia";

import { computeBoardGeometry } from "../model/board-geometry";
import { createBoardPaths } from "../model/board-paths";
import { boardSkinFor } from "../model/board-skin";
import type { CellContent, CellEmphasis } from "../model/cell-visuals";

import { drawCellLayer } from "./draw-cell-layer";
import { drawIcon } from "./draw-helpers";

jest.mock("@shopify/react-native-skia", () => ({
  Skia: { Path: { MakeFromSVGString: (svg: string) => svg } },
}));
jest.mock("./draw-helpers", () => ({
  drawIcon: jest.fn(),
  drawTexture: jest.fn(),
  roundRect: (x: number, y: number, width: number, height: number) => ({ x, y, width, height }),
  solidPaint: (color: string) => color,
  strokePaint: (color: string) => `stroke ${color}`,
  glowPaint: (color: string) => `glow ${color}`,
}));

const geometry = computeBoardGeometry(5, 5, 358);
const paths = createBoardPaths();
const fx = { popCell: -1, pop: 1, shakeCell: -1, cellShake: 0, pressedCell: -1 };

describe.each(["light", "dark"] as const)("board answers in %s mode", (theme) => {
  const skin = boardSkinFor(theme);
  const scene = {
    geometry,
    skin,
    paths,
    kinds: ["open"],
    bridges: [],
    fences: [],
    font: null,
    labelFont: null,
  };
  const draw = (content: CellContent) => {
    const canvas = { save: jest.fn(), restore: jest.fn(), rotate: jest.fn(), drawRRect: jest.fn() };
    const visual = {
      content,
      emphasis: "none" as const,
      isStale: false,
      isFogged: false,
      isLast: false,
      hasBombNear: false,
      isBeacon: false,
      isBuoy: false,
    };
    drawCellLayer(canvas as unknown as SkCanvas, scene, [visual], fx);
    return canvas.drawRRect;
  };

  beforeEach(() => jest.clearAllMocks());

  test.each(["warmer", "colder"] as const)("tints the entire %s cell without an arrow", (cmp) => {
    const rect = draw({ type: "hotcold", cmp });
    expect(drawIcon).not.toHaveBeenCalled();
    expect(rect).toHaveBeenCalledWith(
      expect.objectContaining({ width: geometry.cell, height: geometry.cell }),
      skin.elements.compare[cmp],
    );
  });

  test.each(["none", "same"] as const)("keeps the neutral bars for %s", (cmp) => {
    const rect = draw({ type: "hotcold", cmp });
    expect(drawIcon).not.toHaveBeenCalled();
    expect(rect.mock.calls.filter(([, color]) => color === skin.muted)).toHaveLength(
      cmp === "none" ? 1 : 2,
    );
  });

  test("keeps the arrow for course mode", () => {
    draw({ type: "direction", dir: "E" });
    expect(drawIcon).toHaveBeenCalledTimes(1);
  });

  const FENCE = { x: 60, y: 10, width: 6, height: 40 };
  const paintsOf = (emphasis: CellEmphasis) => {
    const canvas = { save: jest.fn(), restore: jest.fn(), drawRRect: jest.fn() };
    const visual = {
      content: { type: "hidden", hasFlag: false, ghost: null } as const,
      emphasis,
      isStale: false,
      isFogged: false,
      isLast: false,
      hasBombNear: false,
      isBeacon: false,
      isBuoy: false,
    };
    drawCellLayer(canvas as unknown as SkCanvas, { ...scene, fences: [FENCE] }, [visual], fx);
    return canvas.drawRRect.mock.calls.map(([, paint]) => paint);
  };

  test("keeps the fences above the ring of a cut-off cell (REL-82)", () => {
    const paints = paintsOf("error");

    expect(paints[0]).toBe(`stroke ${skin.elements.mineBadge}`);
    expect(paints.at(-1)).toBe(skin.elements.fence);
  });

  test("leaves the fences to the static layer without an error", () => {
    expect(paintsOf("none")).toEqual([]);
  });
});
