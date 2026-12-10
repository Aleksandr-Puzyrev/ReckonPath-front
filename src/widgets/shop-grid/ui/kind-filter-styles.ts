import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  row: {
    gap: theme.space[2],
    paddingVertical: theme.space[1],
  },
  chip: {
    minHeight: theme.sizes.button.s,
    paddingHorizontal: theme.space[4],
    justifyContent: "center",
    borderRadius: theme.radius.full,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.bg.sunken,
  },
  selected: {
    borderColor: theme.colors.accent.cyan,
    backgroundColor: theme.colors.bg.surface,
  },
  label: {
    color: theme.colors.text.secondary,
  },
  selectedLabel: {
    color: theme.colors.accent.cyan,
  },
}));
