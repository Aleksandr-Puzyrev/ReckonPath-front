import { useMutation } from "@tanstack/react-query";
import { router } from "expo-router";
import { useEffect, useEffectEvent } from "react";
import { useTranslation } from "react-i18next";
import { AppState } from "react-native";

import { useArenaQuery } from "@entities/arena";
import { arenaMapOf } from "@entities/arena-map";
import {
  leaveQueueMutationOptions,
  matchSession,
  useMatchEvents,
  useMatchStore,
  useServerNow,
} from "@entities/match";
import { useMeQuery } from "@entities/wallet";
import { errorMessageKey } from "@shared/api";
import { playSound } from "@shared/audio";
import { haptic } from "@shared/haptics";
import { useFindMatch } from "@widgets/find-match";

export const useArenaSearch = (onToast: (text: string) => void) => {
  const { t } = useTranslation();
  useMatchEvents();
  const arena = useArenaQuery();
  const me = useMeQuery();
  const queue = useMatchStore((state) => state.queue);
  const matchId = useMatchStore((state) =>
    state.view !== null && state.view.status !== "done" ? state.view.id : null,
  );
  const now = useServerNow();
  const find = useFindMatch({ onError: (messageKey) => onToast(t(messageKey)), isReplacing: true });
  const isBotDue = queue !== null && now >= Date.parse(queue.botAt);

  const leave = useMutation({
    ...leaveQueueMutationOptions(),
    onSuccess: () => useMatchStore.getState().receiveQueue(null),
    onError: (error) => onToast(t(errorMessageKey(error))),
  });

  const hasLeft = leave.isSuccess;
  const isLeaving = leave.isPending || hasLeft;

  // iOS shows a black screen after a modal is closed in the background, so a minimised search closes on return (после закрытия модального экрана в фоне iOS показывает чёрный экран, поэтому свёрнутый поиск закрывается при возврате).
  useEffect(() => {
    if (!hasLeft) return;
    if (AppState.currentState === "active") {
      router.back();
      return;
    }
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") return;
      subscription.remove();
      router.back();
    });
    return () => subscription.remove();
  }, [hasLeft]);

  // The rival is found by a push; the screen then moves on to the match (соперник находится пушем; экран переходит к матчу).
  useEffect(() => {
    if (matchId === null) return;
    haptic("success");
    playSound("match_found");
    router.replace({ pathname: "/arena/match/[id]", params: { id: matchId } });
  }, [matchId]);

  const askForMatch = useEffectEvent(() => void matchSession.refresh());

  // The server drops the queue before the match arrives, so a search without a queue has already found a rival (сервер убирает очередь раньше, чем приходит матч, поэтому поиск без очереди уже нашёл соперника).
  const isLocked = isBotDue || (queue === null && !isLeaving);

  // The bot comes by itself at botAt; a lost push is caught by reading the current match (бот приходит сам в botAt; потерянный пуш ловится чтением текущего матча).
  useEffect(() => {
    if (isLocked) askForMatch();
  }, [isLocked]);

  const handleCancel = () => {
    if (!isLeaving) leave.mutate();
  };

  const cancelInBackground = useEffectEvent(() => {
    if (queue !== null) handleCancel();
  });

  // The server keeps a minimised player in the queue, and a match would start without them (сервер держит свернувшего игрока в очереди, и матч начался бы без него).
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "background") cancelInBackground();
    });
    return () => subscription.remove();
  }, []);

  return {
    nickname: me.data?.nickname ?? "",
    queue,
    activeMap: arena.data?.activeMap === undefined ? null : arenaMapOf(arena.data.activeMap),
    waitedMs: queue === null ? 0 : Math.max(0, now - Date.parse(queue.joinedAt)),
    botSeconds: arena.data?.timing.botAfter ?? 0,
    isLocked,
    isBotDue,
    canPlayMap: queue !== null && now >= Date.parse(queue.mapOfferAt),
    isLeaving,
    handleCancel,
    handleVsMap: find.handleMapMatch,
  };
};
