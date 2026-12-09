import type { TFunction } from "i18next";

import type { MapStatus } from "@entities/arena-map";

interface CheckState {
  check: { moves: number; found: number } | null;
  isDone: boolean;
}

// A finished check on a valid map replaces the status text; a bot that missed targets says how many it found (законченная проверка валидной карты заменяет текст статуса; бот, не нашедший все цели, говорит, сколько нашёл).
export const checkedStatusOf = (
  status: MapStatus,
  { check, isDone }: CheckState,
  targets: number,
  t: TFunction,
) => {
  if (status.kind !== "valid" || check === null || !isDone) return null;
  if (check.found >= targets) return t("map.validBot", { count: check.moves });
  return t("map.checked", { found: check.found, count: check.moves });
};
