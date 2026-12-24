import { useEffect, useEffectEvent, useRef, useState } from "react";

import { toCell, toIdx } from "@reckon-path/engine";
import type { Idx } from "@reckon-path/engine";

import { levelOfBoard, tapIdxOfBoard, tapsOfBoard, useMatchStore } from "@entities/match";
import type { MatchView } from "@entities/match";
import { boardSkinsOf } from "@entities/item";
import { useSettingsStore } from "@entities/settings";
import { useTapConfirm } from "@features/confirm-pvp-tap";
import { playSound } from "@shared/audio";
import { useBoardFx } from "@widgets/board";

import type { useMatchActions } from "./use-match-actions";

type MatchActions = ReturnType<typeof useMatchActions>;

export const useArenaMatch = (view: MatchView, actions: MatchActions) => {
  const flagCells = useMatchStore((state) => state.flags);
  const fx = useBoardFx();
  const isRivalSkinsOn = useSettingsStore((state) => state.isRivalSkinsOn);
  const [isFlagMode, setIsFlagMode] = useState(false);
  const { rivalMap, myMap } = view;
  const cols = rivalMap?.cols ?? 0;
  const taps = rivalMap === undefined ? [] : tapsOfBoard(rivalMap);
  const isMyTurn = view.kind === "map" || view.turn === "me";
  // Input waits for the answer of the last tap, so no double move leaves (ввод ждёт ответа на прошлый тап, чтобы не ушёл двойной ход).
  const canTap = view.status === "play" && isMyTurn && !actions.isTapPending;
  const confirm = useTapConfirm(canTap && !isFlagMode ? String(view.seq) : null);
  const isRevealed = (idx: Idx) => taps.some(({ cell }) => cell === idx);

  const { last } = view;
  const bombKey = last?.by === "me" && last.kind === "bomb" ? last.turn : null;
  const previousBomb = useRef(bombKey);
  const explode = useEffectEvent(() => {
    const [row, col] = last?.cell ?? [];
    if (row !== undefined && col !== undefined) fx.detonate(toIdx(cols, [row, col]));
  });
  useEffect(() => {
    if (bombKey !== null && previousBomb.current !== bombKey) explode();
    previousBomb.current = bombKey;
  }, [bombKey]);
  const foundCell = last?.by === "me" && last.kind === "target" ? last.cell : undefined;
  const foundKey = foundCell === undefined ? null : `${last?.turn}:${foundCell.join(",")}`;
  const announceFound = useEffectEvent(() => {
    const [row, col] = foundCell ?? [];
    if (row === undefined || col === undefined) return;
    fx.reveal(toIdx(cols, [row, col]), view.result?.outcome === "win");
  });

  // My found target plays my reveal effect, and the winning one my victory effect too (моя найденная цель играет мой эффект находки, а победная — ещё и эффект победы).
  useEffect(() => {
    if (foundKey !== null) announceFound();
  }, [foundKey]);

  const toggleFlag = (idx: Idx) => {
    if (isRevealed(idx)) return;
    const [row, col] = toCell(cols, idx);
    const isFlagged = flagCells.some(([flagRow, flagCol]) => flagRow === row && flagCol === col);
    playSound(isFlagged ? "flag_off" : "flag_on");
    useMatchStore.getState().toggleFlag([row, col]);
  };

  return {
    fx,
    ownerSkins: isRivalSkinsOn ? boardSkinsOf(view.rival.skins) : [],
    isFlagMode,
    isMyTurn,
    layout: rivalMap === undefined ? null : levelOfBoard(rivalMap),
    taps,
    flags: flagCells.map(([row, col]) => row * cols + col),
    pendingCell: confirm.selected,
    isDimmed: !canTap,
    myLevel: myMap === undefined ? null : levelOfBoard(myMap),
    myMapTaps: myMap === undefined ? [] : tapIdxOfBoard(myMap),
    handleCellPress: (idx: Idx) => {
      if (isFlagMode) {
        toggleFlag(idx);
        return;
      }
      if (!canTap) return;
      if (isRevealed(idx)) {
        playSound("cell_blocked");
        return;
      }
      if (!confirm.shouldSend(idx)) return;
      const [row, col] = toCell(cols, idx);
      fx.tap(idx);
      actions.tap(view, row, col);
    },
    handleCellLongPress: toggleFlag,
    handleFlagMode: () => setIsFlagMode((current) => !current),
  };
};
