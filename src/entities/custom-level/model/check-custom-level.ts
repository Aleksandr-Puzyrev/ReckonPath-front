import {
  defaultEditorCapsOf,
  findDryBridges,
  MAX_MOVE_LIMIT,
  overEditorCap,
  validateLevel,
} from "@reckon-path/engine";
import type { ValidationError } from "@reckon-path/engine";

import { levelOfDraft } from "./custom-level-of";
import type { CustomDraft } from "./custom-level-type";

type Cell = readonly [number, number];

export type CustomStatus =
  | { kind: "valid"; norm: number }
  | { kind: "isolated"; cells: readonly Cell[] }
  | { kind: "targets"; count: number }
  | { kind: "limit"; max: number; cells: readonly Cell[] }
  | { kind: "bridge"; cells: readonly Cell[] }
  | { kind: "invalid"; cells: readonly Cell[] };

export type CustomProblemStatus = Exclude<CustomStatus, { kind: "valid" }>;

const statusOf = (error: ValidationError, draft: CustomDraft): CustomProblemStatus => {
  if (error.code === "NOT_CONNECTED") return { kind: "isolated", cells: error.cells };
  if (error.code === "TARGET_COUNT") {
    const { expected } = error;
    return { kind: "targets", count: typeof expected === "number" ? expected : expected.min };
  }
  if (error.code === "TOO_MANY_BOMBS")
    return { kind: "limit", max: error.max, cells: draft.map.bombs ?? [] };
  if (
    error.code === "TOO_MANY_ROCKS" ||
    error.code === "BEACON_LIMIT" ||
    error.code === "BUOY_LIMIT"
  ) {
    return { kind: "limit", max: error.max, cells: [] };
  }
  if (error.code === "BRIDGE_NOT_ON_STREAM") return { kind: "bridge", cells: error.cells };
  return { kind: "invalid", cells: "cells" in error ? error.cells : [] };
};

export const customProblemOf = (
  draft: CustomDraft,
  savedId: string | null,
): CustomProblemStatus | null => {
  const level = levelOfDraft(draft, savedId, null);
  const [error] = validateLevel(level, { kind: "custom" });
  if (error !== undefined) return statusOf(error, draft);
  const { map, params } = draft;
  if (params.moveLimit !== null && params.moveLimit > MAX_MOVE_LIMIT) {
    return { kind: "limit", max: MAX_MOVE_LIMIT, cells: [] };
  }
  const overCap = overEditorCap(map, defaultEditorCapsOf(map.rows, map.cols));
  if (overCap !== null) return { kind: "limit", max: overCap.max, cells: [] };
  const dry = findDryBridges(map);
  return dry.length > 0 ? { kind: "bridge", cells: dry } : null;
};
