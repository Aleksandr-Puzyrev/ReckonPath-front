import { useEffect, useState } from "react";
import { AccessibilityInfo } from "react-native";

export const useScreenReader = () => {
  const [isScreenReader, setIsScreenReader] = useState(false);

  useEffect(() => {
    void AccessibilityInfo.isScreenReaderEnabled().then(setIsScreenReader);
    const subscription = AccessibilityInfo.addEventListener(
      "screenReaderChanged",
      setIsScreenReader,
    );
    return () => subscription.remove();
  }, []);

  return isScreenReader;
};
