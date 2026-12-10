import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  container: {
    gap: theme.space[3],
  },
  title: {
    color: theme.colors.text.secondary,
  },
  short: {
    color: theme.colors.status.danger,
    textAlign: "center",
  },
  note: {
    color: theme.colors.text.secondary,
    textAlign: "center",
  },
}));
