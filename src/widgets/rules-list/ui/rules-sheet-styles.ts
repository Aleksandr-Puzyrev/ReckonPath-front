import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  hint: {
    color: theme.colors.text.secondary,
  },
  row: {
    minHeight: theme.sizes.levelRow.height,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[4],
    paddingHorizontal: theme.space[4],
    borderRadius: theme.radius.l,
    backgroundColor: theme.colors.bg.sunken,
  },
  icon: {
    width: theme.sizes.icon.xl,
    height: theme.sizes.icon.xl,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: theme.radius.s,
    backgroundColor: theme.colors.bg.surface,
  },
  texts: {
    flex: 1,
    gap: theme.space[1],
  },
}));
