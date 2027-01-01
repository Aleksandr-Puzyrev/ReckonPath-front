import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { http, HttpResponse } from "msw/http";
import type { ReactNode } from "react";

import { arenaKeys, arenaQueryOptions } from "@entities/arena";
import { useMatchStore } from "@entities/match";
import type { MatchView } from "@entities/match";
import { i18n } from "@shared/i18n";
import {
  arenaHomeMock,
  doneMatchMock,
  mapMatchMock,
  mockServer,
  mockUrl,
} from "@shared/test-utils/api-mock";
import { createQueryWrapper } from "@shared/test-utils/query-wrapper";

import ArenaResultScreen from "./arena-result-screen";

const mockRouter = { back: jest.fn(), replace: jest.fn(), push: jest.fn() };
const mockInterstitial = { finishLevel: jest.fn(), showIfDue: jest.fn(async () => undefined) };
const mockParams = { id: "match-done" };

jest.mock("expo-router", () => ({
  get router() {
    return mockRouter;
  },
  useLocalSearchParams: () => mockParams,
}));
jest.mock("@shared/config", () => ({
  ...jest.requireActual("@shared/config"),
  HAS_ARENA_SERVER: true,
}));
jest.mock("@shared/ui/sheet", () => ({
  Sheet: ({ isOpen, children }: { isOpen: boolean; children: ReactNode }) =>
    isOpen ? children : null,
}));
jest.mock("@widgets/board", () => ({ BoardMapPreview: () => null }));
jest.mock("@features/show-interstitial", () => ({ useInterstitial: () => mockInterstitial }));

const finished = (view: MatchView) => useMatchStore.getState().receive(view);

const renderResult = () => render(<ArenaResultScreen />, { wrapper: createQueryWrapper() });

