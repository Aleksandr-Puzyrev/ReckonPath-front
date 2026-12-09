import { hexagonPoints } from "./hexagon-points";

describe("hexagonPoints", () => {
  test("draws the design hexagon over the whole box", () => {
    expect(hexagonPoints(64, 100, 1)).toBe("32,0 64,24 64,76 32,100 0,76 0,24");
  });

  test("centres a smaller hexagon in the same box", () => {
    expect(hexagonPoints(100, 100, 0.5)).toBe("50,25 75,37 75,63 50,75 25,63 25,37");
  });
});
