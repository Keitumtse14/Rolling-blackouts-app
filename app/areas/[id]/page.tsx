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
  for (let offset = 0; offset < 14; offset += 1) {
    if ((offset + index) % 3 === 1) continue;
    const start = new Date();
    start.setDate(start.getDate() + offset);
    start.setHours([5, 13, 21][(offset + index) % 3], 0, 0, 0);
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
    result.push({
      start: start.toISOString(),
      end: end.toISOString(),
      stage: 6,
    });
  }
  return result;
}

const dateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const time = (value: string) =>
  new Date(value).toLocaleTimeString("en-ZA", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
const fullDate = (value: string) =>
  new Date(value).toLocaleDateString("en-ZA", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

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

  const events = useMemo(() => (area ? buildEvents(area) : []), [area]);
  const weekStart = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() + weekOffset * 7);
    date.setHours(0, 0, 0, 0);
    return date;
  }, [weekOffset]);
  const days = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) => {
        const date = new Date(weekStart);
        date.setDate(date.getDate() + index);
        return date;
      }),
    [weekStart],
  );
  const visibleEvents = events.filter((event) => {
    const date = new Date(event.start);
    return (
      date >= weekStart && date < new Date(weekStart.getTime() + 7 * 86400000)
    );
  });
  const nextEvent = events.find(
    (event) => new Date(event.end).getTime() > Date.now(),
  );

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
            {nextEvent ? fullDate(nextEvent.start) : "No upcoming outage"}
          </strong>
          <span>
            {nextEvent
              ? `${time(nextEvent.start)} – ${time(nextEvent.end)}`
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
          {days[0].toLocaleDateString("en-ZA", {
            day: "numeric",
            month: "short",
          })}{" "}
          –{" "}
          {days[6].toLocaleDateString("en-ZA", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </div>
        <div className="detail-calendar">
          {days.map((day) => {
            const dayEvents = visibleEvents.filter(
              (event) => dateKey(new Date(event.start)) === dateKey(day),
            );
            const isToday = dateKey(day) === dateKey(new Date());
            return (
              <article
                className={`detail-day ${isToday ? "today" : ""}`}
                key={dateKey(day)}
              >
                <div className="detail-day-heading">
                  <span>
                    {day.toLocaleDateString("en-ZA", { weekday: "short" })}
                  </span>
                  <strong>{day.getDate()}</strong>
                </div>
                {dayEvents.length ? (
                  <div className="detail-day-events">
                    {dayEvents.map((event) => (
                      <div className="detail-calendar-event" key={event.start}>
                        <span className="event-dot" />
                        <strong>{time(event.start)}</strong>
                        <small>{time(event.end)}</small>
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
                  <strong>
                    {new Date(event.start).toLocaleDateString("en-ZA", {
                      weekday: "short",
                    })}
                  </strong>
                  <span>
                    {new Date(event.start).toLocaleDateString("en-ZA", {
                      day: "numeric",
                      month: "short",
                    })}
                  </span>
                </div>
                <div className="detail-event-marker">
                  <i />
                </div>
                <div className="detail-event-info">
                  <strong>
                    {time(event.start)} – {time(event.end)}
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
