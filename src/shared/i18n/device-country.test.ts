import { countryOfRegion } from "./device-country";

describe("countryOfRegion", () => {
  test("keeps a two-letter region in capitals", () => {
    expect(countryOfRegion("ru")).toBe("RU");
  });

  test("drops a missing or numeric region", () => {
    expect(countryOfRegion(null)).toBeNull();
    expect(countryOfRegion("419")).toBeNull();
  });
});
