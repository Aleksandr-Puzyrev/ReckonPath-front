import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import { router, Slot, useTheme } from "expo-router";
import { renderRouter } from "expo-router/testing-library";
import { http, HttpResponse } from "msw/http";
import type { ReactNode } from "react";
import { Text } from "react-native";
import { UnistylesRuntime } from "react-native-unistyles";

import { EmailCodeScreen } from "@screens/account";
import { useBanStore, useSystemNoticeStore } from "@entities/app-config";
import { useInterstitialStore } from "@entities/ad";
import { apiSession, useAccountStore, useSessionStore } from "@entities/session";
import { apiClient, setApiSession } from "@shared/api";
import { MOCK_CODE } from "@shared/api/mocks/auth-handlers";
import { i18n } from "@shared/i18n";
import { ACCOUNT_SESSION } from "@shared/test-utils/account-session";
import {
  maintenanceMock,
  mockServer,
  mockUrl,
  requireMockConsent,
  versionMock,
} from "@shared/test-utils/api-mock";
import { createQueryWrapper } from "@shared/test-utils/query-wrapper";

import RootStack from "./root-stack";

jest.mock("../splash/splash-gate", () => () => null);
jest.mock("@shared/ui/sheet", () => ({
  ...jest.requireActual("@shared/ui/sheet"),
  Sheet: ({ isOpen, children }: { isOpen: boolean; children: ReactNode }) =>
    isOpen ? children : null,
}));

const serveVersion = (overrides: Parameters<typeof versionMock>[0]) =>
  mockServer.use(
    http.get(mockUrl("/version"), () =>
      HttpResponse.json(
        versionMock({ appStore: "https://apps.apple.com/app/id000", ...overrides }),
      ),
    ),
  );

const serveMaintenance = () =>
  mockServer.use(
    http.get(mockUrl("/maintenance"), () =>
      HttpResponse.json(maintenanceMock({ message: "Arena servers" })),
    ),
  );

const FORCED = { forceUpdate: true };
const SOFT = { showModal: true, currentVersion: "99.0.0" };

const NavigationBackground = () => <Text>{String(useTheme().colors.background)}</Text>;

const renderApp = (options: Parameters<typeof renderRouter>[1] = {}) => {
  const QueryWrapper = createQueryWrapper();
  return renderRouter(
    {
      _layout: () => (
        <QueryWrapper>
          <RootStack />
        </QueryWrapper>
      ),
      "(tabs)/_layout": () => <Slot />,
      "(tabs)/index": () => <Text>home</Text>,
      "play/[mode]/[id]": () => <Text>play</Text>,
      "account/sign-in": () => <Text>sign-in</Text>,
      "account/sign-up": () => <Text>sign-up</Text>,
      "account/code": EmailCodeScreen,
      daily: NavigationBackground,
      "system/update": () => <Text>update</Text>,
      "system/maintenance": () => <Text>maintenance</Text>,
      "system/banned": () => <Text>banned</Text>,
      "account/consents": () => <Text>consents</Text>,
    },
    options,
  );
};

describe("RootStack", () => {
  beforeAll(() => i18n.changeLanguage("ru"));

  beforeEach(() => {
    useSystemNoticeStore.getState().reset();
    useAccountStore.getState().reset();
    useAccountStore.getState().markSignedIn();
    useBanStore.getState().reset();
  });

  afterEach(() => mockServer.reset());

  test("opens only sign-in without an account (decision 0060 #1)", async () => {
    useAccountStore.getState().reset();

    await renderApp();

    expect(await screen.findByText("sign-in")).toBeOnTheScreen();
    expect(screen.queryByText("home")).not.toBeOnTheScreen();
  });

  test("opens the app after the e-mail code without an unhandled navigation action", async () => {
    useAccountStore.getState().reset();
    await renderApp();
    await screen.findByText("sign-in");
    await act(async () =>
      router.push({
        pathname: "/account/code",
        params: { email: "seeker@reckon.app", resendAfter: "60" },
      }),
    );

    await fireEvent.changeText(screen.getByTestId("email-code"), MOCK_CODE);
    await act(async () => fireEvent.press(screen.getByTestId("email-code-submit")));

    expect(await screen.findByText("home")).toBeOnTheScreen();
    await waitFor(() => expect(screen.queryByTestId("email-code")).toBeNull());
    useSessionStore.getState().reset();
  });

  test("paints the navigation with the theme background instead of the default white (REL-38)", async () => {
    await renderApp({ initialUrl: "/daily" });

    const background = UnistylesRuntime.getTheme().colors.bg.base;
    expect(await screen.findByText(background)).toBeOnTheScreen();
  });

  test("does not track the first launch for disabled advertising", async () => {
    useInterstitialStore.getState().reset();

    await renderApp();

    expect(await screen.findByText("home")).toBeOnTheScreen();
    expect(useInterstitialStore.getState().firstLaunchAt).toBeNull();
  });

  test("opens the app on the current version", async () => {
    await renderApp();

    expect(await screen.findByText("home")).toBeOnTheScreen();
  });

  test("locks the app on the update screen when the backend forces it (NET-01)", async () => {
    serveVersion(FORCED);

    await renderApp();

    expect(await screen.findByText("update")).toBeOnTheScreen();
    expect(screen.queryByText("home")).not.toBeOnTheScreen();
  });

  test("shows maintenance when the backend says the app does not work (NET-04)", async () => {
    serveMaintenance();

    await renderApp();

    expect(await screen.findByText("maintenance")).toBeOnTheScreen();
  });

  test("locks the app on the ban screen after a full ban from any request (decision 0038 #7)", async () => {
    mockServer.use(
      http.get(mockUrl("/me"), () =>
        HttpResponse.json(
          { error: { code: "banned", details: { scope: "all", until: null, reason: "Cheating" } } },
          { status: 403 },
        ),
      ),
    );

    await renderApp();
    await act(async () => {
      await apiClient.GET("/me");
    });

    expect(await screen.findByText("banned")).toBeOnTheScreen();
    expect(screen.queryByText("home")).not.toBeOnTheScreen();
  });

  test("opens the app after maintenance was dismissed", async () => {
    serveMaintenance();
    useSystemNoticeStore.getState().dismissMaintenance();

    await renderApp();

    expect(await screen.findByText("home")).toBeOnTheScreen();
  });

  test("puts the update screen before maintenance", async () => {
    serveVersion(FORCED);
    serveMaintenance();

    await renderApp();

    expect(await screen.findByText("update")).toBeOnTheScreen();
  });

  test("offers the soft update over the app (NET-02)", async () => {
    serveVersion(SOFT);

    await renderApp();

    expect(await screen.findByText(/99\.0\.0/)).toBeOnTheScreen();
    expect(screen.getByText("home")).toBeOnTheScreen();
  });

  test("does not offer the soft update again on the day of «Позже» (NET-02)", async () => {
    serveVersion(SOFT);
    useSystemNoticeStore.getState().dismissSoftUpdate();

    await renderApp();

    expect(await screen.findByText("home")).toBeOnTheScreen();
    expect(screen.queryByText(/99\.0\.0/)).not.toBeOnTheScreen();
  });

  describe("new document versions", () => {
    beforeEach(() => {
      setApiSession(ACCOUNT_SESSION);
      requireMockConsent("privacy");
    });

    afterEach(() => setApiSession(apiSession));

    test("locks an account on the consents screen (decision 0056 #3)", async () => {
      await renderApp();

      expect(await screen.findByText("consents")).toBeOnTheScreen();
      expect(screen.queryByText("home")).not.toBeOnTheScreen();
    });
  });
});
