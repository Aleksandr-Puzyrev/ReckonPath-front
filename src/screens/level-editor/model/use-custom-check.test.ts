import { act, renderHook, waitFor } from "@testing-library/react-native";

import { cachedCustomNorm, customNormKeyOf, emptyDraft } from "@entities/custom-level";
import type { CustomDraft } from "@entities/custom-level";

import { useCustomCheck } from "./use-custom-check";

const draftWith = (target: [number, number]): CustomDraft => {
  const draft = emptyDraft("A", 5, 5, "distance");
  return { ...draft, map: { ...draft.map, targets: [target] } };
};

describe("useCustomCheck", () => {
  afterEach(() => jest.useRealTimers());

  test("finds the bot estimate on a check", async () => {
    const { result } = await renderHook(() => useCustomCheck(draftWith([4, 4]), "check-found"));

    await act(() => result.current.check());

    await waitFor(() => expect(result.current.norm).toBeGreaterThan(0));
    expect(result.current.isChecking).toBe(false);
  });

  test("drops a running check when the map changes", async () => {
    jest.useFakeTimers();
    const first = draftWith([4, 3]);
    const { result, rerender } = await renderHook(
      ({ draft }: { draft: CustomDraft }) => useCustomCheck(draft, "check-edited"),
      { initialProps: { draft: first } },
    );

    await act(() => result.current.check());
    expect(result.current.isChecking).toBe(true);
    await rerender({ draft: draftWith([0, 0]) });
    await act(() => jest.runOnlyPendingTimersAsync());

    expect(result.current.isChecking).toBe(false);
    expect(result.current.norm).toBeNull();
    expect(cachedCustomNorm(customNormKeyOf(first, "check-edited"))).toBeUndefined();
  });
});
