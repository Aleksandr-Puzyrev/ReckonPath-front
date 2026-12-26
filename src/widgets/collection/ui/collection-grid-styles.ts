import { StyleSheet } from "react-native-unistyles";

// Four tiles a row, as design 23.1: the basis leaves room for the gaps; the cap keeps a short last row from stretching (четыре плитки в ряд, как в дизайне 23.1: база оставляет место отступам, предел не даёт растянуться неполному ряду).
const FOUR_IN_ROW_BASIS = "22%";
const FOUR_IN_ROW_MAX = "24%";
// «ОТКРЫТИЕ» fits a quarter of the row only from this width at the normal text size (слово «ОТКРЫТИЕ» помещается в четверть ряда только с этой ширины при обычном тексте).
const FOUR_IN_ROW_MIN_WIDTH = 390;
const THREE_IN_ROW_BASIS = "30%";
const THREE_IN_ROW_MAX = "32%";

export const styles = StyleSheet.create((theme, runtime) => {
  const isFourInRow = runtime.screen.width >= FOUR_IN_ROW_MIN_WIDTH * runtime.fontScale;

  return {
    grid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.space[3],
    },
    tile: {
      flexBasis: isFourInRow ? FOUR_IN_ROW_BASIS : THREE_IN_ROW_BASIS,
      flexGrow: 1,
      maxWidth: isFourInRow ? FOUR_IN_ROW_MAX : THREE_IN_ROW_MAX,
      gap: theme.space[2],
      alignItems: "center",
      paddingVertical: theme.space[4],
      paddingHorizontal: theme.space[2],
      borderRadius: theme.radius.l,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
      backgroundColor: theme.colors.bg.surface,
    },
    pressed: {
      transform: [{ scale: theme.motion.press.scale }],
    },
    swatch: {
      width: theme.sizes.collection.swatch,
      height: theme.sizes.collection.swatch,
    },
    label: {
      textAlign: "center",
      textTransform: "uppercase",
      color: theme.colors.text.secondary,
    },
  };
});
