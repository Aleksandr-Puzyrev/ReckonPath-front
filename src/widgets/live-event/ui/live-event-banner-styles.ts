import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  banner: {
    overflow: "hidden",
    gap: theme.space[2],
    paddingVertical: theme.space[4],
    paddingHorizontal: theme.space[5],
    borderRadius: theme.radius.xl,
  },
  all: {
    alignItems: "center",
    padding: theme.space[5],
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.bg.surface,
    boxShadow: theme.elevation[1],
  },
  pressed: {
    transform: [{ scale: theme.motion.press.scale }],
  },
  head: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.space[3],
  },
  live: {
    color: theme.colors.feedback.warm,
  },
  left: {
    color: theme.colors.onHero.secondary,
  },
  title: {
    color: theme.colors.text.onAccent,
  },
}));
