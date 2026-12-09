import { View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { Gradient } from "@shared/ui/gradient";
import type { GradientName } from "@shared/ui/gradient";
import { Text } from "@shared/ui/text";

import type { LevelElement } from "../model/describe-level";

import { styles } from "./element-chip-styles";

const DOT_GRADIENT: Record<LevelElement | "targets", GradientName> = {
  targets: "elementTarget",
  streams: "elementStream",
  bridges: "elementBridge",
  heavy: "elementHeavy",
  rocks: "elementRock",
  fences: "elementFence",
  beacons: "elementBeacon",
  bombs: "elementBomb",
  buoys: "elementBuoy",
};

interface IElementChip {
  element: LevelElement | "targets";
  label: string;
  isOnHero?: boolean;
}

const ElementChip = ({ element, label, isOnHero = false }: IElementChip) => {
  const { theme } = useUnistyles();
  styles.useVariants({ isOnHero });

  return (
    <View style={styles.chip}>
      <View style={styles.dot}>
        <Gradient name={DOT_GRADIENT[element]} radius={theme.radius.xs / 2} />
      </View>
      <Text variant="caption" style={styles.label}>
        {label}
      </Text>
    </View>
  );
};

export default ElementChip;
