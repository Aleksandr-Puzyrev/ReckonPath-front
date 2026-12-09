import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[4],
    minHeight: theme.sizes.touchTarget,
    paddingHorizontal: theme.space[4],
    paddingVertical: theme.space[2],
    borderRadius: theme.radius.l,
    borderWidth: 1,
    borderColor: "transparent",
    variants: {
      isCard: {
        true: {
          borderColor: theme.colors.border.default,
          backgroundColor: theme.colors.bg.surface,
        },
        false: {},
      },
      isMine: {
        true: { borderColor: theme.colors.accent.cyan, backgroundColor: theme.colors.versus.me },
        false: {},
      },
    },
  },
  pressed: {
    backgroundColor: theme.colors.bg.sunken,
  },
  pinnedRank: {
    minWidth: theme.sizes.avatar.list,
    color: theme.colors.accent.cyan,
  },
  name: {
    flex: 1,
  },
  time: {
    color: theme.colors.text.secondary,
    fontVariant: ["tabular-nums"],
  },
  value: {
    fontVariant: ["tabular-nums"],
  },
}));
