import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[4],
    paddingVertical: theme.space[3],
    paddingHorizontal: theme.space[4],
    borderRadius: theme.radius.l,
    backgroundColor: theme.colors.bg.sunken,
  },
  pressed: {
    transform: [{ scale: theme.motion.press.scale }],
  },
  icon: {
    width: theme.sizes.icon.xl,
    height: theme.sizes.icon.xl,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: theme.radius.s,
    backgroundColor: theme.colors.bg.surface,
  },
  title: {
    flex: 1,
  },
}));
