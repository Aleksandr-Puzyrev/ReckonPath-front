import {
  Canvas,
  LinearGradient,
  RadialGradient,
  RoundedRect,
  vec,
} from "@shopify/react-native-skia";
import { useState } from "react";
import { View } from "react-native";
import type { LayoutChangeEvent } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import type { AppTheme, GradientGlow } from "@shared/theme";

import { gradientPoints } from "./gradient-points";
import { styles } from "./gradient-styles";

export type GradientName = keyof AppTheme["gradients"];

type IGradient = { radius?: number } & (
  { name: GradientName; colors?: never } | { colors: readonly string[]; name?: never }
);

// Server colours (world covers) are content, like skins, and run along the world tokens' angle (цвета с сервера — контент, как скины, и идут под углом токенов миров).
const SERVER_ANGLE = 135;

const Gradient = ({ name, colors, radius = 0 }: IGradient) => {
  const { theme } = useUnistyles();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const gradient = name === undefined ? { colors, angle: SERVER_ANGLE } : theme.gradients[name];
  const { start, end } = gradientPoints(gradient.angle, size.width, size.height);
  const token: { angle: number; glow?: GradientGlow } | undefined =
    name === undefined ? undefined : theme.gradients[name];
  const glow = token?.glow;

  const handleLayout = ({ nativeEvent }: LayoutChangeEvent) =>
    setSize({ width: nativeEvent.layout.width, height: nativeEvent.layout.height });

  return (
    <View style={styles.fill} pointerEvents="none" onLayout={handleLayout}>
      <Canvas style={styles.canvas}>
        <RoundedRect x={0} y={0} width={size.width} height={size.height} r={radius}>
          <LinearGradient
            start={vec(start.x, start.y)}
            end={vec(end.x, end.y)}
            colors={[...gradient.colors]}
            positions={"locations" in gradient ? [...gradient.locations] : undefined}
          />
        </RoundedRect>
        {glow === undefined || size.width === 0 ? null : (
          <RoundedRect x={0} y={0} width={size.width} height={size.height} r={radius}>
            <RadialGradient
              c={vec(glow.x * size.width, glow.y * size.height)}
              r={glow.rx * size.width}
              colors={[...glow.colors]}
              positions={[0, glow.end]}
              transform={[{ scaleY: (glow.ry * size.height) / (glow.rx * size.width) }]}
              origin={vec(glow.x * size.width, glow.y * size.height)}
            />
          </RoundedRect>
        )}
      </Canvas>
    </View>
  );
};

export default Gradient;
