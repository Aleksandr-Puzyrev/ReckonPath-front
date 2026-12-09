import type { components } from "@shared/api";

type EventSummary = components["schemas"]["EventSummary"];

export const runningEventOf = (events: readonly EventSummary[], now: number) =>
  events.find(({ status, endsAt }) => status === "running" && Date.parse(endsAt) > now) ?? null;
