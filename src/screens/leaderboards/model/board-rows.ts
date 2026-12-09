import type { DailyEntry } from "@entities/daily";
import type { LeaderboardRow } from "@entities/leaderboard";

export type BoardValue =
  { kind: "trophies"; count: number } | { kind: "moves"; count: number; timeMs: number | null };

export interface BoardEntry {
  key: string;
  id: string | undefined;
  rank: number | null;
  name: string;
  isMine: boolean;
  value: BoardValue;
}

const arenaEntryOf = (row: LeaderboardRow, myId: string | undefined): BoardEntry => ({
  key: row.id,
  id: row.id,
  rank: row.rank,
  name: row.name,
  isMine: row.id === myId,
  value: { kind: "trophies", count: row.value },
});

const dailyEntryOf = (entry: DailyEntry): BoardEntry => ({
  key: entry.id ?? String(entry.rank),
  id: entry.id,
  rank: entry.rank ?? null,
  name: entry.name ?? "",
  isMine: entry.me === true,
  value: { kind: "moves", count: entry.moves, timeMs: entry.timeMs ?? null },
});

export const arenaBoardOf = ({ items, me }: { items: LeaderboardRow[]; me?: LeaderboardRow }) => ({
  rows: items.map((row) => arenaEntryOf(row, me?.id)),
  mine: me === undefined ? null : arenaEntryOf(me, me.id),
});

export const dailyBoardOf = ({ entries, mine }: { entries: DailyEntry[]; mine?: DailyEntry }) => {
  const mineEntry = mine ?? entries.find((entry) => entry.me === true);
  return {
    rows: entries.map(dailyEntryOf),
    mine: mineEntry === undefined ? null : { ...dailyEntryOf(mineEntry), isMine: true },
  };
};
