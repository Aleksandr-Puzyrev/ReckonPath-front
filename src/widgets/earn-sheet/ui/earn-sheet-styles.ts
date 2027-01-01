import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.space[3],
  },
  heading: {
    flexShrink: 1,
  },
  title: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    columnGap: theme.space[2],
  },
  amount: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[2],
  },
  balances: {
    gap: theme.space[1],
  },
  balance: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[1],
    paddingVertical: theme.space[1],
    paddingHorizontal: theme.space[3],
    borderRadius: theme.radius.m,
    backgroundColor: theme.colors.bg.sunken,
  },
  secondary: {
    color: theme.colors.text.secondary,
  },
}));
