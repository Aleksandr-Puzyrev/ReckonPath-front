import { i18n } from "@shared/i18n";

import { levelStatusTextOf } from "./level-status-text";

describe("levelStatusTextOf", () => {
  beforeAll(() => i18n.changeLanguage("ru"));

  test("tells the bot estimate of a valid level and the reason of an invalid one", () => {
    expect(levelStatusTextOf({ kind: "valid", norm: 7 }, i18n.t)).toBe(
      "Карта в порядке · Бот решает за ~7 ходов",
    );
    expect(levelStatusTextOf({ kind: "limit", max: 2, cells: [] }, i18n.t)).toBe("Лимит: 2");
  });

  test.each([
    [1, "Нужна 1 цель"],
    [2, "Нужно 2 цели"],
    [5, "Нужно 5 целей"],
  ])("agrees the number of targets %i with the noun (REL-42)", (count, text) => {
    expect(levelStatusTextOf({ kind: "targets", count }, i18n.t)).toBe(text);
  });
});
