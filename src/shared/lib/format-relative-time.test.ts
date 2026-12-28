import { formatRelativeTime } from "./format-relative-time";

const NOW = new Date(2026, 10, 23, 12).getTime();
const MINUTE_MS = 60_000;
const ago = (minutes: number) => new Date(NOW - minutes * MINUTE_MS).toISOString();

describe("formatRelativeTime", () => {
  test("counts minutes within an hour and hours within a day", () => {
    expect(formatRelativeTime(ago(5), NOW, "ru")).toBe("5 минут назад");
    expect(formatRelativeTime(ago(59), NOW, "en")).toBe("59 minutes ago");
    expect(formatRelativeTime(ago(60), NOW, "ru")).toBe("1 час назад");
    expect(formatRelativeTime(ago(23 * 60 + 59), NOW, "en")).toBe("23 hours ago");
  });

  test("names older days like the head to head does", () => {
    expect(formatRelativeTime(ago(24 * 60), NOW, "ru")).toBe("вчера");
    expect(formatRelativeTime(ago(3 * 24 * 60), NOW, "en")).toBe("3 days ago");
  });

  test("never says less than a minute, even with the server clock ahead", () => {
    expect(formatRelativeTime(ago(0), NOW, "ru")).toBe("1 минуту назад");
    expect(formatRelativeTime(ago(-3), NOW, "en")).toBe("1 minute ago");
  });
});
