import type { components } from "@shared/api";

import type { Leaderboard } from "./leaderboard-types";

type LeaderboardResponse = components["schemas"]["Leaderboard"];

export const dropUnrankedMe = ({ me, around, ...board }: LeaderboardResponse): Leaderboard => {
  if (me === undefined || me.rank === null) return board;
  return { ...board, me: { ...me, rank: me.rank }, ...(around === undefined ? {} : { around }) };
};
