import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { http, HttpResponse } from "msw/http";
import type { ReactNode } from "react";

import { useMatchStore } from "@entities/match";
import type { MatchView } from "@entities/match";
import { useSettingsStore } from "@entities/settings";
import { i18n } from "@shared/i18n";
import {
  mapMatchMock,
  matchViewMock,
  mockServer,
  mockUrl,
  passMockLevels,
  playingMatchMock,
  setMockMatch,
} from "@shared/test-utils/api-mock";
import { ScreenFocusContext } from "@shared/ui/screen-focus";
import { createQueryWrapper } from "@shared/test-utils/query-wrapper";
import type { ArenaCommand, ArenaEvent } from "@shared/ws";

import ArenaMatchScreen from "./arena-match-screen";

const mockRouter = { back: jest.fn(), replace: jest.fn(), push: jest.fn(), dismissTo: jest.fn() };
const mockParams = { id: "match-live" };
const mockSend = jest.fn((_command: ArenaCommand) => true);
const mockListeners = new Set<(event: ArenaEvent) => void>();

jest.mock("expo-router", () => ({
  get router() {
    return mockRouter;
  },
  useLocalSearchParams: () => mockParams,
}));
jest.mock("expo-keep-awake", () => ({ useKeepAwake: () => undefined }));
jest.mock("@shared/config", () => ({
  ...jest.requireActual("@shared/config"),
  HAS_ARENA_SERVER: true,
}));
jest.mock("@shared/ws", () => ({
  ...jest.requireActual("@shared/ws"),
  arenaSocket: {
    open: () => undefined,
    close: () => undefined,
    send: (command: ArenaCommand) => mockSend(command),
    onEvent: (listener: (event: ArenaEvent) => void) => {
      mockListeners.add(listener);
      return () => mockListeners.delete(listener);
    },
    onReconnect: () => () => undefined,
  },
}));
jest.mock("@shared/ui/sheet", () => ({
  Sheet: ({ isOpen, children }: { isOpen: boolean; children: ReactNode }) =>
    isOpen ? children : null,
}));
const mockFx = { detonate: jest.fn(), play: jest.fn(), tap: jest.fn(), reveal: jest.fn() };
const mockRemote: { ownerSkins: unknown[]; size: number } = { ownerSkins: [], size: 0 };

jest.mock("@widgets/board", () => ({
  useBoardFx: () => mockFx,
  BoardMapPreview: ({ testID }: { testID?: string }) => {
    const { View } = jest.requireActual("react-native");
    return <View testID={testID} />;
  },
  BoardRemote: ({
    onCellPress,
    onCellLongPress,
    ownerSkins,
    size,
  }: {
    onCellPress: (idx: number) => void;
    onCellLongPress: (idx: number) => void;
    ownerSkins: unknown[];
    size: number;
  }) => {
    const { Pressable } = jest.requireActual("react-native");
    mockRemote.ownerSkins = ownerSkins;
    mockRemote.size = size;
    return (
      <Pressable
        testID="cell-7"
        onPress={() => onCellPress(7)}
        onLongPress={() => onCellLongPress(7)}
      />
    );
  },
}));

const receive = (view: MatchView) => act(() => useMatchStore.getState().receive(view));

const renderMatch = async (view: MatchView, boardArea = { width: 320, height: 320 }) => {
  useMatchStore.getState().receive(view);
  await render(<ArenaMatchScreen />, { wrapper: createQueryWrapper() });
  const area = screen.queryByTestId("match-board-area");
  if (area !== null) {
    await fireEvent(area, "layout", { nativeEvent: { layout: boardArea } });
  }
};

const trackTaps = () => {
  const taps: unknown[] = [];
  mockServer.use(
    http.post(mockUrl("/arena/matches/:id/tap"), async ({ request }) => {
      taps.push(await request.json());
      return HttpResponse.json(playingMatchMock({ seq: 6, turn: "rival" }));
    }),
  );
  return taps;
};

