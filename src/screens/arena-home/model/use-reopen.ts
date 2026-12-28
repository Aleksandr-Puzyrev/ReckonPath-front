import { useSegments } from "expo-router";
import { useEffect, useEffectEvent, useRef } from "react";

const GAME_SCREENS: readonly string[] = ["match", "search"];

// An unfinished match or a running search reopens at once, but only over the arena home; one that already has its screen is not opened again, even while another screen covers it (незаконченный матч или идущий поиск открываются сразу, но только поверх главной арены; если их экран уже есть, второй раз он не открывается, даже под другим экраном).
export const useReopen = (key: string | null, open: () => void) => {
  const [section, screen] = useSegments();
  const isHomeOpen = section === "(tabs)" && screen === "arena";
  const isGameOpen = section === "arena" && screen !== undefined && GAME_SCREENS.includes(screen);
  const openedKey = useRef<string | null>(null);
  const handleOpen = useEffectEvent(open);

  useEffect(() => {
    if (key === null || openedKey.current === key || !(isHomeOpen || isGameOpen)) return;
    openedKey.current = key;
    if (isHomeOpen) handleOpen();
  }, [key, isHomeOpen, isGameOpen]);
};
