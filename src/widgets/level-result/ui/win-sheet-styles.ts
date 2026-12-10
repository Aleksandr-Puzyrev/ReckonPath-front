import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.space[4],
  },
  heading: {
    flexShrink: 1,
    gap: theme.space[1],
  },
  eyebrow: {
    color: theme.colors.status.success,
  },
  record: {
    alignSelf: "flex-start",
    paddingVertical: theme.space[2],
    paddingHorizontal: theme.space[4],
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.statusTint.warning,
  },
  recordText: {
    color: theme.colors.status.warning,
  },
  secondary: {
    color: theme.colors.text.secondary,
  },
  actions: {
    flexDirection: "row",
    gap: theme.space[3],
  },
  again: {
    flex: 1,
  },
  next: {
    flex: 2,
  },
  link: {
    alignItems: "center",
  },
  rewards: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.space[3],
  },
  reward: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[1],
    paddingVertical: theme.space[2],
    paddingHorizontal: theme.space[3],
    borderRadius: theme.radius.m,
    backgroundColor: theme.colors.bg.sunken,
  },
}));
