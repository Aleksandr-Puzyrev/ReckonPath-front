import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme, runtime) => ({
  content: {
    flexGrow: 1,
    alignSelf: "center",
    width: "100%",
    maxWidth: theme.sizes.contentMaxWidth,
    paddingTop: runtime.insets.top + theme.space[3],
    paddingHorizontal: theme.space[6],
    paddingBottom: runtime.insets.bottom + theme.space[7],
  },
}));
