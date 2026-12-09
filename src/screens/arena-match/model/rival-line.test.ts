import { rivalLineOf } from "./rival-line";

describe("rivalLineOf", () => {
  test("shows trophies alone without a title", () => {
    expect(rivalLineOf(2910, undefined, "en")).toBe("2,910");
  });

  test("puts the equipped title before the trophies", () => {
    expect(rivalLineOf(2910, "Navigator", "en")).toBe("«Navigator» · 2,910");
  });
});
