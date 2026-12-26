import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.space[3],
  },
  close: {
    flexGrow: 2,
  },
  main: {
    flexGrow: 3,
  },
}));
