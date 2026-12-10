import { View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import type { RuleCardId } from "@entities/rules";
import { Gradient } from "@shared/ui/gradient";
import type { GradientName } from "@shared/ui/gradient";
import { Text } from "@shared/ui/text";

import ArrowUpIcon from "@assets/icons/levels/arrow-up.svg";
import FlagIcon from "@assets/icons/play/flag.svg";
import MineIcon from "@assets/icons/play/mine.svg";

import { styles } from "./rules-sheet-styles";

interface IRuleIcon {
  id: RuleCardId;
}

const SWATCH: Partial<Record<RuleCardId, GradientName>> = {
  fence: "elementFence",
  stream: "elementStream",
  bridge: "elementBridge",
  heavy: "elementHeavy",
  rock: "elementRock",
  multi: "elementTarget",
  bomb: "elementBomb",
  beacon: "elementBeacon",
  buoy: "elementBuoy",
  fog: "elementRock",
};

const LABEL: Partial<Record<RuleCardId, string>> = {
  distance: "3",
  order: "1·2",
};

const RuleIcon = ({ id }: IRuleIcon) => {
  const { theme } = useUnistyles();
  const size = theme.sizes.icon.m;
  const swatch = SWATCH[id];
  const label = LABEL[id];

  return (
    <View style={styles.icon} importantForAccessibility="no-hide-descendants">
      {swatch === undefined ? null : <Gradient name={swatch} radius={theme.radius.s} />}
      {label === undefined ? null : <Text variant="button.s">{label}</Text>}
      {id === "flags" ? (
        <FlagIcon width={size} height={size} color={theme.colors.accent.pink} />
      ) : null}
      {id === "bombNear" ? (
        <MineIcon width={size} height={size} color={theme.colors.status.danger} />
      ) : null}
      {id === "direction" || id === "hotcold" ? (
        <ArrowUpIcon width={size} height={size} color={theme.colors.accent.cyan} />
      ) : null}
    </View>
  );
};

export default RuleIcon;
