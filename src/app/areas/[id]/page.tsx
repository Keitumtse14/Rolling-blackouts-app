
"use client";

import {
  Activity,
  ArrowLeft,
  CalendarDays,
  Check,
  Clock3,
  MapPin,
  Moon,
  Sun,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { APP_LOCALE, APP_TIME_ZONE } from "@/lib/datetime/config";
import {
  addCalendarDays,
  createAppInstant,
  getAppToday,
  getDateKey,
} from "@/lib/datetime/calendar";
import { formatClock } from "@/lib/datetime/format";
import { parseInstant } from "@/lib/datetime/parse";

type Area = { id: string; name: string; region?: string };
type Event = { start: string; end: string; stage: number };

const SAMPLE_AREAS: Area[] = [
  { id: "newtown", name: "Newtown", region: "Johannesburg, Gauteng" },
  { id: "rosebank", name: "Rosebank", region: "Johannesburg, Gauteng" },
  { id: "sandton", name: "Sandton", region: "Johannesburg, Gauteng" },
  { id: "soweto", name: "Soweto", region: "Johannesburg, Gauteng" },
  { id: "pretoria-east", name: "Pretoria East", region: "Pretoria, Gauteng" },
  { id: "centurion", name: "Centurion", region: "Tshwane, Gauteng" },
  {
    id: "durban-central",
    name: "Durban Central",
    region: "eThekwini, KwaZulu-Natal",
  },
  { id: "umhlanga", name: "Umhlanga", region: "eThekwini, KwaZulu-Natal" },
  {
    id: "cape-town-cbd",
    name: "Cape Town CBD",
    region: "Cape Town, Western Cape",
  },
  {
    id: "stellenbosch",
    name: "Stellenbosch",
    region: "Cape Winelands, Western Cape",
  },
];

function buildEvents(area: Area): Event[] {
  const index = Math.max(
    0,
    SAMPLE_AREAS.findIndex((item) => item.id === area.id),
  );

  const result: Event[] = [];
  const today = getAppToday();
  const hours = [5, 13, 21];

  for (let offset = 0; offset < 14; offset += 1) {
    if ((offset + index) % 3 === 1) continue;

    const date = addCalendarDays(today, offset);
    const start = createAppInstant(
      date,
      hours[(offset + index) % hours.length]!,
    );
    const end = start.add({ hours: 2 });

    result.push({
      start: start.toString(),
      end: end.toString(),
      stage: 6,
    });
  }

  return result;
}

function toDisplayDate(date: ReturnType<typeof getAppToday>): Date {
  const instant = date
    .toZonedDateTime({
      timeZone: APP_TIME_ZONE,
      plainTime: { hour: 12 },
    })
    .toInstant();

  return new Date(Number(instant.epochMilliseconds));
}

const fullDateFormatter = new Intl.DateTimeFormat(APP_LOCALE, {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: APP_TIME_ZONE,
});

const weekDateFormatter = new Intl.DateTimeFormat(APP_LOCALE, {
  day: "numeric",
  month: "short",
  timeZone: APP_TIME_ZONE,
});

const weekEndFormatter = new Intl.DateTimeFormat(APP_LOCALE, {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: APP_TIME_ZONE,
});

const weekdayFormatter = new Intl.DateTimeFormat(APP_LOCALE, {
  weekday: "short",
  timeZone: APP_TIME_ZONE,
});

const shortWeekdayFormatter = new Intl.DateTimeFormat(APP_LOCALE, {
  weekday: "short",
  timeZone: APP_TIME_ZONE,
});

function formatFullDate(value: string): string {
  const instant = parseInstant(value);
  if (!instant) return "—";

  return fullDateFormatter.format(
    new Date(Number(instant.epochMilliseconds)),
  );
}

function formatEventWeekday(value: string): string {
  const instant = parseInstant(value);
  if (!instant) return "—";

  return shortWeekdayFormatter.format(
    new Date(Number(instant.epochMilliseconds)),
  );
}

export default function AreaDetail() {
  const params = useParams<{ id: string }>();
  const [area, setArea] = useState<Area | null>(null);
  const [dark, setDark] = useState(false);
  const [weekOffset, setWeekOffset] = useState(0);

  useEffect(() => {
    const savedTheme = localStorage.getItem("grid-theme") === "dark";
    setDark(savedTheme);
    document.documentElement.dataset.theme = savedTheme ? "dark" : "light";

    const savedAreas = localStorage.getItem("grid-areas");
    let areas: Area[] = [];

    try {
      areas = savedAreas ? JSON.parse(savedAreas) : [];
    } catch {
      areas = [];
    }

    setArea(
      areas.find((item) => item.id === params.id) ??
        SAMPLE_AREAS.find((item) => item.id === params.id) ??
        null,
    );
  }, [params.id]);

  const events = useMemo(
    () => (area ? buildEvents(area) : []),
    [area],
  );

  const weekStart = useMemo(
    () => addCalendarDays(getAppToday(), weekOffset * 7),
    [weekOffset],
  );

  const days = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) =>
        addCalendarDays(weekStart, index),
      ),
    [weekStart],
  );

  const weekEnd = addCalendarDays(weekStart, 7);

  const visibleEvents = events.filter((event) => {
    const instant = parseInstant(event.start);
    if (!instant) return false;

    const eventDate = instant
      .toZonedDateTimeISO(APP_TIME_ZONE)
      .toPlainDate();

    const eventKey = getDateKey(eventDate);

    return (
      eventKey >= getDateKey(weekStart) &&
      eventKey < getDateKey(weekEnd)
    );
  });

  const nextEvent = events.find((event) => {
    const end = parseInstant(event.end);
    return end !== null && Number(end.epochMilliseconds) > Date.now();
  });

  function toggleTheme() {
    setDark((current) => {
      const next = !current;
      document.documentElement.dataset.theme = next ? "dark" : "light";
      localStorage.setItem("grid-theme", next ? "dark" : "light");
      return next;
    });
  }

  if (!area)
    return (
      <main className="app-shell">
        <header className="topbar">
          <Link href="/" className="brand">
            <span className="brand-mark">
              <Zap size={18} fill="currentColor" />
            </span>
            GRID<span className="brand-dot">.</span>
          </Link>
        </header>
        <section className="empty-state">
          <h2>Area not found</h2>
          <p>Add this area from the tracker to see its sample schedule.</p>
          <Link className="secondary-button" href="/">
            Back to tracker
          </Link>
        </section>
      </main>
    );

  return (
    <main className="app-shell detail-page">
      <header className="topbar">
        <Link href="/" className="brand">
          <span className="brand-mark">
            <Zap size={18} fill="currentColor" />
          </span>
          <span>
            GRID<span className="brand-dot">.</span>
          </span>
        </Link>
        <div className="top-actions">
          <span className="live-indicator demo-indicator">
            <i /> Demo data
          </span>
          <button
            type="button"
            className="icon-button"
            aria-label="Toggle theme"
            onClick={toggleTheme}
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </header>

      <div className="detail-back">
        <Link href="/" className="back-link">
          <ArrowLeft size={15} /> All tracked areas
        </Link>
      </div>

      <section className="detail-hero">
        <div className="eyebrow">
          <span className="eyebrow-line" /> AREA SCHEDULE · SAMPLE DATA
        </div>
        <h1>
          {area.name}
          <br />
          <span>power outlook.</span>
        </h1>
        <p className="hero-copy">
          <MapPin size={15} /> {area.region ?? "South Africa"} · Illustrative
          schedule
        </p>
      </section>

      <section className="detail-summary-grid">
        <article className="detail-summary-card">
          <div className="mini-label">
            <CalendarDays size={14} /> NEXT SAMPLE OUTAGE
          </div>
          <strong>
            {nextEvent
              ? formatFullDate(nextEvent.start)
              : "No upcoming outage"}
          </strong>
          <span>
            {nextEvent
              ? `${formatClock(nextEvent.start)} – ${formatClock(nextEvent.end)}`
              : "No event in this sample period"}
          </span>
        </article>

        <article className="detail-summary-card">
          <div className="mini-label">
            <Activity size={14} /> SAMPLE STAGE
          </div>
          <strong>Stage 6 · Critical</strong>
          <span>Demo severity indicator only</span>
        </article>

        <article className="detail-summary-card">
          <div className="mini-label">
            <Clock3 size={14} /> OUTAGES IN VIEW
          </div>
          <strong>{visibleEvents.length} windows</strong>
          <span>Across the selected seven days</span>
        </article>
      </section>

      <section className="detail-schedule-card">
        <div className="detail-card-heading">
          <div>
            <div className="mini-label">
              <CalendarDays size={14} /> WEEKLY CALENDAR
            </div>
            <h2>Your outage calendar</h2>
            <p>Browse the sample windows planned for this area.</p>
          </div>

          <div className="week-controls">
            <button
              type="button"
              className="secondary-button compact"
              onClick={() => setWeekOffset((value) => Math.max(0, value - 1))}
              disabled={weekOffset === 0}
            >
              Previous
            </button>
            <button
              type="button"
              className="secondary-button compact"
              onClick={() => setWeekOffset((value) => value + 1)}
            >
              Next week
            </button>
          </div>
        </div>

        <div className="detail-week-label">
          {weekDateFormatter.format(toDisplayDate(days[0]!))} –{" "}
          {weekEndFormatter.format(toDisplayDate(days[6]!))}
        </div>

        <div className="detail-calendar">
          {days.map((day) => {
            const dayKey = getDateKey(day);

            const dayEvents = visibleEvents.filter((event) => {
              const instant = parseInstant(event.start);
              if (!instant) return false;

              const eventDate = instant
                .toZonedDateTimeISO(APP_TIME_ZONE)
                .toPlainDate();

              return getDateKey(eventDate) === dayKey;
            });

            const isToday = dayKey === getDateKey(getAppToday());

            return (
              <article
                className={`detail-day ${isToday ? "today" : ""}`}
                key={dayKey}
              >
                <div className="detail-day-heading">
                  <span>
                    {weekdayFormatter
                      .format(toDisplayDate(day))
                      .toUpperCase()}
                  </span>
                  <strong>{day.day}</strong>
                </div>

                {dayEvents.length ? (
                  <div className="detail-day-events">
                    {dayEvents.map((event) => (
                      <div className="detail-calendar-event" key={event.start}>
                        <span className="event-dot" />
                        <strong>{formatClock(event.start)}</strong>
                        <small>{formatClock(event.end)}</small>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="detail-clear">
                    <Check size={13} /> Clear
                  </div>
                )}
              </article>
            );
          })}
        </div>

        <div className="detail-timeline-heading">
          <div>
            <div className="mini-label">SCHEDULE BREAKDOWN</div>
            <h3>Outage windows</h3>
          </div>
          <span>{visibleEvents.length} events</span>
        </div>

        {visibleEvents.length ? (
          <div className="detail-event-list">
            {visibleEvents.map((event) => (
              <article className="detail-event-row" key={event.start}>
                <div className="detail-event-date">
                  <strong>{formatEventWeekday(event.start)}</strong>
                  <span>
                    {(() => {
                      const instant = parseInstant(event.start);
                      if (!instant) return "—";

                      const date = instant
                        .toZonedDateTimeISO(APP_TIME_ZONE)
                        .toPlainDate();

                      return weekDateFormatter.format(toDisplayDate(date));
                    })()}
                  </span>
                </div>

                <div className="detail-event-marker">
                  <i />
                </div>

                <div className="detail-event-info">
                  <strong>
                    {formatClock(event.start)} – {formatClock(event.end)}
                  </strong>
                  <span>Two-hour illustrative outage window</span>
                </div>

                <span className="timeline-stage">STAGE {event.stage}</span>
              </article>
            ))}
          </div>
        ) : (
          <p className="detail-empty">No sample outages in this week.</p>
        )}

        <div className="detail-disclaimer">
          Demo schedule only. These dates, times and stages are fictional and
          are not actual Eskom outage notices.
        </div>
      </section>

      <footer className="footer">
        <span className="footer-brand">
          GRID<span className="brand-dot">.</span>
        </span>
        <span>Made for a brighter South Africa.</span>
        <span className="footer-update">Sample data · local preview</span>
      </footer>
    </main>
  );
}
