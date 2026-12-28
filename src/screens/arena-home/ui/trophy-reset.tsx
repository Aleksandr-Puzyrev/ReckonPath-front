import { useTranslation } from "react-i18next";
import { View } from "react-native";
import Animated, { FadeInLeft, useReducedMotion } from "react-native-reanimated";
import { useUnistyles } from "react-native-unistyles";

import { formatNumber } from "@shared/lib";
import { Text } from "@shared/ui/text";

import ChevronRightIcon from "@assets/icons/levels/chevron-right.svg";

import { styles } from "./season-summary-styles";

interface ITrophyReset {
  before: number;
  after: number;
  floor: number;
}

const TrophyReset = ({ before, after, floor }: ITrophyReset) => {
  const { t, i18n } = useTranslation();
  const { theme } = useUnistyles();
  const isReducedMotion = useReducedMotion();
  const format = (value: number) => formatNumber(value, i18n.language);

  return (
    <View style={[styles.card, styles.resetCard]}>
      <Text variant="eyebrow" style={styles.eyebrow}>
        {t("season.reset")}
      </Text>
      <View style={styles.reset} testID="summary-reset">
        <Text variant="number.timer" style={styles.before}>
          {format(before)}
        </Text>
        <ChevronRightIcon
          width={theme.sizes.icon.m}
          height={theme.sizes.icon.m}
          color={theme.colors.accent.cyan}
        />
        <Animated.View
          entering={
            isReducedMotion
              ? undefined
              : FadeInLeft.delay(theme.motion.duration.slow).duration(theme.motion.duration.slower)
          }
        >
          <Text variant="number.timer">{format(after)}</Text>
        </Animated.View>
      </View>
      <Text variant="caption" style={styles.secondary}>
        {t("season.resetRule", { floor: format(floor) })}
      </Text>
    </View>
  );
};

export default TrophyReset;
