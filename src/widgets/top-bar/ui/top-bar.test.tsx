import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { http, HttpResponse } from "msw/http";
import type { ReactNode } from "react";

import { useAccountStore } from "@entities/session";
import { i18n } from "@shared/i18n";
import { mockServer, mockUrl } from "@shared/test-utils/api-mock";

import TopBar from "./top-bar";

const renderBar = async (onWalletPress: () => void) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  await render(<TopBar onWalletPress={onWalletPress} />, { wrapper });
  await waitFor(() => expect(queryClient.isFetching()).toBe(0));
  // Query updates reach the component on the next macrotask (обновления запроса доходят до компонента на следующей макрозадаче).
  await act(() => new Promise((resolve) => setTimeout(resolve, 0)));
};

describe("TopBar", () => {
  beforeAll(() => i18n.changeLanguage("ru"));

  beforeEach(() => useAccountStore.getState().markSignedIn());

  afterEach(() => {
    mockServer.reset();
    useAccountStore.getState().reset();
  });

  test("hides a guest's wallet even with an account's balance cached (decision 0051 #2)", async () => {
    useAccountStore.getState().reset();
    await renderBar(jest.fn());

    expect(screen.queryByTestId("wallet-emeralds")).toBeNull();
    expect(screen.queryByTestId("wallet-coins")).toBeNull();
  });

  test("shows the brand", async () => {
    await renderBar(jest.fn());

    expect(screen.getByLabelText("Знак Reckon Path")).toBeOnTheScreen();
    expect(screen.getByText("SIGNAL HUNT")).toBeOnTheScreen();
  });

  test.each([
    { slot: 90, brand: 120, opacity: 0 },
    { slot: 150, brand: 120, opacity: 1 },
  ])(
    "shows the brand of $brand pt in $slot pt with opacity $opacity (REL-41)",
    async ({ slot, brand, opacity }) => {
      await renderBar(jest.fn());
      const layout = (width: number) => ({ nativeEvent: { layout: { width } } });

      await fireEvent(screen.getByTestId("brand-slot"), "layout", layout(slot));
      await fireEvent(screen.getByTestId("brand-text"), "layout", layout(brand));

      expect(screen.getByTestId("brand-text")).toHaveStyle({ opacity });
    },
  );

  test("shows the balance from the wallet (LVL-26, decision 0055 #1)", async () => {
    await renderBar(jest.fn());

    expect(screen.getByLabelText("Изумруды: 2640")).toBeOnTheScreen();
    expect(screen.getByLabelText("Монеты: 18420")).toBeOnTheScreen();
  });

  test("hides the balance until it arrives", async () => {
    mockServer.use(http.get(mockUrl("/wallet"), () => HttpResponse.error()));
    await renderBar(jest.fn());

    expect(screen.queryByTestId("wallet-emeralds")).toBeNull();
    expect(screen.queryByTestId("wallet-coins")).toBeNull();
  });

  test.each(["wallet-emeralds", "wallet-coins"])("opens the wallet from %s", async (testID) => {
    const onWalletPress = jest.fn();
    await renderBar(onWalletPress);

    await fireEvent.press(screen.getByTestId(testID));

    expect(onWalletPress).toHaveBeenCalled();
  });
});
