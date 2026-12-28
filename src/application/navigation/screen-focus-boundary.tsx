import { useIsFocused } from "expo-router";
import type { ReactNode } from "react";
import { use } from "react";

import { ScreenFocusContext } from "@shared/ui/screen-focus";

interface IScreenFocusBoundary {
  children: ReactNode;
}

const ScreenFocusBoundary = ({ children }: IScreenFocusBoundary) => {
  const isNavigatorFocused = use(ScreenFocusContext);
  const isFocused = useIsFocused();

  return (
    <ScreenFocusContext value={isNavigatorFocused && isFocused}>{children}</ScreenFocusContext>
  );
};

export default ScreenFocusBoundary;
