import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  emblem: {
    width: theme.sizes.arena.emblem,
    height: theme.sizes.arena.emblemHeight,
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
