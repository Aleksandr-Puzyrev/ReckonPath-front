import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[3],
    minHeight: theme.sizes.topBar.height,
  },
  emblem: {
    width: theme.sizes.topBar.emblem,
    height: theme.sizes.topBar.emblem,
    borderRadius: theme.radius.s,
  },
  brandSlot: {
    flex: 1,
    overflow: "hidden",
  },
  // Wider than any brand, so the text reports its natural width even in a narrow slot (шире любого названия, поэтому текст сообщает свою естественную ширину даже в узком месте).
  brandRuler: {
    width: theme.sizes.topBar.brandRuler,
  },
  brand: {
    alignSelf: "flex-start",
  },
  accent: {
    color: theme.colors.accent.cyan,
  },
  tagline: {
    color: theme.colors.text.secondary,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[2],
    height: theme.sizes.chip.height,
    minWidth: theme.sizes.touchTarget,
    paddingHorizontal: theme.space[3],
    borderRadius: theme.radius.m,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.bg.surface,
  },
  pressed: {
    transform: [{ scale: theme.motion.press.scale }],
  },
}));
