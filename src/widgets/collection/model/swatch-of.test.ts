import { swatchOf } from "./swatch-of";

describe("swatchOf", () => {
  test("takes the field skin's cell colours (decision 0086 #6)", () => {
    const skin = { dark: { cell: { stops: ["cell-top", "cell-mid", "cell-bottom"] } } };
    expect(swatchOf("field", skin, "dark")).toEqual({
      colors: ["cell-top", "cell-mid", "cell-bottom"],
    });
  });

  test("takes an element colour and doubles a single one", () => {
    const skin = { light: { elements: { fence: "fence-bar", heavy: ["heavy-from", "heavy-to"] } } };
    expect(swatchOf("fence", skin, "light")).toEqual({ colors: ["fence-bar", "fence-bar"] });
    expect(swatchOf("x2", skin, "light")).toEqual({ colors: ["heavy-from", "heavy-to"] });
  });

  test("falls back to the default element colour without a skin", () => {
    expect(swatchOf("stream", undefined, "dark")).toEqual({ name: "elementStream" });
  });

  test("leaves profile items and numbers to their images", () => {
    expect(swatchOf("frame", undefined, "dark")).toBeNull();
    expect(swatchOf("number", undefined, "dark")).toBeNull();
  });
});
