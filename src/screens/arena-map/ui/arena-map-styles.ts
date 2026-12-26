import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme, runtime) => ({
  screen: {
    flex: 1,
  },
  top: {
    paddingTop: runtime.insets.top,
    paddingHorizontal: theme.space[4],
  },
  content: {
    flexGrow: 1,
    gap: theme.space[3],
    paddingHorizontal: theme.space[5],
    paddingBottom: theme.space[7] + runtime.insets.bottom,
  },
  secondary: {
    color: theme.colors.text.secondary,
  },
  hintRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[3],
  },
  hint: {
    flex: 1,
  },
  formatChip: {
    paddingHorizontal: theme.space[3],
    paddingVertical: theme.space[1],
    borderRadius: theme.radius.s,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.bg.sunken,
  },
  formatText: {
    textTransform: "uppercase",
  },
  checkChip: {
    position: "absolute",
    top: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[2],
    paddingHorizontal: theme.space[4],
    paddingVertical: theme.space[2],
    borderRadius: theme.radius.full,
    borderWidth: 1,
    borderColor: theme.colors.accent.cyan,
    backgroundColor: theme.colors.bg.base,
  },
  checkDot: {
    width: theme.sizes.match.signalDot,
    height: theme.sizes.match.signalDot,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.accent.cyan,
  },
  link: {
    color: theme.colors.accent.cyan,
    paddingVertical: theme.space[2],
  },
  boardArea: {
    alignItems: "center",
    paddingLeft: theme.sizes.arena.coordinates,
  },
  tutorialScreen: { paddingTop: runtime.insets.top },
  tutorialHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[3],
    minHeight: theme.sizes.topBar.height,
  },
  tutorialSteps: {
    gap: theme.space[3],
    padding: theme.space[4],
    borderRadius: theme.radius.l,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.bg.surface,
  },
  step: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[3],
  },
  stepBox: {
    width: theme.sizes.editor.swatch,
    height: theme.sizes.editor.swatch,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: theme.radius.xs,
    variants: {
      isDone: {
        true: { backgroundColor: theme.colors.status.success },
        false: { backgroundColor: theme.colors.bg.sunken },
      },
    },
  },
  stepLabel: {
    flex: 1,
  },
  tutorialHint: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[3],
    padding: theme.space[3],
    borderRadius: theme.radius.m,
    backgroundColor: theme.colors.bg.surface,
  },
  tutorialTool: {
    width: "33.333%",
    padding: theme.space[1],
  },
  spacer: {
    flexGrow: 1,
  },
  palette: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -theme.space[1],
  },
  tileCell: {
    width: "33.333%",
    padding: theme.space[1],
  },
  footer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.space[2],
  },
  footerAction: {
    flexGrow: 1,
  },
  skeleton: {
    margin: theme.space[5],
    height: theme.sizes.arena.detailsMap * 2,
    borderRadius: theme.radius.xl,
    backgroundColor: theme.colors.bg.sunken,
  },
  failed: {
    flex: 1,
    gap: theme.space[3],
    alignItems: "center",
    justifyContent: "center",
    padding: theme.space[5],
    paddingBottom: runtime.insets.bottom + theme.space[7],
  },
}));
