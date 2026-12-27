import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { http, HttpResponse } from "msw/http";
import { Keyboard } from "react-native";

import { i18n } from "@shared/i18n";
import { mockServer, mockUrl } from "@shared/test-utils/api-mock";
import { createQueryWrapper } from "@shared/test-utils/query-wrapper";

import EventScreen from "./event-screen";
import EventsScreen from "./events-screen";

const mockPush = jest.fn();
jest.mock("expo-router", () => ({
  router: { push: (...args: unknown[]) => mockPush(...args) },
  useLocalSearchParams: () => ({ code: "ABCDEF23" }),
}));
jest.mock("@shared/config", () => ({
  ...jest.requireActual("@shared/config"),
  API_BASE_URL: "",
  HAS_BACKEND: true,
}));

const finishedEvent = {
  id: "event-id",
  title: "Autumn Storm",
  description: "",
  status: "finished",
  startsAt: "2026-11-01T12:00:00Z",
  endsAt: "2026-11-24T12:00:00Z",
  attemptsPerMap: 2,
  maps: ["map-id"],
  prizes: [{ coins: 25, gems: 0, xp: 0 }],
};

describe("competitive events", () => {
  beforeAll(() => i18n.changeLanguage("en"));
  afterEach(() => {
    mockServer.reset();
    mockPush.mockClear();
  });

  test("finds a private or finished event by its normalized code", async () => {
    mockServer.use(http.get(mockUrl("/events"), () => HttpResponse.json([])));
    await render(<EventsScreen />, { wrapper: createQueryWrapper() });

    await fireEvent.changeText(screen.getByLabelText("Event code"), " abcdef23 ");
    await fireEvent.press(screen.getByRole("button", { name: "Find event" }));

    expect(mockPush).toHaveBeenCalledWith({
      pathname: "/events/[code]",
      params: { code: "ABCDEF23" },
    });
  });

  test("hides the keyboard before opening the found event (REL-35)", async () => {
    const dismiss = jest.spyOn(Keyboard, "dismiss");
    mockServer.use(http.get(mockUrl("/events"), () => HttpResponse.json([])));
    await render(<EventsScreen />, { wrapper: createQueryWrapper() });

    await fireEvent.changeText(screen.getByLabelText("Event code"), "ABCDEF23");
    await fireEvent.press(screen.getByRole("button", { name: "Find event" }));

    expect(dismiss).toHaveBeenCalled();
    dismiss.mockRestore();
  });

  test("offers a retry when the finished events fail to load (REL-06)", async () => {
    mockServer.use(
      http.get(mockUrl("/events"), () => HttpResponse.json([])),
      http.get(mockUrl("/me/events/claimable"), () => new HttpResponse(null, { status: 500 }), {
        once: true,
      }),
      http.get(mockUrl("/me/events/claimable"), () =>
        HttpResponse.json([{ ...finishedEvent, code: "ABCDEF23" }]),
      ),
    );
    await render(<EventsScreen />, { wrapper: createQueryWrapper() });

    await fireEvent.press(await screen.findByRole("button", { name: "Try again" }));

    expect(await screen.findByText("Autumn Storm")).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  });

  test("hides the finished events when the server does not have them (REL-06)", async () => {
    const onRequest = jest.fn();
    mockServer.use(
      http.get(mockUrl("/events"), () => HttpResponse.json([])),
      http.get(mockUrl("/me/events/claimable"), () => {
        onRequest();
        return new HttpResponse(null, { status: 404 });
      }),
    );
    await render(<EventsScreen />, { wrapper: createQueryWrapper() });
    await waitFor(() => expect(onRequest).toHaveBeenCalled());
    await screen.findByText("The next event is coming soon.");

    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  });

  test("shows each milestone by its status and claims a ready one (REL-45)", async () => {
    const onClaim = jest.fn();
    const step = (id: string, threshold: number, status: string) => ({
      id,
      threshold,
      status,
      reward: { coins: 10, gems: 0, xp: 0 },
    });
    mockServer.use(
      http.get(mockUrl("/events/ABCDEF23"), () =>
        HttpResponse.json({
          ...finishedEvent,
          prizes: [],
          claimUntil: "2099-01-01T00:00:00Z",
          milestones: [
            step("one", 1, "claimed"),
            step("two", 2, "ready"),
            step("three", 3, "locked"),
            step("four", 4, "expired"),
          ],
        }),
      ),
      http.get(mockUrl("/events/ABCDEF23/leaderboard"), () => HttpResponse.json([])),
      http.post(mockUrl("/events/ABCDEF23/milestones/two/claim"), () => {
        onClaim();
        return HttpResponse.json({ operationId: "operation" });
      }),
    );
    await render(<EventScreen />, { wrapper: createQueryWrapper() });

    const claim = await screen.findByRole("button", { name: i18n.t("season.claim") });
    expect(screen.getByText(i18n.t("competition.claimed"))).toBeOnTheScreen();
    expect(screen.getByText(i18n.t("economy.locked"))).toBeOnTheScreen();
    expect(screen.getByText(i18n.t("economy.expired"))).toBeOnTheScreen();
    await fireEvent.press(claim);
    await waitFor(() => expect(onClaim).toHaveBeenCalledTimes(1));
  });

  test("claims the prize on the finished event page for a player in a prize place", async () => {
    const onClaim = jest.fn();
    mockServer.use(
      http.get(mockUrl("/events/ABCDEF23"), () => HttpResponse.json(finishedEvent)),
      http.get(mockUrl("/events/ABCDEF23/leaderboard"), () =>
        HttpResponse.json([{ rank: 1, nickname: "Player4821", score: 3, moves: 7 }]),
      ),
      http.post(mockUrl("/events/ABCDEF23/claim"), () => {
        onClaim();
        return new HttpResponse(null, { status: 204 });
      }),
    );

    await render(<EventScreen />, { wrapper: createQueryWrapper() });
    await fireEvent.press(await screen.findByRole("button", { name: "Claim" }));

    expect(await screen.findByText("Reward claimed")).toBeOnTheScreen();
    expect(screen.queryByRole("progressbar")).toBeNull();
    expect(onClaim).toHaveBeenCalledTimes(1);
  });

  test("shows the event progress reported by the public list", async () => {
    const running = { ...finishedEvent, status: "running" };
    mockServer.use(
      http.get(mockUrl("/events"), () =>
        HttpResponse.json([{ ...running, code: "ABCDEF23", progress: { value: 7, goal: 12 } }]),
      ),
      http.get(mockUrl("/events/ABCDEF23"), () => HttpResponse.json(running)),
      http.get(mockUrl("/events/ABCDEF23/leaderboard"), () => HttpResponse.json([])),
    );

    await render(<EventScreen />, { wrapper: createQueryWrapper() });

    expect(await screen.findByText("Points: 7 / 12")).toBeOnTheScreen();
    expect(screen.getByRole("progressbar", { name: "Event progress" })).toBeOnTheScreen();
  });

  test("opens a named map using the player's event details and existing membership", async () => {
    const running = { ...finishedEvent, status: "running" };
    const onJoin = jest.fn();
    mockServer.use(
      http.get(mockUrl("/events"), () =>
        HttpResponse.json([{ ...running, code: "ABCDEF23", progress: { value: 1, goal: 12 } }]),
      ),
      http.get(mockUrl("/events/ABCDEF23"), () =>
        HttpResponse.json({
          ...running,
          joined: true,
          prize_claimed: false,
          progress: { value: 8, goal: 12 },
          cover_url: "https://cdn.example.com/autumn.png",
          map_details: [{ id: "east", title: "East Ridge", position: 2 }],
        }),
      ),
      http.get(mockUrl("/events/ABCDEF23/leaderboard"), () => HttpResponse.json([])),
      http.post(mockUrl("/events/ABCDEF23/join"), () => {
        onJoin();
        return HttpResponse.json(running);
      }),
      http.post(mockUrl("/events/ABCDEF23/maps/east/play"), () =>
        HttpResponse.json({ id: "attempt-id", map_id: "east", status: "play" }),
      ),
    );

    await render(<EventScreen />, { wrapper: createQueryWrapper() });

    expect(await screen.findByText("Points: 8 / 12")).toBeOnTheScreen();
    expect(screen.getByTestId("event-cover", { includeHiddenElements: true })).toHaveProp(
      "source",
      [{ uri: "https://cdn.example.com/autumn.png" }],
    );
    expect(screen.getByText("You’ve joined the event.")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "East Ridge" }));

    await waitFor(() =>
      expect(mockPush).toHaveBeenCalledWith({
        pathname: "/events/[code]/attempt/[id]",
        params: { code: "ABCDEF23", id: "attempt-id", map: "2" },
      }),
    );
    expect(onJoin).not.toHaveBeenCalled();
  });

  test("shows a prize already claimed on another device", async () => {
    mockServer.use(
      http.get(mockUrl("/events/ABCDEF23"), () =>
        HttpResponse.json({ ...finishedEvent, joined: true, prize_claimed: true }),
      ),
      http.get(mockUrl("/events/ABCDEF23/leaderboard"), () =>
        HttpResponse.json([{ rank: 1, nickname: "Player4821", score: 3, moves: 7 }]),
      ),
    );

    await render(<EventScreen />, { wrapper: createQueryWrapper() });

    expect(await screen.findByText("Reward claimed")).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Claim" })).toBeNull();
  });
});
