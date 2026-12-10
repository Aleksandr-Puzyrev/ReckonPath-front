import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Text } from "@shared/ui/text";

import { styles } from "./win-stats-styles";

interface IWinStats {
  moves: number;
  limit: number | null;
  best: number;
  coins: number;
}

const NO_REWARD = "—";

const WinStats = ({ moves, limit, best, coins }: IWinStats) => {
  const { t } = useTranslation();

  return (
    <View style={styles.plate}>
      <View style={styles.stat}>
        <Text variant="eyebrow" style={styles.label}>
          {t("daily.result.moves")}
        </Text>
        <Text variant="title.m" numberOfLines={1}>
          {limit === null ? moves : t("daily.result.movesOf", { used: moves, limit })}
        </Text>
      </View>
      <View style={[styles.stat, styles.divided]}>
        <Text variant="eyebrow" style={styles.label}>
          {t("result.win.best")}
        </Text>
        <Text variant="title.m" numberOfLines={1}>
          {best}
        </Text>
      </View>
      <View style={[styles.stat, styles.divided]}>
        <Text variant="eyebrow" style={styles.label}>
          {t("result.win.reward")}
        </Text>
        <Text variant="title.m" numberOfLines={1} style={styles.coins}>
          {coins > 0 ? t("result.pvp.amount", { n: coins }) : NO_REWARD}
        </Text>
      </View>
    </View>
  );
};

export default WinStats;
