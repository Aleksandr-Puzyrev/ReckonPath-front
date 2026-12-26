import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  plate: {
    flexDirection: "row",
    paddingVertical: theme.space[4],
    paddingHorizontal: theme.space[1],
    borderRadius: theme.radius.l,
    backgroundColor: theme.colors.bg.sunken,
  },
  stat: {
    flexGrow: 1,
    paddingHorizontal: theme.space[4],
    gap: theme.space[2],
  },
  divided: {
    borderLeftWidth: 1,
    borderLeftColor: theme.colors.border.default,
  },
  label: {
    color: theme.colors.text.secondary,
  },
  coins: {
    color: theme.colors.currency.coin,
  },
}));
