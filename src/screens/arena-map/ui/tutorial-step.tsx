import { View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { Text } from "@shared/ui/text";

import CheckIcon from "@assets/icons/levels/check.svg";

import { styles } from "./arena-map-styles";

interface ITutorialStep {
  label: string;
  count: number;
  max: number;
}

const TutorialStep = ({ label, count, max }: ITutorialStep) => {
  // Measured case: after a live theme switch the compiler kept variant styles of the old theme, so labels went white on light tiles (замеренный случай: после смены темы на лету компилятор оставлял стили вариантов старой темы, и подписи становились белыми на светлых плитках).
  "use no memo";
  const { theme } = useUnistyles();
  const isDone = count >= max;
  styles.useVariants({ isDone });

  return (
    <View
      style={styles.step}
      accessible
      accessibilityRole="checkbox"
      accessibilityLabel={`${label}, ${count}/${max}`}
      accessibilityState={{ checked: isDone }}
    >
      <View style={styles.stepBox}>
        {isDone ? (
          <CheckIcon
            width={theme.sizes.icon.s}
            height={theme.sizes.icon.s}
            color={theme.colors.text.onAccent}
          />
        ) : null}
      </View>
      <Text variant="title.s" style={styles.stepLabel}>
        {label}
      </Text>
      <Text variant="button.s" style={styles.secondary}>{`${count}/${max}`}</Text>
    </View>
  );
};

export default TutorialStep;
