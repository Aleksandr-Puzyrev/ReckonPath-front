import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  button: {
    minHeight: theme.sizes.button.m,
    borderRadius: theme.radius.l,
    paddingHorizontal: theme.space[5],
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    // Android clips the whole content when a variant change drops the width instead of zeroing it (Android обрезает всё содержимое, когда смена вида убирает толщину рамки, а не обнуляет её).
    borderWidth: 0,
    variants: {
      size: {
        l: { minHeight: theme.sizes.button.l },
        m: { minHeight: theme.sizes.button.m },
        s: { minHeight: theme.sizes.button.s, paddingHorizontal: theme.space[4] },
      },
      variant: {
        primary: { backgroundColor: theme.colors.accent.cyan },
        secondary: {
          backgroundColor: theme.colors.bg.surface,
          borderWidth: 1,
          borderColor: theme.colors.border.default,
        },
        ghost: { backgroundColor: "transparent" },
        danger: { backgroundColor: theme.colors.status.danger },
      },
      isDisabled: {
        true: { backgroundColor: theme.colors.bg.sunken, borderColor: theme.colors.bg.sunken },
        false: {},
      },
      isLabelDanger: {
        true: { borderColor: theme.colors.status.danger },
        false: {},
      },
    },
  },
  pressed: {
    transform: [{ scale: theme.motion.press.scale }],
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[3],
  },
  // Android can reuse a stale label measurement after a remount and cut the word, so a label without an icon takes the button width (Android может взять устаревший замер подписи после перемонтирования и обрезать слово, поэтому подпись без иконки занимает ширину кнопки).
  wide: {
    alignSelf: "stretch",
  },
  grow: {
    flexGrow: 1,
    flexShrink: 1,
  },
  label: {
    textAlign: "center",
    variants: {
      variant: {
        primary: { color: theme.colors.text.onAccent },
        secondary: { color: theme.colors.text.primary },
        ghost: { color: theme.colors.accent.cyan },
        danger: { color: theme.colors.text.onAccent },
      },
      isDisabled: {
        true: { color: theme.colors.text.disabled },
        false: {},
      },
      isLabelDanger: {
        true: { color: theme.colors.status.danger },
        false: {},
      },
    },
  },
  // The label stays laid out under the spinner so the button keeps its width (подпись остаётся в разметке под спиннером, чтобы кнопка сохранила ширину).
  hidden: {
    opacity: 0,
  },
  spinner: {
    position: "absolute",
  },
  caption: {
    textAlign: "center",
    color: theme.colors.text.secondary,
  },
}));
