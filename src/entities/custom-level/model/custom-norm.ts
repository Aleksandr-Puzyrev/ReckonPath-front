import { computeNormSteps, createBoard } from "@reckon-path/engine";

import { levelOfDraft } from "./custom-level-of";
import type { CustomDraft } from "./custom-level-type";

const NORM_CACHE_SIZE = 32;
// About half a frame of solver work between frames keeps the screen responsive (около половины кадра работы решателя между кадрами сохраняет отзывчивость экрана).
const SLICE_MS = 8;
const norms = new Map<string, number>();

// The norm ignores the title and the move limit, so typing them keeps the result (норма не зависит от названия и лимита ходов, поэтому их ввод сохраняет результат).
export const customNormKeyOf = ({ map, params }: CustomDraft, savedId: string | null) =>
  JSON.stringify([savedId, map, { ...params, moveLimit: null }]);

export const cachedCustomNorm = (key: string) => norms.get(key);

const remember = (key: string, norm: number) => {
  norms.delete(key);
  norms.set(key, norm);
  const [oldest] = norms.keys();
  if (norms.size > NORM_CACHE_SIZE && oldest !== undefined) norms.delete(oldest);
  return norm;
};

const nextTask = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

export const computeCustomNorm = async (
  draft: CustomDraft,
  savedId: string | null,
  isCancelled: () => boolean,
): Promise<number | null> => {
  const key = customNormKeyOf(draft, savedId);
  const cached = cachedCustomNorm(key);
  if (cached !== undefined) return cached;
  const level = levelOfDraft(draft, savedId, null);
  const { board, rules } = createBoard(level);
  const steps = computeNormSteps(board, rules, level.id);
  for (;;) {
    await nextTask();
    if (isCancelled()) return null;
    const sliceEnd = performance.now() + SLICE_MS;
    let step = steps.next();
    while (step.done !== true && performance.now() < sliceEnd) step = steps.next();
    if (step.done === true) return remember(key, Math.round(step.value.norm));
  }
};
