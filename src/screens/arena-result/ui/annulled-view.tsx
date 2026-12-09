import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { Button } from "@shared/ui/button";
import { Text } from "@shared/ui/text";

import BanIcon from "@assets/icons/system/ban.svg";

import { styles } from "./arena-result-styles";

interface IAnnulledView {
  arenaLabel: string;
  canFightAgain: boolean;
  onAgain: () => void;
  onArena: () => void;
}

const AnnulledView = ({ arenaLabel, canFightAgain, onAgain, onArena }: IAnnulledView) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const iconSize = theme.sizes.icon.xl;

  return (
    <View style={styles.annulled} testID="result-annulled">
      <View style={styles.annulledBody}>
        <View style={styles.annulledIcon}>
          <BanIcon width={iconSize} height={iconSize} color={theme.colors.text.secondary} />
        </View>
        <Text variant="eyebrow" style={styles.secondary}>
          {t("result.pvp.annulled")}
        </Text>
        <Text variant="display.m" accessibilityRole="header" style={styles.centered}>
          {t("result.pvp.reason.cancelled")}
        </Text>
      </View>
      {canFightAgain ? (
        <Button
          testID="result-again"
          label={t("result.pvp.again")}
          variant="primary"
          size="l"
          onPress={onAgain}
        />
      ) : null}
      <Button testID="result-arena" label={arenaLabel} onPress={onArena} />
    </View>
  );
};

export default AnnulledView;
