import { allPairs, createBoard } from "@reckon-path/engine";
import type { LevelInput } from "@reckon-path/engine";

import { terrainDistancesOf } from "./terrain-distances";

const levelWith = (overrides: Partial<LevelInput>): LevelInput => ({
  v: 2,
  id: "u-terrain",
  title: { ru: "", en: "" },
  rows: 4,
  cols: 4,
  targets: [[3, 3]],
  probeMode: "distance",
  moveLimit: null,
  ...overrides,
});

describe("terrainDistancesOf", () => {
  test("reuses the table when only targets and bombs move", () => {
    const first = createBoard(levelWith({})).board;
    const second = createBoard(levelWith({ targets: [[0, 1]], bombs: [[2, 2]] })).board;

    expect(terrainDistancesOf(second)).toBe(terrainDistancesOf(first));
  });

  test("computes a new table when the terrain changes", () => {
    const open = createBoard(levelWith({})).board;
    const rocky = createBoard(levelWith({ rocks: [[1, 1]] })).board;

    expect(terrainDistancesOf(rocky)).not.toBe(terrainDistancesOf(open));
    expect(terrainDistancesOf(rocky)).toEqual(allPairs(rocky));
  });
});
