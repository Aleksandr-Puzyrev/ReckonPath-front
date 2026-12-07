import { allPairs } from "@reckon-path/engine";
import type { Board } from "@reckon-path/engine";

const CACHE_SIZE = 16;
const tables = new Map<string, Int16Array>();

// Distances depend only on the terrain, so placing targets, bombs or beacons reuses them (расстояния зависят только от рельефа, поэтому расстановка целей, бомб и маяков их переиспользует).
const terrainKeyOf = ({ rows, cols, kinds, bridges, fences }: Board) =>
  [rows, cols, kinds.join(","), [...bridges].join(","), [...fences].join(",")].join("|");

export const terrainDistancesOf = (board: Board) => {
  const key = terrainKeyOf(board);
  const cached = tables.get(key);
  const table = cached ?? allPairs(board);
  tables.delete(key);
  tables.set(key, table);
  const [oldest] = tables.keys();
  if (tables.size > CACHE_SIZE && oldest !== undefined) tables.delete(oldest);
  return table;
};
