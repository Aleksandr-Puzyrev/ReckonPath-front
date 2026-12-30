import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme, runtime) => ({
  screen: {
    flex: 1,
  },
  secondary: {
    color: theme.colors.text.secondary,
  },
  versus: {
    flex: 1,
    paddingBottom: runtime.insets.bottom + theme.space[5],
  },
  // Halves grow from their content, so the VS circle moves away from a long text (половины растут от содержимого, поэтому круг VS отодвигается от длинного текста).
  half: {
    flexGrow: 1,
    flexShrink: 1,
    alignItems: "center",
    gap: theme.space[2],
    paddingHorizontal: theme.space[5],
    variants: {
      side: {
        opponent: {
          justifyContent: "flex-start",
          paddingTop: runtime.insets.top + theme.space[7],
          paddingBottom: theme.space[7],
        },
        me: {
          justifyContent: "flex-end",
          flexDirection: "column-reverse",
          paddingTop: theme.space[8],
        },
      },
    },
  },
  name: {
    textAlign: "center",
  },
  line: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[2],
  },
  lineText: {
    flexShrink: 1,
  },
  botBlock: {
    alignItems: "center",
    gap: theme.space[1],
  },
  botChip: {
    paddingHorizontal: theme.space[3],
    paddingVertical: theme.space[1],
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.bg.surface,
  },
  botLabel: {
    textTransform: "uppercase",
    color: theme.colors.text.secondary,
  },
  vs: {
    alignSelf: "center",
    width: theme.sizes.avatar.versus,
    height: theme.sizes.avatar.versus,
    borderRadius: theme.radius.full,
    borderWidth: 1,
    borderColor: theme.colors.border.strong,
    backgroundColor: theme.colors.bg.base,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: -theme.space[6],
    zIndex: 1,
  },
  coin: {
    alignSelf: "center",
    paddingHorizontal: theme.space[7],
    paddingVertical: theme.space[3],
    borderRadius: theme.radius.full,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.bg.base,
  },
}));
