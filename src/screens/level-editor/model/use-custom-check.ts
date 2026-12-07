import { useEffect, useRef, useState } from "react";

import { cachedCustomNorm, computeCustomNorm, customNormKeyOf } from "@entities/custom-level";
import type { CustomDraft } from "@entities/custom-level";

interface Result {
  key: string;
  norm: number;
}

// The bot runs only on «Проверить»; an edit changes the key and cancels a running check (бот запускается только по «Проверить»; правка меняет ключ и отменяет идущую проверку).
export const useCustomCheck = (draft: CustomDraft | null, savedId: string | null) => {
  const key = draft === null ? null : customNormKeyOf(draft, savedId);
  const [checkingKey, setCheckingKey] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const cancel = useRef<(() => void) | null>(null);

  useEffect(() => () => cancel.current?.(), [key]);

  const check = async () => {
    if (draft === null || key === null) return;
    cancel.current?.();
    let isCancelled = false;
    cancel.current = () => {
      isCancelled = true;
    };
    setCheckingKey(key);
    const norm = await computeCustomNorm(draft, savedId, () => isCancelled);
    if (isCancelled) return;
    setCheckingKey(null);
    if (norm !== null) setResult({ key, norm });
  };

  return {
    norm:
      key === null ? null : (cachedCustomNorm(key) ?? (result?.key === key ? result.norm : null)),
    isChecking: key !== null && checkingKey === key,
    check: () => void check(),
  };
};
