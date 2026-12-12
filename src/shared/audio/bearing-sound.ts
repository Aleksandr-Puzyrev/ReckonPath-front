import type { SoundCue } from "./audio-assets";

export const bearingSound = (distance: number | undefined): SoundCue => {
  if (distance === undefined) return "cell_reveal_3";
  if (distance <= 2) return "cell_reveal_1";
  if (distance === 3) return "cell_reveal_2";
  if (distance <= 5) return "cell_reveal_3";
  if (distance === 6) return "cell_reveal_4";
  return "cell_reveal_5";
};
