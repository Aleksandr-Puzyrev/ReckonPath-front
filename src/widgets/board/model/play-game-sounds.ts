import type { GameEvent } from "@reckon-path/engine";

import { bearingSound, playSound } from "@shared/audio";

const FOUND_MS = 700;
const BOMB_MS = 600;
const FIRST_STAR_MS = 600;
const STAR_INTERVAL_MS = 210;
const STAR_CUES = ["star_1", "star_2", "star_3"] as const;

export const playGameSounds = (events: readonly GameEvent[]) => {
  const has = (type: GameEvent["type"]) => events.some((event) => event.type === type);
  const win = events.find((event) => event.type === "win");
  if (has("blocked") || has("alreadyRevealed")) playSound("cell_blocked");
  if (has("targetFound")) playSound("target_found");
  if (has("bomb")) playSound("bomb_explode");
  if (win !== undefined) {
    playSound("level_win", FOUND_MS);
    STAR_CUES.slice(0, win.stars ?? 0).forEach((cue, index) =>
      playSound(cue, FOUND_MS + FIRST_STAR_MS + index * STAR_INTERVAL_MS),
    );
  } else if (has("lose")) {
    playSound("level_lose", has("bomb") ? BOMB_MS : 0);
  } else if (!has("targetFound") && !has("bomb")) {
    const event = events.find((candidate) => candidate.type === "reveal");
    if (event !== undefined) {
      const { reveal } = event;
      playSound(bearingSound(reveal.kind === "distance" ? reveal.value : undefined));
    }
  }
};
