import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  heading: {
    gap: theme.space[1],
  },
  secondary: {
    color: theme.colors.text.secondary,
  },
  links: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  single: {
    alignItems: "center",
  },
}));
