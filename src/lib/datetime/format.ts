/**
 * Date and time formatting utilities.
 *
 * Temporal handles timestamp parsing.
 * Intl.DateTimeFormat handles human-readable output.
 *
 * All formatting uses the GRID application timezone,
 * regardless of the server or browser's local timezone.
 */

import { APP_LOCALE, APP_TIME_ZONE } from "./config";
import { parseInstant } from "./parse";

function toDate(value: string): Date | null {
  const instant = parseInstant(value);

  if (!instant) {
    return null;
  }

  return new Date(Number(instant.epochMilliseconds));
}

const dayFormatter = new Intl.DateTimeFormat(APP_LOCALE, {
  weekday: "short",
  timeZone: APP_TIME_ZONE,
});

const shortDateFormatter = new Intl.DateTimeFormat(APP_LOCALE, {
  day: "numeric",
  month: "short",
  timeZone: APP_TIME_ZONE,
});

const clockFormatter = new Intl.DateTimeFormat(APP_LOCALE, {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: APP_TIME_ZONE,
});

const dateTimeFormatter = new Intl.DateTimeFormat(APP_LOCALE, {
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: APP_TIME_ZONE,
});

/**
 * Formats a weekday, e.g. Mon.
 */
export function formatDayLabel(value: string): string {
  const date = toDate(value);
  return date ? dayFormatter.format(date) : "—";
}

/**
 * Formats a short date, e.g. 28 Dec.
 */
export function formatShortDate(value: string): string {
  const date = toDate(value);
  return date ? shortDateFormatter.format(date) : "—";
}

/**
 * Formats a 24-hour clock time, e.g. 05:00.
 */
export function formatClock(value: string): string {
  const date = toDate(value);
  return date ? clockFormatter.format(date) : "—";
}

/**
 * Formats a complete date and time.
 */
export function formatDateTime(
  value: string | null | undefined,
): string {
  if (!value) {
    return "Not scheduled";
  }

  const date = toDate(value);

  return date ? dateTimeFormatter.format(date) : value;
}
