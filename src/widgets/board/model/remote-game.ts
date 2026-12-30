import { DEFAULT_ENGINE_CONFIG, heatOf, initGame } from "@reckon-path/engine";
import type { Board, Idx, LevelRules, Reveal } from "@reckon-path/engine";

import type { DescribedGame } from "./describe-cell";
import type { RemoteTap } from "./remote-visuals";
import { terrainDistancesOf } from "./terrain-distances";

export const remoteGameOf = (
  board: Board,
  rules: LevelRules,
  taps: readonly RemoteTap[],
): DescribedGame => {
  const { heatD } = initGame(board, rules, { variant: "pvp", dist: terrainDistancesOf(board) });
  const revealed = new Map<Idx, Reveal>();
  let epoch = 0;

  taps.forEach(({ cell, outcome, value, bombNear }) => {
    if (outcome === "bomb") {
      revealed.set(cell, { kind: "bomb" });
      return;
    }
    if (outcome === "target") {
      epoch += 1;
      revealed.set(cell, { kind: "target", bombNear });
      return;
    }
    const distance = value ?? 0;
    const heat = heatOf(distance, heatD, DEFAULT_ENGINE_CONFIG.heat);
    revealed.set(cell, { kind: "distance", value: distance, heat, bombNear, epoch });
  });

  return { board, revealed, epoch };
};
