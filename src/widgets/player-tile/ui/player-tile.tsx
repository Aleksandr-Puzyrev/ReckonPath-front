import { View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { ProfilePortrait, profileTexturesOf } from "@entities/item";
import type { PlayerView } from "@entities/match";

import { styles } from "./player-tile-styles";

interface IPlayerTile {
  name: string;
  look?: PlayerView["look"] | undefined;
  side: "me" | "opponent";
  size: "match" | "profile" | "versus";
}

const PlayerTile = ({ name, look, side, size }: IPlayerTile) => {
  const { theme } = useUnistyles();
  const tileSize = theme.sizes.avatar[size];
  const radius = tileSize * theme.sizes.avatar.tileRadius;
  styles.useVariants({ side });

  return (
    <View style={[styles.tile, { borderRadius: radius + theme.sizes.avatar.tileBorder }]}>
      <ProfilePortrait
        name={name}
        avatar={profileTexturesOf(look?.avatar)}
        frame={profileTexturesOf(look?.frame)}
        radius={radius}
        size={tileSize}
      />
    </View>
  );
};

export default PlayerTile;
