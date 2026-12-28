import { act, screen } from "@testing-library/react-native";
import { router, Slot } from "expo-router";
import type { Href } from "expo-router";
import { renderRouter } from "expo-router/testing-library";
import { Text } from "react-native";

import { useAccountStore } from "@entities/session";
import { mockServer } from "@shared/test-utils/api-mock";
import { createQueryWrapper } from "@shared/test-utils/query-wrapper";

import RootStack from "./root-stack";
import UnknownLinkRedirect from "./unknown-link-redirect";

jest.mock("../splash/splash-gate", () => () => null);
jest.mock("@gorhom/bottom-sheet", () =>
  jest.requireActual("@shared/ui/sheet/test-utils/bottom-sheet-mock"),
);

// Typed routes know only existing addresses, and this one must not exist (типы маршрутов знают только существующие адреса, а этого быть не должно).
const UNKNOWN_LINK = "/play/1" as Href;

const renderApp = (initialUrl: string) => {
  const QueryWrapper = createQueryWrapper();
  return renderRouter(
    {
      _layout: {
        unstable_settings: { anchor: "(tabs)" },
        default: () => (
          <QueryWrapper>
            <RootStack />
          </QueryWrapper>
        ),
      },
      "(tabs)/_layout": () => <Slot />,
      "(tabs)/index": () => <Text>home</Text>,
      "play/[mode]/[id]": () => <Text>play</Text>,
      "account/sign-in": () => <Text>sign-in</Text>,
      "+not-found": UnknownLinkRedirect,
    },
    { initialUrl },
  );
};

describe("UnknownLinkRedirect (REL-55)", () => {
  afterEach(() => {
    mockServer.reset();
    useAccountStore.getState().reset();
  });

  test("opens home when the app is launched by an unknown link", async () => {
    useAccountStore.getState().markSignedIn();
    await renderApp("/play/1");
    expect(await screen.findByText("home")).toBeOnTheScreen();
    expect(router.canGoBack()).toBe(false);
  });

  test("returns to home from an open screen", async () => {
    useAccountStore.getState().markSignedIn();
    await renderApp("/play/campaign/1");
    await screen.findByText("play");

    await act(async () => router.push(UNKNOWN_LINK));

    expect(await screen.findByText("home")).toBeOnTheScreen();
    expect(router.canGoBack()).toBe(false);
  });

  test("shows sign-in to a signed-out player", async () => {
    await renderApp("/play/1");
    expect(await screen.findByText("sign-in")).toBeOnTheScreen();
  });

  test("keeps a signed-out player on sign-in when the link comes to the open app", async () => {
    await renderApp("/account/sign-in");
    await screen.findByText("sign-in");

    await act(async () => router.push(UNKNOWN_LINK));

    expect(await screen.findByText("sign-in")).toBeOnTheScreen();
  });
});
