import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  board: {
    boxShadow: theme.elevation[2],
  },
  drop: { position: "absolute", overflow: "hidden" },
  underlay: { position: "absolute", top: 0, bottom: 0, left: 0, right: 0 },
  canvas: {
    flex: 1,
  },
}));
