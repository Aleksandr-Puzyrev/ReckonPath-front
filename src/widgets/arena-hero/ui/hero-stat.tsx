import { View } from "react-native";

import { Text } from "@shared/ui/text";

import { styles } from "./arena-hero-styles";

// Long league names shrink to fit the tile (длинные названия лиг уменьшаются, чтобы поместиться в плашку).
const MIN_VALUE_SCALE = 0.6;

interface IHeroStat {
  label: string;
  value: string;
}

const HeroStat = ({ label, value }: IHeroStat) => (
  <View style={styles.stat}>
    <Text variant="eyebrow" style={styles.dim} numberOfLines={1} adjustsFontSizeToFit>
      {label}
    </Text>
    <Text
      variant="number.counter"
      style={styles.title}
      numberOfLines={1}
      adjustsFontSizeToFit
      minimumFontScale={MIN_VALUE_SCALE}
    >
      {value}
    </Text>
  </View>
);

export default HeroStat;
