import type { LevelInput } from "@reckon-path/engine";

import { CAMPAIGN } from "@reckon-path/content";

const PREVIEW_ROWS = 5;

// A 5×5 board to show a skin on, as in the design previews (поле 5×5, чтобы показать скин, как в превью дизайна).
export const PREVIEW_LEVEL = CAMPAIGN.find(({ rows }) => rows === PREVIEW_ROWS);

// A 5×5 showroom board with the visible elements of design 22.2, so a skin shows on them, decision 0085 (поле 5×5 витрины с видимыми элементами из дизайна 22.2, чтобы на них был виден скин, решение 0085).
export const SHOWCASE_LEVEL: LevelInput = {
  v: 2,
  id: "shop-showcase",
  world: 1,
  rows: 5,
  cols: 5,
  targets: [[1, 3]],
  rocks: [[0, 0]],
  streams: [
    [3, 0],
    [3, 1],
    [3, 2],
  ],
  bridges: [[3, 1]],
  heavy: [[4, 4]],
  fences: [
    [
      [1, 2],
      [2, 2],
    ],
    [
      [2, 1],
      [2, 2],
    ],
  ],
  beacons: [[0, 4]],
  probeMode: "distance",
  moveLimit: 0,
  stars: [3, 4],
};
