import { createArenaSocket, WS_CLOSE_TOKEN } from "./arena-socket";
import type { WsSocketHandlers, WsTransport } from "./ws-transport";

const createTransport = () => {
  const opened: { url: string; headers: Record<string, string>; handlers: WsSocketHandlers }[] = [];
  const send = jest.fn(() => true);
  const transport: WsTransport = (url, headers, handlers) => {
    opened.push({ url, headers, handlers });
    return { close: jest.fn(), send };
  };
  return { transport, opened, send, last: () => opened.at(-1) };
};

const MATCH = {
  id: "m1",
  seq: 4,
  status: "play",
  server_time: "2026-11-02T12:00:00Z",
  deadline: "2026-11-02T12:00:07Z",
  my_map: { rows: 6 },
};

describe("createArenaSocket", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  const setup = (refreshToken = jest.fn(async (): Promise<unknown> => undefined)) => {
    const transport = createTransport();
    const token = { isExpired: false };
    const socket = createArenaSocket({
      transport: transport.transport,
      url: "ws://api/v1/arena/ws",
      headers: () => ({ Authorization: "Bearer t1", "Accept-Language": "ru" }),
      isTokenExpired: () => token.isExpired,
      refreshToken,
    });
    return { ...transport, socket, refreshToken, token };
  };

  const settle = async () => {
    await Promise.resolve();
    await Promise.resolve();
  };

  test("connects with the bearer header and the language", () => {
    const { socket, last } = setup();

    socket.open();

    expect(last()).toEqual(
      expect.objectContaining({
        url: "ws://api/v1/arena/ws",
        headers: { Authorization: "Bearer t1", "Accept-Language": "ru" },
      }),
    );
  });

  test("passes validated events in camel case and skips malformed ones", () => {
    const { socket, last } = setup();
    const events: unknown[] = [];
    socket.onEvent((event) => events.push(event));
    socket.open();

    last()?.handlers.onMessage("not json");
    last()?.handlers.onMessage(JSON.stringify({ type: "ping", time: "x" }));
    last()?.handlers.onMessage(
      JSON.stringify({ type: "match", time: "2026-11-02T12:00:00Z", match: MATCH }),
    );

    expect(events).toEqual([
      expect.objectContaining({
        type: "match",
        match: expect.objectContaining({ seq: 4, myMap: { rows: 6 } }),
      }),
    ]);
  });

  test("passes presence and challenge pushes", () => {
    const { socket, last } = setup();
    const events: unknown[] = [];
    socket.onEvent((event) => events.push(event));
    socket.open();

    last()?.handlers.onMessage(
      JSON.stringify({
        type: "presence",
        time: "2026-11-02T12:00:00Z",
        presence: { match_id: "m1", online: false },
      }),
    );
    last()?.handlers.onMessage(
      JSON.stringify({
        type: "challenge",
        time: "2026-11-02T12:00:00Z",
        challenge: { id: "c1", status: "declined" },
      }),
    );

    expect(events).toEqual([
      expect.objectContaining({ type: "presence", presence: { matchId: "m1", online: false } }),
      expect.objectContaining({ type: "challenge", challenge: { id: "c1", status: "declined" } }),
    ]);
  });

  test("sends the exact emote and mute envelopes on the open transport", () => {
    const { socket, last, send } = setup();
    const emote = { t: "match.emote", d: { emote: "echo" } } as const;
    const mute = { t: "match.mute", d: { muted: false } } as const;

    socket.open();
    expect(socket.send(emote)).toBe(false);
    last()?.handlers.onOpen();
    expect(socket.send(emote)).toBe(true);
    expect(socket.send(mute)).toBe(true);
    socket.suspend();
    expect(socket.send(emote)).toBe(false);
    expect(send.mock.calls).toEqual([[JSON.stringify(emote)], [JSON.stringify(mute)]]);
  });

  test("passes communication for a match with agreed keys and skips malformed frames", () => {
    const { socket, last } = setup();
    const received = jest.fn();
    socket.onEvent(received);
    socket.open();
    const time = "2026-12-13T10:00:00Z";
    const push = (type: string, d: object) =>
      last()?.handlers.onMessage(JSON.stringify({ type, t: type, time, d }));

    push("match.emote", { match_id: "m1", player: "opponent", emote: "luck" });
    push("match.emote", { match_id: "m1", player: "opponent", emote: "gg" });
    push("match.mute", { match_id: "m1", muted: "false" });
    push("match.mute", { match_id: "m1", muted: false });

    expect(received.mock.calls).toEqual([
      [{ type: "match.emote", time, d: { matchId: "m1", player: "opponent", emote: "luck" } }],
      [{ type: "match.mute", time, d: { matchId: "m1", muted: false } }],
    ]);
  });

  test("skips a challenge push with an unknown status", () => {
    const { socket, last } = setup();
    const events: unknown[] = [];
    socket.onEvent((event) => events.push(event));
    socket.open();

    last()?.handlers.onMessage(
      JSON.stringify({
        type: "challenge",
        time: "2026-11-02T12:00:00Z",
        challenge: { id: "c1", status: "maybe" },
      }),
    );

    expect(events).toEqual([]);
  });

  test("refreshes the token on 4001 and connects again", async () => {
    const { socket, opened, refreshToken } = setup();
    socket.open();

    opened[0]?.handlers.onClose(WS_CLOSE_TOKEN);
    await Promise.resolve();
    await Promise.resolve();

    expect(refreshToken).toHaveBeenCalledTimes(1);
    expect(opened).toHaveLength(2);
  });

  test("backs off after 1013 and reports the reconnect, so the match is re-read", () => {
    const { socket, opened } = setup();
    const reconnected = jest.fn();
    socket.onReconnect(reconnected);
    socket.open();
    opened[0]?.handlers.onOpen();

    opened[0]?.handlers.onClose(1013);

    expect(opened).toHaveLength(1);

    jest.advanceTimersByTime(1500);
    opened[1]?.handlers.onOpen();

    expect(opened).toHaveLength(2);
    expect(reconnected).toHaveBeenCalledTimes(1);
  });

  test("retries a failed token refresh with the backoff instead of giving up", async () => {
    const refreshToken = jest.fn(async (): Promise<unknown> => {
      throw new TypeError("Network request failed");
    });
    const { socket, opened, token } = setup(refreshToken);
    socket.open();
    token.isExpired = true;
    opened[0]?.handlers.onClose(WS_CLOSE_TOKEN);
    await settle();

    refreshToken.mockImplementation(async () => {
      token.isExpired = false;
      return "fresh";
    });
    jest.advanceTimersByTime(10_000);
    await settle();

    expect(refreshToken).toHaveBeenCalledTimes(2);
    expect(opened).toHaveLength(2);
  });

  test("stops when the refresh finds the session gone", async () => {
    const refreshToken = jest.fn(async (): Promise<unknown> => null);
    const { socket, opened } = setup(refreshToken);
    socket.open();

    opened[0]?.handlers.onClose(WS_CLOSE_TOKEN);
    await settle();
    jest.advanceTimersByTime(10_000);

    expect(opened).toHaveLength(1);
  });

  test("waits for the session's first token instead of giving up when opened too early", async () => {
    const { transport, opened } = createTransport();
    let token: string | null = null;
    const refreshToken = jest.fn(async () => {
      token = "t1";
      return token;
    });
    const socket = createArenaSocket({
      transport,
      url: "ws://api/v1/arena/ws",
      headers: () => (token === null ? null : { Authorization: `Bearer ${token}` }),
      isTokenExpired: () => false,
      refreshToken,
    });

    socket.open();
    await settle();

    expect(refreshToken).toHaveBeenCalledTimes(1);
    expect(opened).toHaveLength(1);
  });

  test("stops without a token when the refresh finds no session", async () => {
    const { transport, opened } = createTransport();
    const socket = createArenaSocket({
      transport,
      url: "ws://api/v1/arena/ws",
      headers: () => null,
      isTokenExpired: () => false,
      refreshToken: jest.fn(async () => null),
    });

    socket.open();
    await settle();
    jest.advanceTimersByTime(10_000);

    expect(opened).toHaveLength(0);
  });

  test("stays closed after close", () => {
    const { socket, opened } = setup();
    socket.open();
    socket.close();

    opened[0]?.handlers.onClose(1006);
    jest.advanceTimersByTime(10_000);

    expect(opened).toHaveLength(1);
  });

  test("refreshes an expired token before connecting", async () => {
    const refreshToken = jest.fn(async (): Promise<unknown> => undefined);
    const { socket, opened, token } = setup(refreshToken);
    token.isExpired = true;
    refreshToken.mockImplementation(async () => {
      token.isExpired = false;
    });

    socket.open();
    expect(opened).toHaveLength(0);
    await settle();

    expect(refreshToken).toHaveBeenCalledTimes(1);
    expect(opened).toHaveLength(1);
  });

  test("refreshes a token that expired in the background on resume", async () => {
    const { socket, opened, refreshToken, token } = setup();
    socket.open();
    opened[0]?.handlers.onOpen();
    socket.suspend();
    token.isExpired = true;

    socket.resume();
    await settle();

    expect(refreshToken).toHaveBeenCalledTimes(1);
    expect(opened).toHaveLength(2);
  });
});
