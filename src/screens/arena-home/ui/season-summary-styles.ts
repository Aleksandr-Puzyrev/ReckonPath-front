import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme, runtime) => ({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: theme.colors.bg.base,
  },
  content: {
    gap: theme.space[4],
    paddingTop: runtime.insets.top + theme.space[5],
    paddingBottom: runtime.insets.bottom + theme.space[7],
    paddingHorizontal: theme.space[4],
  },
  hero: {
    alignItems: "center",
    gap: theme.space[3],
    paddingVertical: theme.space[5],
  },
  ended: {
    textTransform: "uppercase",
    color: theme.colors.accent.cyan,
  },
  emblem: {
    borderRadius: theme.radius.full,
    boxShadow: theme.glow.perfectWorld,
  },
  card: {
    gap: theme.space[3],
    padding: theme.space[4],
    borderRadius: theme.radius.l,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.bg.surface,
  },
  center: {
    textAlign: "center",
  },
  secondary: {
    textAlign: "center",
    color: theme.colors.text.secondary,
  },
  eyebrow: {
    color: theme.colors.text.secondary,
  },
  rewards: {
    flexDirection: "row",
    gap: theme.space[2],
  },
  reward: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: theme.space[1],
    minHeight: theme.sizes.button.l,
    paddingHorizontal: theme.space[2],
    borderRadius: theme.radius.m,
    backgroundColor: theme.colors.bg.sunken,
  },
  resetCard: {
    alignItems: "center",
  },
  before: {
    color: theme.colors.text.secondary,
    textDecorationLine: "line-through",
  },
  reset: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: theme.space[3],
  },
  claimed: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: theme.space[2],
    minHeight: theme.sizes.button.l,
  },
}));
