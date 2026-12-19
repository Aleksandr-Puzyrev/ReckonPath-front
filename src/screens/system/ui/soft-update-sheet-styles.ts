import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[4],
  },
  badge: {
    width: theme.sizes.softUpdateBadge.size,
    height: theme.sizes.softUpdateBadge.size,
    alignItems: "center",
    justifyContent: "center",
  },
  heading: {
    flex: 1,
    gap: theme.space[1],
  },
  recommended: {
    color: theme.colors.text.secondary,
  },
  changes: {
    gap: theme.space[2],
  },
  actions: {
    flexDirection: "row",
    gap: theme.space[3],
  },
  later: {
    flex: 2,
  },
  update: {
    flex: 3,
  },
}));
