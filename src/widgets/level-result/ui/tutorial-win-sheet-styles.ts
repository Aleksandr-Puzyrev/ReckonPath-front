import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  center: {
    textAlign: "center",
  },
  stars: {
    flexDirection: "row",
    justifyContent: "center",
    gap: theme.space[3],
  },
  moves: {
    color: theme.colors.text.secondary,
    textAlign: "center",
  },
}));
