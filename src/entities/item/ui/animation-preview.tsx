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
  fill?: boolean;
  onFinish?: () => void;
}

const AnimationPreview = (props: IAnimationPreview) => {
  const reduced = useReducedMotion();
  return reduced || !LottieView ? props.fallback : <Player key={props.animation.url} {...props} />;
};
const Player = ({ animation, loop, fallback, fill, onFinish }: IAnimationPreview) => {
  const { data } = useShopAnimation(animation.url, fill);

  const [hasFailed, setHasFailed] = useState(false);

  if (data === undefined || hasFailed || LottieView === null) return fallback;

  return (
    <LottieView
      testID="shop-animation-preview"
      source={data}
      autoPlay
      loop={loop}
      resizeMode="contain"
      onAnimationFinish={(cancelled) => {
        if (!cancelled) onFinish?.();
      }}
      colorFilters={animation.colorFilters}
      onAnimationFailure={() => setHasFailed(true)}
      style={fill ? styles.fill : styles.animation}
    />
  );
};

export default AnimationPreview;
