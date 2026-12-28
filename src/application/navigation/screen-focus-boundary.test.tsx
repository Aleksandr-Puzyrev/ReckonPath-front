import { act, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import { Tabs } from "expo-router/tabs";
import { renderRouter } from "expo-router/testing-library";
import { use } from "react";
import { Text } from "react-native";

import { useAccountStore } from "@entities/session";
import { mockServer } from "@shared/test-utils/api-mock";
import { createQueryWrapper } from "@shared/test-utils/query-wrapper";
import { ScreenFocusContext } from "@shared/ui/screen-focus";

import RootStack from "./root-stack";
import ScreenFocusBoundary from "./screen-focus-boundary";

jest.mock("../splash/splash-gate", () => () => null);
jest.mock("@gorhom/bottom-sheet", () =>
  jest.requireActual("@shared/ui/sheet/test-utils/bottom-sheet-mock"),
);

const TabsLayout = () => (
  <Tabs screenLayout={({ children }) => <ScreenFocusBoundary>{children}</ScreenFocusBoundary>} />
);

const createProbe = (testID: string) => {
  const Probe = () => <Text testID={testID}>{String(use(ScreenFocusContext))}</Text>;
  return Probe;
};

const expectFocus = (testID: string, isFocused: boolean) =>
  expect(screen.getByTestId(testID, { includeHiddenElements: true })).toHaveTextContent(
    String(isFocused),
  );

const renderApp = async () => {
  const QueryWrapper = createQueryWrapper();
  await renderRouter({
    _layout: () => (
      <QueryWrapper>
        <RootStack />
      </QueryWrapper>
    ),
    "(tabs)/_layout": TabsLayout,
    "(tabs)/index": createProbe("home"),
    "(tabs)/shop": createProbe("shop"),
    leaderboards: createProbe("leaderboards"),
  });
  await screen.findByTestId("home");
};

describe("ScreenFocusBoundary", () => {
  beforeEach(() => useAccountStore.getState().markSignedIn());

  afterEach(() => {
    mockServer.reset();
    useAccountStore.getState().reset();
  });

  test("marks a tab as covered while another screen is open above the tabs (REL-49)", async () => {
    await renderApp();
    expectFocus("home", true);

    await act(async () => router.push("/leaderboards"));
    expectFocus("home", false);
    expectFocus("leaderboards", true);

    await act(async () => router.back());
    expectFocus("home", true);
  });

  test("marks a tab as covered while another tab is open", async () => {
    await renderApp();

    await act(async () => router.navigate("/shop"));

    expectFocus("home", false);
    expectFocus("shop", true);
  });
});
