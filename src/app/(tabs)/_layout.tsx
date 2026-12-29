import { Tabs } from "expo-router/tabs";
import { Platform } from "react-native";

import { ScreenFocusBoundary } from "@application/index";
import { TabBar, useTabTransition } from "@widgets/tab-bar";

// On iOS a tab attached again can keep the transition's opacity 0 and stay blank (на iOS вкладка после повторного присоединения может остаться с прозрачностью 0 из перехода, то есть пустой).
const DETACH_INACTIVE_SCREENS = Platform.OS !== "ios";

const TabsLayout = () => {
  const tabTransition = useTabTransition();

  return (
    <Tabs
      detachInactiveScreens={DETACH_INACTIVE_SCREENS}
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, ...tabTransition }}
      screenLayout={({ children }) => <ScreenFocusBoundary>{children}</ScreenFocusBoundary>}
    />
  );
};

export default TabsLayout;
