import { useSegments } from "expo-router";
import { useEffect } from "react";

import { useSettingsStore } from "@entities/settings";
import { setAudioVolumes, setMusicScene, startAudio } from "@shared/audio";
import type { MusicScene } from "@shared/audio";

const sceneOf = ([section, screen]: readonly string[]): MusicScene | null => {
  if (section === "arena" && (screen === "match" || screen === "search")) return "arena";
  if (section === "play" || section === "daily" || section === "editor") return "puzzle";
  if (section === "(tabs)" || section === "settings" || section === "profile") return "menu";
  return null;
};

export const useAppAudio = (isSignedIn: boolean) => {
  const scene = sceneOf(useSegments());
  const sound = useSettingsStore((settings) => settings.volume.sound);
  const music = useSettingsStore((settings) => settings.volume.music);

  useEffect(startAudio, []);
  useEffect(() => setAudioVolumes(sound, music), [sound, music]);
  useEffect(() => setMusicScene(isSignedIn ? scene : null), [isSignedIn, scene]);
};
