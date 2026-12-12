import { requireOptionalNativeModule } from "expo";
import type * as ExpoAudio from "expo-audio";
import { AppState, Platform } from "react-native";

import { isOtherMediaPlaying } from "@modules/media-playback-state";

import { audioAssets } from "./audio-assets";
import type { MusicCue, SoundCue } from "./audio-assets";

export type MusicScene = "menu" | "puzzle" | "arena";

const MUSIC = {
  menu: "music_menu",
  puzzle: "music_puzzle",
  arena: "music_arena",
} as const satisfies Record<MusicScene, MusicCue>;

const JINGLE_MS: Partial<Record<SoundCue, number>> = {
  target_found: 700,
  level_win: 1500,
  level_lose: 1110,
  match_win: 2000,
  match_lose: 2000,
  match_draw: 2000,
  league_up: 2100,
  league_down: 1250,
};

const PERCENT = 100;
const DUCKED_VOLUME = 0.5;
const ARENA_LAYER_VOLUME = 0.65;
const MEDIA_CHECK_MS = 1000;
const COMMON_SOUNDS = [
  "ui_tap",
  "ui_toggle",
  "cell_reveal_1",
  "cell_reveal_2",
  "cell_reveal_3",
  "cell_reveal_4",
  "cell_reveal_5",
  "target_found",
  "level_win",
  "level_lose",
] as const satisfies readonly SoundCue[];

interface SoundPool {
  players: ExpoAudio.AudioPlayer[];
  next: number;
}

const pools = new Map<SoundCue, SoundPool>();
const pending = new Set<ReturnType<typeof setTimeout>>();
let modeReady = false;
let engine: typeof ExpoAudio | undefined;
let isForeground = false;
let adDepth = 0;
let isExternalMusicOn = false;
let soundVolume = 0;
let musicVolume = 0;
let scene: MusicScene | null = null;
let loadedScene: MusicScene | null = null;
let music: ExpoAudio.AudioPlayer | undefined;
let arenaLayer: ExpoAudio.AudioPlayer | undefined;
let isArenaFinal = false;
let unduckTimer: ReturnType<typeof setTimeout> | undefined;

const canPlay = () => modeReady && isForeground && adDepth === 0;
const syncLevels = () => {
  const level = musicVolume * (unduckTimer === undefined ? 1 : DUCKED_VOLUME);
  if (music !== undefined) music.volume = level;
  if (arenaLayer !== undefined) arenaLayer.volume = isArenaFinal ? level * ARENA_LAYER_VOLUME : 0;
};

const releaseMusic = () => {
  music?.release();
  arenaLayer?.release();
  music = undefined;
  arenaLayer = undefined;
  loadedScene = null;
};

const syncMusic = () => {
  if (scene !== loadedScene || musicVolume === 0) releaseMusic();
  if (!canPlay() || musicVolume === 0 || scene === null || engine === undefined) {
    music?.pause();
    arenaLayer?.pause();
    return;
  }
  if (music === undefined || Platform.OS === "ios") {
    const isOwnAudioPlaying =
      Platform.OS === "android" &&
      [...pools.values()].some(({ players }) => players.some((player) => player.playing));
    if (!isOwnAudioPlaying) isExternalMusicOn = isOtherMediaPlaying();
  }
  if (isExternalMusicOn) {
    music?.pause();
    arenaLayer?.pause();
    return;
  }
  if (music === undefined) {
    loadedScene = scene;
    music = engine.createAudioPlayer(audioAssets[MUSIC[scene]]);
    music.loop = true;
    if (scene === "arena") {
      arenaLayer = engine.createAudioPlayer(audioAssets.music_arena_final);
      arenaLayer.loop = true;
    }
  }
  syncLevels();
  if (!music.playing) music.play();
  if (arenaLayer !== undefined && !arenaLayer.playing) arenaLayer.play();
};

const stopSounds = () => {
  for (const pool of pools.values()) for (const player of pool.players) player.pause();
  for (const timeout of pending) clearTimeout(timeout);
  pending.clear();
  clearTimeout(unduckTimer);
  unduckTimer = undefined;
};

