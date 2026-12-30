
import { publicProcedure, router } from "../trpc";

import {
  addCalendarDays,
  getAppToday,
  getStartOfDayInstant,
} from "@/lib/datetime/calendar";

let allowanceCache: {
  count: number;
  limit: number;
  resetTime: number;
} | null = null;

/**
 * Returns the epoch timestamp for the next midnight
 * in the GRID application timezone.
 */
function getNextSouthAfricaMidnight(): number {
  const tomorrow = addCalendarDays(getAppToday(), 1);
  const nextMidnight = getStartOfDayInstant(tomorrow);

  return Number(nextMidnight.epochMilliseconds);
}

export const statusRouter = router({
  get: publicProcedure.query(async () => {
    const { env } = await import("../../../env/server.mjs");

    // Calculate the next South African midnight.
    const nextMidnight = getNextSouthAfricaMidnight();

    // Check/reset allowance cache.
    if (allowanceCache && Date.now() >= allowanceCache.resetTime) {
      allowanceCache = null;
    }

    // If allowance is cached and limit reached, block request.
    if (allowanceCache && allowanceCache.count >= allowanceCache.limit) {
      throw new Error(
        "API request limit reached. Try again after midnight South African time.",
      );
    }

    // Make status request.
    const statusRes = await fetch(
      "https://developer.sepush.co.za/business/2.0/status",
      {
        headers: {
          token: env.STATUS_API_TOKEN,
        },
      },
    );

    const statusData = await statusRes.json();

    // Make allowance request.
    const allowanceRes = await fetch(
      "https://developer.sepush.co.za/business/2.0/api_allowance",
      {
        headers: {
          token: env.STATUS_API_TOKEN,
          Accept: "application/json",
        },
      },
    );

    const allowanceData = await allowanceRes.json();

    // Cache allowance until the next South African midnight.
    allowanceCache = {
      count: allowanceData.allowance.count,
      limit: allowanceData.allowance.limit,
      resetTime: nextMidnight,
    };

    // Log allowance information.
    console.log(
      `API Allowance: ${allowanceData.allowance.count} / ${allowanceData.allowance.limit}`,
    );

    return {
      status: statusData.status,
      allowance: allowanceData.allowance,
    };
  }),
});
