import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[3],
    minHeight: theme.sizes.touchTarget,
  },
  heroLabel: { color: theme.colors.text.onAccent },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[3],
  },
  list: { gap: theme.space[3] },
  badgeImage: { width: theme.sizes.icon.xl, height: theme.sizes.icon.xl },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[3],
    minHeight: theme.sizes.touchTarget,
    padding: theme.space[3],
    borderRadius: theme.radius.m,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.bg.surface,
  },
  selected: { borderColor: theme.colors.accent.cyan },
  title: { flex: 1 },
}));
