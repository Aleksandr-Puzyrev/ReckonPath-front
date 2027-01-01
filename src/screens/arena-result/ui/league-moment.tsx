import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import type { MatchResultView } from "@entities/match";
import { formatNumber } from "@shared/lib";
import { Button } from "@shared/ui/button";
import { LeagueEmblem } from "@shared/ui/league-emblem";
import { Text } from "@shared/ui/text";
import { leagueToneOf, stepLabelOf } from "@widgets/arena-hero";

import { styles } from "./arena-result-styles";
import RewardRow from "./reward-row";

interface ILeagueMoment {
  promotion: NonNullable<MatchResultView["promotion"]>;
  result: MatchResultView;
  onNext: () => void;
}

const LeagueMoment = ({ promotion, result, onNext }: ILeagueMoment) => {
  const { t, i18n } = useTranslation();
  const { theme } = useUnistyles();
  const { next, trophyNow } = result;
  const tone = leagueToneOf(promotion.league);
  const rewards = [
    { kind: "coin" as const, amount: promotion.coins },
    { kind: "emerald" as const, amount: promotion.gems },
  ].filter(({ amount }) => amount > 0);

  return (
    <View style={styles.overlay} testID="league-moment" accessibilityViewIsModal>
      <View style={styles.momentBody}>
        <Text variant="eyebrow" style={{ color: theme.colors.league[tone] }}>
          {t("league.newDivision")}
        </Text>
        <View style={styles.momentEmblem}>
          <LeagueEmblem league={tone} numeral={promotion.division} size="hero" />
        </View>
        <Text variant="display.l" accessibilityRole="header" style={styles.centered}>
          {stepLabelOf(promotion)}
        </Text>
        {next === undefined ? null : (
          <Text variant="body.m" style={[styles.secondary, styles.centered]}>
            {t("league.toNext", {
              count: trophyNow,
              trophies: formatNumber(trophyNow, i18n.language),
              next: stepLabelOf(next),
              left: formatNumber(Math.max(0, next.min - trophyNow), i18n.language),
            })}
          </Text>
        )}
        <RewardRow rewards={rewards} />
      </View>
      <Button
        testID="league-next"
        label={t("league.next")}
        variant="primary"
        size="l"
        onPress={onNext}
      />
    </View>
  );
};

export default LeagueMoment;