export const startAudio = () => {
  // Metro can deliver new JavaScript to a development build compiled without Expo Audio.
  if (Platform.OS !== "web" && requireOptionalNativeModule("ExpoAudio") === null) return;

  let isMounted = true;
  isForeground = AppState.currentState === "active";
  const subscription = AppState.addEventListener("change", (status) => {
    isForeground = status === "active";
    if (!isForeground) {
      stopSounds();
      releaseMusic();
    }
    syncMusic();
  });
  const mediaCheck = setInterval(() => {
    if (canPlay() && scene !== null && musicVolume > 0) syncMusic();
  }, MEDIA_CHECK_MS);
  const prepare = async () => {
    // Load the JavaScript wrapper after checking the native module.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const audio = require("expo-audio") as typeof ExpoAudio;
    await audio.setAudioModeAsync({
      playsInSilentMode: false,
      shouldPlayInBackground: false,
      interruptionMode: "mixWithOthers",
    });
    if (!isMounted) return;
    engine = audio;
    modeReady = true;
    for (const cue of COMMON_SOUNDS) void audio.preload(audioAssets[cue]).catch(() => undefined);
    syncMusic();
  };
  void prepare().catch(() => undefined);

  return () => {
    isMounted = false;
    modeReady = false;
    subscription.remove();
    clearInterval(mediaCheck);
    isExternalMusicOn = false;
    stopSounds();
    releaseMusic();
    for (const pool of pools.values()) for (const player of pool.players) player.release();
    pools.clear();
    engine = undefined;
  };
};

export const setAudioVolumes = (sound: number, musicLevel: number) => {
  soundVolume = sound / PERCENT;
  musicVolume = musicLevel / PERCENT;
  if (soundVolume === 0) stopSounds();
  else
    for (const pool of pools.values())
      for (const player of pool.players) player.volume = soundVolume;
  syncMusic();
};

export const setMusicScene = (next: MusicScene | null) => {
  scene = next;
  syncMusic();
};

export const setArenaFinalMusic = (isFinal: boolean) => {
  isArenaFinal = isFinal;
  syncLevels();
};

const play = (cue: SoundCue) => {
  if (!canPlay() || soundVolume === 0 || engine === undefined) return;
  let pool = pools.get(cue);
  if (pool === undefined) {
    const source = audioAssets[cue];
    const player = engine.createAudioPlayer(source);
    const players =
      cue === "ui_tap" || cue === "coin_collect" || cue.startsWith("cell_reveal_")
        ? [player, engine.createAudioPlayer(source)]
        : [player];
    pool = { players, next: 0 };
    pools.set(cue, pool);
  }
  const player = pool.players[pool.next];
  if (player === undefined) return;
  pool.next = (pool.next + 1) % pool.players.length;
  player.volume = soundVolume;
  const isPlaying = player.playing;
  if (player.currentTime === 0 && !isPlaying) {
    player.play();
    return;
  }
  if (isPlaying) player.pause();
  void player
    .seekTo(0)
    .then(() => {
      if (canPlay() && soundVolume > 0 && pools.get(cue) === pool) player.play();
    })
    .catch(() => undefined);
};

export const playSound = (cue: SoundCue, delay = 0) => {
  if (!canPlay() || soundVolume === 0) return;
  if (delay > 0) {
    const timeout = setTimeout(() => {
      pending.delete(timeout);
      playSound(cue);
    }, delay);
    pending.add(timeout);
    return;
  }
  const duration = JINGLE_MS[cue];
  if (duration !== undefined) {
    clearTimeout(unduckTimer);
    unduckTimer = setTimeout(() => {
      unduckTimer = undefined;
      syncLevels();
    }, duration);
    syncLevels();
  }
  play(cue);
};

export const withAdAudioPaused = async <T>(show: () => Promise<T>): Promise<T> => {
  adDepth += 1;
  stopSounds();
  syncMusic();
  try {
    return await show();
  } finally {
    adDepth -= 1;
    syncMusic();
  }
};

const MIN_CURRENCY_CHIMES = 5;
const MAX_CURRENCY_CHIMES = 12;
const CURRENCY_CHIME_INTERVAL_MS = 65;

export const playCurrencyReward = (amount: number, startDelay: number) => {
  if (amount <= 0) return;
  const count = Math.min(MAX_CURRENCY_CHIMES, Math.max(MIN_CURRENCY_CHIMES, amount));
  for (let index = 0; index < count; index += 1) {
    playSound("coin_collect", startDelay + index * CURRENCY_CHIME_INTERVAL_MS);
  }
};
