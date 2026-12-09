import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme, runtime) => ({
  screen: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    gap: theme.space[4],
    paddingTop: runtime.insets.top + theme.space[5],
    paddingBottom: runtime.insets.bottom + theme.space[7],
    paddingHorizontal: theme.space[5],
  },
  centered: {
    textAlign: "center",
  },
  secondary: {
    color: theme.colors.text.secondary,
  },
  title: {
    textAlign: "center",
    textTransform: "uppercase",
    variants: {
      outcome: {
        win: { color: theme.colors.status.success },
        loss: { color: theme.colors.status.danger },
        draw: { color: theme.colors.status.warning },
      },
    },
  },
  spacer: {
    flex: 1,
  },
  annulled: {
    flex: 1,
    gap: theme.space[3],
    paddingTop: runtime.insets.top,
    paddingBottom: runtime.insets.bottom + theme.space[7],
    paddingHorizontal: theme.space[5],
  },
  annulledBody: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: theme.space[3],
  },
  annulledIcon: {
    width: theme.sizes.avatar.versus,
    height: theme.sizes.avatar.versus,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    borderColor: theme.colors.border.strong,
    backgroundColor: theme.colors.bg.surface,
  },
  card: {
    gap: theme.space[3],
    padding: theme.space[4],
    borderRadius: theme.radius.l,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.bg.surface,
  },
  trophyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[3],
  },
  trophyTexts: {
    flex: 1,
  },
  delta: {
    variants: {
      tone: {
        up: { color: theme.colors.status.success },
        down: { color: theme.colors.status.danger },
        flat: { color: theme.colors.text.primary },
      },
    },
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
  rewards: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.space[2],
  },
  reward: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[1],
    paddingVertical: theme.space[2],
    paddingHorizontal: theme.space[4],
    borderRadius: theme.radius.full,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.bg.surface,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[2],
  },
  action: {
    flex: 1,
  },
  menu: {
    gap: theme.space[4],
  },
  zoom: {
    alignItems: "center",
    paddingBottom: theme.space[5],
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    paddingTop: runtime.insets.top,
    paddingBottom: runtime.insets.bottom + theme.space[5],
    paddingHorizontal: theme.space[5],
    backgroundColor: theme.colors.bg.base,
  },
  momentBody: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: theme.space[4],
  },
  momentEmblem: {
    borderRadius: theme.radius.full,
    boxShadow: theme.glow.perfectWorld,
  },
}));
