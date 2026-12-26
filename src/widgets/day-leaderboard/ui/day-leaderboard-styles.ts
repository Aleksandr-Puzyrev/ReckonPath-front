import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme, runtime) => ({
  card: {
    padding: theme.space[5],
    gap: theme.space[3],
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.bg.surface,
    boxShadow: theme.elevation[1],
  },
  head: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: theme.space[4],
  },
  title: {
    flexShrink: 1,
  },
  // The tabs share the width equally and would break a word, so they ask for room for the longest label (вкладки делят ширину поровну и порвали бы слово, поэтому просят место под самую длинную подпись).
  scope: {
    flexGrow: 1,
    flexBasis: theme.sizes.daily.scopeMinWidth * runtime.fontScale,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.space[4],
    padding: theme.space[4],
    borderRadius: theme.radius.m,
    backgroundColor: theme.colors.bg.sunken,
  },
  empty: {
    alignItems: "center",
    gap: theme.space[4],
    paddingVertical: theme.space[5],
  },
  emptyTitle: {
    textAlign: "center",
  },
  secondary: {
    flexShrink: 1,
    color: theme.colors.text.secondary,
  },
}));
