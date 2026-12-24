import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { http, HttpResponse } from "msw/http";

import { useAccountStore } from "@entities/session";
import { apiClient } from "@shared/api";
import { i18n } from "@shared/i18n";
import { formatNumber } from "@shared/lib";
import { mockServer, mockUrl } from "@shared/test-utils/api-mock";
import { createQueryWrapper } from "@shared/test-utils/query-wrapper";

import { exchangeCoins } from "../model/use-commerce";

import WalletScreen from "./wallet-screen";

jest.mock("expo-router", () => ({ router: { push: jest.fn(), back: jest.fn() } }));
const mockBrowser = jest.fn(async (_url: string) => ({ type: "dismiss" }));
jest.mock("expo-web-browser", () => ({ openBrowserAsync: (url: string) => mockBrowser(url) }));

const renderWallet = async () => {
  useAccountStore.getState().markSignedIn();
  await render(<WalletScreen />, { wrapper: createQueryWrapper() });
  await screen.findByTestId("exchange_100");
};
const terms = {
  id: "exchange_100",
  priceVersion: "economy_v2",
  gems: 100,
  coins: 2500,
  requestId: "91bd1351-8caf-4e8d-aeb7-4b4096532073",
};
beforeAll(() => i18n.changeLanguage("ru"));
afterEach(async () => {
  await cleanup();
  mockServer.reset();
  useAccountStore.getState().reset();
  mockBrowser.mockClear();
});
test("confirms exchange and updates both balances without enabling unconfigured payments", async () => {
  await renderWallet();
  expect(screen.queryByText("Купить изумруды")).toBeNull();
  await fireEvent.press(screen.getByTestId("exchange_100"));
  expect(screen.getByLabelText("Изумруды: 2640")).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId("confirm-operation"));
  expect(await screen.findByText("Обмен выполнен")).toBeOnTheScreen();
  expect(screen.getByLabelText("Изумруды: 2540")).toBeOnTheScreen();
  expect(screen.getByLabelText("Монеты: 20920")).toBeOnTheScreen();
});
test("formats the numbers in the exchange confirmation for the language (REL-17)", async () => {
  await renderWallet();
  await fireEvent.press(screen.getByTestId("exchange_100"));

  expect(
    screen.getByText(`Списать 100 изумр. и получить ${formatNumber(2500, "ru")} монет?`),
  ).toBeOnTheScreen();
});
test("replays an exchange once and rejects changed terms without spending twice", async () => {
  const first = await exchangeCoins(terms);
  expect(await exchangeCoins(terms)).toEqual(first);
  await expect(exchangeCoins({ ...terms, coins: 99 })).rejects.toMatchObject({ status: 409 });
  await expect(
    exchangeCoins({
      ...terms,
      requestId: "91bd1351-8caf-4e8d-aeb7-4b4096532074",
      priceVersion: "old",
    }),
  ).rejects.toMatchObject({ code: "price_changed" });
  expect((await apiClient.GET("/wallet")).data).toEqual({ coins: 20920, gems: 2540 });
});
test("verifies the order after checkout and never credits the wallet from the browser result", async () => {
  const pack = { id: "gems_100", gems: 100, kopecks: 21900 };
  const order = {
    ...pack,
    id: "order",
    packId: pack.id,
    test: true,
    checkoutUrl: "https://test.example/checkout",
    status: "pending",
    fulfillmentStatus: "pending",
  };
  let calls = 0;
  mockServer.use(
    http.get(mockUrl("/commerce/catalog"), () =>
      HttpResponse.json({
        priceVersion: "v2",
        offers: [pack],
        channels: [{ id: "yookassa", currency: "RUB", available: true, test: true }],
      }),
    ),
    http.post(mockUrl("/commerce/orders"), async ({ request }) => {
      const data = await request.json();
      expect(data).toMatchObject({
        requestId: request.headers.get("Idempotency-Key"),
        packId: pack.id,
        expectedGems: 100,
        expectedKopecks: 21900,
        priceVersion: "v2",
      });
      calls++;
      return HttpResponse.json(order);
    }),
    http.post(mockUrl("/commerce/orders/order/verify"), () => HttpResponse.json(order)),
    http.get(mockUrl("/commerce/orders/order"), () =>
      HttpResponse.json({ ...order, status: "succeeded", fulfillmentStatus: "fulfilled" }),
    ),
  );
  await renderWallet();
  await fireEvent.press(await screen.findByTestId("gems_100"));
  await act(async () => fireEvent.press(screen.getByTestId("confirm-operation")));
  await waitFor(() => expect(mockBrowser).toHaveBeenCalledWith(order.checkoutUrl));
  await waitFor(() =>
    expect(screen.getByRole("button", { name: "Проверить оплату" })).toBeEnabled(),
  );
  expect(screen.queryByText("Изумруды зачислены")).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Проверить оплату" }));
  expect(await screen.findByText("Изумруды зачислены")).toBeOnTheScreen();
  expect(calls).toBe(1);
});
