import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  card: {
    flex: 1,
    minWidth: 0,
    justifyContent: "space-between",
    paddingHorizontal: theme.space[4],
    paddingVertical: theme.space[3],
    borderRadius: theme.radius.l,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.bg.surface,
    boxShadow: theme.elevation[1],
    gap: theme.space[2],
  },
  pressed: {
    transform: [{ scale: theme.motion.press.scale }],
  },
  label: {
    color: theme.colors.text.secondary,
  },
  value: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[2],
  },
  valueText: {
    flexShrink: 1,
  },
}));
