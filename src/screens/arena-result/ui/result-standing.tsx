import { useTranslation } from "react-i18next";
import { View } from "react-native";

import type { MatchResultView } from "@entities/match";
import { formatDateTime, formatNumber } from "@shared/lib";
import { LeagueEmblem } from "@shared/ui/league-emblem";
import { Text } from "@shared/ui/text";
import { LeagueProgress, leagueToneOf } from "@widgets/arena-hero";
import { formatTrophyDelta } from "@widgets/match-history";

import { rewardsOf } from "../model/rewards-of";

import { styles } from "./arena-result-styles";
import RewardRow from "./reward-row";

interface IResultStanding {
  result: MatchResultView;
  note: string | null;
}

const ResultStanding = ({ result, note }: IResultStanding) => {
  const { t, i18n } = useTranslation();
  const tone = result.trophies > 0 ? "up" : result.trophies < 0 ? "down" : "flat";
  styles.useVariants({ tone });

  return (
    <>
      <View style={styles.card}>
        <View style={styles.trophyRow}>
          <LeagueEmblem
            league={leagueToneOf(result.league.league)}
            numeral={result.league.division}
            size="card"
          />
          <View style={styles.trophyTexts} testID="result-trophies">
            <Text variant="display.m" style={styles.delta}>
              {formatTrophyDelta(result.trophies)}
            </Text>
            <Text variant="caption" style={styles.secondary}>
              {[t("result.pvp.trophiesWord", { count: Math.abs(result.trophies) }), note]
                .filter((part) => part !== null)
                .join(" · ")}
            </Text>
          </View>
          <Text variant="title.m">{formatNumber(result.trophyNow, i18n.language)}</Text>
        </View>
        <LeagueProgress
          trophies={result.trophyNow}
          fromTrophies={result.trophyNow - result.trophies}
          league={result.league}
          next={result.next}
          isOnHero={false}
        />
      </View>
      <RewardRow rewards={rewardsOf(result)} />
      {result.dailyMatchIndex ? (
        <Text variant="body.s" style={styles.secondary}>
          {t("economy.matchPay", {
            index: result.dailyMatchIndex,
            percent: result.payoutPercent ?? 0,
            coins: result.matchCoins ?? 0,
          })}
        </Text>
      ) : null}
      {result.divisionCoins || result.divisionGems ? (
        <Text variant="body.s">
          {t("economy.promotion", {
            coins: result.divisionCoins ?? 0,
            gems: result.divisionGems ?? 0,
          })}
        </Text>
      ) : null}
      {result.nextResetAt ? (
        <Text variant="caption" style={styles.secondary}>
          {t("economy.reset", { time: formatDateTime(result.nextResetAt, i18n.language) })}
        </Text>
      ) : null}
    </>
  );
};

export default ResultStanding;
