import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  head: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: theme.space[3],
  },
  secondary: {
    color: theme.colors.text.secondary,
  },
  leave: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: theme.sizes.touchTarget,
  },
  pressed: {
    transform: [{ scale: theme.motion.press.scale }],
  },
  row: {
    flexDirection: "row",
    gap: theme.space[3],
  },
  cell: {
    flex: 1,
  },
  switches: {
    borderRadius: theme.radius.l,
    backgroundColor: theme.colors.bg.sunken,
  },
}));
