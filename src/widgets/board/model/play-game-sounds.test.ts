import { playSound } from "@shared/audio";

import { playGameSounds } from "./play-game-sounds";

jest.mock("@shared/audio", () => ({
  ...jest.requireActual("@shared/audio"),
  playSound: jest.fn(),
}));

beforeEach(() => jest.clearAllMocks());

test("keeps the direction and hot-cold modes from announcing a hidden bearing", () => {
  playGameSounds([
    {
      type: "reveal",
      cell: 0,
      reveal: { kind: "hotcold", cmp: "warmer", value: 1, epoch: 0, bombNear: false },
    },
  ]);
  playGameSounds([
    {
      type: "reveal",
      cell: 1,
      reveal: { kind: "hotcold", cmp: "colder", value: 10, epoch: 0, bombNear: false },
    },
  ]);

  playGameSounds([
    { type: "reveal", cell: 2, reveal: { kind: "direction", dir: "N", epoch: 0, bombNear: false } },
  ]);

  expect(jest.mocked(playSound).mock.calls).toEqual([
    ["cell_reveal_3"],
    ["cell_reveal_3"],
    ["cell_reveal_3"],
  ]);
});

test("plays a found target, the victory jingle and exactly the awarded stars", () => {
  playGameSounds([
    { type: "targetFound", cell: 0, left: 0 },
    { type: "win", moves: 4, stars: 2 },
  ]);

  expect(jest.mocked(playSound).mock.calls.map(([cue]) => cue)).toEqual([
    "target_found",
    "level_win",
    "star_1",
    "star_2",
  ]);
});
