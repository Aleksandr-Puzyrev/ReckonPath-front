import { View } from "react-native";
import Svg, { Polygon } from "react-native-svg";
import { useUnistyles } from "react-native-unistyles";

import type { TypographyVariant } from "@shared/theme";

import { Text } from "../text";

import { hexagonPoints } from "./hexagon-points";
import { styles } from "./league-emblem-styles";

export type LeagueTone = "bronze" | "silver" | "gold" | "platinum" | "diamond" | "master";
type EmblemSize = "s" | "card" | "m" | "hero";

interface ILeagueEmblem {
  league: LeagueTone;
  numeral: string;
  size?: EmblemSize;
}

const NUMERAL_VARIANT: Record<EmblemSize, TypographyVariant> = {
  s: "caption",
  card: "title.s",
  m: "title.m",
  hero: "display.xl",
};

const LeagueEmblem = ({ league, numeral, size = "m" }: ILeagueEmblem) => {
  const { theme } = useUnistyles();
  const { emblem, emblemHeight, emblemCore, emblemSmall, emblemCard, emblemHero } =
    theme.sizes.arena;
  const width = { s: emblemSmall, card: emblemCard, m: emblem, hero: emblemHero }[size];
  const height = (width * emblemHeight) / emblem;
  const color = theme.colors.league[league];

  return (
    <View
      style={[styles.emblem, { width, height }]}
      importantForAccessibility="no-hide-descendants"
    >
      <Svg width={width} height={height} style={styles.shape}>
        <Polygon points={hexagonPoints(width, height, 1)} fill={color} />
        <Polygon points={hexagonPoints(width, height, emblemCore)} fill={theme.colors.emblemCore} />
      </Svg>
      <Text variant={NUMERAL_VARIANT[size]} style={[styles.numeral, { color }]}>
        {numeral}
      </Text>
    </View>
  );
};

export default LeagueEmblem;
