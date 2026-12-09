import { rowsBelowTop } from "./rows-below-top";

const row = (rank: number, id = `p${rank}`) => ({ rank, id, name: id, value: 0, league: "gold" });

describe("rowsBelowTop", () => {
  test("shows my neighbours around my row (decision 0087)", () => {
    const me = row(42, "me");
    expect(rowsBelowTop([row(43), me, row(41)], me, 3).map(({ rank }) => rank)).toEqual([
      41, 42, 43,
    ]);
  });

  test("keeps my row when the server sends no neighbours", () => {
    expect(rowsBelowTop(undefined, row(42, "me"), 3).map(({ id }) => id)).toEqual(["me"]);
  });

  test("shows nothing below the top when I am in it", () => {
    const me = row(2, "me");
    expect(rowsBelowTop([row(1), me, row(3)], me, 3)).toEqual([]);
  });
});
