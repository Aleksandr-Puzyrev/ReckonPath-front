import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme, runtime) => ({
  screen: {
    paddingTop: runtime.insets.top,
  },
  top: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[3],
    minHeight: theme.sizes.topBar.height,
    paddingHorizontal: theme.space[4],
  },
  title: {
    flex: 1,
    textAlign: "center",
  },
  side: {
    width: theme.sizes.touchTarget,
  },
  content: {
    gap: theme.space[4],
    paddingHorizontal: theme.space[4],
    paddingBottom: runtime.insets.bottom + theme.space[7],
  },
  group: {
    gap: theme.space[2],
  },
  groupTitle: {
    marginHorizontal: theme.space[1],
    color: theme.colors.text.secondary,
  },
  card: {
    overflow: "hidden",
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.bg.surface,
  },
  historyCard: { gap: theme.space[2], padding: theme.space[4] },
  volumeValue: {
    textAlign: "right",
    fontVariant: ["tabular-nums"],
    color: theme.colors.text.secondary,
  },
  notificationNotice: {
    gap: theme.space[2],
    padding: theme.space[3],
    borderRadius: theme.radius.m,
    borderWidth: 1,
    borderColor: theme.colors.status.warning,
    backgroundColor: theme.colors.statusTint.warning,
  },
  value: {
    color: theme.colors.text.secondary,
  },
  success: {
    color: theme.colors.status.success,
  },
  valueRow: {
    flexShrink: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[1],
  },
  // The ID shares the row with its label instead of squeezing it to zero width (ID делит строку с подписью, а не сжимает её до нулевой ширины).
  idRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: theme.space[1],
  },
  idText: {
    flexShrink: 1,
    color: theme.colors.accent.cyan,
    // Android shortens text without its tracking and cuts the last glyph (Android сокращает текст без учёта трекинга и срезает последний знак).
    letterSpacing: 0,
  },
  footer: {
    alignItems: "center",
    gap: theme.space[1],
    paddingTop: theme.space[2],
  },
  summary: {
    backgroundColor: theme.colors.bg.surface,
    borderColor: theme.colors.border.default,
    borderWidth: 1,
    borderRadius: theme.radius.xl,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[3],
    paddingVertical: theme.space[3],
    paddingHorizontal: theme.space[4],
  },
  summaryDivider: {
    borderTopColor: theme.colors.border.default,
    borderTopWidth: 1,
  },
  summaryDot: {
    width: theme.space[2],
    height: theme.space[2],
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.status.danger,
  },
  summaryLabel: {
    flex: 1,
  },
  summaryValue: {
    textAlign: "right",
    flexShrink: 1,
  },
  scheduled: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: theme.space[4],
    paddingHorizontal: theme.space[7],
    paddingBottom: runtime.insets.bottom + theme.space[7],
  },
  center: {
    textAlign: "center",
  },
}));
