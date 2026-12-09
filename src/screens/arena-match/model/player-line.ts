import type { PlayerView } from "@entities/match";
import { formatNumber } from "@shared/lib";
import { stepLabelOf } from "@widgets/arena-hero";

export const playerLineOf = (
  { league, trophies }: Pick<PlayerView, "league" | "trophies">,
  title: string | undefined,
  language: string,
) =>
  [stepLabelOf(league), formatNumber(trophies, language), title === undefined ? null : `«${title}»`]
    .filter((part) => part !== null)
    .join(" · ");
