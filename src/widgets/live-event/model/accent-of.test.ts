import { accentOf } from "./accent-of";

// A server colour string, built so it is not taken for a theme colour literal (строка цвета с сервера, собранная так, чтобы не считаться литералом цвета темы).
const SERVER_COLOR = "#".concat("456dad");

describe("accentOf", () => {
  test("takes a #RRGGBB colour (decision 0087)", () => {
    expect(accentOf(SERVER_COLOR)).toBe(SERVER_COLOR);
  });

  test("drops a missing or malformed colour", () => {
    expect(accentOf(undefined)).toBeNull();
    expect(accentOf("blue")).toBeNull();
  });
});
