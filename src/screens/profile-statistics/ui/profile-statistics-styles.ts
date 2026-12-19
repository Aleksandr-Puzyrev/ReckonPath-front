import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme, runtime) => ({
  screen: { paddingTop: runtime.insets.top },
  header: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: theme.sizes.topBar.height,
    paddingHorizontal: theme.space[4],
  },
  title: { flex: 1, textAlign: "center" },
  spacer: { width: theme.sizes.touchTarget },
  content: {
    gap: theme.space[4],
    paddingHorizontal: theme.space[4],
    paddingBottom: runtime.insets.bottom + theme.space[5],
  },
  row: { flexDirection: "row", gap: theme.space[3] },
  card: {
    flex: 1,
    gap: theme.space[2],
    padding: theme.space[4],
    backgroundColor: theme.colors.bg.surface,
    borderColor: theme.colors.border.default,
    borderWidth: 1,
    borderRadius: theme.radius.l,
  },
  panel: {
    gap: theme.space[3],
    padding: theme.space[4],
    backgroundColor: theme.colors.bg.surface,
    borderColor: theme.colors.border.default,
    borderWidth: 1,
    borderRadius: theme.radius.l,
  },
  secondary: { color: theme.colors.text.secondary },
  chartRow: { flexDirection: "row", gap: theme.space[2] },
  column: { flex: 1, alignItems: "center", gap: theme.space[2] },
  track: {
    height: theme.space[8] + theme.space[8],
    width: "100%",
    justifyContent: "flex-end",
    backgroundColor: theme.colors.bg.sunken,
    borderRadius: theme.radius.s,
    overflow: "hidden",
  },
  bar: { backgroundColor: theme.colors.accent.cyan, borderRadius: theme.radius.s },
  value: { flexDirection: "row", justifyContent: "space-between", gap: theme.space[3] },
}));
