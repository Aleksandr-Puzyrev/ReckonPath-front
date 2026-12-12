import { onlineManager } from "@tanstack/react-query";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { http, HttpResponse } from "msw/http";
import type { ReactNode } from "react";

import { useAccountStore } from "@entities/session";
import { i18n } from "@shared/i18n";
import { buyMockItem, equipMockItem } from "@shared/test-utils/buy-mock-item";
import { mockServer, mockUrl, setMockFriends } from "@shared/test-utils/api-mock";
import { createQueryWrapper } from "@shared/test-utils/query-wrapper";

import ProfileScreen from "./profile-screen";

const mockRouter = { push: jest.fn(), setParams: jest.fn() };
let mockParams: { notice?: string } = {};

jest.mock("expo-router", () => ({
  get router() {
    return mockRouter;
  },
  useLocalSearchParams: () => mockParams,
  useIsFocused: () => true,
}));
jest.mock("@shared/ui/sheet", () => ({
  Sheet: ({ isOpen, children }: { isOpen: boolean; children: ReactNode }) =>
    isOpen ? children : null,
}));
jest.mock("@widgets/board", () => ({ BoardTryout: () => null }));

const renderProfile = async () => {
  useAccountStore.getState().markSignedIn();
  await render(<ProfileScreen />, { wrapper: createQueryWrapper() });
  await screen.findByText("Player4821");
};

const renderGuest = async () => {
  await render(<ProfileScreen />, { wrapper: createQueryWrapper() });
  await screen.findByText("Гость");
};

const buyReef = async () => {
  await buyMockItem("reef", { emeralds: 480 });
};

