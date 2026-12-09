import { blankPublicBoard } from "./blank-public-board";
import { levelOfPublicBoard } from "./public-board-level";

describe("blankPublicBoard", () => {
  test("is an open board of the given size with nothing on it (decision 0083 #1)", () => {
    const board = blankPublicBoard(7, 8);

    expect(board.terrain).toEqual(Array.from({ length: 7 }, () => "........"));
    expect(board.fences).toEqual([]);
    expect(board.beacons).toEqual([]);
  });

  test("turns into a level the board preview can draw", () => {
    const level = levelOfPublicBoard(blankPublicBoard(5, 5), "daily-placeholder");

    expect(level.rows).toBe(5);
    expect(level.cols).toBe(5);
  });
});
