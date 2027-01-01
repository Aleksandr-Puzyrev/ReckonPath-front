import Animated, { FadeInDown, FadeOut } from "react-native-reanimated";
import { useUnistyles } from "react-native-unistyles";

import { Text } from "../text";

import { styles } from "./toast-styles";

interface IToastBubble {
  text: string;
}

const ToastBubble = ({ text }: IToastBubble) => {
  const { theme } = useUnistyles();

  return (
    <Animated.View
      entering={FadeInDown.duration(theme.motion.duration.base)}
      exiting={FadeOut.duration(theme.motion.duration.fast)}
      style={styles.toast}
      pointerEvents="none"
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
    >
      <Text variant="body.s" style={styles.text} numberOfLines={2}>
        {text}
      </Text>
    </Animated.View>
  );
};

export default ToastBubble;
