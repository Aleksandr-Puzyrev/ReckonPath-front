import { View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { Text } from "@shared/ui/text";

import CloseIcon from "@assets/icons/friends/close.svg";
import CheckIcon from "@assets/icons/levels/check.svg";

import { styles } from "./editor-kit-styles";

interface IStatusLine {
  text: string;
  isValid: boolean;
}

const StatusLine = ({ text, isValid }: IStatusLine) => {
  // Measured case: after a live theme switch the compiler kept variant styles of the old theme, so labels went white on light tiles (замеренный случай: после смены темы на лету компилятор оставлял стили вариантов старой темы, и подписи становились белыми на светлых плитках).
  "use no memo";
  const { theme } = useUnistyles();
  const size = theme.sizes.icon.s;
  const color = isValid ? theme.colors.status.success : theme.colors.status.danger;
  styles.useVariants({ isValid });

  return (
    <View style={styles.status} testID="editor-status" accessibilityLiveRegion="polite">
      {isValid ? (
        <CheckIcon width={size} height={size} color={color} />
      ) : (
        <CloseIcon width={size} height={size} color={color} />
      )}
      <Text variant="button.s" style={styles.statusText}>
        {text}
      </Text>
    </View>
  );
};

export default StatusLine;
