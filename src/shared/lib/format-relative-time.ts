import { formatRelativeDay } from "./format-relative-day";

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

export const formatRelativeTime = (isoTime: string, now: number, locale: string) => {
  const passedMs = Math.max(MINUTE_MS, now - Date.parse(isoTime));
  if (passedMs >= DAY_MS) return formatRelativeDay(isoTime, now, locale);
  // "lookup" keeps the polyfill off Intl.Locale, which Hermes lacks (сопоставление "lookup" не трогает Intl.Locale, которого нет в Hermes).
  const format = new Intl.RelativeTimeFormat(locale, { localeMatcher: "lookup" });
  return passedMs < HOUR_MS
    ? format.format(-Math.floor(passedMs / MINUTE_MS), "minute")
    : format.format(-Math.floor(passedMs / HOUR_MS), "hour");
};
