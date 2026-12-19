import { focusManager, onlineManager } from "@tanstack/react-query";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react-native";
import { http, HttpResponse } from "msw/http";
import type { ReactNode } from "react";
import { View as MockView } from "react-native";

import { i18n } from "@shared/i18n";
import { buyMockItem, equipMockItem } from "@shared/test-utils/buy-mock-item";
import { mockServer, mockUrl } from "@shared/test-utils/api-mock";
import { createQueryWrapper } from "@shared/test-utils/query-wrapper";

import ShopScreen from "./shop-screen";

const DAY_MS = 86_400_000;

jest.mock("expo-router", () => ({ router: { push: jest.fn() }, useLocalSearchParams: () => ({}) }));
jest.mock("@shared/ui/sheet", () => ({
  Sheet: ({ isOpen, children }: { isOpen: boolean; children: ReactNode }) =>
    isOpen ? children : null,
}));
jest.mock("@widgets/board", () => ({
  BoardPreview: () => <MockView testID="shop-board-preview" />,
  BoardTryout: () => null,
}));

const renderShop = async () => {
  await render(<ShopScreen />, { wrapper: createQueryWrapper() });
  await screen.findByText("Ночной сигнал");
};

const openTab = (label: string) => fireEvent.press(screen.getByRole("tab", { name: label }));

