import type { LeagueTone } from "@shared/ui/league-emblem";

export interface ArenaLeague {
  tone: LeagueTone;
  label: string;
  trophies: string;
}

export type ArenaLink =
  { isUnlocked: false; unlockLevel: number } | { isUnlocked: true; league: ArenaLeague | null };

export interface ShopDrop {
  title: string;
  left: string;
}

export interface TodayStat {
  key: string;
  label: string;
  value: string;
}
