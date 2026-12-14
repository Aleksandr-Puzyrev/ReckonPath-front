import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useUnistyles } from "react-native-unistyles";

import { useMatchStore } from "@entities/match";
import type { MatchView } from "@entities/match";
import { playSound } from "@shared/audio";
import { arenaSocket } from "@shared/ws";
import type { ArenaEmote } from "@shared/ws";

const COOLDOWN_MS = 5000;

export const useMatchEmotes = (view: MatchView, onToast: (text: string) => void) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const { id, kind, status, opponentMuted, rival } = view;
  const isAvailable =
    kind === "duel" && status === "play" && rival.bot !== true && opponentMuted !== undefined;
  const isMuted = opponentMuted === true;
  const duration = theme.motion.animation.emoteBubble;
  const [isPickerOpen, setPickerOpen] = useState(false);
  const [isCoolingDown, setCoolingDown] = useState(false);
  const [myEmote, setMyEmote] = useState<ArenaEmote | null>(null);
  const [rivalEmote, setRivalEmote] = useState<ArenaEmote | null>(null);
  const nextEmoteAt = useRef(0);

  useEffect(() => {
    if (!isAvailable) return;
    return arenaSocket.onEvent(({ type, d }) => {
      if (type !== "match.emote" || d?.matchId !== id || d.emote === undefined) return;
      const current = useMatchStore.getState().view;
      if (current?.id !== id || current.status !== "play" || current.opponentMuted === true) return;
      setRivalEmote(d.emote);
      playSound("emote_pop");
    });
  }, [id, isAvailable]);

  useEffect(() => {
    if (myEmote === null) return;
    const timeout = setTimeout(() => setMyEmote(null), duration);
    return () => clearTimeout(timeout);
  }, [duration, myEmote]);

  useEffect(() => {
    if (rivalEmote === null) return;
    const timeout = setTimeout(() => setRivalEmote(null), duration);
    return () => clearTimeout(timeout);
  }, [duration, rivalEmote]);

  useEffect(() => {
    if (!isCoolingDown) return;
    const timeout = setTimeout(() => setCoolingDown(false), COOLDOWN_MS);
    return () => clearTimeout(timeout);
  }, [isCoolingDown]);

  const sendEmote = (emote: ArenaEmote) => {
    if (!isAvailable || isCoolingDown || Date.now() < nextEmoteAt.current) return;
    if (!arenaSocket.send({ t: "match.emote", d: { emote } })) {
      onToast(t("errors.NETWORK"));
      return;
    }
    nextEmoteAt.current = Date.now() + COOLDOWN_MS;
    setCoolingDown(true);
    setMyEmote(emote);
    setPickerOpen(false);
    playSound("emote_pop");
  };

  const toggleMute = () => {
    if (!isAvailable) return;
    if (!arenaSocket.send({ t: "match.mute", d: { muted: !isMuted } })) {
      onToast(t("errors.NETWORK"));
      return;
    }
    if (!isMuted) setRivalEmote(null);
  };

  return {
    isAvailable,
    isMuted,
    isPickerOpen: isAvailable && isPickerOpen,
    isCoolingDown,
    myEmote,
    rivalEmote: isMuted ? null : rivalEmote,
    sendEmote,
    toggleMute,
    togglePicker: () => setPickerOpen((open) => !open),
    closePicker: () => setPickerOpen(false),
  };
};
