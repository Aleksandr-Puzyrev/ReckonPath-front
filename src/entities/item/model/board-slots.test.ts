import { isShowcaseSlot } from "./board-slots";

describe("isShowcaseSlot", () => {
  test("takes the field and the elements a closed board shows (decision 0085 #1)", () => {
    expect(
      ["field", "fence", "stream", "rock", "x2", "bridge", "beacon"].every(isShowcaseSlot),
    ).toBe(true);
  });

  test("leaves hidden elements and profile items to server images", () => {
    expect(["bomb", "target", "buoy", "number", "frame", "fxClick"].some(isShowcaseSlot)).toBe(
      false,
    );
  });
});
