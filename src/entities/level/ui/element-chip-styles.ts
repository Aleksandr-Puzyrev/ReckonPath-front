import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[2],
    minHeight: theme.space[7],
    paddingHorizontal: theme.space[3],
    borderRadius: theme.radius.s,
    variants: {
      isOnHero: {
        true: { backgroundColor: theme.colors.onHero.chip },
        false: { backgroundColor: theme.colors.bg.sunken },
      },
    },
  },
  dot: {
    width: theme.sizes.home.elementDot,
    height: theme.sizes.home.elementDot,
  },
  label: {
    variants: {
      isOnHero: {
        true: { color: theme.colors.text.onAccent },
        false: { color: theme.colors.text.primary },
      },
    },
  },
}));
