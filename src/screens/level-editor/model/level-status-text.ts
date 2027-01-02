import type { TFunction } from "i18next";

import type { CustomStatus } from "@entities/custom-level";
import { cellsRange } from "@shared/lib";

export type LevelEditorStatus = CustomStatus | { kind: "unchecked" };

export const levelStatusTextOf = (status: LevelEditorStatus, t: TFunction) => {
  if (status.kind === "unchecked") return t("map.valid");
  if (status.kind === "valid") return t("map.validBot", { count: status.norm });
  if (status.kind === "isolated") {
    const key = status.cells.length === 1 ? "map.err.isolatedOne" : "map.err.isolated";
    return t(key, { cells: cellsRange(status.cells) });
  }
  if (status.kind === "targets") return t("map.err.targets", { count: status.count });
  if (status.kind === "limit") return t("map.err.limit", { max: status.max });
  if (status.kind === "bridge") return t("map.err.bridge");
  return t("editor.invalid");
};