describe("ProfileScreen", () => {
  beforeAll(() => i18n.changeLanguage("ru"));

  beforeEach(() => {
    mockRouter.push.mockClear();
    mockParams = {};
  });

  afterEach(async () => {
    await cleanup();
    mockServer.reset();
    useAccountStore.getState().reset();
    await act(async () => onlineManager.setOnline(true));
  });

  test("opens the nickname change by a tap on the nickname (Part 4 §10.1)", async () => {
    await renderProfile();

    await fireEvent.press(screen.getByTestId("profile-nickname"));

    expect(mockRouter.push).toHaveBeenCalledWith("/profile/nickname");
  });

  test("shows the friends with the request badge and opens them (design 23.1, decision 0062 #13)", async () => {
    await renderProfile();

    const row = await screen.findByTestId("profile-friends");
    expect(row).toHaveTextContent(/Друзья · 3 · 2 онлайн/);
    expect(screen.getByTestId("profile-friends-badge")).toHaveTextContent("2");
    await fireEvent.press(row);

    expect(mockRouter.push).toHaveBeenCalledWith("/friends");
  });

  test("shows no badge without incoming requests", async () => {
    setMockFriends({ requests: [] });
    await renderProfile();

    await screen.findByTestId("profile-friends");
    expect(screen.queryByTestId("profile-friends-badge")).toBeNull();
  });

  test("confirms a changed nickname (decision 0059 #7)", async () => {
    mockParams = { notice: "nicknameChanged" };

    await renderProfile();

    expect(screen.getByText("Ник изменён")).toBeOnTheScreen();
  });

  test("shows a guest without server data or a collection (decision 0051 #6)", async () => {
    await renderGuest();

    expect(screen.getByText("Гость")).toBeOnTheScreen();
    expect(screen.getByText("Сохрани прогресс")).toBeOnTheScreen();
    expect(screen.queryByText("Коллекция")).toBeNull();
    expect(screen.queryByText(/XP/)).toBeNull();
    expect(screen.queryByTestId("profile-nickname")).toBeNull();
  });

  test("leads a guest to the sign-up and sign-in forms (decision 0024 #4)", async () => {
    await renderGuest();

    await fireEvent.press(screen.getByTestId("guest-sign-up"));
    await fireEvent.press(screen.getByTestId("guest-sign-in"));

    expect(mockRouter.push).toHaveBeenNthCalledWith(1, "/account/sign-up");
    expect(mockRouter.push).toHaveBeenNthCalledWith(2, "/account/sign-in");
  });

  test("opens the settings (design 23.1, decision 0040 #5)", async () => {
    await renderProfile();

    await fireEvent.press(screen.getByTestId("profile-settings"));

    expect(mockRouter.push).toHaveBeenCalledWith("/settings");
  });

  test("shows no guest card for an account with a login (decision 0050 #9)", async () => {
    useAccountStore.getState().markSignedIn();
    mockServer.use(
      http.get(mockUrl("/me"), () =>
        HttpResponse.json({
          nickname: "Nova_58",
          isGuest: false,
          level: 58,
          xp: 340,
          xpToNext: 475,
          wallet: { emeralds: 0, coins: 0 },
        }),
      ),
    );
    await render(<ProfileScreen />, { wrapper: createQueryWrapper() });

    expect(await screen.findByText("Уровень 58")).toBeOnTheScreen();
    expect(screen.queryByTestId("guest-sign-up")).toBeNull();
  });

  test("shows the existing collection slots and all three effect slots (decision 0096)", async () => {
    await renderProfile();

    expect(screen.getAllByRole("button", { name: /: По умолчанию$/ })).toHaveLength(17);
    expect(screen.getByLabelText("Буй: По умолчанию")).toBeOnTheScreen();
    for (const slot of ["fxClick", "fxReveal", "fxVictory"]) {
      expect(screen.getByTestId(`collection-${slot}`)).toBeOnTheScreen();
    }
  });

  test.each([
    ["fxClick", "sonar", "Сонар", { coins: 4000 }],
    ["fxReveal", "sparks", "Искры", { emeralds: 1040 }],
    ["fxVictory", "beacon_w", "Маяк", { emeralds: 200 }],
  ] as const)("equips and removes a purchased %s effect", async (slot, key, title, price) => {
    await buyMockItem(key, price);
    await renderProfile();
    await fireEvent.press(screen.getByTestId(`collection-${slot}`));
    await fireEvent.press(await screen.findByTestId(`slot-${key}`));
    await screen.findByText(`Экипировано: ${title}`);
    expect(screen.getByTestId(`slot-${key}`)).toBeSelected();
    await fireEvent.press(screen.getByTestId("slot-default"));
    await waitFor(() => expect(screen.getByTestId("slot-default")).toBeSelected());
  });

  test("selects up to three owned badges and can replace a selected one", async () => {
    const items = ["daily", "league", "campaign", "bought"].map((id) => ({
      id,
      title: id,
      image: `/badges/images/${id}.png`,
    }));
    let selected = items.slice(0, 3);
    const select = jest.fn(async ({ request }: { request: Request }) => {
      const { ids } = await request.json();
      selected = items.filter(({ id }) => ids.includes(id));
      return HttpResponse.json({ badges: selected });
    });
    mockServer.use(
      http.get(mockUrl("/me/badges"), () => HttpResponse.json({ items, selected })),
      http.put(mockUrl("/me/badges"), select),
    );
    await renderProfile();
    await fireEvent.press(screen.getByTestId("profile-badges"));
    const bought = await screen.findByTestId("profile-badge-bought");
    expect(bought).toBeDisabled();
    await fireEvent.press(screen.getByTestId("profile-badge-daily"));
    await waitFor(() => expect(screen.getByTestId("profile-badge-bought")).toBeEnabled());
    await fireEvent.press(screen.getByTestId("profile-badge-bought"));
    await waitFor(() => expect(screen.getByTestId("profile-badge-bought")).toBeChecked());
    expect(select).toHaveBeenCalledTimes(2);
  });

  test("equips an owned item from the slot sheet", async () => {
    await buyReef();
    await renderProfile();

    await fireEvent.press(screen.getByTestId("collection-field"));
    await act(async () => fireEvent.press(await screen.findByTestId("slot-reef")));

    expect(await screen.findByText("Экипировано: Коралловый риф")).toBeOnTheScreen();
    await waitFor(() => expect(screen.getByLabelText("Поле: Коралловый риф")).toBeOnTheScreen());
  });

  test("puts the default item back", async () => {
    await buyReef();
    await equipMockItem("board", "reef");
    await renderProfile();
    await screen.findByLabelText("Поле: Коралловый риф");

    await fireEvent.press(screen.getByTestId("collection-field"));
    await act(async () => fireEvent.press(screen.getByTestId("slot-default")));

    await waitFor(() => expect(screen.getByLabelText("Поле: По умолчанию")).toBeOnTheScreen());
  });

  test("disables the choice offline", async () => {
    await buyReef();
    await renderProfile();
    await act(async () => onlineManager.setOnline(false));

    await fireEvent.press(screen.getByTestId("collection-field"));

    expect(await screen.findByTestId("slot-reef")).toBeDisabled();
    expect(screen.getByText("Нужен интернет")).toBeOnTheScreen();
  });

  test("opens the shop from the slot sheet", async () => {
    await renderProfile();
    await fireEvent.press(screen.getByTestId("collection-field"));

    await fireEvent.press(screen.getByRole("button", { name: "Ещё в витрине" }));

    expect(mockRouter.push).toHaveBeenCalledWith("/shop");
  });

  test("shows a skeleton while the player's data loads", async () => {
    useAccountStore.getState().markSignedIn();
    let release = () => {};
    const isReleased = new Promise<void>((resolve) => {
      release = resolve;
    });
    mockServer.use(
      http.get(mockUrl("/me"), async () => {
        await isReleased;
        return undefined;
      }),
    );
    await render(<ProfileScreen />, { wrapper: createQueryWrapper() });

    expect(
      screen.getByTestId("profile-skeleton", { includeHiddenElements: true }),
    ).toBeOnTheScreen();
    release();
    await screen.findByText("Player4821");
  });
});
