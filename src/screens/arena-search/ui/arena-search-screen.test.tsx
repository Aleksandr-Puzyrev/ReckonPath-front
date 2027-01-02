import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { http, HttpResponse } from "msw/http";
import { AppState } from "react-native";
import type { AppStateStatus } from "react-native";

import { useMatchStore } from "@entities/match";
import { i18n } from "@shared/i18n";
import { matchViewMock, mockServer, mockUrl } from "@shared/test-utils/api-mock";
import { createQueryWrapper } from "@shared/test-utils/query-wrapper";

import ArenaSearchScreen from "./arena-search-screen";

const mockRouter = { replace: jest.fn(), back: jest.fn(), push: jest.fn() };

jest.mock("expo-router", () => ({
  get router() {
    return mockRouter;
  },
}));
jest.mock("@shared/config", () => ({
  ...jest.requireActual("@shared/config"),
  HAS_ARENA_SERVER: true,
}));
jest.mock("@shared/ws", () => ({
  arenaSocket: {
    open: () => undefined,
    close: () => undefined,
    onEvent: () => () => undefined,
    onReconnect: () => () => undefined,
  },
}));
jest.mock("@widgets/board", () => ({ BoardMapPreview: () => null }));

const SECOND_MS = 1000;

const queueAt = (now: number, waited: number) => ({
  joinedAt: new Date(now - waited * SECOND_MS).toISOString(),
  serverTime: new Date(now).toISOString(),
  mapOfferAt: new Date(now + (10 - waited) * SECOND_MS).toISOString(),
  botAt: new Date(now + (20 - waited) * SECOND_MS).toISOString(),
  format: matchViewMock().format,
});

const renderSearch = (waited: number) => {
  useMatchStore.getState().receiveQueue(queueAt(Date.now(), waited));
  return render(<ArenaSearchScreen />, { wrapper: createQueryWrapper() });
};

const countLeaves = () => {
  const onLeave = jest.fn();
  mockServer.use(
    http.delete(mockUrl("/arena/queue"), () => {
      onLeave();
      return new HttpResponse(null, { status: 204 });
    }),
  );
  return onLeave;
};

const appStateSpy = jest.spyOn(AppState, "addEventListener");

const emitAppState = (state: AppStateStatus) =>
  act(async () => {
    AppState.currentState = state;
    appStateSpy.mock.calls.forEach(([, listener]) => listener(state));
  });

describe("ArenaSearchScreen", () => {
  beforeAll(() => i18n.changeLanguage("ru"));

  beforeEach(() => {
    mockRouter.replace.mockClear();
    mockRouter.back.mockClear();
    appStateSpy.mockClear();
    AppState.currentState = "active";
  });

  afterEach(async () => {
    await cleanup();
    useMatchStore.getState().reset();
    mockServer.reset();
  });

  test("counts the wait from joinedAt by the server clock and shows the format", async () => {
    await renderSearch(7);

    expect(screen.getByText("Ищем соперника…")).toBeOnTheScreen();
    expect(screen.getByTestId("search-line")).toHaveTextContent("0:07 · 6×6 · BRONZE · 1 цель");
    expect(screen.queryByTestId("search-vs-map")).toBeNull();
  });

  test("offers the map match from mapOfferAt and opens it", async () => {
    await renderSearch(12);

    await fireEvent.press(screen.getByTestId("search-vs-map"));

    await waitFor(() =>
      expect(mockRouter.replace).toHaveBeenCalledWith({
        pathname: "/arena/match/[id]",
        params: { id: "match-map" },
      }),
    );
  });

  test("cancels the search with DELETE /arena/queue", async () => {
    const calls: string[] = [];
    mockServer.use(
      http.delete(mockUrl("/arena/queue"), () => {
        calls.push("leave");
        return new HttpResponse(null, { status: 204 });
      }),
    );
    await renderSearch(3);

    await fireEvent.press(screen.getByTestId("search-cancel"));

    await waitFor(() => expect(mockRouter.back).toHaveBeenCalled());
    expect(calls).toEqual(["leave"]);
    expect(useMatchStore.getState().queue).toBeNull();
  });

  test("cancels the search when the app goes to the background (REL-80)", async () => {
    const onLeave = countLeaves();
    await renderSearch(3);

    await emitAppState("background");

    await waitFor(() => expect(useMatchStore.getState().queue).toBeNull());
    expect(onLeave).toHaveBeenCalledTimes(1);
  });

  test("closes the cancelled search only when the app is active again (REL-80)", async () => {
    countLeaves();
    const onCurrent = jest.fn();
    mockServer.use(
      http.get(mockUrl("/arena/matches/current"), () => {
        onCurrent();
        return new HttpResponse(null, { status: 204 });
      }),
    );
    await renderSearch(3);

    await emitAppState("background");
    await waitFor(() => expect(useMatchStore.getState().queue).toBeNull());
    expect(mockRouter.back).not.toHaveBeenCalled();
    expect(screen.queryByText("Сигнал захвачен")).toBeNull();

    await emitAppState("active");
    expect(mockRouter.back).toHaveBeenCalledTimes(1);
    expect(onCurrent).not.toHaveBeenCalled();
  });

  test("keeps the search while the app is only inactive or a rival is already found (REL-80)", async () => {
    const onLeave = countLeaves();
    await renderSearch(3);

    await emitAppState("inactive");
    await act(async () => useMatchStore.getState().receiveQueue(null));
    await emitAppState("background");

    expect(onLeave).not.toHaveBeenCalled();
    expect(mockRouter.back).not.toHaveBeenCalled();
  });

  test("moves on to the match once a rival is found", async () => {
    await renderSearch(3);

    await act(async () => useMatchStore.getState().receive(matchViewMock({ id: "m-found" })));

    expect(mockRouter.replace).toHaveBeenCalledWith({
      pathname: "/arena/match/[id]",
      params: { id: "m-found" },
    });
  });

  test("shows the locked signal once the bot is due", async () => {
    await renderSearch(21);

    expect(screen.getByText("Сигнал захвачен")).toBeOnTheScreen();
    expect(
      await screen.findByText("Соперник не найден за 20 с — играем с тренировочным"),
    ).toBeOnTheScreen();
    expect(screen.queryByTestId("search-vs-map")).toBeNull();
  });

  test("keeps the locked signal when the queue is gone before the match arrives", async () => {
    await renderSearch(5);

    await act(async () => useMatchStore.getState().receiveQueue(null));

    expect(screen.getByText("Сигнал захвачен")).toBeOnTheScreen();
    expect(screen.queryByTestId("search-line")).toBeNull();
  });

  test("reads the current match when the queue is gone without a pushed match", async () => {
    mockServer.use(
      http.get(mockUrl("/arena/matches/current"), () =>
        HttpResponse.json(matchViewMock({ id: "m-dropped" })),
      ),
    );
    await renderSearch(5);

    await act(async () => useMatchStore.getState().receiveQueue(null));

    await waitFor(() =>
      expect(mockRouter.replace).toHaveBeenCalledWith({
        pathname: "/arena/match/[id]",
        params: { id: "m-dropped" },
      }),
    );
  });

  test("reads the current match once the bot is due, in case the push was lost", async () => {
    mockServer.use(
      http.get(mockUrl("/arena/matches/current"), () =>
        HttpResponse.json(
          matchViewMock({ id: "m-bot", rival: { ...matchViewMock().rival, bot: true } }),
        ),
      ),
    );
    await renderSearch(21);

    await waitFor(() =>
      expect(mockRouter.replace).toHaveBeenCalledWith({
        pathname: "/arena/match/[id]",
        params: { id: "m-bot" },
      }),
    );
  });
});
