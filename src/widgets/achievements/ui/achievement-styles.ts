import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  list: { gap: theme.space[3] },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: theme.space[3] },
  previewHeader: { flexDirection: "row", alignItems: "center", gap: theme.space[3] },
  previewTitle: { flex: 1, color: theme.colors.text.secondary },
  card: {
    width: "48%",
    gap: theme.space[2],
    padding: theme.space[4],
    backgroundColor: theme.colors.bg.surface,
    borderRadius: theme.radius.l,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
  },
  eligible: { borderColor: theme.colors.accent.cyan },
  reward: { marginTop: "auto" },
  skeleton: { minHeight: theme.sizes.button.l * 2, backgroundColor: theme.colors.bg.sunken },
}));
