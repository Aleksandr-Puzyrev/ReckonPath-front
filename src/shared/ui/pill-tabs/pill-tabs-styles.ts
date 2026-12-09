import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  group: {
    flexDirection: "row",
    gap: theme.space[2],
  },
  pill: {
    justifyContent: "center",
    minHeight: theme.sizes.button.s,
    paddingHorizontal: theme.space[4],
    borderRadius: theme.radius.full,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.bg.surface,
  },
  selected: {
    borderColor: theme.colors.accent.cyan,
    backgroundColor: theme.colors.versus.me,
  },
  label: {
    color: theme.colors.text.secondary,
  },
  selectedLabel: {
    color: theme.colors.text.primary,
  },
}));
