import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { reloadAppAsync } from "expo";
import { http } from "msw/http";
import type { ReactNode } from "react";

import { useAccountStore } from "@entities/session";
import { ApiError } from "@shared/api";
import { i18n } from "@shared/i18n";
import { mockServer, mockUrl } from "@shared/test-utils/api-mock";
import { createQueryWrapper } from "@shared/test-utils/query-wrapper";

import RootErrorBoundary from "./root-error-boundary";

jest.mock("@gorhom/bottom-sheet", () =>
  jest.requireActual("@shared/ui/sheet/test-utils/bottom-sheet-mock"),
);
jest.mock("expo", () => ({ ...jest.requireActual("expo"), reloadAppAsync: jest.fn() }));
jest.mock("../providers/app-providers", () => ({
  __esModule: true,
  default: ({ children }: { children: ReactNode }) => children,
}));
jest.mock("@shared/ui/sheet", () => ({
  Sheet: ({ isOpen, children }: { isOpen: boolean; children: ReactNode }) =>
    isOpen ? children : null,
}));

const renderBoundary = (error: Error, retry = jest.fn(async () => undefined)) =>
  render(<RootErrorBoundary error={error} retry={retry} />, { wrapper: createQueryWrapper() });

beforeAll(() => i18n.changeLanguage("ru"));
beforeEach(() => {
  jest.mocked(reloadAppAsync).mockReset();
  useAccountStore.getState().reset();
  mockServer.reset();
});

test("restarts the app from a runtime error without displaying the raw exception", async () => {
  await renderBoundary(new Error("Exception details"));

  expect(screen.getByText("Код ошибки: APP_RUNTIME_ERROR")).toBeOnTheScreen();
  expect(screen.queryByText("Exception details")).toBeNull();
  expect(screen.queryByRole("button", { name: "Написать в поддержку" })).toBeNull();

  await fireEvent.press(screen.getByRole("button", { name: "Перезапустить" }));

  expect(reloadAppAsync).toHaveBeenCalledWith("APP_RUNTIME_ERROR");
});

test("retries the root layout if the platform reload fails", async () => {
  const retry = jest.fn(async () => undefined);
  jest.mocked(reloadAppAsync).mockRejectedValueOnce(new Error("Unavailable"));
  await renderBoundary(new ApiError(500, null), retry);

  await fireEvent.press(screen.getByRole("button", { name: "Перезапустить" }));

  expect(screen.getByText("Код ошибки: HTTP 500")).toBeOnTheScreen();
  await waitFor(() => expect(retry).toHaveBeenCalledTimes(1));
});

test("sends a support ticket from the error screen for a signed-in player", async () => {
  const capture = jest.fn();
  mockServer.use(
    http.post(mockUrl("/support/tickets"), async ({ request }) => {
      capture(await request.clone().json());
      return undefined;
    }),
  );
  useAccountStore.getState().markSignedIn();
  await renderBoundary(new Error("Runtime error"));

  await fireEvent.press(screen.getByRole("button", { name: "Написать в поддержку" }));
  await fireEvent.changeText(screen.getByTestId("support-message"), "Ошибка при запуске");
  await waitFor(() => expect(screen.getByTestId("support-send")).toBeEnabled());
  await fireEvent.press(screen.getByTestId("support-send"));

  expect(await screen.findByText("Сообщение отправлено")).toBeOnTheScreen();
  expect(capture).toHaveBeenCalledWith(
    expect.objectContaining({ topic: "support", message: "Ошибка при запуске" }),
  );
});
