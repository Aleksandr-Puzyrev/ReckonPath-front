import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme, runtime) => ({
  area: {
    flexGrow: 1,
    paddingTop: runtime.insets.top + theme.space[4],
    paddingBottom: runtime.insets.bottom + theme.space[9],
  },
}));
