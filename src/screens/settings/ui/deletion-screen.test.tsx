import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react-native";

import { apiClient } from "@shared/api";
import { i18n } from "@shared/i18n";
import { mockServer } from "@shared/test-utils/api-mock";
import { createQueryWrapper } from "@shared/test-utils/query-wrapper";

import DeletionScreen from "./deletion-screen";

const mockRouter = { dismissTo: jest.fn() };

jest.mock("expo-router", () => ({
  get router() {
    return mockRouter;
  },
}));

describe("DeletionScreen", () => {
  beforeAll(() => i18n.changeLanguage("ru"));

  afterEach(async () => {
    await cleanup();
    mockServer.reset();
    mockRouter.dismissTo.mockClear();
  });

  test("shows the deletion date and cancels the deletion (design 26.4, decision 0040 #15)", async () => {
    await apiClient.DELETE("/me", { body: { password: "Signal2026" } });
    await render(<DeletionScreen />, { wrapper: createQueryWrapper() });

    expect(await screen.findByText(/^Аккаунт будет удалён \d+ \S+$/)).toBeOnTheScreen();
    expect(screen.getByText("Войди до этой даты, чтобы отменить удаление.")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("deletion-restore"));

    await waitFor(() =>
      expect(mockRouter.dismissTo).toHaveBeenCalledWith({
        pathname: "/settings",
        params: { changed: "deletion", at: expect.any(String) },
      }),
    );
    expect((await apiClient.GET("/me")).data?.flags.deletionScheduledAt).toBeNull();
  });

  test("leaves the screen when the deletion is already cancelled (decision 0058 #10)", async () => {
    await render(<DeletionScreen />, { wrapper: createQueryWrapper() });

    await fireEvent.press(await screen.findByTestId("deletion-restore"));

    await waitFor(() =>
      expect(mockRouter.dismissTo).toHaveBeenCalledWith({
        pathname: "/settings",
        params: { changed: "deletion", at: expect.any(String) },
      }),
    );
  });
});
