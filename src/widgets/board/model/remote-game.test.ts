import { createBoard } from "@reckon-path/engine";

import { i18n } from "@shared/i18n";

import { cellAccessibilityLabel } from "./describe-cell";
import { remoteGameOf } from "./remote-game";
import type { RemoteTap } from "./remote-visuals";

const { board, rules } = createBoard({
  v: 2,
  id: "u-arena-match",
  rows: 5,
  cols: 5,
  targets: [],
  probeMode: "distance",
});

const TAPS: readonly RemoteTap[] = [
  { cell: 0, outcome: "pelang", value: 2, bombNear: true },
  { cell: 2, outcome: "target", value: null, bombNear: false },
  { cell: 4, outcome: "pelang", value: 3, bombNear: false },
  { cell: 7, outcome: "bomb", value: null, bombNear: false },
];

describe("remoteGameOf", () => {
  beforeAll(() => i18n.changeLanguage("ru"));

  test.each([
    [0, "A1: пеленг 2 (до находки цели) · рядом бомба"],
    [2, "C1: сигнал"],
    [4, "E1: пеленг 3"],
    [7, "C2: бомба"],
    [8, "закрыта"],
  ])("describes cell %i by the server's answer", (idx, text) => {
    const game = remoteGameOf(board, rules, TAPS);

    expect(cellAccessibilityLabel(i18n.t, game, idx, false)).toContain(text);
  });
});
