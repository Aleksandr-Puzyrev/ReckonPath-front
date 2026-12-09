import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  card: {
    gap: theme.space[5],
    padding: theme.space[5],
    borderRadius: theme.radius.xxl,
    overflow: "hidden",
    boxShadow: theme.elevation.hero,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[5],
  },
  texts: {
    flex: 1,
    gap: theme.space[1],
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[2],
  },
  onHero: {
    color: theme.colors.text.onAccent,
  },
  dim: {
    color: theme.colors.onHero.secondary,
  },
  xpRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[4],
  },
  track: {
    flex: 1,
    height: theme.sizes.progressBar.height,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.onHero.chip,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    backgroundColor: theme.colors.accent.cyan,
  },
}));
