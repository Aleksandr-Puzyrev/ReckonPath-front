import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  hero: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[4],
    padding: theme.space[5],
    borderRadius: theme.radius.xxl,
    overflow: "hidden",
    boxShadow: theme.elevation.hero,
  },
  texts: {
    flex: 1,
    gap: theme.space[2],
  },
  eyebrow: {
    color: theme.colors.accent.cyan,
  },
  title: {
    color: theme.colors.text.onAccent,
  },
  subtitle: {
    color: theme.colors.onHero.secondary,
  },
}));
