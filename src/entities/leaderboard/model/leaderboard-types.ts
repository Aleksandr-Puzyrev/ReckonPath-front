import type { components } from "@shared/api";

export type LeaderboardRow = components["schemas"]["LeaderboardRow"];
export type Leaderboard = Omit<components["schemas"]["Leaderboard"], "me"> & {
  me?: LeaderboardRow;
};
export type LeaderboardPeriod = components["schemas"]["LeaderboardPeriod"];
export type LeaderboardScope = Extract<
  components["schemas"]["LeaderboardScope"],
  "all" | "country" | "friends"
>;
