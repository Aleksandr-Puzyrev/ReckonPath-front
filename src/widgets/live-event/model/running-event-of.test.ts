import { runningEventOf } from "./running-event-of";

const NOW = Date.parse("2026-12-08T12:00:00Z");

const eventOf = (code: string, status: "scheduled" | "running" | "finished", endsAt: string) => ({
  id: code,
  code,
  title: code,
  description: "",
  status,
  startsAt: "2026-12-01T00:00:00Z",
  endsAt,
});

describe("runningEventOf", () => {
  test("takes the first running event that has not ended (decision 0081 #2)", () => {
    const events = [
      eventOf("SOONAAAA", "scheduled", "2026-12-20T00:00:00Z"),
      eventOf("OVERAAAA", "running", "2026-12-08T11:00:00Z"),
      eventOf("LIVEAAAA", "running", "2026-12-14T00:00:00Z"),
      eventOf("NEXTAAAA", "running", "2026-12-15T00:00:00Z"),
    ];
    expect(runningEventOf(events, NOW)?.code).toBe("LIVEAAAA");
  });

  test("returns null without a running event", () => {
    expect(
      runningEventOf([eventOf("DONEAAAA", "finished", "2026-12-01T00:00:00Z")], NOW),
    ).toBeNull();
  });
});
