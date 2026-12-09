import { i18n } from "@shared/i18n";

import { standingOf } from "./standing-of";

const EVENT = {
  id: "e1",
  code: "ABCDEFGH",
  title: "Шторм",
  description: "",
  status: "running" as const,
  startsAt: "2026-12-01T00:00:00Z",
  endsAt: "2026-12-14T00:00:00Z",
};

describe("standingOf", () => {
  beforeAll(() => i18n.changeLanguage("ru"));

  test("shows the place once there is a result (decision 0087)", () => {
    expect(standingOf(i18n.t, { ...EVENT, joined: true, rank: 12 })).toBe("Место 12");
  });

  test("shows taking part before a result, and nothing for a stranger", () => {
    expect(standingOf(i18n.t, { ...EVENT, joined: true })).toBe("Ты участвуешь в событии.");
    expect(standingOf(i18n.t, { ...EVENT, joined: false })).toBeNull();
  });
});
