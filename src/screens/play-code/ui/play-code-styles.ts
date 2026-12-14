import { StyleSheet } from "react-native-unistyles";

// 14% opacity on the theme's pink accent, design 27.6.
const CHALLENGE_ALPHA = "24";

export const styles = StyleSheet.create((theme, runtime) => ({
  screen: {
    paddingTop: runtime.insets.top + theme.space[3],
  },
  top: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[3],
    paddingHorizontal: theme.space[4],
  },
  title: {
    flex: 1,
  },
  content: {
    gap: theme.space[4],
    paddingHorizontal: theme.space[4],
    paddingTop: theme.space[4],
    paddingBottom: runtime.insets.bottom + theme.space[7],
  },
  preview: {
    gap: theme.space[3],
    padding: theme.space[4],
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.bg.surface,
  },
  previewHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[3],
  },
  previewTexts: {
    flex: 1,
    gap: theme.space[1],
  },
  eyebrow: {
    color: theme.colors.accent.cyan,
  },
  secondary: {
    color: theme.colors.text.secondary,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.space[2],
  },
  challenge: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: theme.space[2],
    paddingVertical: theme.space[2],
    paddingHorizontal: theme.space[3],
    borderRadius: theme.radius.m,
    backgroundColor: `${theme.colors.accent.pink}${CHALLENGE_ALPHA}`,
  },
  challengeLabel: { flexShrink: 1 },
}));
