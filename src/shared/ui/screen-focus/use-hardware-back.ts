import { use, useEffect, useEffectEvent } from "react";
import { BackHandler } from "react-native";

import { ScreenFocusContext } from "./screen-focus-context";

export const useHardwareBack = (onBack: () => boolean) => {
  const isFocused = use(ScreenFocusContext);
  const handleBack = useEffectEvent(() => isFocused && onBack());

  // The listener stays registered while the screen is covered: a new one would run before the sheets opened on the screen (подписка остаётся и под другим экраном: новая сработала бы раньше листов, открытых на этом экране).
  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => handleBack());
    return () => subscription.remove();
  }, []);
};
