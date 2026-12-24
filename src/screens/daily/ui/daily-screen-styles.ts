import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme, runtime) => ({
  activity: {
    backgroundColor: theme.colors.bg.surface,
    borderRadius: theme.radius.l,
    padding: theme.space[4],
    gap: theme.space[3],
  },
  milestone: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: theme.space[2],
    flexWrap: "wrap",
  },
  screen: {
    flex: 1,
  },
  topBar: {
    paddingTop: runtime.insets.top,
    paddingHorizontal: theme.space[5],
    minHeight: theme.sizes.topBar.height + runtime.insets.top,
    justifyContent: "center",
  },
  content: {
    gap: theme.space[4],
    paddingHorizontal: theme.space[5],
    paddingBottom: runtime.insets.bottom + theme.space[9],
  },
}));
