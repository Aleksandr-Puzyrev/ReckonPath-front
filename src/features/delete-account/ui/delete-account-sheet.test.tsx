import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { HttpResponse, http } from "msw/http";
import type { ReactNode } from "react";
import { Text } from "react-native";

import { useAccountStore } from "@entities/session";
import { apiClient } from "@shared/api";
import { i18n } from "@shared/i18n";
import { mockServer, mockUrl } from "@shared/test-utils/api-mock";
import { createQueryWrapper } from "@shared/test-utils/query-wrapper";

import DeleteAccountSheet from "./delete-account-sheet";

jest.mock("@gorhom/bottom-sheet", () =>
  jest.requireActual("@shared/ui/sheet/test-utils/bottom-sheet-mock"),
);
jest.mock("@shared/ui/sheet", () => ({
  Sheet: ({ isOpen, children }: { isOpen: boolean; children: ReactNode }) =>
    isOpen ? children : null,
}));

const sheetWith = (isOpen: boolean, onDeleted = jest.fn()) => (
  <DeleteAccountSheet
    isOpen={isOpen}
    summary={<Text>summary</Text>}
    onDeleted={onDeleted}
    onError={jest.fn()}
    onClose={jest.fn()}
  />
);

const confirmWith = async (password: string) => {
  await fireEvent.press(screen.getByTestId("delete-continue"));
  await fireEvent.changeText(screen.getByTestId("delete-password"), password);
  await waitFor(() => expect(screen.getByTestId("delete-forever")).toBeEnabled());
  await fireEvent.press(screen.getByTestId("delete-forever"));
};

describe("DeleteAccountSheet", () => {
  beforeAll(() => i18n.changeLanguage("ru"));

  beforeEach(() => useAccountStore.getState().markSignedIn());

  afterEach(async () => {
    await cleanup();
    mockServer.reset();
    useAccountStore.getState().reset();
  });

  test("asks for the password (decision 0052 #2)", async () => {
    await render(sheetWith(true), { wrapper: createQueryWrapper() });

    await fireEvent.press(screen.getByTestId("delete-continue"));

    expect(screen.getByText("Введи пароль, чтобы подтвердить удаление")).toBeOnTheScreen();
    expect(screen.getByTestId("delete-forever")).toBeDisabled();
  });

  test("keeps the account signed in after the deletion (decision 0058 #2)", async () => {
    const onDeleted = jest.fn();
    await render(sheetWith(true, onDeleted), { wrapper: createQueryWrapper() });

    await confirmWith("Signal2026");

    await waitFor(() => expect(onDeleted).toHaveBeenCalled());
    expect(useAccountStore.getState().hasLogin).toBe(true);
  });

  test("shows a wrong password under the field", async () => {
    const onDeleted = jest.fn();
    await render(sheetWith(true, onDeleted), { wrapper: createQueryWrapper() });

    await confirmWith("000000");

    expect(await screen.findByText("Неверный пароль")).toBeOnTheScreen();
    expect(onDeleted).not.toHaveBeenCalled();
    expect(useAccountStore.getState().hasLogin).toBe(true);
  });

  describe("without a password (decision 0129)", () => {
    const useYandexAccount = async () => {
      const { data: me } = await apiClient.GET("/me");
      mockServer.use(
        http.get(mockUrl("/me"), () => HttpResponse.json({ ...me, hasPassword: false })),
      );
    };

    const openConfirmation = async (onDeleted = jest.fn()) => {
      await render(sheetWith(true, onDeleted), { wrapper: createQueryWrapper() });
      await fireEvent.press(screen.getByTestId("delete-continue"));
      await waitFor(() => expect(screen.queryByTestId("delete-password")).toBeNull());
    };

    test("deletes the account without asking for a password (REL-44)", async () => {
      await useYandexAccount();
      const bodies: unknown[] = [];
      mockServer.use(
        http.delete(mockUrl("/me"), async ({ request }) => {
          bodies.push(await request.json());
          return HttpResponse.json({ purgeAfter: "2027-01-25T00:00:00Z" }, { status: 202 });
        }),
      );
      const onDeleted = jest.fn();
      await openConfirmation(onDeleted);

      await fireEvent.press(screen.getByTestId("delete-forever"));

      await waitFor(() => expect(onDeleted).toHaveBeenCalled());
      expect(bodies).toEqual([{}]);
    });

    test("asks to sign in again when the sign-in is not recent (REL-44)", async () => {
      await useYandexAccount();
      mockServer.use(
        http.delete(mockUrl("/me"), () =>
          HttpResponse.json({ error: { code: "reauth_required" } }, { status: 403 }),
        ),
      );
      const onDeleted = jest.fn();
      await openConfirmation(onDeleted);

      await fireEvent.press(screen.getByTestId("delete-forever"));

      expect(
        await screen.findByText("Войди заново, чтобы подтвердить изменение."),
      ).toBeOnTheScreen();
      expect(onDeleted).not.toHaveBeenCalled();
    });
  });

  test("starts again from «Что удалится» after a deletion (design 26.3)", async () => {
    const onDeleted = jest.fn();
    const Wrapper = createQueryWrapper();
    const { rerender } = await render(sheetWith(true, onDeleted), { wrapper: Wrapper });
    await confirmWith("Signal2026");
    await waitFor(() => expect(onDeleted).toHaveBeenCalled());

    await rerender(sheetWith(false, onDeleted));
    await rerender(sheetWith(true, onDeleted));

    expect(screen.getByText("Что удалится")).toBeOnTheScreen();
  });
});
