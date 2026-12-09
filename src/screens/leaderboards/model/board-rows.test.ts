import { arenaBoardOf, dailyBoardOf } from "./board-rows";

const row = (id: string, rank: number, value: number) => ({
  id,
  rank,
  name: id,
  value,
  league: "gold",
});

describe("arenaBoardOf", () => {
  test("marks my row in the top and pins it", () => {
    const board = arenaBoardOf({
      items: [row("a", 1, 3900), row("me", 2, 3800)],
      me: row("me", 2, 3800),
    });

    expect(board.rows.map((entry) => entry.isMine)).toEqual([false, true]);
    expect(board.mine).toMatchObject({
      rank: 2,
      isMine: true,
      value: { kind: "trophies", count: 3800 },
    });
  });

  test("has no pinned row before a match in the period", () => {
    expect(arenaBoardOf({ items: [row("a", 1, 3900)] }).mine).toBeNull();
  });
});

describe("dailyBoardOf", () => {
  test("shows moves and time and finds my entry in the list", () => {
    const board = dailyBoardOf({
      entries: [
        {
          rank: 1,
          id: "me",
          name: "Test",
          me: true,
          stars: 3,
          moves: 9,
          attempts: 1,
          timeMs: 41_000,
        },
      ],
    });

    expect(board.rows[0]?.value).toEqual({ kind: "moves", count: 9, timeMs: 41_000 });
    expect(board.mine).toMatchObject({ rank: 1, isMine: true });
  });

  test("keeps my entry without a rank outside the list", () => {
    const board = dailyBoardOf({
      entries: [],
      mine: { me: true, stars: 2, moves: 12, attempts: 2 },
    });

    expect(board.mine).toMatchObject({ rank: null, isMine: true });
  });
});
