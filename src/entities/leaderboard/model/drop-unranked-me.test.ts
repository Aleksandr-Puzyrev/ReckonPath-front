import { dropUnrankedMe } from "./drop-unranked-me";

const row = (id: string, rank: number) => ({ id, rank, name: id, value: 100, league: "gold" });
const board = {
  period: "week" as const,
  scope: "all" as const,
  endsAt: "2027-01-04T00:00:00Z",
  items: [row("a", 1), row("b", 2)],
};

describe("dropUnrankedMe (REL-46)", () => {
  test("drops my row and the neighbours while I have no place", () => {
    const me = { ...row("me", 0), rank: null };

    expect(dropUnrankedMe({ ...board, me, around: board.items })).toEqual(board);
  });

  test("keeps my row and the neighbours when I have a place", () => {
    const ranked = { ...board, me: row("b", 2), around: board.items };

    expect(dropUnrankedMe(ranked)).toEqual(ranked);
  });
});
