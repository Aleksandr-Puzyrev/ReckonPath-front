import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  root: {
    flexGrow: 1,
    alignSelf: "center",
    width: "100%",
    maxWidth: theme.sizes.contentMaxWidth,
    alignItems: "center",
    justifyContent: "center",
    gap: theme.space[4],
    paddingHorizontal: theme.space[7],
  },
  center: {
    textAlign: "center",
  },
  details: {
    alignItems: "center",
    gap: theme.space[1],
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
