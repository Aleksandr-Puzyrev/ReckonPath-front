import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import * as WebBrowser from "expo-web-browser";
import { http, HttpResponse } from "msw/http";
import type { ReactNode } from "react";

import { useAccountStore } from "@entities/session";
import { useSettingsStore } from "@entities/settings";
import { apiClient } from "@shared/api";
import { i18n } from "@shared/i18n";
import { formatPercent } from "@shared/lib";
import { mockServer, mockUrl } from "@shared/test-utils/api-mock";
import { createQueryWrapper } from "@shared/test-utils/query-wrapper";

import SettingsScreen from "./settings-screen";

const mockRouter = { back: jest.fn(), push: jest.fn() };
const mockClipboard = { setStringAsync: jest.fn(async (_text: string) => true) };

const mockParams: { changed?: string; at?: string } = {};

jest.mock("@gorhom/bottom-sheet", () =>
  jest.requireActual("@shared/ui/sheet/test-utils/bottom-sheet-mock"),
);
jest.mock("expo-router", () => ({
  get router() {
    return mockRouter;
  },
  useLocalSearchParams: () => mockParams,
}));
jest.mock("expo-clipboard", () => ({
  setStringAsync: (text: string) => mockClipboard.setStringAsync(text),
}));
jest.mock("expo-store-review", () => ({
  hasAction: async () => true,
  requestReview: async () => undefined,
}));
jest.mock("expo-application", () => ({
  nativeApplicationVersion: "1.4.2",
  nativeBuildVersion: "318",
}));
jest.mock("@shared/ui/sheet", () => ({
  Sheet: ({ isOpen, children }: { isOpen: boolean; children: ReactNode }) =>
    isOpen ? children : null,
}));
jest.mock("@widgets/board", () => ({ BoardDemo: () => null }));
jest.mock("expo-web-browser", () => ({ openBrowserAsync: jest.fn(async () => ({})) }));

const PLAYER_ID = "0192a000-0000-7000-8000-000000004821";

const renderSettings = async () => {
  await render(<SettingsScreen />, { wrapper: createQueryWrapper() });
  await screen.findByText("0192a000…004821");
};

