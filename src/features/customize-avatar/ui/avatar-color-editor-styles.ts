import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  content: { gap: theme.space[4] },
  visual: { alignItems: "center", gap: theme.space[2] },
  group: { gap: theme.space[2] },
  options: { flexDirection: "row", flexWrap: "wrap", gap: theme.space[2] },
  option: {
    minHeight: theme.sizes.touchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[2],
    paddingHorizontal: theme.space[3],
    borderRadius: theme.radius.m,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.bg.surface,
  },
  selected: { borderColor: theme.colors.accent.cyan },
  swatch: { width: theme.sizes.icon.s, height: theme.sizes.icon.s, borderRadius: theme.radius.s },
  hint: { color: theme.colors.text.secondary },
  actions: { flexDirection: "row", gap: theme.space[2] },
  action: { flex: 1 },
}));
