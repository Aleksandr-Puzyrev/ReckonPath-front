import { StyleSheet } from "react-native-unistyles";

// Three statistics tiles a row, as design 23.1 (три плитки статистики в ряд, как в дизайне 23.1).
const THREE_IN_ROW_BASIS = "30%";

export const styles = StyleSheet.create((theme, runtime) => ({
  screen: {
    flex: 1,
  },
  top: {
    paddingTop: runtime.insets.top,
    paddingHorizontal: theme.space[5],
  },
  content: {
    gap: theme.space[5],
    paddingHorizontal: theme.space[5],
    paddingTop: theme.space[4],
    paddingBottom:
      theme.sizes.tabBar.height + theme.sizes.tabBar.inset + runtime.insets.bottom + theme.space[7],
  },
  stats: { gap: theme.space[2] },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: theme.space[2] },
  stat: {
    flexGrow: 1,
    flexBasis: THREE_IN_ROW_BASIS,
    gap: theme.space[1],
    padding: theme.space[4],
    borderRadius: theme.radius.l,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.bg.surface,
  },
  section: {
    color: theme.colors.text.secondary,
  },
}));
