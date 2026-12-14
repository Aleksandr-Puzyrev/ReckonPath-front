import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  area: {
    height: theme.sizes.touchTarget,
    marginHorizontal: theme.sizes.settings.sliderThumb / 2,
    justifyContent: "center",
  },
  track: {
    height: theme.sizes.settings.sliderTrack,
    borderRadius: theme.radius.full,
    overflow: "hidden",
    backgroundColor: theme.colors.bg.sunken,
  },
  fill: {
    height: "100%",
    overflow: "hidden",
  },
  gradient: {
    height: "100%",
  },
  thumb: {
    position: "absolute",
    width: theme.sizes.settings.sliderThumb,
    height: theme.sizes.settings.sliderThumb,
    marginLeft: -theme.sizes.settings.sliderThumb / 2,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.text.onAccent,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    boxShadow: theme.elevation[1],
  },
}));
