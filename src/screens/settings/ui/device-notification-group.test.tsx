import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { http, HttpResponse } from "msw/http";
import { AppState, Linking } from "react-native";

import { i18n } from "@shared/i18n";
import { mockServer, mockUrl } from "@shared/test-utils/api-mock";
import { createQueryWrapper } from "@shared/test-utils/query-wrapper";

import DeviceNotificationGroup from "./device-notification-group";

const mockPermissionGranted = jest.fn(async () => true);

jest.mock("@shared/config", () => ({
  ...jest.requireActual("@shared/config"),
  API_BASE_URL: "",
  HAS_BACKEND: true,
  HAS_FCM: true,
}));
jest.mock("expo-notifications", () => ({
  getPermissionsAsync: async () => ({ granted: await mockPermissionGranted() }),
}));
jest.mock("@react-native-firebase/messaging", () => ({
  AuthorizationStatus: { DENIED: 0, AUTHORIZED: 1, PROVISIONAL: 2, EPHEMERAL: 3 },
  getMessaging: () => ({}),
  hasPermission: async () => ((await mockPermissionGranted()) ? 1 : 0),
}));

const path = mockUrl("/me/devices/current/notifications");

beforeAll(() => i18n.changeLanguage("en"));
beforeEach(() => {
  mockPermissionGranted.mockResolvedValue(true);
});
afterEach(async () => {
  await cleanup();
  jest.restoreAllMocks();
  mockServer.reset();
});

test("saves the selected channels and leaves unrelated channels enabled", async () => {
  const capture = jest.fn();
  mockServer.use(
    http.get(path, () =>
      HttpResponse.json({ tz: "UTC", locale: "en", channels: ["daily", "arena"] }),
    ),
    http.put(path, async ({ request }) => {
      const body = await request.text();
      const settings: unknown = JSON.parse(body);
      capture(settings, request.headers.get("Idempotency-Key"));
      return new HttpResponse(body, { headers: { "Content-Type": "application/json" } });
    }),
  );
  await render(<DeviceNotificationGroup />, { wrapper: createQueryWrapper() });
  const daily = await screen.findByTestId("device-notification-daily");
  expect(daily).toHaveProp("value", true);

  await fireEvent(daily, "valueChange", false);

  await waitFor(() => expect(daily).toHaveProp("value", false));
  expect(screen.getByTestId("device-notification-arena")).toHaveProp("value", true);
  expect(capture).toHaveBeenCalledWith(
    { tz: expect.any(String), locale: "en", channels: ["arena"] },
    expect.any(String),
  );
});

test("keeps the last confirmed settings when the update fails", async () => {
  mockServer.use(
    http.get(path, () => HttpResponse.json({ tz: "UTC", locale: "en", channels: ["daily"] })),
    http.put(path, () => HttpResponse.json({ error: { code: "no_device" } }, { status: 409 })),
  );
  await render(<DeviceNotificationGroup />, { wrapper: createQueryWrapper() });
  const daily = await screen.findByTestId("device-notification-daily");

  await fireEvent(daily, "valueChange", false);

  expect(
    await screen.findByText(
      "This session has no device. Sign in again to update notification settings.",
    ),
  ).toBeOnTheScreen();
  expect(daily).toHaveProp("value", true);
});

test("disables channel switches until permission is granted in system settings", async () => {
  mockPermissionGranted.mockResolvedValue(false);
  const appState = jest.spyOn(AppState, "addEventListener");
  const openSettings = jest.spyOn(Linking, "openSettings").mockResolvedValue(undefined);
  mockServer.use(
    http.get(path, () => HttpResponse.json({ tz: "UTC", locale: "en", channels: ["daily"] })),
  );
  await render(<DeviceNotificationGroup />, { wrapper: createQueryWrapper() });

  expect(await screen.findByText("Notifications are off in system settings")).toBeOnTheScreen();
  const daily = await screen.findByTestId("device-notification-daily");
  expect(daily).toBeDisabled();
  expect(daily).toHaveProp("value", true);
  await fireEvent.press(screen.getByRole("button", { name: "Turn on" }));
  expect(openSettings).toHaveBeenCalledTimes(1);

  mockPermissionGranted.mockResolvedValue(true);
  const listener = appState.mock.lastCall?.[1];
  if (listener === undefined) throw new Error("Missing foreground listener");
  await act(() => listener("active"));

  await waitFor(() => expect(screen.getByTestId("device-notification-daily")).toBeEnabled());
  expect(screen.queryByText("Notifications are off in system settings")).toBeNull();
});
