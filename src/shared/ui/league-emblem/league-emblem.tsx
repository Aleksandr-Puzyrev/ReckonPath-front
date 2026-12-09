import { View } from "react-native";
import Svg, { Polygon } from "react-native-svg";
import { useUnistyles } from "react-native-unistyles";

import { Text } from "../text";

import { hexagonPoints } from "./hexagon-points";
import { styles } from "./league-emblem-styles";

export type LeagueTone = "bronze" | "silver" | "gold" | "platinum" | "diamond" | "master";

interface ILeagueEmblem {
  league: LeagueTone;
  numeral: string;
}

const LeagueEmblem = ({ league, numeral }: ILeagueEmblem) => {
  const { theme } = useUnistyles();
  const { emblem: width, emblemHeight: height, emblemCore } = theme.sizes.arena;
  const color = theme.colors.league[league];

  return (
    <View style={styles.emblem} importantForAccessibility="no-hide-descendants">
      <Svg width={width} height={height} style={styles.shape}>
        <Polygon points={hexagonPoints(width, height, 1)} fill={color} />
        <Polygon points={hexagonPoints(width, height, emblemCore)} fill={theme.colors.emblemCore} />
      </Svg>
      <Text variant="title.m" style={[styles.numeral, { color }]}>
        {numeral}
      </Text>
    </View>
  );
};

export default LeagueEmblem;
