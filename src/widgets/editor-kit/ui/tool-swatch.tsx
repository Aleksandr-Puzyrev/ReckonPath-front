import { View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { Gradient } from "@shared/ui/gradient";
import type { GradientName } from "@shared/ui/gradient";

import EraseIcon from "@assets/icons/arena/erase.svg";
import RandomIcon from "@assets/icons/arena/random.svg";

import { styles } from "./editor-kit-styles";

interface IToolSwatch {
  tool: string;
}

const SWATCH: Record<string, GradientName> = {
  target: "elementTarget",
  fence: "elementFence",
  stream: "elementStream",
  heavy: "elementHeavy",
  rock: "elementRock",
  bridge: "elementBridge",
  bomb: "elementBomb",
  beacon: "elementBeacon",
  buoy: "elementBuoy",
};

const ToolSwatch = ({ tool }: IToolSwatch) => {
  const { theme } = useUnistyles();
  const size = theme.sizes.editor.swatch;
  const gradient = SWATCH[tool];

  if (tool === "erase") {
    return <EraseIcon width={size} height={size} color={theme.colors.status.danger} />;
  }
  if (tool === "random") {
    return <RandomIcon width={size} height={size} color={theme.colors.accent.cyan} />;
  }
  if (gradient === undefined) return null;
  return (
    <View style={styles.swatch}>
      <Gradient name={gradient} radius={theme.radius.xs} />
    </View>
  );
};

export default ToolSwatch;
