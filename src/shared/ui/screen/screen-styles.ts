import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.bg.base,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
}));
