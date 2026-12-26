import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  sheet: {
    gap: theme.space[4],
  },
  badge: {
    alignSelf: "center",
    width: theme.sizes.avatar.profile,
    height: theme.sizes.avatar.profile,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: theme.radius.xl,
    backgroundColor: theme.colors.statusTint.danger,
  },
  heading: {
    gap: theme.space[2],
  },
  center: {
    textAlign: "center",
  },
  secondary: {
    color: theme.colors.text.secondary,
  },
  error: {
    color: theme.colors.status.danger,
  },
}));
