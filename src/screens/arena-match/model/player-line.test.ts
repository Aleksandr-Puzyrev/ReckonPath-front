import { playerLineOf } from "./player-line";

const LEAGUE = { league: "gold", title: "Gold", division: "I", min: 2800 };

describe("playerLineOf", () => {
  test("joins the league step and trophies", () => {
    expect(playerLineOf({ league: LEAGUE, trophies: 2910 }, undefined, "en")).toBe(
      "GOLD I · 2,910",
    );
  });

  test("adds the equipped title in quotes", () => {
    expect(playerLineOf({ league: LEAGUE, trophies: 2910 }, "Navigator", "en")).toBe(
      "GOLD I · 2,910 · «Navigator»",
    );
  });
});
