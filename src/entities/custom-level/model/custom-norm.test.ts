import { emptyDraft } from "./custom-level-of";
import { cachedCustomNorm, computeCustomNorm, customNormKeyOf } from "./custom-norm";

const draftWith = (title: string, moveLimit: number | null) => {
  const draft = emptyDraft(title, 5, 5, "distance");
  return {
    ...draft,
    map: { ...draft.map, targets: [[4, 4]] as [number, number][] },
    params: { ...draft.params, moveLimit },
  };
};

describe("custom norm", () => {
  test("does not depend on the title or the move limit", () => {
    expect(customNormKeyOf(draftWith("A", null), null)).toBe(
      customNormKeyOf(draftWith("B", 7), null),
    );
  });

  test("computes the norm in slices and remembers it", async () => {
    const draft = draftWith("A", null);
    const key = customNormKeyOf(draft, "slices");

    const sliced = await computeCustomNorm(draft, "slices", () => false);

    expect(sliced).toBeGreaterThan(0);
    expect(cachedCustomNorm(key)).toBe(sliced);
  });

  test("stops without a result when cancelled", async () => {
    const draft = draftWith("A", null);

    expect(await computeCustomNorm(draft, "cancelled", () => true)).toBeNull();
    expect(cachedCustomNorm(customNormKeyOf(draft, "cancelled"))).toBeUndefined();
  });
});
