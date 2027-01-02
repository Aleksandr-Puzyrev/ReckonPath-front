import { i18n } from "@shared/i18n";

import { statusTextOf } from "./status-text";

describe("statusTextOf", () => {
  afterAll(() => i18n.changeLanguage("ru"));

  test.each([
    ["ru", "Клетка G7 отрезана заборами или скалами"],
    ["en", "Tile G7 is cut off by fences or rocks"],
  ])("names one cut-off cell in the singular in %s (REL-81)", async (language, text) => {
    await i18n.changeLanguage(language);

    expect(statusTextOf({ kind: "isolated", cells: [[6, 6]] }, i18n.t)).toBe(text);
  });
});
