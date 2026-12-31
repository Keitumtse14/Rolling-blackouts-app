
/**
 * Date and time parsing utilities.
 *
 * GRID uses Temporal.Instant for timestamps so that
 * calculations are independent of the machine's timezone.
 *
 * Accepted values must contain an explicit UTC offset
 * or timezone, such as Z or +02:00.
 */

import { Temporal } from "@js-temporal/polyfill";

/**
 * Parses an ISO timestamp into a Temporal.Instant.
 *
 * Returns null for missing or invalid values.
 */
export function parseInstant(
  value: string | null | undefined,
): Temporal.Instant | null {
  if (!value?.trim()) {
    return null;
  }

  try {
    return Temporal.Instant.from(value.trim());
  } catch {
    return null;
  }
}

/**
 * Converts a valid timestamp into epoch milliseconds.
 * Returns null when the timestamp is invalid.
 */
export function toEpochMilliseconds(
  value: string | null | undefined,
): number | null {
  const instant = parseInstant(value);

  return instant ? Number(instant.epochMilliseconds) : null;
}

/**
 * Checks whether a timestamp is valid ISO 8601
 * with an explicit timezone or UTC offset.
 */
export function isValidInstant(
  value: string | null | undefined,
): boolean {
  return parseInstant(value) !== null;
}

/**
 * Compares two parsed instants.
 *
 * Returns:
 * - A negative number when left is earlier.
 * - Zero when both represent the same instant.
 * - A positive number when left is later.
 */
export function compareInstants(
  left: Temporal.Instant,
  right: Temporal.Instant,
): number {
  return Temporal.Instant.compare(left, right);
}
