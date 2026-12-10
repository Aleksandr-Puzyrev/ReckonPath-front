import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useUnistyles } from "react-native-unistyles";

import { Text } from "@shared/ui/text";

import { styles } from "./editor-kit-styles";
import ToolSwatch from "./tool-swatch";

interface IToolTile {
  tool: string;
  label: string;
  count: number | null;
  max: number | null;
  isSelected: boolean;
  isDisabled: boolean;
  flashKey: number;
  onPress: () => void;
}

const DIM = 0.3;

const ToolTile = ({
  tool,
  label,
  count,
  max,
  isSelected,
  isDisabled,
  flashKey,
  onPress,
}: IToolTile) => {
  // Measured case: after a live theme switch the compiler kept variant styles of the old theme, so labels went white on light tiles (замеренный случай: после смены темы на лету компилятор оставлял стили вариантов старой темы, и подписи становились белыми на светлых плитках).
  "use no memo";
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const isReducedMotion = useReducedMotion();
  const opacity = useSharedValue(1);
  const counterStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const isFull = count !== null && max !== null && count >= max;
  styles.useVariants({ isSelected, isFull });

  useEffect(() => {
    if (flashKey === 0 || isReducedMotion) return;
    const duration = theme.motion.duration.fast;
    opacity.set(
      withSequence(
        withTiming(DIM, { duration }),
        withTiming(1, { duration }),
        withTiming(DIM, { duration }),
        withTiming(1, { duration }),
      ),
    );
  }, [flashKey, isReducedMotion, opacity, theme.motion.duration.fast]);

  const counter = count === null || max === null ? null : t("map.counter", { count, max });

  return (
    <Pressable
      testID={`tool-${tool}`}
      accessibilityRole="button"
      accessibilityLabel={counter === null ? label : `${label}, ${counter}`}
      accessibilityState={{ selected: isSelected, disabled: isDisabled }}
      disabled={isDisabled}
      onPress={onPress}
      style={styles.tile}
    >
      <ToolSwatch tool={tool} />
      <View style={styles.tileTexts}>
        <Text variant="button.s" numberOfLines={1} adjustsFontSizeToFit style={styles.tileLabel}>
          {label}
        </Text>
        {counter === null ? null : (
          <Animated.View style={counterStyle}>
            <Text variant="button.s" numberOfLines={1} style={styles.counter}>
              {counter}
            </Text>
          </Animated.View>
        )}
      </View>
    </Pressable>
  );
};

export default ToolTile;
