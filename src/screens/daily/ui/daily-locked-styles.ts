import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme, runtime) => ({
  screen: {
    alignItems: "center",
    justifyContent: "center",
    gap: theme.space[6],
    padding: theme.space[7],
    paddingTop: runtime.insets.top + theme.space[7],
    paddingBottom: runtime.insets.bottom + theme.space[7],
  },
  text: {
    textAlign: "center",
  },
}));
