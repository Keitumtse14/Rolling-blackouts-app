
/**
 * Timezone-aware calendar utilities.
 *
 * All calendar operations use the GRID application timezone.
 * Temporal handles date arithmetic without relying on the
 * machine's local timezone.
 */

import { Temporal } from "@js-temporal/polyfill";
import { APP_TIME_ZONE } from "./config";

/**
 * Returns the current instant in UTC.
 */
export function getAppInstant(): Temporal.Instant {
  return Temporal.Now.instant();
}

/**
 * Returns the current date and time in the GRID timezone.
 */
export function getAppNow(): Temporal.ZonedDateTime {
  return Temporal.Now.zonedDateTimeISO(APP_TIME_ZONE);
}

/**
 * Returns today's date in the GRID timezone.
 */
export function getAppToday(): Temporal.PlainDate {
  return getAppNow().toPlainDate();
}

/**
 * Adds or subtracts calendar days from a date.
 */
export function addCalendarDays(
  date: Temporal.PlainDate,
  days: number,
): Temporal.PlainDate {
  if (!Number.isInteger(days)) {
    throw new RangeError("Calendar day adjustment must be an integer.");
  }

  return date.add({ days });
}

/**
 * Returns an ISO date key, e.g. 2026-12-28.
 */
export function getDateKey(date: Temporal.PlainDate): string {
  return date.toString();
}

/**
 * Returns the instant corresponding to midnight
 * at the beginning of a date in the GRID timezone.
 */
export function getStartOfDayInstant(
  date: Temporal.PlainDate,
): Temporal.Instant {
  return date
    .toZonedDateTime({ timeZone: APP_TIME_ZONE })
    .toInstant();
}

/**
 * Creates an instant from a calendar date and clock time
 * in the GRID timezone.
 */
export function createAppInstant(
  date: Temporal.PlainDate,
  hour: number,
  minute = 0,
): Temporal.Instant {
  const plainTime = Temporal.PlainTime.from({
    hour,
    minute,
  });

  return date
    .toZonedDateTime({
      timeZone: APP_TIME_ZONE,
      plainTime,
    })
    .toInstant();
}
