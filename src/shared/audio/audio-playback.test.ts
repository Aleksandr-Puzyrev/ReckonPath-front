import { AppState } from "react-native";

import {
  playSound,
  setAudioVolumes,
  setMusicScene,
  startAudio,
  withAdAudioPaused,
} from "./audio-playback";

const mockPlayer = () => ({
  currentTime: 0,
  loop: false,
  volume: 0,
  playing: false,
  play: jest.fn(),
  pause: jest.fn(),
  release: jest.fn(),
  seekTo: jest.fn().mockResolvedValue(undefined),
});
const mockPlayers: ReturnType<typeof mockPlayer>[] = [];
const mockOtherMedia = jest.fn(() => false);
const mockAudioMode = jest.fn().mockResolvedValue(undefined);
const mockNativeAudio = jest.fn<unknown, []>(() => ({}));

jest.mock("expo", () => ({
  ...jest.requireActual("expo"),
  requireOptionalNativeModule: () => mockNativeAudio(),
}));
jest.mock("@modules/media-playback-state", () => ({
  isOtherMediaPlaying: () => mockOtherMedia(),
}));
jest.mock("expo-audio", () => ({
  createAudioPlayer: () => {
    const player = mockPlayer();
    mockPlayers.push(player);
    return player;
  },
  preload: jest.fn().mockResolvedValue(undefined),
  setAudioModeAsync: (...args: unknown[]) => mockAudioMode(...args),
}));

describe("audio playback", () => {
  const originalAppState = AppState.currentState;
  let stopAudio: ReturnType<typeof startAudio>;

  beforeEach(async () => {
    jest.useFakeTimers();
    AppState.currentState = "active";
    mockPlayers.length = 0;
    mockAudioMode.mockClear();
    mockOtherMedia.mockReturnValue(false);
    mockNativeAudio.mockReturnValue({});
    setAudioVolumes(80, 40);
    setMusicScene(null);
    stopAudio = startAudio();
    await jest.advanceTimersByTimeAsync(0);
  });

  afterEach(() => {
    stopAudio?.();
    AppState.currentState = originalAppState;
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  test("opens without initializing audio when the installed build lacks Expo Audio", async () => {
    stopAudio?.();
    mockAudioMode.mockClear();
    mockNativeAudio.mockReturnValue(null);

    stopAudio = startAudio();
    setMusicScene("menu");
    playSound("level_win");
    await jest.advanceTimersByTimeAsync(1000);

    expect(mockAudioMode).not.toHaveBeenCalled();
    expect(mockPlayers).toHaveLength(0);
  });

  test("uses silent mode and ducks music only for the duration of a jingle", async () => {
    setMusicScene("menu");
    const music = mockPlayers[0];
    expect(mockAudioMode).toHaveBeenCalledWith(
      expect.objectContaining({ playsInSilentMode: false, interruptionMode: "mixWithOthers" }),
    );
    expect(music).toMatchObject({ loop: true, volume: 0.4 });

    playSound("level_win");

    expect(music?.volume).toBe(0.2);
    expect(mockPlayers[1]?.volume).toBe(0.8);
    await jest.advanceTimersByTimeAsync(1500);
    expect(music?.volume).toBe(0.4);
  });

  test("keeps music paused while presenting an ad and resumes afterwards", async () => {
    setMusicScene("puzzle");
    const music = mockPlayers[0];
    music?.play.mockClear();

    await withAdAudioPaused(async () => {
      expect(music?.pause).toHaveBeenCalled();
      expect(music?.play).not.toHaveBeenCalled();
    });

    expect(music?.play).toHaveBeenCalledTimes(1);
  });

  test("waits for other media before starting a music loop", async () => {
    mockOtherMedia.mockReturnValue(true);
    setMusicScene("arena");
    expect(mockPlayers).toHaveLength(0);

    mockOtherMedia.mockReturnValue(false);
    await jest.advanceTimersByTimeAsync(1000);
    expect(mockPlayers).toHaveLength(2);
    expect(mockPlayers[0]?.play).toHaveBeenCalled();
    expect(mockPlayers[1]?.volume).toBe(0);
  });
});
