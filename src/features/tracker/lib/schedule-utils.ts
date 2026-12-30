
import type {
  Area,
  Schedule,
  ScheduleEvent,
} from "../types";

import {
  mockAreas,
  mockStatus,
} from "./demo-data";

import {
  addCalendarDays,
  createAppInstant,
  getAppInstant,
  getAppToday,
} from "@/lib/datetime/calendar";

import {
  formatClock,
  formatDateTime,
  formatDayLabel,
  formatShortDate,
} from "@/lib/datetime/format";

import {
  compareInstants,
  parseInstant,
} from "@/lib/datetime/parse";

export function mockSchedule(area: Area): Schedule {
  const areaIndex = Math.max(
    0,
    mockAreas.findIndex((item) => item.id === area.id),
  );

  const hours = [5, 13, 21];
  const events: ScheduleEvent[] = [];

  const today = getAppToday();

  for (let day = 0; day < 7; day++) {
    if ((day + areaIndex) % 3 === 1) continue;

    const date = addCalendarDays(today, day);

    const start = createAppInstant(
      date,
      hours[(day + areaIndex) % hours.length]!,
    );

    const end = start.add({ hours: 2 });

    events.push({
      start: start.toString(),
      end: end.toString(),
      note: `Stage ${mockStatus.stage} · ${area.name} demo schedule`,
    });

    if ((day + areaIndex) % 4 === 0) {
      const second = start.add({ hours: 8 });
      const secondEnd = second.add({ hours: 2 });

      events.push({
        start: second.toString(),
        end: secondEnd.toString(),
        note: `Stage ${mockStatus.stage} · ${area.name} demo schedule`,
      });
    }
  }

  return {
    events: events.sort((a, b) => {
      const startA = parseInstant(a.start);
      const startB = parseInstant(b.start);

      if (!startA) return 1;
      if (!startB) return -1;

      return compareInstants(startA, startB);
    }),
  };
}

export function getNextEvent(schedule: Schedule | null) {
  if (!schedule) return undefined;

  const now = getAppInstant();

  return schedule.events
    .filter((event) => {
      const end = parseInstant(event.end);

      return end !== null && compareInstants(end, now) > 0;
    })
    .sort((a, b) => {
      const startA = parseInstant(a.start);
      const startB = parseInstant(b.start);

      if (!startA) return 1;
      if (!startB) return -1;

      return compareInstants(startA, startB);
    })[0];
}

export function dayLabel(value: string) {
  return formatDayLabel(value);
}

export function shortDate(value: string) {
  return formatShortDate(value);
}

export function clockLabel(value: string) {
  return formatClock(value);
}

export function timeLabel(value?: string) {
  return formatDateTime(value);
}
