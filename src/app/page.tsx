
"use client";

import {
  Activity,
  ArrowUpRight,
  CalendarClock,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  LocateFixed,
  MapPin,
  Plus,
  Search,
  X,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import { TrackerHeader } from "@/features/tracker/components/tracker-header";
import { TrackerHero } from "@/features/tracker/components/tracker-hero";

import {
  mockAreas,
  mockStatus,
} from "@/features/tracker/lib/demo-data";

import {
  clockLabel,
  dayLabel,
  getNextEvent,
  mockSchedule,
  shortDate,
  timeLabel,
} from "@/features/tracker/lib/schedule-utils";

import {
  addCalendarDays,
  getAppToday,
  getDateKey,
} from "@/lib/datetime/calendar";

import { formatDayLabel } from "@/lib/datetime/format";
import { parseInstant } from "@/lib/datetime/parse";

import type {
  ApiArea,
  Area,
  Schedule,
  StageStatus,
} from "@/features/tracker/types";

export default function Home() {
  const [dark, setDark] = useState(false);
  const [areas, setAreas] = useState<Area[]>([]);
  const [selected, setSelected] = useState<Area | null>(null);
  const [status] = useState<StageStatus>(mockStatus);
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ApiArea[]>([]);
  const [modal, setModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const theme = localStorage.getItem("grid-theme");
    setDark(theme === "dark");

    const saved = localStorage.getItem("grid-areas");

    if (saved) {
      try {
        const list: Area[] = JSON.parse(saved);
        setAreas(list);
        setSelected(list[0] ?? null);
      } catch {
        localStorage.removeItem("grid-areas");
      }
    }
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("grid-theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    if (!selected) {
      setSchedule(null);
      return;
    }

    setLoading(true);

    const timer = window.setTimeout(() => {
      setSchedule(mockSchedule(selected));
      setLoading(false);
    }, 220);

    return () => window.clearTimeout(timer);
  }, [selected]);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }

    setSearching(true);

    const timer = window.setTimeout(() => {
      const term = query.trim().toLowerCase();

      setResults(
        mockAreas.filter((area) =>
          `${area.name} ${area.region}`.toLowerCase().includes(term),
        ),
      );

      setSearching(false);
    }, 180);

    return () => window.clearTimeout(timer);
  }, [query]);

  const stage = Math.min(6, Math.max(1, status?.stage ?? 0));

  const saveArea = useCallback((item: ApiArea) => {
    const area = {
      id: item.id,
      name: item.name,
      region: item.region,
    };

    setAreas((old) => {
      const next = [area, ...old.filter((a) => a.id !== area.id)];
      localStorage.setItem("grid-areas", JSON.stringify(next));
      return next;
    });

    setSelected(area);
    setModal(false);
    setQuery("");
    setResults([]);
  }, []);

  const nextEvent = useMemo(
    () => getNextEvent(schedule),
    [schedule],
  );

  const calendarDays = useMemo(() => {
    const today = getAppToday();

    return Array.from({ length: 7 }, (_, day) =>
      addCalendarDays(today, day),
    );
  }, []);

  const locate = () => {
    const demoArea = mockAreas[0];
    saveArea(demoArea);
    setError("Demo location selected: Newtown, Johannesburg.");
  };

  const removeArea = (area: Area) => {
    setAreas((old) => {
      const next = old.filter((item) => item.id !== area.id);

      localStorage.setItem("grid-areas", JSON.stringify(next));

      if (selected?.id === area.id) {
        setSelected(next[0] ?? null);
      }

      return next;
    });
  };

  return (
    <main className="app-shell">
      <TrackerHeader
        dark={dark}
        onToggleTheme={() => setDark((value) => !value)}
      />

      <TrackerHero dark={dark} status={status} />

      <section className="areas-section">
        <div className="section-heading">
          <div>
            <div className="eyebrow">YOUR LOCATIONS</div>
            <h2>Area tracker</h2>
          </div>

          <button
            type="button"
            className="primary-button"
            onClick={() => setModal(true)}
          >
            <Plus size={17} /> Add area
          </button>
        </div>

        {areas.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <MapPin size={24} />
            </div>

            <h3>No areas added yet</h3>

            <p>
              Add a suburb or town to preview its sample load shedding
              schedule.
            </p>

            <button
              type="button"
              className="secondary-button"
              onClick={() => setModal(true)}
            >
              <Plus size={16} /> Add your first area
            </button>
          </div>
        ) : (
          <>
            <div className="area-tabs">
              {areas.map((area) => (
                <div
                  key={area.id}
                  className={`area-tab ${selected?.id === area.id ? "active" : ""}`}
                >
                  <button
                    type="button"
                    className="area-tab-select"
                    onClick={() => setSelected(area)}
                    aria-pressed={selected?.id === area.id}
                  >
                    <MapPin size={14} />
                    {area.name}
                  </button>

                  <button
                    type="button"
                    className="tab-remove"
                    onClick={() => removeArea(area)}
                    aria-label={`Remove ${area.name}`}
                  >
                    <X size={13} />
                  </button>
                </div>
              ))}
            </div>

            <div className="schedule-card">
              <div className="schedule-header">
                <div>
                  <span className="mini-label">SELECTED AREA</span>
                  <h3>{selected?.name}</h3>
                  <p>{selected?.region || "South Africa"}</p>

                  {selected && (
                    <Link
                      className="area-detail-link"
                      href={`/areas/${selected.id}`}
                    >
                      View area details <ChevronRight size={14} />
                    </Link>
                  )}
                </div>

                <span className="area-status">
                  <i /> Tracking
                </span>
              </div>

              <div className="schedule-body">
                <div className="next-outage">
                  <div className="mini-label">
                    <CalendarClock size={13} /> NEXT SCHEDULED OUTAGE
                  </div>

                  {loading ? (
                    <div className="loading-line">Loading schedule…</div>
                  ) : nextEvent ? (
                    <>
                      <div className="outage-time">
                        {timeLabel(nextEvent.start)}
                      </div>

                      <div className="outage-duration">
                        Until {timeLabel(nextEvent.end)}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="outage-time">
                        No upcoming outage found
                      </div>

                      <div className="outage-duration">
                        Check back for schedule updates
                      </div>
                    </>
                  )}
                </div>

                <div className="schedule-divider" />

                <div className="schedule-meta">
                  <div className="meta-icon">
                    <Clock3 size={17} />
                  </div>

                  <div>
                    <strong>
                      {nextEvent ? "Upcoming event" : "Schedule overview"}
                    </strong>

                    <span>
                      {nextEvent?.note || "Sample area schedule"}
                    </span>
                  </div>

                  <ChevronRight size={17} />
                </div>
              </div>

              <div className="week-section">
                <div className="week-heading">
                  <div>
                    <div className="mini-label">
                      <CalendarDays size={13} /> SEVEN-DAY OUTLOOK
                    </div>

                    <h4>Upcoming schedule</h4>
                  </div>

                  <span className="week-count">
                    {schedule?.events.length ?? 0} sample events
                  </span>
                </div>

                {loading ? (
                  <div className="loading-line">Preparing the week…</div>
                ) : (
                  <div className="week-grid">
                    {calendarDays.map((date, day) => {
                      const dateKey = getDateKey(date);

                      const dayEvents = (schedule?.events ?? []).filter(
                        (event) => {
                          const instant = parseInstant(event.start);

                          if (!instant) return false;

                          const eventDate = instant
                            .toZonedDateTimeISO("Africa/Johannesburg")
                            .toPlainDate();

                          return eventDate.equals(date);
                        },
                      );

                      return (
                        <div
                          className={`day-card ${day === 0 ? "today" : ""}`}
                          key={dateKey}
                        >
                          <div className="day-top">
                            <span>
                              {day === 0
                                ? "TODAY"
                                : formatDayLabel(
                                    `${dateKey}T12:00:00+02:00`,
                                  ).toUpperCase()}
                            </span>

                            <strong>{date.day}</strong>
                          </div>

                          {dayEvents.length ? (
                            <div className="day-events">
                              {dayEvents.map((event) => (
                                <div className="day-event" key={event.start}>
                                  <i />
                                  <strong>{clockLabel(event.start)}</strong>
                                  <small>{clockLabel(event.end)}</small>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="no-event">
                              <Check size={13} />
                              <span>Clear</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="timeline-heading">
                  <span className="mini-label">OUTAGE TIMELINE</span>

                  <span className="timeline-legend">
                    <i /> Planned sample window
                  </span>
                </div>

                {schedule?.events.length ? (
                  <div className="timeline-list">
                    {schedule.events.map((event) => (
                      <div className="timeline-item" key={event.start}>
                        <div className="timeline-date">
                          <strong>{dayLabel(event.start)}</strong>
                          <span>{shortDate(event.start)}</span>
                        </div>

                        <div className="timeline-track">
                          <i />
                        </div>

                        <div className="timeline-detail">
                          <strong>
                            {clockLabel(event.start)} –{" "}
                            {clockLabel(event.end)}
                          </strong>

                          <span>2-hour illustrative outage window</span>
                        </div>

                        <span className="timeline-stage">S{stage}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="search-hint">
                    No sample outages scheduled for this area.
                  </p>
                )}
              </div>

              <div className="schedule-foot">
                <span>
                  Illustrative schedule only — not an actual outage notice.
                </span>

                <button
                  type="button"
                  onClick={() => {
                    if (selected) {
                      setSchedule(mockSchedule(selected));
                    }
                  }}
                  aria-label="Refresh schedule"
                >
                  <Activity size={15} /> Refresh demo
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      <section className="feature-grid">
        <article className="feature-card">
          <div className="feature-icon violet">
            <Activity size={18} />
          </div>

          <h3>Sample status</h3>
          <p>Explore the interface with a preset national stage.</p>
        </article>

        <article className="feature-card">
          <div className="feature-icon amber">
            <CalendarClock size={18} />
          </div>

          <h3>Preview schedules</h3>
          <p>See illustrative outage windows for each selected area.</p>
        </article>

        <article className="feature-card">
          <div className="feature-icon green">
            <MapPin size={18} />
          </div>

          <h3>Multiple areas</h3>
          <p>Keep tabs on home, work and anywhere in between.</p>
        </article>
      </section>

      <footer className="footer">
        <span className="footer-brand">
          GRID<span className="brand-dot">.</span>
        </span>

        <span>Made for a brighter South Africa.</span>

        <span className="footer-update">Sample data · local preview</span>
      </footer>

      {error && (
        <div className="toast" role="status">
          {error}

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {modal && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setModal(false);
            }
          }}
        >
          <div
            className="area-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
          >
            <div className="modal-heading">
              <div>
                <div className="eyebrow">PERSONALISE YOUR TRACKER</div>
                <h2 id="modal-title">Add an area</h2>
              </div>

              <button
                type="button"
                className="icon-button"
                onClick={() => setModal(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <p className="modal-copy">
              Search for a suburb, town or municipality to add its schedule.
            </p>

            <label className="search-field">
              <Search size={17} />

              <input
                aria-label="Search areas"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Try Rosebank, Sandton, Durban…"
              />

              <kbd>↵</kbd>
            </label>

            <button
              type="button"
              className="location-button"
              onClick={locate}
              disabled={loading}
            >
              <LocateFixed size={17} />
              {loading ? "Loading sample…" : "Use sample location"}
              <ArrowUpRight size={15} />
            </button>

            {searching && (
              <p className="search-hint">Searching areas…</p>
            )}

            {results.length > 0 && (
              <div className="search-results">
                {results.map((area) => (
                  <button
                    type="button"
                    key={area.id}
                    onClick={() => saveArea(area)}
                  >
                    <span className="result-pin">
                      <MapPin size={16} />
                    </span>

                    <span>
                      <strong>{area.name}</strong>
                      <small>{area.region}</small>
                    </span>

                    <Plus size={16} />
                  </button>
                ))}
              </div>
            )}

            {query.length > 1 && !searching && results.length === 0 && (
              <p className="search-hint">
                No matching areas found. Try another spelling.
              </p>
            )}

            <div className="modal-note">
              <Check size={14} />
              Search uses a built-in sample list. No external services are
              contacted.
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
