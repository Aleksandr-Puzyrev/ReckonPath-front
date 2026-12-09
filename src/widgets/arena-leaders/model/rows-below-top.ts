import type { LeaderboardRow } from "@entities/leaderboard";

// Under the top: my neighbours from the server with my row among them; an older server sends only my row (под топом: соседи с сервера и моя строка среди них; старый сервер присылает только мою строку).
export const rowsBelowTop = (
  around: readonly LeaderboardRow[] | undefined,
  me: LeaderboardRow | undefined,
  topSize: number,
): LeaderboardRow[] => {
  const rows = (around ?? []).filter(({ rank }) => rank > topSize);
  if (me !== undefined && me.rank > topSize && !rows.some(({ id }) => id === me.id)) {
    rows.push(me);
  }
  return rows.sort((left, right) => left.rank - right.rank);
};
