import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme, runtime) => ({
  screen: {
    flex: 1,
  },
  view: {
    flex: 1,
    paddingTop: runtime.insets.top,
    paddingBottom: runtime.insets.bottom + theme.space[5],
    paddingHorizontal: theme.space[4],
  },
  top: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[3],
    minHeight: theme.sizes.topBar.height,
  },
  header: {
    flex: 1,
    textAlign: "center",
  },
  side: {
    width: theme.sizes.touchTarget,
  },
  // The scroll reaches the screen edges: it would cut off the card shadow (прокрутка доходит до краёв экрана, иначе она обрежет тень карточки).
  scroll: {
    flex: 1,
    marginHorizontal: -theme.space[4],
  },
  body: {
    alignItems: "center",
    gap: theme.space[5],
    paddingVertical: theme.space[4],
    paddingHorizontal: theme.space[4],
  },
  texts: {
    alignSelf: "stretch",
    gap: theme.space[1],
  },
  secondary: {
    color: theme.colors.text.secondary,
  },
  centered: {
    textAlign: "center",
  },
  actions: {
    gap: theme.space[2],
  },
  radar: {
    width: theme.sizes.radar.size,
    height: theme.sizes.radar.size,
    alignItems: "center",
    justifyContent: "center",
  },
  radarCanvas: {
    ...StyleSheet.absoluteFillObject,
  },
  mapCard: {
    alignSelf: "stretch",
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[3],
    padding: theme.space[3],
    borderRadius: theme.radius.l,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.bg.surface,
  },
  mapTexts: {
    flex: 1,
    gap: theme.space[1],
  },
}));
