import Animated, { useReducedMotion } from "react-native-reanimated";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import { Gradient } from "../gradient";

const SHIMMER = {
  from: { transform: [{ translateX: "-100%" as const }] },
  to: { transform: [{ translateX: "100%" as const }] },
};

const SkeletonShimmer = () => {
  const { theme } = useUnistyles();
  const isReducedMotion = useReducedMotion();
  if (isReducedMotion) return null;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFillObject,
        {
          animationName: SHIMMER,
          animationDuration: theme.motion.animation.skeletonShimmer,
          animationIterationCount: "infinite",
          animationTimingFunction: "linear",
        },
      ]}
    >
      <Gradient colors={["transparent", theme.colors.border.strong, "transparent"]} />
    </Animated.View>
  );
};

export default SkeletonShimmer;
