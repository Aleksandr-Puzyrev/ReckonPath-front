import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme, runtime) => ({
  screen: {
    flex: 1,
    paddingTop: runtime.insets.top,
    paddingBottom: runtime.insets.bottom + theme.space[3],
    paddingHorizontal: theme.space[4],
    gap: theme.space[3],
  },
  flex: {
    flex: 1,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[3],
    padding: theme.space[3],
    borderRadius: theme.radius.l,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.bg.surface,
  },
  bar: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[3],
  },
  signals: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[2],
  },
  signalDot: {
    width: theme.sizes.match.signalDot,
    height: theme.sizes.match.signalDot,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.bg.sunken,
  },
  signalFound: {
    backgroundColor: theme.colors.player.opponent,
  },
  myMap: {
    alignItems: "center",
    gap: theme.space[1],
    padding: theme.space[2],
    borderRadius: theme.radius.m,
    borderWidth: 1,
    borderColor: "transparent",
  },
  myMapActive: {
    borderColor: theme.colors.player.opponent,
    backgroundColor: theme.colors.versus.opponent,
  },
  myMapLabel: {
    textTransform: "uppercase",
    color: theme.colors.text.secondary,
  },
  bombs: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[1],
    paddingHorizontal: theme.space[3],
    paddingVertical: theme.space[2],
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.bg.sunken,
  },
  avatar: {
    width: theme.sizes.avatar.match - theme.sizes.timerRing.stroke * 2,
    height: theme.sizes.avatar.match - theme.sizes.timerRing.stroke * 2,
    borderRadius: theme.radius.full,
    overflow: "hidden",
  },
  barTexts: {
    flex: 1,
    minWidth: 0,
    gap: theme.space[1],
  },
  emoteBubble: {
    position: "absolute",
    zIndex: 1,
    top: -theme.space[3],
    start: theme.sizes.avatar.match,
    paddingHorizontal: theme.space[3],
    paddingVertical: theme.space[1],
    borderRadius: theme.radius.m,
    borderWidth: 1,
    backgroundColor: theme.colors.bg.surface,
    borderColor: theme.colors.player.me,
    boxShadow: theme.elevation[2],
  },
  rivalEmoteBubble: { borderColor: theme.colors.player.opponent },
  secondary: {
    color: theme.colors.text.secondary,
  },
  banner: {
    alignSelf: "center",
    paddingHorizontal: theme.space[5],
    paddingVertical: theme.space[2],
    borderRadius: theme.radius.full,
    borderWidth: 1,
    variants: {
      isMine: {
        true: { borderColor: theme.colors.player.me, backgroundColor: theme.colors.versus.me },
        false: {
          borderColor: theme.colors.versus.opponent,
          backgroundColor: theme.colors.versus.opponent,
        },
      },
    },
  },
  bannerText: {
    textTransform: "uppercase",
    color: theme.colors.text.primary,
  },
  boardArea: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  loadError: {
    flex: 1,
    justifyContent: "center",
    gap: theme.space[4],
  },
  turnLine: {
    textAlign: "center",
    color: theme.colors.text.secondary,
  },
  controls: {
    flexDirection: "row",
    gap: theme.space[2],
  },
  emotePicker: {
    position: "absolute",
    zIndex: 2,
    bottom: runtime.insets.bottom + theme.space[3] + theme.sizes.button.m + theme.space[2],
    start: theme.space[4],
    end: theme.space[4],
    gap: theme.space[2],
    padding: theme.space[3],
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.bg.surface,
    boxShadow: theme.elevation[2],
  },
  muteRow: {
    minHeight: theme.sizes.touchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[3],
  },
  control: {
    flex: 1,
  },
  menu: {
    gap: theme.space[3],
    padding: theme.space[5],
  },
  centered: {
    textAlign: "center",
  },
}));
