import { useEffect } from "react";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Defs, LinearGradient, Path, Stop } from "react-native-svg";
import { useUnistyles } from "react-native-unistyles";

import { styles } from "./system-illustration-styles";

const FULL_TURN = 360;

const SonarSweep = ({ color }: { color: string }) => {
  const { theme } = useUnistyles();
  const duration = theme.motion.animation.radarTurn;
  const isReducedMotion = useReducedMotion();
  const angle = useSharedValue(0);
  const rotation = useAnimatedStyle(() => ({ transform: [{ rotate: `${angle.get()}deg` }] }));

  useEffect(() => {
    if (isReducedMotion) return;
    angle.set(withRepeat(withTiming(FULL_TURN, { duration, easing: Easing.linear }), -1));
    return () => cancelAnimation(angle);
  }, [angle, duration, isReducedMotion]);

  if (isReducedMotion) return null;

  return (
    <Animated.View style={[styles.sweep, rotation]}>
      <Svg width="100%" height="100%" viewBox="0 0 24 24">
        <Defs>
          <LinearGradient id="sonar-sweep" x1="0%" y1="0%" x2="95%" y2="0%">
            <Stop offset="0" stopColor={color} stopOpacity={0} />
            <Stop
              offset="1"
              stopColor={color}
              stopOpacity={theme.sizes.systemIllustration.ringOpacity}
            />
          </LinearGradient>
        </Defs>
        <Path d="M12 12 V0 A12 12 0 0 1 23.28 7.9 Z" fill="url(#sonar-sweep)" />
      </Svg>
    </Animated.View>
  );
};

export default SonarSweep;
