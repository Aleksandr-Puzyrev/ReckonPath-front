import { bearingSound } from "./bearing-sound";

test.each([
  [1, "cell_reveal_1"],
  [2, "cell_reveal_1"],
  [3, "cell_reveal_2"],
  [4, "cell_reveal_3"],
  [5, "cell_reveal_3"],
  [6, "cell_reveal_4"],
  [7, "cell_reveal_5"],
  [28, "cell_reveal_5"],
  [undefined, "cell_reveal_3"],
])("maps bearing %s to %s", (distance, expected) => {
  expect(bearingSound(distance)).toBe(expected);
});
