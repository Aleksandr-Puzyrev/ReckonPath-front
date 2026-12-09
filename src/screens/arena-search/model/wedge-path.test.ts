import { wedgePath } from "./wedge-path";

describe("wedgePath", () => {
  test("draws a quarter from the right edge down to the bottom", () => {
    const path = wedgePath(200, 90);

    expect(path.startsWith("M100 100L200 100A100 100 0 0 1 100 ")).toBe(true);
    expect(path.endsWith("200Z")).toBe(true);
  });
});