describe("ArenaResultScreen", () => {
  beforeAll(() => i18n.changeLanguage("ru"));

  beforeEach(() => {
    mockRouter.back.mockClear();
    mockRouter.push.mockClear();
    mockInterstitial.finishLevel.mockClear();
  });

  afterEach(async () => {
    await cleanup();
    useMatchStore.getState().reset();
    mockServer.reset();
  });

  test("shows the outcome, the reason, the trophies and the rewards of the server", async () => {
    const done = doneMatchMock();
    finished({ ...done, me: { ...done.me, moves: 9 } });
    await renderResult();

    expect(screen.getByText("Победа")).toBeOnTheScreen();
    expect(screen.getByText("Все сигналы найдены за 9 ходов")).toBeOnTheScreen();
    expect(screen.getByText("+16")).toBeOnTheScreen();
    expect(screen.getByText("кубков")).toBeOnTheScreen();
    expect(screen.getByText("+10 RP")).toBeOnTheScreen();
    expect(screen.getByText("+10 XP")).toBeOnTheScreen();
    expect(screen.getByText("+64")).toBeOnTheScreen();
    expect(screen.getByText(/Матч №1 за день/)).toBeOnTheScreen();
    expect(screen.getByText("Карта Kira")).toBeOnTheScreen();
  });

  test("finishes mentor training and continues to the editor without showing ranked rewards", async () => {
    const rulesSeen = jest.fn();
    mockServer.use(
      http.put(mockUrl("/arena/rules-seen"), () => {
        rulesSeen();
        return new HttpResponse(null, { status: 204 });
      }),
    );
    finished({ ...doneMatchMock(), kind: "training" });
    await renderResult();

    expect(screen.getByText("Отлично! Так и выигрывают дуэли")).toBeOnTheScreen();
    expect(screen.queryByTestId("result-trophies")).toBeNull();
    await fireEvent.press(screen.getByTestId("training-next"));

    await waitFor(() =>
      expect(mockRouter.replace).toHaveBeenCalledWith({
        pathname: "/arena/map/[id]",
        params: { id: "tutorial" },
      }),
    );
    expect(rulesSeen).toHaveBeenCalledTimes(1);
  });

  test("shows a friendly match without trophies, rewards or another fight (decision 0062 #21)", async () => {
    const done = doneMatchMock();
    if (done.result === undefined) throw new Error("No result");
    finished({
      ...done,
      friendly: true,
      result: { ...done.result, trophies: 0, coins: 0, gems: 0, xp: 0, rp: 0 },
    });
    await renderResult();

    expect(screen.getByText("Победа")).toBeOnTheScreen();
    expect(screen.getByText("Дружеский матч — кубки не изменились")).toBeOnTheScreen();
    expect(screen.queryByTestId("result-trophies")).toBeNull();
    expect(screen.queryByTestId("result-again")).toBeNull();
    expect(screen.getByTestId("result-arena")).toHaveTextContent("Назад");
  });

  test("leaves a friendly match without counting it for ads", async () => {
    finished({ ...doneMatchMock(), friendly: true });
    await renderResult();

    await fireEvent.press(screen.getByTestId("result-arena"));

    await waitFor(() => expect(mockRouter.back).toHaveBeenCalled());
    expect(mockInterstitial.finishLevel).not.toHaveBeenCalled();
    expect(mockInterstitial.showIfDue).not.toHaveBeenCalled();
  });

  test("names the new reasons of the backend", async () => {
    const done = doneMatchMock();
    if (done.result === undefined) throw new Error("No result");
    finished({ ...done, result: { ...done.result, outcome: "loss", reason: "timeouts" } });
    await renderResult();

    expect(screen.getByText("Поражение")).toBeOnTheScreen();
    expect(screen.getByText("Три пропуска хода")).toBeOnTheScreen();
  });

  test("shows an annulled match as its own state with a new fight", async () => {
    const done = doneMatchMock();
    if (done.result === undefined) throw new Error("No result");
    finished({
      ...done,
      result: { ...done.result, outcome: "draw", reason: "cancelled", trophies: 0 },
    });
    await renderResult();

    expect(screen.getByTestId("result-annulled")).toBeOnTheScreen();
    expect(screen.getByText("Матч аннулирован")).toBeOnTheScreen();
    expect(screen.getByText("Матч отменён, кубки не изменились")).toBeOnTheScreen();
    expect(screen.getByTestId("result-again")).toBeOnTheScreen();
    expect(screen.queryByTestId("result-trophies")).toBeNull();
  });

  test("shows the new division as its own moment with the reward", async () => {
    const done = doneMatchMock();
    if (done.result === undefined) throw new Error("No result");
    finished({
      ...done,
      result: {
        ...done.result,
        promotion: {
          league: "bronze",
          title: "Bronze",
          division: "II",
          min: 200,
          coins: 300,
          gems: 20,
        },
        trophyNow: 205,
        next: { league: "bronze", title: "Bronze", division: "I", min: 400 },
      },
    });
    await renderResult();

    expect(screen.getByText("205 кубков. До BRONZE I — 195.")).toBeOnTheScreen();
    expect(screen.getByText("Новый дивизион")).toBeOnTheScreen();
    expect(screen.getByText("BRONZE II")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("league-next"));
    expect(screen.queryByTestId("league-moment")).toBeNull();
  });

  test("compares the moves with the norm after a map match", async () => {
    mockParams.id = "match-map";
    const map = mapMatchMock({ status: "done", norm: 12 });
    finished({
      ...map,
      me: { ...map.me, moves: 9 },
      result: {
        outcome: "win",
        reason: "norm",
        trophies: 8,
        trophyNow: 128,
        league: { league: "bronze", title: "Bronze", division: "III", min: 0 },
        coins: 20,
        gems: 0,
        xp: 5,
        rp: 10,
      },
    });
    await renderResult();

    expect(screen.getByText("Ты: 9 ходов · Норма: 12")).toBeOnTheScreen();
    expect(screen.getByText("Карта Kira · твои тапы")).toBeOnTheScreen();
    mockParams.id = "match-done";
  });

  test("reads a finished match from the server after a restart", async () => {
    mockParams.id = "match-3";
    await renderResult();

    expect(await screen.findByText("Победа")).toBeOnTheScreen();
    mockParams.id = "match-done";
  });

  test("refreshes the cached arena after the finished match arrives", async () => {
    mockParams.id = "match-3";
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, gcTime: Infinity } },
    });
    const fetchArena = jest.fn(async () => ({ trophies: 2640 }));
    await client.fetchQuery({ queryKey: arenaKeys.all, queryFn: fetchArena });
    fetchArena.mockResolvedValue({ trophies: 2656 });

    try {
      await render(
        <QueryClientProvider client={client}>
          <ArenaResultScreen />
        </QueryClientProvider>,
      );

      expect(await screen.findByText("Победа")).toBeOnTheScreen();
      await waitFor(() => expect(client.getQueryData(arenaKeys.all)).toEqual({ trophies: 2656 }));
      expect(fetchArena).toHaveBeenCalledTimes(2);
    } finally {
      mockParams.id = "match-done";
    }
  });

  test("keeps the final trophies on return when the arena answers with an older snapshot", async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, gcTime: Infinity } },
    });
    const now = Date.now();
    const done = doneMatchMock({}, now);
    const previousArena = {
      ...arenaHomeMock([], now - 1000),
      match: { id: done.id, kind: done.kind, status: "play" },
    };
    const fetchArena = jest.fn(() => HttpResponse.json(previousArena));
    mockServer.use(http.get(mockUrl("/arena"), fetchArena));
    await client.fetchQuery(arenaQueryOptions());
    finished(done);

    await render(
      <QueryClientProvider client={client}>
        <ArenaResultScreen />
      </QueryClientProvider>,
    );
    await fireEvent.press(screen.getByTestId("result-arena"));

    await waitFor(() => expect(fetchArena).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(client.isFetching({ queryKey: arenaKeys.all })).toBe(0));
    expect(mockRouter.back).toHaveBeenCalled();
    expect(client.getQueryData(arenaQueryOptions().queryKey)).toMatchObject({
      trophies: done.result?.trophyNow,
      match: undefined,
    });
  });

  test("goes back to the arena without counting the match for ads", async () => {
    finished(doneMatchMock());
    await renderResult();

    await fireEvent.press(screen.getByTestId("result-arena"));

    await waitFor(() => expect(mockRouter.back).toHaveBeenCalled());
    expect(mockInterstitial.finishLevel).not.toHaveBeenCalled();
    expect(mockInterstitial.showIfDue).not.toHaveBeenCalled();
    expect(useMatchStore.getState().view).toBeNull();
  });
});
