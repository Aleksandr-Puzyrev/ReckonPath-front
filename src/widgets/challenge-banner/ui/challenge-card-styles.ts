import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[3],
    padding: theme.space[4],
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    borderColor: theme.colors.player.opponent,
    backgroundColor: theme.colors.bg.surface,
    boxShadow: theme.elevation[1],
  },
  avatar: {
    borderWidth: theme.sizes.home.challengeRing,
    borderColor: theme.colors.player.opponent,
    borderRadius: theme.radius.m + theme.sizes.home.challengeRing,
  },
  texts: {
    flex: 1,
    gap: theme.space[1],
  },
  secondary: {
    color: theme.colors.text.secondary,
    fontVariant: ["tabular-nums"],
  },
}));
