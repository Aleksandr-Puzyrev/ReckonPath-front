import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme, runtime) => ({
  screen: { paddingTop: runtime.insets.top },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[3],
    minHeight: theme.sizes.topBar.height,
    paddingHorizontal: theme.space[5],
  },
  title: { flex: 1, textAlign: "center" },
  side: { width: theme.sizes.touchTarget },
  section: {
    gap: theme.space[3],
    backgroundColor: theme.colors.bg.surface,
    borderRadius: theme.radius.l,
    padding: theme.space[4],
  },
  balance: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    backgroundColor: theme.colors.bg.sunken,
    padding: theme.space[4],
    borderRadius: theme.radius.l,
  },
  amount: { flexDirection: "row", alignItems: "center", gap: theme.space[2] },
  caption: { color: theme.colors.text.secondary },
  content: {
    gap: theme.space[4],
    paddingHorizontal: theme.space[5],
    paddingTop: theme.space[4],
    paddingBottom: runtime.insets.bottom + theme.space[7],
  },
}));
