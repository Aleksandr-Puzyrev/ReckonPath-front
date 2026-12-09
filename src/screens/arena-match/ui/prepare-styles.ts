import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  prepare: {
    flexGrow: 1,
    gap: theme.space[4],
    paddingTop: theme.space[3],
  },
  top: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[3],
  },
  title: {
    flex: 1,
  },
  secondary: {
    color: theme.colors.text.secondary,
  },
  centered: {
    textAlign: "center",
  },
  mapCard: {
    alignItems: "center",
    gap: theme.space[3],
    padding: theme.space[4],
    borderRadius: theme.radius.l,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.bg.surface,
  },
  mapLabel: {
    textTransform: "uppercase",
    color: theme.colors.text.secondary,
  },
  sources: {
    flexDirection: "row",
    gap: theme.space[3],
  },
  tile: {
    flex: 1,
    alignItems: "center",
    gap: theme.space[2],
    padding: theme.space[3],
    borderRadius: theme.radius.l,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.bg.surface,
    variants: {
      isDisabled: {
        true: { backgroundColor: theme.colors.bg.sunken, borderColor: theme.colors.bg.sunken },
        false: {},
      },
    },
  },
  pressed: {
    transform: [{ scale: theme.motion.press.scale }],
  },
  tileVisual: {
    width: theme.sizes.arena.switchMap,
    height: theme.sizes.arena.switchMap,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: theme.radius.m,
    backgroundColor: theme.colors.bg.sunken,
  },
  spacer: {
    flex: 1,
  },
  actions: {
    gap: theme.space[2],
  },
}));
