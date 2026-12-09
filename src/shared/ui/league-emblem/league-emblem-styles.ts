import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  emblem: {
    alignItems: "center",
    justifyContent: "center",
  },
  shape: {
    position: "absolute",
  },
  numeral: {
    fontFamily: theme.typography["display.m"].style.fontFamily,
  },
}));