describe("SettingsScreen", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("ru");
    Object.values(mockRouter).forEach((mock) => mock.mockClear());
  });

  afterEach(async () => {
    useAccountStore.getState().reset();
    await cleanup();
    useSettingsStore.getState().reset();
    useAccountStore.getState().reset();
    mockServer.reset();
  });

  test("shows the visible groups of design 25.1 for a guest (decision 0040)", async () => {
    await renderSettings();

    expect(screen.getByText("Настройки")).toBeOnTheScreen();
    expect(screen.getByText("Звуки")).toBeOnTheScreen();
    expect(screen.getByText("A1…G7 по краям поля")).toBeOnTheScreen();
    expect(screen.getByText("Гость")).toBeOnTheScreen();
    expect(screen.getByText("Привязать аккаунт")).toBeOnTheScreen();
    expect(screen.queryByText("Выйти")).toBeNull();
    expect(screen.getByText("RECKON PATH · 1.4.2 (318)")).toBeOnTheScreen();
    expect(screen.queryByText("Высокий контраст поля")).toBeNull();
  });

  test("stores the switches and the theme", async () => {
    await renderSettings();

    await fireEvent(screen.getByTestId("settings-coordinates"), "valueChange", false);
    await fireEvent(screen.getByTestId("settings-pvp-confirm"), "valueChange", true);
    await fireEvent.press(screen.getByTestId("settings-theme-light"));

    expect(useSettingsStore.getState()).toMatchObject({
      isCoordinatesOn: false,
      isPvpTapConfirmOn: true,
      theme: "light",
    });
  });

  test("updates the displayed volume when the slider changes", async () => {
    await renderSettings();
    const slider = screen.getByRole("adjustable", { name: "Звуки" });

    await fireEvent(slider, "accessibilityAction", { nativeEvent: { actionName: "increment" } });

    expect(
      screen.getByText(formatPercent(85, "ru"), { includeHiddenElements: true }),
    ).toBeOnTheScreen();
    expect(slider).toHaveAccessibilityValue({ min: 0, max: 100, now: 85 });
  });

  test("switches the language without a restart (NET-12)", async () => {
    await renderSettings();

    await fireEvent.press(screen.getByTestId("settings-language-en"));

    expect(await screen.findByText("Settings")).toBeOnTheScreen();
    expect(screen.getByText("Language: English")).toBeOnTheScreen();
    expect(useSettingsStore.getState().language).toBe("en");
  });

  test("copies the player ID with a toast", async () => {
    await renderSettings();

    await fireEvent.press(screen.getByTestId("settings-player-id"));

    expect(mockClipboard.setStringAsync).toHaveBeenCalledWith(PLAYER_ID);
    expect(await screen.findByText("ID скопирован")).toBeOnTheScreen();
  });

  test("signs a linked account out to a new guest (decision 0040 #3)", async () => {
    useAccountStore.getState().markSignedIn();
    await renderSettings();
    expect(screen.getByText("Player4821")).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId("settings-sign-out"));

    expect(await screen.findByText("Ты вышел из аккаунта")).toBeOnTheScreen();
    expect(useAccountStore.getState().hasLogin).toBe(false);
  });

  test("leads an account to the password, e-mail and devices (decision 0053 #11, #14)", async () => {
    useAccountStore.getState().markSignedIn();
    await renderSettings();

    await fireEvent.press(screen.getByTestId("settings-change-password"));
    await fireEvent.press(screen.getByTestId("settings-change-email"));
    await fireEvent.press(screen.getByTestId("settings-devices"));

    expect(mockRouter.push).toHaveBeenCalledWith("/account/password");
    expect(mockRouter.push).toHaveBeenCalledWith("/account/email");
    expect(mockRouter.push).toHaveBeenCalledWith("/settings/devices");
  });

  test("tells about a finished e-mail change (decision 0053 #11)", async () => {
    mockParams.changed = "email";
    mockParams.at = "1730000000000";

    await renderSettings();

    expect(screen.getByText("E-mail изменён")).toBeOnTheScreen();
    delete mockParams.changed;
    delete mockParams.at;
  });

  test("tells that the account deletion is cancelled (ACC-10, REL-77)", async () => {
    mockParams.changed = "deletion";
    mockParams.at = "1730000000000";

    await renderSettings();

    expect(screen.getByText("Удаление отменено")).toBeOnTheScreen();
    delete mockParams.changed;
    delete mockParams.at;
  });

  test("offers a guest no password or e-mail change", async () => {
    await renderSettings();

    expect(screen.queryByTestId("settings-change-password")).toBeNull();
    expect(screen.queryByTestId("settings-change-email")).toBeNull();
    expect(screen.queryByTestId("settings-devices")).toBeNull();
  });

  test("has nothing to delete for a guest (decision 0051 #7)", async () => {
    await renderSettings();

    expect(screen.queryByTestId("settings-delete")).toBeNull();
  });

  test("deletes the account by the password and opens the deletion screen (design 26.3, decision 0058 #2)", async () => {
    useAccountStore.getState().markSignedIn();
    await renderSettings();

    await fireEvent.press(screen.getByTestId("settings-delete"));
    expect(screen.getByText("Что удалится")).toBeOnTheScreen();
    expect(screen.getByText("Прогресс кампании")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("delete-continue"));
    await fireEvent.changeText(screen.getByTestId("delete-password"), "Signal2026");
    await waitFor(() => expect(screen.getByTestId("delete-forever")).toBeEnabled());
    await fireEvent.press(screen.getByTestId("delete-forever"));

    await waitFor(() => expect(mockRouter.push).toHaveBeenCalledWith("/settings/deletion"));
    expect(useAccountStore.getState().hasLogin).toBe(true);
    expect(await screen.findByText(/^Удаление \d+ \S+$/)).toBeOnTheScreen();
  });

  test("leads to the deletion screen once it is scheduled (decision 0040 #15)", async () => {
    useAccountStore.getState().markSignedIn();
    await apiClient.DELETE("/me", { body: { password: "Signal2026" } });
    await renderSettings();

    expect(screen.getByText(/^Удаление \d+ \S+$/)).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("settings-delete"));

    expect(mockRouter.push).toHaveBeenCalledWith("/settings/deletion");
  });

  const sendSupportMessage = async () => {
    await fireEvent.press(screen.getByTestId("settings-support"));
    await fireEvent.changeText(screen.getByTestId("support-message"), "Не грузится дейли");
    await waitFor(() => expect(screen.getByTestId("support-send")).toBeEnabled());
    await fireEvent.press(screen.getByTestId("support-send"));
  };

  test("sends a support request (decision 0064 #3)", async () => {
    await renderSettings();

    await sendSupportMessage();

    expect(await screen.findByText("Сообщение отправлено")).toBeOnTheScreen();
    expect(screen.queryByTestId("support-message")).toBeNull();
  });

  test("tells about the daily ticket limit and keeps the message (decision 0064 #2)", async () => {
    mockServer.use(
      http.post(mockUrl("/support/tickets"), () =>
        HttpResponse.json({ error: { code: "tickets_limit" } }, { status: 429 }),
      ),
    );
    await renderSettings();

    await sendSupportMessage();

    expect(await screen.findByText("Обращений сегодня уже много. Напиши завтра")).toBeOnTheScreen();
    expect(screen.getByDisplayValue("Не грузится дейли")).toBeOnTheScreen();
  });

  test("opens the game rules", async () => {
    await renderSettings();

    await act(() => fireEvent.press(screen.getByTestId("settings-rules")));

    expect(screen.getAllByText("Правила игры").length).toBeGreaterThan(0);
  });

  test("opens the blocked players from the privacy group (decision 0066 #8)", async () => {
    await renderSettings();

    await fireEvent.press(screen.getByText("Заблокированные игроки"));

    expect(mockRouter.push).toHaveBeenCalledWith("/settings/blocked-players");
  });

  test("opens the privacy policy from the privacy group (decision 0056 #5)", async () => {
    await renderSettings();

    expect(screen.getByText("Конфиденциальность")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("settings-privacy-policy"));

    expect(WebBrowser.openBrowserAsync).toHaveBeenCalledWith(
      expect.stringContaining("/document?type=privacy_policy"),
    );
  });

  test("opens the terms of use from the privacy group (decision 0122 #4)", async () => {
    await renderSettings();

    await fireEvent.press(screen.getByTestId("settings-terms-of-use"));

    expect(WebBrowser.openBrowserAsync).toHaveBeenCalledWith(
      expect.stringContaining("/document?type=terms_of_use"),
    );
  });

  test("hides the news switch from a guest (decision 0056 #6)", async () => {
    await renderSettings();

    expect(screen.queryByTestId("settings-marketing")).toBeNull();
  });

  test("switches the news consent of an account on the server (decision 0056 #6)", async () => {
    useAccountStore.getState().markSignedIn();
    await renderSettings();

    await fireEvent(screen.getByTestId("settings-marketing"), "valueChange", true);

    await waitFor(() => expect(screen.getByTestId("settings-marketing")).toHaveProp("value", true));
    const me = await apiClient.GET("/me");
    expect(me.data?.consents).toContainEqual(
      expect.objectContaining({ type: "marketing", accepted: true }),
    );
  });

  test("returns the news switch when the server refuses (decision 0056 #6)", async () => {
    useAccountStore.getState().markSignedIn();
    mockServer.use(
      http.put(mockUrl("/me/consents"), () =>
        HttpResponse.json({ error: { code: "validation_failed" } }, { status: 400 }),
      ),
    );
    await renderSettings();

    await fireEvent(screen.getByTestId("settings-marketing"), "valueChange", true);

    await waitFor(() =>
      expect(screen.getByTestId("settings-marketing")).toHaveProp("value", false),
    );
  });
});
