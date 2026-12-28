import { router } from "expo-router";
import { use, useEffect, useEffectEvent, useState } from "react";
import { useTranslation } from "react-i18next";

import type { MatchView } from "@entities/match";
import { bearingSound, playSound, setArenaFinalMusic } from "@shared/audio";
import { haptic } from "@shared/haptics";
import { ScreenFocusContext } from "@shared/ui/screen-focus";

interface EffectsInput {
  view: MatchView;
  maxTimeouts: number | null;
  onToast: (text: string) => void;
}

// The server keeps every event in the view; the screen reacts to the newest move and to the final turn once each (сервер держит всё во view; экран реагирует на новый ход и на финальный ход по одному разу).
export const useMatchEffects = ({ view, maxTimeouts, onToast }: EffectsInput) => {
  const { t } = useTranslation();
  const isFocused = use(ScreenFocusContext);
  const { last, final, turn, status, id } = view;
  const needsFinalMusic =
    status === "play" &&
    (view.rivalMap?.targets === view.me.found + 1 || view.myMap?.targets === view.rival.found + 1);
  useEffect(() => {
    setArenaFinalMusic(needsFinalMusic);
    return () => setArenaFinalMusic(false);
  }, [needsFinalMusic]);
  const moveKey = last === undefined ? null : `${last.turn}:${last.by}:${last.kind}`;
  // The move the screen opened with is old news: only a move after mount is announced (ход, с которым открылся экран, уже не новость: объявляется только ход после монтирования).
  const [mountMoveKey] = useState(moveKey);

  const announceMove = useEffectEvent(() => {
    if (last === undefined) return;
    const isMine = last.by === "me";
    if (last.kind === "bomb") {
      playSound(isMine ? "bomb_explode" : "opponent_bomb");
      haptic(...(isMine ? (["heavy", "error"] as const) : (["success"] as const)));
      onToast(t(isMine ? "match.toast.myBomb" : "match.toast.opponentBomb"));
      return;
    }
    if (last.kind === "target") {
      playSound(isMine ? "target_found" : "opponent_found");
      haptic(isMine ? "success" : "medium");
      if (!isMine) onToast(t("match.toast.opponentFound"));
      return;
    }
    if (isMine && (last.kind === "number" || last.kind === "buoy")) {
      const cell = view.rivalMap?.revealed.find(
        ({ row, col }) => row === last.cell?.[0] && col === last.cell?.[1],
      );
      playSound(bearingSound(cell?.value));
    }
    if (last.kind !== "timeout" || !isMine) return;
    playSound("timer_timeout");
    haptic("warning");
    const text = t("match.timeout", { n: view.me.timeouts });
    const isLastChance = maxTimeouts !== null && view.me.timeouts === maxTimeouts - 1;
    onToast(isLastChance ? `${text}. ${t("match.timeoutWarn")}` : text);
  });

  useEffect(() => {
    if (moveKey !== null && moveKey !== mountMoveKey) announceMove();
  }, [moveKey, mountMoveKey]);

  const announceFinal = useEffectEvent(() =>
    onToast(t(turn === "me" ? "match.toast.finalForMe" : "match.toast.finalForOpponent")),
  );

  useEffect(() => {
    if (final === true) announceFinal();
  }, [final]);

  useEffect(() => {
    if (turn === "me") {
      haptic("light");
      playSound("turn_start");
    }
  }, [turn]);

  // replace() swaps the top screen, so a match that ends under another screen opens its result on return (replace() меняет верхний экран, поэтому матч, закончившийся под другим экраном, открывает итог при возврате).
  useEffect(() => {
    if (status !== "done" || !isFocused) return;
    router.replace({ pathname: "/arena/result/[id]", params: { id } });
  }, [status, id, isFocused]);
};
