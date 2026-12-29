import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  links: {
    flexDirection: "row",
    gap: theme.space[3],
  },
  link: {
    flex: 1,
    minHeight: theme.sizes.button.l,
    gap: theme.space[3],
    paddingVertical: theme.space[4],
    paddingHorizontal: theme.space[5],
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.bg.surface,
    boxShadow: theme.elevation[1],
  },
  pressed: {
    backgroundColor: theme.colors.bg.sunken,
  },
  secondary: {
    color: theme.colors.text.secondary,
  },
  onAccent: {
    color: theme.colors.text.onAccent,
  },
  trophies: {
    color: theme.colors.currency.trophy,
    fontVariant: ["tabular-nums"],
  },
  timer: {
    alignSelf: "flex-start",
    overflow: "hidden",
    paddingHorizontal: theme.space[3],
    paddingVertical: theme.space[2],
    borderRadius: theme.radius.xs,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[3],
  },
  league: {
    flexShrink: 1,
  },
  emblem: {
    width: theme.sizes.home.emblem,
    height: theme.sizes.home.emblem,
    borderRadius: theme.radius.full,
  },
  today: {
    gap: theme.space[2],
  },
  todayHead: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
  },
  stats: {
    flexDirection: "row",
    gap: theme.space[2],
  },
  stat: {
    flex: 1,
    gap: theme.space[1],
    padding: theme.space[4],
    borderRadius: theme.radius.l,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.bg.surface,
  },
}));
