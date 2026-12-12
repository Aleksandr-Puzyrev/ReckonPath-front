import type { ReactNode } from "react";
import { useState } from "react";
import { useReducedMotion } from "react-native-reanimated";

import { useShopAnimation } from "../api/animation-query";
import type { AnimationTheme } from "../model/shop-animation";

import { styles } from "./animation-preview-styles";
import { LottieView } from "./lottie-view";

interface IAnimationPreview {
  animation: AnimationTheme;
  loop: boolean;
  fallback: ReactNode;
}

const AnimationPreview = ({ animation, loop, fallback }: IAnimationPreview) => {
  const { data } = useShopAnimation(animation.url);
  const reduceMotion = useReducedMotion();
  const [hasFailed, setHasFailed] = useState(false);

  if (data === undefined || hasFailed || LottieView === null) return fallback;

  return (
    <LottieView
      testID="shop-animation-preview"
      source={data}
      autoPlay={!reduceMotion}
      loop={!reduceMotion && loop}
      {...(reduceMotion ? { progress: 1 } : {})}
      colorFilters={animation.colorFilters}
      onAnimationFailure={() => setHasFailed(true)}
      style={styles.animation}
    />
  );
};

export default AnimationPreview;
