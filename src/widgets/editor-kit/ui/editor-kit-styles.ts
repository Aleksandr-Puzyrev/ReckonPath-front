import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[1],
  },
  name: {
    flex: 1,
    minHeight: theme.sizes.touchTarget,
    justifyContent: "center",
  },
  status: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[2],
    paddingVertical: theme.space[2],
    paddingHorizontal: theme.space[3],
    borderRadius: theme.radius.m,
    variants: {
      isValid: {
        true: { backgroundColor: theme.colors.statusTint.success },
        false: { backgroundColor: theme.colors.statusTint.danger },
      },
    },
  },
  statusText: {
    flex: 1,
    variants: {
      isValid: {
        true: { color: theme.colors.status.success },
        false: { color: theme.colors.status.danger },
      },
    },
  },
  tile: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[2],
    minHeight: theme.sizes.button.l,
    paddingHorizontal: theme.space[2],
    borderRadius: theme.radius.m,
    borderWidth: 1,
    variants: {
      isSelected: {
        true: { borderColor: theme.colors.accent.cyan, backgroundColor: theme.colors.versus.me },
        false: {
          borderColor: theme.colors.border.default,
          backgroundColor: theme.colors.bg.surface,
        },
      },
    },
  },
  tileTexts: {
    flex: 1,
    minWidth: 0,
  },
  tileLabel: {
    textTransform: "uppercase",
  },
  swatch: {
    width: theme.sizes.editor.swatch,
    height: theme.sizes.editor.swatch,
  },
  counter: {
    variants: {
      isFull: {
        true: { color: theme.colors.status.warning },
        false: { color: theme.colors.text.secondary },
      },
    },
  },
}));
