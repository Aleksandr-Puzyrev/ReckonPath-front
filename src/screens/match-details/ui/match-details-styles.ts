import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme, runtime) => ({
  screen: {
    flex: 1,
  },
  top: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[3],
    minHeight: theme.sizes.topBar.height,
    marginTop: runtime.insets.top,
    paddingHorizontal: theme.space[4],
  },
  flex: {
    flex: 1,
  },
  side: {
    width: theme.sizes.touchTarget,
  },
  title: {
    flex: 1,
    textAlign: "center",
  },
  titleLink: {
    flex: 1,
    alignItems: "center",
  },
  summary: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[3],
    padding: theme.space[4],
    borderRadius: theme.radius.l,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.bg.surface,
  },
  summaryTexts: {
    flex: 1,
    gap: theme.space[1],
  },
  outcome: {
    textTransform: "uppercase",
    variants: {
      outcome: {
        win: { color: theme.colors.status.success },
        loss: { color: theme.colors.status.danger },
        draw: { color: theme.colors.status.warning },
      },
    },
  },
  content: {
    gap: theme.space[3],
    paddingHorizontal: theme.space[5],
    paddingBottom: theme.space[7] + runtime.insets.bottom,
  },
  secondary: {
    color: theme.colors.text.secondary,
  },
  maps: {
    flexDirection: "row",
    justifyContent: "center",
    gap: theme.space[3],
  },
  map: {
    alignItems: "center",
    gap: theme.space[2],
    padding: theme.space[3],
    borderRadius: theme.radius.l,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.bg.surface,
  },
  mapCaption: {
    textAlign: "center",
    color: theme.colors.text.secondary,
  },
  replay: {
    padding: theme.space[4],
    backgroundColor: theme.colors.bg.surface,
    borderRadius: theme.radius.xl,
    borderColor: theme.colors.border.default,
    borderWidth: 1,
  },
  replayHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  replayControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[2],
  },
  step: {
    color: theme.colors.text.secondary,
    fontVariant: ["tabular-nums"],
  },
  log: { gap: theme.space[2] },
  logRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[3],
    padding: theme.space[3],
    minHeight: theme.sizes.touchTarget,
    borderRadius: theme.radius.m,
    backgroundColor: theme.colors.bg.surface,
  },
  currentMove: {
    backgroundColor: theme.colors.bg.sunken,
  },
  moveDot: {
    width: theme.space[2],
    height: theme.space[2],
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.player.me,
  },
  rivalDot: { backgroundColor: theme.colors.player.opponent },
  message: {
    textAlign: "center",
    color: theme.colors.text.secondary,
  },
  error: {
    gap: theme.space[3],
    alignItems: "center",
  },
  skeleton: {
    height: theme.sizes.arena.detailsMap,
    borderRadius: theme.radius.xl,
    backgroundColor: theme.colors.bg.sunken,
  },
}));
