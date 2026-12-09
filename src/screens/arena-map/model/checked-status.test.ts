import { i18n } from "@shared/i18n";

import { checkedStatusOf } from "./checked-status";

const VALID = { kind: "valid" } as const;

describe("checkedStatusOf", () => {
  beforeAll(() => i18n.changeLanguage("ru"));

  test("keeps the status text until the bot has finished", () => {
    expect(
      checkedStatusOf(VALID, { check: { moves: 6, found: 2 }, isDone: false }, 2, i18n.t),
    ).toBeNull();
  });

  test("tells how fast the bot solves a valid map", () => {
    expect(checkedStatusOf(VALID, { check: { moves: 6, found: 2 }, isDone: true }, 2, i18n.t)).toBe(
      "Карта в порядке · Бот решает за ~6 ходов",
    );
  });

  test("tells how many targets a stuck bot has found", () => {
    expect(checkedStatusOf(VALID, { check: { moves: 9, found: 1 }, isDone: true }, 2, i18n.t)).toBe(
      "Бот нашёл 1 цели за 9 ходов",
    );
  });
});
