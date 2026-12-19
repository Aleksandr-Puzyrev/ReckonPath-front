import { useTranslation } from "react-i18next";

import { useServerClock } from "@entities/app-config";
import { useArenaQuery, useArenaStatistics } from "@entities/arena";
import { dayKeyAfter, dayKeyOf, useDailyHistoryQuery, useDailyStatistics } from "@entities/daily";
import { useCampaignStats } from "@entities/level";
import { useStreakQuery } from "@entities/streak";
import { formatNumber, formatPercent } from "@shared/lib";

import StatisticsContent, { StatisticsStatus } from "./statistics-content";

const dateLabel = (date: string, locale: string) =>
  new Intl.DateTimeFormat(locale, { day: "numeric", month: "numeric", timeZone: "UTC" }).format(
    new Date(date),
  );

export const CampaignStatisticsTab = () => {
  const { t, i18n } = useTranslation();
  const query = useCampaignStats();
  const data = query.data;
  if (data === undefined)
    return <StatisticsStatus pending={query.isPending} retry={() => void query.refetch()} />;
  const format = (number: number) => formatNumber(number, i18n.language);
  return (
    <StatisticsContent
      summary={[
        {
          label: t("profile.stats.levels"),
          value: `${format(data.levelsDone)} / ${format(data.levelsTotal)}`,
        },
        {
          label: t("profile.stats.stars"),
          value: `${format(data.stars)} / ${format(data.starsMax)}`,
        },
        { label: t("profile.statistics.averageMoves"), value: data.averageMoves },
        { label: t("profile.statistics.perfect"), value: data.perfect },
      ]}
      chartTitle={t("profile.statistics.campaignChart")}
      chart={(data.recentLevels ?? []).map(({ level, moves }) => ({
        label: format(level),
        value: moves,
      }))}
      details={[{ label: t("profile.statistics.bombHits"), value: data.bombHits }]}
      note={
        data.bombHitsCompleteSince === undefined
          ? undefined
          : t("profile.statistics.bombHistorySince", {
              date: dateLabel(data.bombHitsCompleteSince, i18n.language),
            })
      }
    />
  );
};

export const ArenaStatisticsTab = () => {
  const { t, i18n } = useTranslation();
  const query = useArenaStatistics();
  const { data: arena } = useArenaQuery();
  const data = query.data;
  const legacy = arena?.stats;
  if (data === undefined)
    return <StatisticsStatus pending={query.isPending} retry={() => void query.refetch()} />;
  return (
    <StatisticsContent
      summary={[
        {
          label: t("profile.stats.wins"),
          value:
            legacy === undefined
              ? null
              : `${formatNumber(legacy.wins, i18n.language)} · ${formatPercent(legacy.winRate, i18n.language)}`,
        },
        { label: t("profile.stats.peak"), value: legacy?.peak },
        { label: t("profile.statistics.averageWinMoves"), value: data.averageMovesToWin },
        { label: t("profile.stats.defended"), value: arena?.activeMap?.wins },
      ]}
      chartTitle={t("profile.statistics.arenaChart")}
      chart={data.trophyHistory.map(({ date, trophies }) => ({
        label: dateLabel(date, i18n.language),
        value: trophies,
      }))}
      details={[
        { label: t("profile.statistics.matches"), value: legacy?.matches },
        { label: t("profile.statistics.draws"), value: legacy?.draws },
        { label: t("profile.statistics.rivalBombs"), value: data.bombHits },
        { label: t("profile.statistics.timeouts"), value: data.timeouts },
      ]}
    />
  );
};

export const DailyStatisticsTab = () => {
  const { t, i18n } = useTranslation();
  const query = useDailyStatistics();
  const history = useDailyHistoryQuery();
  const { data: streak } = useStreakQuery();
  const today = dayKeyOf(useServerClock(null));
  const data = query.data;
  if (data === undefined)
    return <StatisticsStatus pending={query.isPending} retry={() => void query.refetch()} />;
  const chart = Array.from({ length: 7 }, (_, index) => {
    const date = dayKeyAfter(today, index - 6);
    const entry = history.data?.days.find((day) => day.date === date);
    return { label: dateLabel(date, i18n.language), value: entry?.moves ?? null };
  });
  return (
    <StatisticsContent
      summary={[
        {
          label: t("profile.stats.streak"),
          value:
            streak === undefined
              ? null
              : `${formatNumber(streak.current, i18n.language)} / ${formatNumber(streak.best, i18n.language)}`,
        },
        { label: t("profile.statistics.daysPlayed"), value: data.daysPlayed },
        {
          label: t("profile.statistics.bestRank"),
          value: data.bestRank === null ? null : `#${formatNumber(data.bestRank, i18n.language)}`,
        },
        { label: t("profile.stats.wins"), value: data.daysWon },
      ]}
      chartTitle={t("profile.statistics.dailyChart")}
      chart={chart}
      chartStatus={
        history.data === undefined ? (
          <StatisticsStatus pending={history.isPending} retry={() => void history.refetch()} />
        ) : null
      }
      details={[
        {
          label: t("profile.statistics.bestRankDate"),
          value: data.bestRankDate === null ? null : dateLabel(data.bestRankDate, i18n.language),
        },
        { label: t("profile.statistics.topTen"), value: data.top10 },
        { label: t("profile.statistics.streakRestores"), value: data.streakRestores },
      ]}
    />
  );
};
