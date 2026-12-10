import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { Text } from "@shared/ui/text";

import EmeraldIcon from "@assets/icons/play/emerald.svg";

import { styles } from "./win-sheet-styles";

interface IWinRewards {
  xp: number;
  gems: number;
}

const WinRewards = ({ xp, gems }: IWinRewards) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const iconSize = theme.sizes.icon.m;
  if (xp === 0 && gems === 0) return null;

  return (
    <View style={styles.rewards} testID="win-rewards">
      {gems > 0 ? (
        <View style={styles.reward}>
          <EmeraldIcon width={iconSize} height={iconSize} />
          <Text variant="title.s">{t("result.pvp.amount", { n: gems })}</Text>
        </View>
      ) : null}
      {xp > 0 ? (
        <View style={styles.reward}>
          <Text variant="title.s">{t("result.pvp.xp", { n: xp })}</Text>
        </View>
      ) : null}
    </View>
  );
};

export default WinRewards;
