import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  tile: {
    borderWidth: theme.sizes.avatar.tileBorder,
    variants: {
      side: {
        me: { borderColor: theme.colors.player.me, boxShadow: theme.glow.playerMe },
        opponent: {
          borderColor: theme.colors.player.opponent,
          boxShadow: theme.glow.playerOpponent,
        },
      },
    },
  },
}));
