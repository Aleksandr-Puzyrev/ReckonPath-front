import { Platform } from "react-native";
import { StyleSheet } from "react-native-unistyles";

const codeFont = Platform.select({ ios: "Menlo", default: "monospace" });

export const styles = StyleSheet.create((theme, runtime) => ({
  screen: {
    flex: 1,
  },
  top: {
    paddingTop: runtime.insets.top,
    paddingHorizontal: theme.space[4],
  },
  scroll: { flex: 1 },
  content: {
    gap: theme.space[3],
    paddingHorizontal: theme.space[5],
    paddingBottom: theme.space[4],
  },
  hintRow: { flexDirection: "row", alignItems: "center", gap: theme.space[3] },
  hint: { flex: 1 },
  format: {
    overflow: "hidden",
    paddingHorizontal: theme.space[3],
    paddingVertical: theme.space[1],
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.bg.sunken,
  },
  secondary: {
    color: theme.colors.text.secondary,
  },
  warning: {
    color: theme.colors.status.warning,
  },
  params: {
    gap: theme.space[3],
    padding: theme.space[4],
    borderRadius: theme.radius.l,
    backgroundColor: theme.colors.bg.surface,
  },
  boardArea: {
    alignItems: "center",
    paddingLeft: theme.sizes.arena.coordinates,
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
  sheet: {
    gap: theme.space[3],
    padding: theme.space[5],
  },
  code: {
    fontFamily: codeFont,
    padding: theme.space[3],
    borderRadius: theme.radius.m,
    backgroundColor: theme.colors.bg.sunken,
  },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.space[2],
  },
  action: {
    flexGrow: 1,
  },
  footer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.space[2],
    paddingHorizontal: theme.space[5],
    paddingTop: theme.space[2],
    paddingBottom: runtime.insets.bottom + theme.space[7],
    backgroundColor: theme.colors.bg.glass,
  },
  failed: {
    flex: 1,
    gap: theme.space[3],
    alignItems: "center",
    justifyContent: "center",
    padding: theme.space[5],
  },
}));
