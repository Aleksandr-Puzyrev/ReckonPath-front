import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  avatar: { flex: 1, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  letter: { color: theme.colors.text.onAccent },
  masked: { flex: 1 },
  texture: { position: "absolute", inset: 0 },
}));
