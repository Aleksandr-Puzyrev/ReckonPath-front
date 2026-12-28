import type { ArenaEvent } from "@shared/ws";

import { useMatchStore } from "./match-store";
import type { MatchView } from "./match-type";

export interface MatchEventSource {
  open: () => void;
  close: () => void;
  onEvent: (listener: (event: ArenaEvent) => void) => () => void;
  onReconnect: (listener: () => void) => () => void;
}

const store = () => useMatchStore.getState();

// The socket is open while any arena screen uses it; after every reconnect the live match is re-read, because pushes may have been missed (сокет открыт, пока его использует хоть один экран арены; после каждого переподключения живой матч перечитывается — пуши могли потеряться).
// A wake is the app coming back or the network returning: a socket that gave up is opened again while held (пробуждение — возврат в приложение или появление сети: сдавшийся сокет снова открывается, пока его держат).
export const createMatchSession = (
  source: MatchEventSource,
  loadCurrent: () => Promise<MatchView | null>,
  onWake: (listener: () => void) => () => void = () => () => undefined,
) => {
  let users = 0;
  let unbind: (() => void) | null = null;

  const refresh = async () => {
    try {
      const view = await loadCurrent();
      if (view !== null) store().receive(view);
    } catch {
      // TODO: report failed match refreshes to Sentry once it is set up
    }
  };

  const handle = ({ type, match, queue, presence, challenge, d, time }: ArenaEvent) => {
    if (type === "match" && match !== undefined) store().receive(match);
    if (type === "presence" && presence !== undefined) {
      store().receivePresence(presence.matchId, presence.online);
    }
    if (type === "match.mute" && typeof d?.muted === "boolean") {
      store().receiveMute(d.matchId, d.muted, Date.parse(time));
    }
    // The push of the accepted match may be lost, and the notice names the match, so a missing one is read (пуш принятого матча может потеряться, а уведомление называет матч, поэтому недостающий перечитывается).
    if (
      type === "challenge" &&
      challenge?.matchId !== undefined &&
      store().view?.id !== challenge.matchId
    ) {
      void refresh();
    }
    if (type !== "queue" || queue === undefined) return;
    store().receiveQueue(queue.queue ?? null);
    if (queue.match !== undefined) void refresh();
  };

  const bind = () => {
    const offEvent = source.onEvent(handle);
    const offReconnect = source.onReconnect(() => void refresh());
    const offWake = onWake(source.open);
    source.open();
    return () => {
      offEvent();
      offReconnect();
      offWake();
      source.close();
    };
  };

  return {
    refresh,
    retain: () => {
      users += 1;
      unbind ??= bind();
      return () => {
        users -= 1;
        if (users > 0) return;
        unbind?.();
        unbind = null;
      };
    },
  };
};
