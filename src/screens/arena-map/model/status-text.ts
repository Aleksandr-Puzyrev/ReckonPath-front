import type { TFunction } from "i18next";

import type { MapStatus } from "@entities/arena-map";
import { cellsRange } from "@shared/lib";

export const statusTextOf = (status: MapStatus, t: TFunction) => {
  if (status.kind === "valid") return t("map.valid");
  if (status.kind === "isolated") {
    const key = status.cells.length === 1 ? "map.err.isolatedOne" : "map.err.isolated";
    return t(key, { cells: cellsRange(status.cells) });
  }
  if (status.kind === "targets") return t("map.err.targets", { count: status.count });
  if (status.kind === "limit") return t("map.err.limit", { max: status.max });
  if (status.kind === "bridge") return t("map.err.bridge");
  return t("errors.map_invalid");
};