describe("ShopScreen", () => {
  beforeAll(() => i18n.changeLanguage("ru"));

  afterEach(async () => {
    // Unmounted first: going back online resumes paused requests, which would update the screen (сначала размонтируется: возврат сети возобновляет приостановленные запросы, и они обновили бы экран).
    await cleanup();
    mockServer.reset();
    await act(async () => onlineManager.setOnline(true));
    focusManager.setFocused(undefined);
    jest.useRealTimers();
  });

  test("shows the hero, the limited drop with its timer and the first tab", async () => {
    await renderShop();

    expect(screen.getByText("Собери свой сигнал.")).toBeOnTheScreen();
    expect(screen.getByText("LIMITED DROP")).toBeOnTheScreen();
    expect(screen.getByText("Набор «Шторм»")).toBeOnTheScreen();
    expect(screen.getByText("5 дней")).toBeOnTheScreen();
    expect(
      screen.getByLabelText(/^Ночной сигнал, Поле · в матче, Легендарный, Изумруды: 1680, 5д/),
    ).toBeOnTheScreen();
  });

  test("hides the effects tab and effect items (decision 0022 #6)", async () => {
    await renderShop();

    expect(screen.queryByRole("tab", { name: "Эффекты" })).toBeNull();
    expect(screen.queryByText("Искры")).toBeNull();
  });

  test("filters a tab by kind and resets to all on a tab switch (decision 0094)", async () => {
    await renderShop();
    await openTab("Элементы");

    await fireEvent.press(screen.getByRole("button", { name: "stream" }));

    expect(screen.getByText("Ледяной ручей")).toBeOnTheScreen();
    expect(screen.queryByText("Неоновый забор")).toBeNull();

    await openTab("Поля");
    await openTab("Элементы");

    expect(screen.getByText("Неоновый забор")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "all", selected: true })).toBeOnTheScreen();
  });

  test.each(["heavy", "rock", "beacon"])(
    "shows the catalogue art for animated %s with a mini board fallback",
    async (kind) => {
      const image = `/shop/files/${"b".repeat(64)}.png`;
      const item = {
        key: `animated-${kind}`,
        kind,
        tab: "elements",
        title: "Анимированный элемент",
        description: "",
        rarity: "epic",
        currency: "coins",
        price: 1000,
        owned: false,
        equipped: false,
        render: "lottie",
        animation: `/shop/files/${"a".repeat(64)}.json`,
      };
      mockServer.use(
        http.get(mockUrl("/shop"), () =>
          HttpResponse.json({
            serverTime: new Date().toISOString(),
            wallet: { gems: 0, coins: 0 },
            tabs: [],
            items: [
              { ...item, image },
              { ...item, key: `animated-${kind}-no-image`, title: "Элемент без превью" },
            ],
          }),
        ),
      );
      await render(<ShopScreen />, { wrapper: createQueryWrapper() });

      const card = await screen.findByRole("button", { name: /^Анимированный элемент,/ });
      const fallback = screen.getByRole("button", { name: /^Элемент без превью,/ });
      const catalogueImage = within(card).getByTestId("offer-preview-image");
      expect(catalogueImage).toHaveProp("source", [{ uri: expect.stringContaining(image) }]);
      expect(within(fallback).getByTestId("shop-board-preview")).toBeOnTheScreen();

      await fireEvent(catalogueImage, "error", {
        nativeEvent: { error: "Preview failed to load" },
      });

      expect(within(card).getByTestId("shop-board-preview")).toBeOnTheScreen();
    },
  );

  test("marks owned and equipped items and puts them last", async () => {
    await buyMockItem("reef", { emeralds: 480 });
    await buyMockItem("garden", { emeralds: 520 });
    await equipMockItem("board", "garden");
    await renderShop();

    await openTab("Поля");

    expect(screen.getByText("Есть")).toBeOnTheScreen();
    expect(screen.getByText("Надето")).toBeOnTheScreen();
    expect(screen.getByLabelText("Коралловый риф, Поле · в матче, Редкий, Есть")).toBeOnTheScreen();
    expect(
      screen.getByLabelText("Сад на закате, Поле · в матче, Редкий, Надето"),
    ).toBeOnTheScreen();
    const names = screen
      .getAllByRole("button")
      .map(({ props }) => String(props.accessibilityLabel).split(", ")[0]);
    expect(names.slice(-2)).toEqual(["Коралловый риф", "Сад на закате"]);
  });

  test("hides owned items with the chip", async () => {
    await buyMockItem("reef", { emeralds: 480 });
    await renderShop();
    await openTab("Поля");

    await fireEvent.press(screen.getByRole("checkbox", { name: "Скрыть купленное" }));

    expect(screen.queryByText("Коралловый риф")).toBeNull();
    expect(screen.getByText("Изумрудный ручей")).toBeOnTheScreen();
  });

  test("builds the bundles tab from the bundles", async () => {
    await renderShop();

    await openTab("Наборы");

    expect(screen.getAllByText("Набор").length).toBeGreaterThan(0);
    expect(screen.getByLabelText(/^Набор «Сад», Набор, Редкий, Изумруды: 560$/)).toBeOnTheScreen();
  });

  test("drops an ended offer after the next refresh (E3-3)", async () => {
    jest.useFakeTimers({ advanceTimers: true });
    await renderShop();
    jest.setSystemTime(Date.now() + 7 * DAY_MS);

    await act(async () => {
      focusManager.setFocused(false);
      focusManager.setFocused(true);
    });

    await waitFor(() => expect(screen.queryByRole("tab", { name: "Эксклюзив" })).toBeNull());
    expect(screen.queryByText("Ночной сигнал")).toBeNull();
    expect(screen.getByRole("tab", { name: "Элементы" })).toBeOnTheScreen();
    expect(screen.queryByText("LIMITED DROP")).toBeNull();
  });

  test("shows the catalogue error with its request ID and retries", async () => {
    mockServer.use(
      http.get(mockUrl("/shop"), () =>
        HttpResponse.json(
          { error: { code: "internal_error" } },
          { status: 500, headers: { "X-Request-Id": "catalog-8f2a" } },
        ),
      ),
    );
    await render(<ShopScreen />, { wrapper: createQueryWrapper() });
    const retry = await screen.findByTestId("shop-retry");
    expect(screen.getByText("Не удалось загрузить каталог")).toBeOnTheScreen();
    expect(screen.getByText("INTERNAL_ERROR · 500 catalog-8f2a")).toBeOnTheScreen();
    mockServer.reset();
    const response = Promise.withResolvers<void>();
    mockServer.use(
      http.get(mockUrl("/shop"), async () => {
        await response.promise;
        return undefined;
      }),
    );

    await act(async () => fireEvent.press(retry));
    try {
      expect(
        await screen.findByTestId("shop-grid-skeleton", { includeHiddenElements: true }),
      ).toBeOnTheScreen();
    } finally {
      await act(async () => response.resolve());
    }

    expect(await screen.findByText("Ночной сигнал")).toBeOnTheScreen();
  });

  test("keeps the cached catalog offline with its update time (NET-06)", async () => {
    await renderShop();

    await act(async () => onlineManager.setOnline(false));

    expect(screen.getByText(/^Обновлено /)).toBeOnTheScreen();
    expect(screen.getByText("Ночной сигнал")).toBeOnTheScreen();
  });

  test("says there is no network when nothing is cached (NET-06)", async () => {
    await act(async () => onlineManager.setOnline(false));
    mockServer.use(http.get(mockUrl("/shop"), () => HttpResponse.error()));

    await render(<ShopScreen />, { wrapper: createQueryWrapper() });

    expect(
      await screen.findByText("Нет сети. Кампания и дейли работают без интернета"),
    ).toBeOnTheScreen();
  });
});
