import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  error: {
    alignItems: "center",
    gap: theme.space[3],
    padding: theme.space[6],
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.bg.surface,
  },
  icon: {
    width: theme.sizes.touchTarget,
    height: theme.sizes.touchTarget,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.statusTint.danger,
  },
  title: { textAlign: "center" },
  message: {
    textAlign: "center",
    color: theme.colors.text.secondary,
  },
}));
