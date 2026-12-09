import { gridPath } from "./grid-path";

describe("gridPath", () => {
  test("draws a line at every step inside the area, not on its edges", () => {
    expect(gridPath(50, 30, 20)).toBe("M0 20H50M20 0V30M40 0V30");
  });

  test("draws nothing in an area smaller than one step", () => {
    expect(gridPath(10, 10, 20)).toBe("");
  });
});
