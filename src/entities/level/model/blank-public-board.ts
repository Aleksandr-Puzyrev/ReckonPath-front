import type { PublicBoard } from "./campaign-types";

const OPEN_CELL = ".";

export const blankPublicBoard = (rows: number, cols: number): PublicBoard => ({
  rows,
  cols,
  terrain: Array.from({ length: rows }, () => OPEN_CELL.repeat(cols)),
  fences: [],
  beacons: [],
  mode: "number",
  fog: 0,
  order: false,
  limit: 0,
  stars: [],
  targets: 0,
  bombs: 0,
  buoys: 0,
});
