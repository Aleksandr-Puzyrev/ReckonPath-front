import { redirectSystemPath } from "./redirect-system-path";

describe("redirectSystemPath", () => {
  test("does not navigate on the provider's return link while the app is open", () => {
    const path = "reckonpath.preview://oauth/yandex?code=1&state=2";
    expect(redirectSystemPath({ path, initial: false })).toBeNull();
  });

  test("opens home when the app is launched by the provider's return link", () => {
    expect(redirectSystemPath({ path: "reckonpath://oauth/yandex?code=1", initial: true })).toBe(
      "/",
    );
  });

  test.each(["reckonpath://leaderboards", "reckonpath://play/oauth/1", "/"])("keeps %s", (path) => {
    expect(redirectSystemPath({ path, initial: false })).toBe(path);
  });
});
