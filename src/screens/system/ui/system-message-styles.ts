import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme, runtime) => ({
  area: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: theme.space[7],
    paddingTop: runtime.insets.top + theme.space[4],
    paddingBottom: runtime.insets.bottom + theme.space[9],
  },
  content: {
    alignSelf: "center",
    alignItems: "center",
    width: "100%",
    maxWidth: theme.sizes.contentMaxWidth,
    gap: theme.space[4],
  },
  title: {
    textAlign: "center",
  },
  body: {
    textAlign: "center",
    color: theme.colors.text.secondary,
  },
  actions: {
    alignSelf: "stretch",
    gap: theme.space[3],
    marginTop: theme.space[3],
  },
}));
