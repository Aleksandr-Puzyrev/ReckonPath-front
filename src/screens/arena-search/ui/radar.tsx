import { Canvas, Circle, Group, Line, Path, SweepGradient, vec } from "@shopify/react-native-skia";
import type { ReactNode } from "react";
import { useEffect } from "react";
import { View } from "react-native";
import {
  Easing,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { useUnistyles } from "react-native-unistyles";

import { wedgePath } from "../model/wedge-path";

import { styles } from "./arena-search-styles";

interface IRadar {
  isLocked: boolean;
  children: ReactNode;
}

const FULL_TURN = 2 * Math.PI;
const RINGS = [1, 0.72, 0.44];
// Blip spots as shares of the radius by angle, from design 15.1 (точки на радаре — доли радиуса по углу, из дизайна 15.1).
const BLIPS = [
  { angle: -2.2, distance: 0.62, tone: "opponent" },
  { angle: 2.6, distance: 0.62, tone: "success" },
  { angle: 0.7, distance: 0.66, tone: "me" },
  { angle: -0.5, distance: 0.5, tone: "warning" },
] as const;
const LOCKED_BLIP = { angle: -0.75, distance: 0.6 };

const Radar = ({ isLocked, children }: IRadar) => {
  const { theme } = useUnistyles();
  const isReducedMotion = useReducedMotion();
  const turn = useSharedValue(0);
  const { size, sweep, blip } = theme.sizes.radar;
  const center = size / 2;
  const transform = useDerivedValue(() => [{ rotate: turn.value }]);
  const colorOf = (tone: (typeof BLIPS)[number]["tone"]) => {
    if (tone === "me" || tone === "opponent") return theme.colors.player[tone];
    return theme.colors.status[tone];
  };
  const spotOf = (angle: number, distance: number) =>
    vec(center + Math.cos(angle) * center * distance, center + Math.sin(angle) * center * distance);
  const locked = spotOf(LOCKED_BLIP.angle, LOCKED_BLIP.distance);

  useEffect(() => {
    if (isReducedMotion || isLocked) return;
    turn.set(
      withRepeat(
        withTiming(turn.get() + FULL_TURN, {
          duration: theme.motion.animation.radarTurn,
          easing: Easing.linear,
        }),
        -1,
      ),
    );
  }, [turn, isReducedMotion, isLocked, theme.motion.animation.radarTurn]);

  return (
    <View style={styles.radar} importantForAccessibility="no-hide-descendants">
      <Canvas style={styles.radarCanvas}>
        {RINGS.map((share) => (
          <Circle
            key={share}
            cx={center}
            cy={center}
            r={center * share - 1}
            style="stroke"
            strokeWidth={1}
            color={theme.colors.radar.ring}
          />
        ))}
        <Line
          p1={vec(center, 0)}
          p2={vec(center, size)}
          strokeWidth={1}
          color={theme.colors.radar.ring}
        />
        <Line
          p1={vec(0, center)}
          p2={vec(size, center)}
          strokeWidth={1}
          color={theme.colors.radar.ring}
        />
        <Group transform={transform} origin={vec(center, center)}>
          <Path path={wedgePath(size, sweep)}>
            <SweepGradient
              c={vec(center, center)}
              start={0}
              end={sweep}
              colors={[theme.colors.radar.fade, theme.colors.radar.sweep]}
            />
          </Path>
        </Group>
        {isLocked ? (
          <Circle c={locked} r={blip} color={theme.colors.player.opponent} />
        ) : (
          BLIPS.map(({ angle, distance, tone }) => (
            <Circle key={tone} c={spotOf(angle, distance)} r={blip / 2} color={colorOf(tone)} />
          ))
        )}
      </Canvas>
      {children}
    </View>
  );
};

export default Radar;