describe("ArenaMatchScreen", () => {
  beforeAll(() => i18n.changeLanguage("ru"));

  beforeEach(() => {
    jest.clearAllMocks();
    mockRouter.replace.mockClear();
    mockRouter.push.mockClear();
    mockParams.id = "match-live";
  });

  afterEach(async () => {
    await cleanup();
    useMatchStore.getState().reset();
    useSettingsStore.getState().reset();
    mockServer.reset();
  });

  describe("when the match does not load (REL-75)", () => {
    const failOnce = () =>
      mockServer.use(
        http.get(mockUrl("/arena/matches/current"), () => HttpResponse.json(null, { status: 500 })),
      );

    test("offers a retry that opens the match", async () => {
      failOnce();
      await render(<ArenaMatchScreen />, { wrapper: createQueryWrapper() });
      const retry = await screen.findByTestId("match-retry");
      mockServer.use(
        http.get(mockUrl("/arena/matches/current"), () =>
          HttpResponse.json(playingMatchMock({ seq: 5 })),
        ),
      );

      await fireEvent.press(retry);

      expect(await screen.findByTestId("match-board-area")).toBeOnTheScreen();
    });

    test("lets the player leave to the arena", async () => {
      failOnce();
      await render(<ArenaMatchScreen />, { wrapper: createQueryWrapper() });

      await fireEvent.press(await screen.findByTestId("match-leave"));

      expect(mockRouter.dismissTo).toHaveBeenCalledWith("/arena");
    });
  });

  test("fits the board into the height a small phone leaves (REL-60)", async () => {
    await renderMatch(playingMatchMock(), { width: 343, height: 300 });

    expect(mockRemote.size).toBe(300);
  });

  test("explains turn taking and disallows surrender in the mentor match", async () => {
    const view = playingMatchMock({ kind: "training", opponentMuted: false });
    await renderMatch({ ...view, me: { ...view.me, moves: 0 } });

    expect(screen.getByText("Тапни любую клетку")).toBeOnTheScreen();
    expect(screen.queryByTestId("match-emotes")).toBeNull();
    await fireEvent.press(screen.getByTestId("match-menu"));
    expect(screen.getByText("Сдаться нельзя — это тренировка")).toBeOnTheScreen();
    expect(screen.queryByTestId("match-surrender")).toBeNull();
  });

  test("sends emotes in PvP and hides the opponent's emotes after the mute is confirmed", async () => {
    const view = playingMatchMock({ opponentMuted: false });
    const time = new Date(Date.parse(view.serverTime) + 1000).toISOString();
    const pushEvent = (event: ArenaEvent) =>
      act(() => mockListeners.forEach((listener) => listener(event)));
    await renderMatch(view);

    await fireEvent.press(screen.getByTestId("match-emotes"));
    await fireEvent.press(screen.getByRole("button", { name: "Хорош!" }));
    expect(mockSend).toHaveBeenCalledWith({ t: "match.emote", d: { emote: "nice" } });
    expect(screen.getByText("Хорош!")).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId("match-emotes"));
    expect(screen.getByRole("button", { name: "Ого!" })).toBeDisabled();
    await fireEvent.press(screen.getByTestId("match-menu"));
    const mute = () => screen.getByRole("switch", { name: "Заглушить эмоции соперника" });
    await pushEvent({
      type: "match.emote",
      time,
      d: { matchId: view.id, player: "opponent", emote: "wow" },
    });
    expect(screen.getByText("Ого!")).toBeOnTheScreen();

    await fireEvent(mute(), "valueChange", true);
    expect(mockSend).toHaveBeenLastCalledWith({ t: "match.mute", d: { muted: true } });
    expect(mute()).not.toBeChecked();
    await pushEvent({ type: "match.mute", time, d: { matchId: view.id, muted: true } });
    expect(mute()).toBeChecked();

    await pushEvent({
      type: "match.emote",
      time,
      d: { matchId: view.id, player: "opponent", emote: "oops" },
    });
    expect(screen.queryByText("Ого!")).toBeNull();
    expect(screen.queryByText("Упс")).toBeNull();
  });

  describe("prepare", () => {
    test("shows the timer to the deadline, my map and the rival's readiness", async () => {
      const view = matchViewMock({ mapSeenByRival: true });
      await renderMatch({ ...view, rival: { ...view.rival, ready: true } });

      expect(screen.getByText("Подготовка к бою")).toBeOnTheScreen();
      expect(screen.getByTestId("prepare-timer")).toHaveTextContent(/^(59|60)$/);
      expect(screen.getByLabelText(/^(59|60) с на выбор карты$/)).toBeOnTheScreen();
      expect(screen.getByTestId("prepare-map")).toBeOnTheScreen();
      expect(screen.getByText("Соперник готов")).toBeOnTheScreen();
      expect(screen.getByText("Соперник уже видел эту карту")).toBeOnTheScreen();
      expect(
        screen.getByText("Не успеешь — уйдёт активная карта, без неё случайная"),
      ).toBeOnTheScreen();
    });

    test("chooses a random map and opens the editor to draw one", async () => {
      const bodies: unknown[] = [];
      mockServer.use(
        http.put(mockUrl("/arena/matches/:id/map"), async ({ request }) => {
          bodies.push(await request.json());
          return HttpResponse.json(matchViewMock({ seq: 2 }));
        }),
      );
      await renderMatch(matchViewMock());

      await fireEvent.press(screen.getByTestId("prepare-random"));
      await waitFor(() => expect(bodies).toEqual([{ source: "random" }]));
      await fireEvent.press(screen.getByTestId("prepare-draw"));

      expect(mockRouter.push).toHaveBeenCalledWith({
        pathname: "/arena/map/[id]",
        params: { id: "draw", matchId: "match-live" },
      });
    });

    test("waits for the rival after «Готов»", async () => {
      mockServer.use(
        http.post(mockUrl("/arena/matches/:id/ready"), () => {
          const view = matchViewMock({ seq: 2 });
          return HttpResponse.json({ ...view, me: { ...view.me, ready: true } });
        }),
      );
      await renderMatch(matchViewMock());

      await fireEvent.press(screen.getByTestId("prepare-ready"));

      expect(await screen.findByText("Ждём соперника…")).toBeOnTheScreen();
      expect(screen.getByTestId("prepare-random")).toBeDisabled();
    });

    test("gives up with the server's surrender loss", async () => {
      setMockMatch(matchViewMock({ surrenderLoss: 30 }));
      await renderMatch(matchViewMock({ surrenderLoss: 30 }));

      await fireEvent.press(screen.getByTestId("prepare-surrender"));
      expect(screen.getByText("Сдаться? Ты потеряешь 30 кубков")).toBeOnTheScreen();
      await fireEvent.press(screen.getAllByText("Сдаться").at(-1) ?? screen.getByText("x"));

      await waitFor(() =>
        expect(mockRouter.replace).toHaveBeenCalledWith({
          pathname: "/arena/result/[id]",
          params: { id: "match-live" },
        }),
      );
    });

    test("asks to give up a friendly match without trophies (decision 0062 #25)", async () => {
      await renderMatch(matchViewMock({ friendly: true, surrenderLoss: 0 }));

      await fireEvent.press(screen.getByTestId("prepare-surrender"));

      expect(screen.getByText("Сдаться? Кубки не изменятся")).toBeOnTheScreen();
    });
  });

  test("shows VS until startsAt with who goes first", async () => {
    await renderMatch(
      playingMatchMock({ first: "rival", startsAt: new Date(Date.now() + 3000).toISOString() }),
    );

    expect(screen.getByTestId("versus")).toBeOnTheScreen();
    expect(screen.getByText("Первым ходит: Kira")).toBeOnTheScreen();
  });

  test("gives the bot label a second line", async () => {
    const view = playingMatchMock({ seq: 5 });
    await renderMatch({ ...view, rival: { ...view.rival, bot: true } });

    expect(screen.getByText("Тренировочный соперник")).toHaveProp("numberOfLines", 2);
  });

  describe("shop items (decision 0091)", () => {
    const skin = {
      key: "night",
      tab: "boards",
      kind: "board",
      title: "Night",
      description: "",
      rarity: "rare",
      currency: "coins",
      price: 100,
      owned: true,
      equipped: true,
    } as const;
    const withSkins = () => {
      const view = playingMatchMock({ seq: 5 });
      return { ...view, rival: { ...view.rival, skins: { board: skin } } };
    };

    test("draws the rival's map in the rival's skins", async () => {
      await renderMatch(withSkins());

      expect(mockRemote.ownerSkins).toHaveLength(1);
    });

    test("draws the rival's map in the standard style with rival skins off", async () => {
      useSettingsStore.setState({ isRivalSkinsOn: false });
      await renderMatch(withSkins());

      expect(mockRemote.ownerSkins).toEqual([]);
    });

    test("plays my tap effect on my move", async () => {
      trackTaps();
      await renderMatch(playingMatchMock({ seq: 5 }));

      await fireEvent.press(screen.getByTestId("cell-7"));

      expect(mockFx.tap).toHaveBeenCalledWith(7);
    });

    test("plays my reveal and victory effects on my winning target, none on the rival's", async () => {
      await renderMatch(playingMatchMock({ seq: 5 }));
      const at = new Date().toISOString();

      await receive(
        playingMatchMock({
          seq: 6,
          last: { turn: 3, by: "rival", cell: [0, 1], kind: "target", at },
        }),
      );
      expect(mockFx.reveal).not.toHaveBeenCalled();
      await receive(
        playingMatchMock({
          seq: 7,
          last: { turn: 4, by: "me", cell: [1, 2], kind: "target", at },
          result: {
            outcome: "win",
            reason: "targets",
            trophies: 10,
            trophyNow: 110,
            league: { league: "bronze", title: "Bronze", division: "III", min: 0 },
            coins: 0,
            gems: 0,
            xp: 0,
            rp: 0,
          },
        }),
      );

      expect(mockFx.reveal).toHaveBeenCalledWith(8, true);
    });
  });

  describe("turns", () => {
    test("sends a tap with the cell and the seq on my turn and blocks input until the answer", async () => {
      const taps = trackTaps();
      await renderMatch(playingMatchMock({ seq: 5 }));

      expect(screen.getByText("Твой ход")).toBeOnTheScreen();
      await fireEvent.press(screen.getByTestId("cell-7"));
      await fireEvent.press(screen.getByTestId("cell-7"));

      await waitFor(() => expect(taps).toEqual([{ row: 1, col: 1, seq: 5 }]));
      expect(await screen.findByText("Ход соперника")).toBeOnTheScreen();
    });

    test("sends nothing on the rival's turn", async () => {
      const taps = trackTaps();
      await renderMatch(playingMatchMock({ turn: "rival" }));

      await fireEvent.press(screen.getByTestId("cell-7"));

      expect(taps).toEqual([]);
    });

    test("asks for a second tap when the PvP tap confirmation is on", async () => {
      const taps = trackTaps();
      useSettingsStore.setState({ isPvpTapConfirmOn: true });
      await renderMatch(playingMatchMock());

      await fireEvent.press(screen.getByTestId("cell-7"));
      expect(taps).toEqual([]);
      await fireEvent.press(screen.getByTestId("cell-7"));

      await waitFor(() => expect(taps).toHaveLength(1));
    });

    test("re-reads the match on stale_state", async () => {
      mockServer.use(
        http.post(mockUrl("/arena/matches/:id/tap"), () =>
          HttpResponse.json({ error: { code: "stale_state" } }, { status: 409 }),
        ),
        http.get(mockUrl("/arena/matches/current"), () =>
          HttpResponse.json(playingMatchMock({ seq: 9, turn: "rival" })),
        ),
      );
      await renderMatch(playingMatchMock({ seq: 5 }));

      await fireEvent.press(screen.getByTestId("cell-7"));

      await waitFor(() => expect(useMatchStore.getState().view?.seq).toBe(9));
      expect(screen.getByText("Ход соперника")).toBeOnTheScreen();
    });

    test("tells about a timeout with the count and warns before the last one", async () => {
      passMockLevels(12);
      const view = playingMatchMock({ seq: 5, turn: "rival" });
      await renderMatch(view);

      await receive({
        ...view,
        seq: 6,
        me: { ...view.me, timeouts: 2 },
        last: { turn: 1, by: "me", kind: "timeout", at: "2026-11-02T12:00:10Z" },
      });

      expect(
        await screen.findByText("Время вышло — ход пропущен (2/3). Ещё один пропуск — поражение"),
      ).toBeOnTheScreen();
    });

    test("detonates only a new bomb on the board I play", async () => {
      const view = playingMatchMock({ seq: 5 });
      const last = {
        turn: 1,
        by: "me" as const,
        cell: [1, 4],
        kind: "bomb" as const,
        at: "2026-11-02T12:00:10Z",
      };
      await renderMatch({ ...view, last });
      expect(mockFx.detonate).not.toHaveBeenCalled();
      await receive({ ...view, seq: 6, last: { ...last, turn: 2, cell: [1, 2] } });
      expect(mockFx.detonate).toHaveBeenCalledWith(8);
      expect(mockFx.detonate).toHaveBeenCalledTimes(1);
    });
    test("tells that the rival hit my bomb", async () => {
      const view = playingMatchMock({ seq: 5 });
      await renderMatch(view);

      await receive({
        ...view,
        seq: 6,
        last: { turn: 1, by: "rival", cell: [1, 4], kind: "bomb", at: "2026-11-02T12:00:10Z" },
      });

      expect(mockFx.detonate).not.toHaveBeenCalled();
      expect(await screen.findByText("Соперник на твоей бомбе — пропустит ход")).toBeOnTheScreen();
    });

    test("does not replay the last move of the match on opening", async () => {
      await renderMatch(
        playingMatchMock({
          seq: 5,
          last: { turn: 1, by: "rival", cell: [1, 4], kind: "bomb", at: "2026-11-02T12:00:10Z" },
        }),
      );

      expect(screen.queryByText("Соперник на твоей бомбе — пропустит ход")).toBeNull();
    });

    test("tells that the rival is reconnecting while the server sees them offline", async () => {
      const view = playingMatchMock({ seq: 5, rivalOnline: true });
      await renderMatch(view);
      expect(screen.queryByText("Соперник переподключается")).toBeNull();

      await receive({ ...view, seq: 6, rivalOnline: false });

      expect(screen.getByTestId("rival-description")).toHaveTextContent(
        "Соперник переподключается",
      );
    });

    test("shows the final turn banner from the server", async () => {
      await renderMatch(playingMatchMock({ final: true, turn: "me" }));

      expect(screen.getByText("Финальный ход!")).toBeOnTheScreen();
      expect(
        await screen.findByText("Все цели соперника найдены — твой финальный ход"),
      ).toBeOnTheScreen();
    });

    test("opens the result once the match is done", async () => {
      const view = playingMatchMock({ seq: 5 });
      await renderMatch(view);

      await receive({ ...view, seq: 6, status: "done" });

      expect(mockRouter.replace).toHaveBeenCalledWith({
        pathname: "/arena/result/[id]",
        params: { id: "match-live" },
      });
    });
  });

  describe("under another screen (REL-57)", () => {
    const matchOn = (isFocused: boolean) => (
      <ScreenFocusContext value={isFocused}>
        <ArenaMatchScreen />
      </ScreenFocusContext>
    );

    test("opens the result only after the return to the match", async () => {
      const view = playingMatchMock({ seq: 5 });
      useMatchStore.getState().receive(view);
      const { rerender } = await render(matchOn(false), { wrapper: createQueryWrapper() });

      await receive({ ...view, seq: 6, status: "done" });
      expect(mockRouter.replace).not.toHaveBeenCalled();

      await rerender(matchOn(true));
      expect(mockRouter.replace).toHaveBeenCalledTimes(1);
      expect(mockRouter.replace).toHaveBeenCalledWith({
        pathname: "/arena/result/[id]",
        params: { id: "match-live" },
      });
    });

    test("does not load the old match over a newer one until the return", async () => {
      setMockMatch(playingMatchMock());
      useMatchStore.getState().receive(playingMatchMock({ id: "match-newer" }));
      const { rerender } = await render(matchOn(false), { wrapper: createQueryWrapper() });
      await act(() => new Promise((resolve) => setTimeout(resolve, 100)));
      expect(useMatchStore.getState().view?.id).toBe("match-newer");

      await rerender(matchOn(true));
      await waitFor(() => expect(useMatchStore.getState().view?.id).toBe("match-live"));
    });
  });

  test("plays a map match without turns, against the norm and without my map", async () => {
    mockParams.id = "match-map";
    const taps = trackTaps();
    await renderMatch(mapMatchMock({ norm: 6 }));

    expect(screen.getByText("Ты: 0 ходов · Норма: 6")).toBeOnTheScreen();
    expect(screen.queryByTestId("match-my-map")).toBeNull();
    await fireEvent.press(screen.getByTestId("cell-7"));

    await waitFor(() => expect(taps).toHaveLength(1));
  });

  test("reads the match from the server when the store has another one", async () => {
    mockServer.use(
      http.get(mockUrl("/arena/matches/current"), () =>
        HttpResponse.json(matchViewMock({ id: "match-live", seq: 3 })),
      ),
    );
    useMatchStore.getState().receive(matchViewMock({ id: "other" }));
    await render(<ArenaMatchScreen />, { wrapper: createQueryWrapper() });

    expect(await screen.findByText("Подготовка к бою")).toBeOnTheScreen();
  });
});
