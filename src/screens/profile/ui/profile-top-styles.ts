import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: theme.sizes.topBar.height,
  },
  brand: {
    fontFamily: theme.typography["display.m"].style.fontFamily,
  },
  accent: {
    color: theme.colors.accent.cyan,
  },
}));
