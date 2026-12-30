import type { TFunction } from "i18next";

import { edgeKey, gridNeighbors } from "@reckon-path/engine";
import type { Board, Direction, Idx } from "@reckon-path/engine";

import { cellLabel, isStaleIn } from "@entities/level";
import type { PlayView } from "@entities/level";

export type DescribedGame = Pick<PlayView, "board" | "revealed" | "epoch">;

export const describeRevealedCell = (t: TFunction, game: DescribedGame, idx: Idx) => {
  const reveal = game.revealed.get(idx);
  if (reveal === undefined) return null;
  const cell = cellLabel(game.board.cols, idx);

  if (reveal.kind === "bomb") return t("play.tooltip.bomb", { cell });
  const base = (() => {
    if (reveal.kind === "target") return t("play.tooltip.target", { cell });
    if (reveal.kind === "direction") {
      return t("play.tooltip.direction", { cell, dir: t(`play.dir.${reveal.dir}`) });
    }
    if (reveal.kind === "hotcold") {
      return t("play.tooltip.hotcold", { cell, cmp: t(`play.probe.${reveal.cmp}`) });
    }
    const text = t("play.tooltip.distance", { cell, value: reveal.value });
    return isStaleIn(game, reveal) ? t("play.tooltip.stale", { text }) : text;
  })();
  return reveal.bombNear ? t("play.tooltip.bombNear", { text: base }) : base;
};

const KIND_KEYS = {
  stream: "play.cell.stream",
  heavy: "play.cell.heavy",
  rock: "play.cell.rock",
} as const;

const FENCE_SIDES = ["E", "W", "N", "S"] as const satisfies readonly Direction[];

const describeFences = (t: TFunction, board: Board, idx: Idx) => {
  const fenced = gridNeighbors(board, idx)
    .filter((neighbor) => board.fences.has(edgeKey(idx, neighbor.idx)))
    .map(({ dir }) => dir);
  const sides = FENCE_SIDES.filter((side) => fenced.includes(side)).map((side) =>
    t(`play.cell.fence.${side}`),
  );
  const last = sides.pop();
  if (last === undefined) return null;
  return t("play.cell.fence.label", {
    sides:
      sides.length === 0 ? last : t("play.cell.fence.joined", { sides: sides.join(", "), last }),
  });
};

export const cellAccessibilityLabel = (
  t: TFunction,
  game: DescribedGame,
  idx: Idx,
  hasFlag: boolean,
) => {
  const parts = [t("play.cell.label", { cell: cellLabel(game.board.cols, idx) })];
  const kind = game.board.kinds[idx];
  if (game.board.bridges.has(idx)) parts.push(t("play.cell.bridge"));
  else if (kind !== undefined && kind !== "open") parts.push(t(KIND_KEYS[kind]));

  const description = describeRevealedCell(t, game, idx);
  if (description === null) parts.push(t(hasFlag ? "play.cell.flag" : "play.cell.closed"));
  else parts.push(description);

  const fences = describeFences(t, game.board, idx);
  if (fences !== null) parts.push(fences);
  return parts.join(", ");
};
