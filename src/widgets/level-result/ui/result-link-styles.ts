import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  link: {
    minHeight: theme.sizes.touchTarget,
    justifyContent: "center",
    paddingHorizontal: theme.space[2],
  },
  pressed: {
    transform: [{ scale: theme.motion.press.scale }],
  },
  label: {
    color: theme.colors.text.secondary,
  },
}));
