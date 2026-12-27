import { Tabs } from "expo-router/tabs";

import { ScreenFocusBoundary } from "@application/index";
import { TabBar, useTabTransition } from "@widgets/tab-bar";

const TabsLayout = () => {
  const tabTransition = useTabTransition();

  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, ...tabTransition }}
      screenLayout={({ children }) => <ScreenFocusBoundary>{children}</ScreenFocusBoundary>}
    />
  );
};

export default TabsLayout;
