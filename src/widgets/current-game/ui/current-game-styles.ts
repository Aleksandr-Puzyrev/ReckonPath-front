import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  hero: {
    overflow: "hidden",
    gap: theme.space[4],
    padding: theme.space[6],
    borderRadius: theme.radius.xxl,
    boxShadow: theme.elevation.hero,
  },
  head: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.space[3],
  },
  texts: {
    gap: theme.space[1],
  },
  eyebrow: {
    color: theme.colors.onHero.secondary,
  },
  title: {
    color: theme.colors.text.onAccent,
  },
  subtitle: {
    color: theme.colors.onHero.secondary,
  },
  onHero: {
    color: theme.colors.text.onAccent,
  },
  badge: {
    minHeight: theme.space[8],
    justifyContent: "center",
    paddingHorizontal: theme.space[4],
    borderRadius: theme.radius.s,
    backgroundColor: theme.colors.onHero.chip,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.space[2],
  },
  preview: {
    alignSelf: "center",
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[4],
  },
  play: {
    flex: 1,
  },
  doneActions: {
    gap: theme.space[2],
  },
  offline: {
    color: theme.colors.text.secondary,
  },
}));
