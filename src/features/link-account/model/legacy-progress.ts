import { z } from "zod";

import { keyValueStorage } from "@shared/storage";

const LEGACY_PROGRESS_KEY = "progress";
const legacyProgress = z.object({
  state: z.object({
    best: z.record(z.string(), z.object({ stars: z.number().int().min(1).max(3).nullable() })),
  }),
});

export const readLegacyStars = () => {
  const raw = keyValueStorage.getItem(LEGACY_PROGRESS_KEY);
  if (raw === null) return null;
  try {
    const data = legacyProgress.safeParse(JSON.parse(raw));
    if (!data.success) return null;
    const levels = Object.values(data.data.state.best);
    return levels.length === 0
      ? null
      : levels.reduce((stars, level) => stars + (level.stars ?? 0), 0);
  } catch {
    return null;
  }
};

export const clearLegacyProgress = () => keyValueStorage.removeItem(LEGACY_PROGRESS_KEY);
