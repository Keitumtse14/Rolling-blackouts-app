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
  Moon,
  Plus,
  Search,
  Settings2,
  Sun,
  X,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

type Area = { id: string; name: string; region?: string };
type ApiArea = { id: string; name: string; region?: string };
type StageStatus = { stage: number; stage_updated: string };
type ScheduleEvent = { start: string; end: string; note?: string };
type Schedule = { events: ScheduleEvent[] };
const stages = [
  {
    name: "Low",
    light: ["#ecfdf5", "#047857", "#a7f3d0"],
    dark: ["#064e3b", "#6ee7b7", "#047857"],
  },
  {
    name: "Moderate",
    light: ["#eff6ff", "#1d4ed8", "#bfdbfe"],
    dark: ["#1e3a8a", "#93c5fd", "#2563eb"],
  },
  {
    name: "Elevated",
    light: ["#fffbeb", "#b45309", "#fde68a"],
    dark: ["#78350f", "#fcd34d", "#b45309"],
  },
  {
    name: "High",
    light: ["#fff7ed", "#c2410c", "#fed7aa"],
    dark: ["#7c2d12", "#fdba74", "#c2410c"],
  },
  {
    name: "Severe",
    light: ["#fff1f2", "#be123c", "#fecdd3"],
    dark: ["#881337", "#fda4af", "#be123c"],
  },
  {
    name: "Critical",
    light: ["#fef2f2", "#b91c1c", "#fecaca"],
    dark: ["#7f1d1d", "#fca5a5", "#dc2626"],
  },
];

const mockAreas: ApiArea[] = [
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
const mockStatus: StageStatus = {
  stage: 6,
  stage_updated: new Date(Date.now() - 42 * 60 * 1000).toISOString(),
};
function mockSchedule(area: Area): Schedule {
  const areaIndex = Math.max(
    0,
    mockAreas.findIndex((item) => item.id === area.id),
  );
  const hours = [5, 13, 21];
  const events: ScheduleEvent[] = [];
  // Deterministic demo pattern: each saved area gets a different seven-day rotation.
  for (let day = 0; day < 7; day++) {
    if ((day + areaIndex) % 3 === 1) continue;
    const start = new Date();
    start.setDate(start.getDate() + day);
    start.setHours(hours[(day + areaIndex) % hours.length], 0, 0, 0);
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
    events.push({
      start: start.toISOString(),
      end: end.toISOString(),
      note: `Stage ${mockStatus.stage} · ${area.name} demo schedule`,
    });
    if ((day + areaIndex) % 4 === 0) {
      const second = new Date(start);
      second.setHours((second.getHours() + 8) % 24);
      const secondEnd = new Date(second.getTime() + 2 * 60 * 60 * 1000);
      events.push({
        start: second.toISOString(),
        end: secondEnd.toISOString(),
        note: `Stage ${mockStatus.stage} · ${area.name} demo schedule`,
      });
    }
  }
  return {
    events: events.sort(
      (a, b) => new Date(a.start).getTime() - new Date(b.start).getTime(),
    ),
  };
}
function dayLabel(value: string) {
  return new Date(value).toLocaleDateString("en-ZA", { weekday: "short" });
}
function shortDate(value: string) {
  return new Date(value).toLocaleDateString("en-ZA", {
    day: "numeric",
    month: "short",
  });
}
function clockLabel(value: string) {
  return new Date(value).toLocaleTimeString("en-ZA", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function timeLabel(value?: string) {
  if (!value) return "Not scheduled";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString("en-ZA", {
        weekday: "short",
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
}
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
  const stageTheme = stage ? stages[stage - 1] : null;
  const saveArea = useCallback((item: ApiArea) => {
    const area = { id: item.id, name: item.name, region: item.region };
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
    () =>
      schedule?.events
        ?.filter((e) => new Date(e.end).getTime() > Date.now())
        .sort(
          (a, b) => new Date(a.start).getTime() - new Date(b.start).getTime(),
        )[0],
    [schedule],
  );
  const locate = () => {
    const demoArea = mockAreas[0];
    saveArea(demoArea);
    setError("Demo location selected: Newtown, Johannesburg.");
  };
  return (
    <main className="app-shell">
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
            className="icon-button"
            aria-label="Toggle theme"
            onClick={() => setDark((v) => !v)}
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <Link className="icon-button" aria-label="Settings" href="/settings">
            <Settings2 size={19} />
          </Link>
        </div>
      </header>
      <section className="hero">
        <div className="eyebrow">
          <span className="eyebrow-line" /> SOUTH AFRICA · POWER STATUS
        </div>
        <h1>
          Stay one step
          <br />
          <span>ahead of the dark.</span>
        </h1>
        <p className="hero-copy">
          Your power, your area, your schedule. Keep track of rolling blackouts
          without the guesswork.
        </p>
        <div className="status-card">
          <div className="status-top">
            <div>
              <div className="status-label">
                <Activity size={14} /> NATIONAL LOAD SHEDDING STATUS
              </div>
              <div className="stage-row">
                <span className="stage-number">{status?.stage ?? "—"}</span>
                <div>
                  <div className="stage-name">
                    {status?.stage !== undefined
                      ? status.stage === 0
                        ? "No load shedding"
                        : `Stage ${status.stage}`
                      : "Status unavailable"}
                  </div>
                  <div className="stage-sub">
                    {status?.stage !== undefined
                      ? status.stage === 0
                        ? "National status"
                        : stages[stage - 1].name + " impact"
                      : "Waiting for live data"}
                  </div>
                </div>
              </div>
            </div>
            {stageTheme && (
              <span
                className="stage-pill"
                style={{
                  background: dark ? stageTheme.dark[0] : stageTheme.light[0],
                  color: dark ? stageTheme.dark[1] : stageTheme.light[1],
                  borderColor: dark ? stageTheme.dark[2] : stageTheme.light[2],
                }}
              >
                {stageTheme.name}
              </span>
            )}
          </div>
          <div className="stage-meter" aria-label={`Stage ${stage} of 6`}>
            <div className="stage-meter-label">
              <span>LOAD SHEDDING LEVEL</span>
              <strong>{stage} / 6</strong>
            </div>
            <div className="stage-meter-bars">
              {stages.map((item, index) => (
                <span
                  key={item.name}
                  className={index < stage ? `filled stage-${index + 1}` : ""}
                />
              ))}
            </div>
            <div className="stage-meter-scale">
              <span>LOW</span>
              <span>CRITICAL</span>
            </div>
          </div>
          <div className="status-footer">
            <span>{`Sample status · ${timeLabel(status.stage_updated)}`}</span>
            <span className="refresh-label">
              <i /> Sample data
            </span>
          </div>
        </div>
      </section>
      <section className="areas-section">
        <div className="section-heading">
          <div>
            <div className="eyebrow">YOUR LOCATIONS</div>
            <h2>Area tracker</h2>
          </div>
          <button className="primary-button" onClick={() => setModal(true)}>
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
              Add a suburb or town to preview its sample load shedding schedule.
            </p>
            <button className="secondary-button" onClick={() => setModal(true)}>
              <Plus size={16} /> Add your first area
            </button>
          </div>
        ) : (
          <>
            <div className="area-tabs">
              {areas.map((a) => (
                <button
                  key={a.id}
                  className={`area-tab ${selected?.id === a.id ? "active" : ""}`}
                  onClick={() => setSelected(a)}
                >
                  <MapPin size={14} />
                  {a.name}
                  <span
                    className="tab-remove"
                    onClick={(e) => {
                      e.stopPropagation();
                      setAreas((old) => {
                        const next = old.filter((x) => x.id !== a.id);
                        localStorage.setItem(
                          "grid-areas",
                          JSON.stringify(next),
                        );
                        if (selected?.id === a.id) setSelected(next[0] ?? null);
                        return next;
                      });
                    }}
                  >
                    <X size={13} />
                  </span>
                </button>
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
                    <span>{nextEvent?.note || "Sample area schedule"}</span>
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
                    {Array.from({ length: 7 }, (_, day) => {
                      const date = new Date();
                      date.setDate(date.getDate() + day);
                      const dayEvents = (schedule?.events ?? []).filter(
                        (event) => {
                          const eventDate = new Date(event.start);
                          return (
                            eventDate.toDateString() === date.toDateString()
                          );
                        },
                      );
                      return (
                        <div
                          className={`day-card ${day === 0 ? "today" : ""}`}
                          key={date.toISOString().slice(0, 10)}
                        >
                          <div className="day-top">
                            <span>
                              {day === 0
                                ? "TODAY"
                                : date
                                    .toLocaleDateString("en-ZA", {
                                      weekday: "short",
                                    })
                                    .toUpperCase()}
                            </span>
                            <strong>{date.getDate()}</strong>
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
                            {clockLabel(event.start)} – {clockLabel(event.end)}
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
                  onClick={() => {
                    if (selected) setSchedule(mockSchedule(selected));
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
          <button onClick={() => setError("")} aria-label="Dismiss">
            <X size={14} />
          </button>
        </div>
      )}
      {modal && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setModal(false);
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
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Try Rosebank, Sandton, Durban…"
              />
              <kbd>↵</kbd>
            </label>
            <button
              className="location-button"
              onClick={locate}
              disabled={loading}
            >
              <LocateFixed size={17} />
              {loading ? "Loading sample…" : "Use sample location"}
              <ArrowUpRight size={15} />
            </button>
            {searching && <p className="search-hint">Searching areas…</p>}
            {results.length > 0 && (
              <div className="search-results">
                {results.map((a) => (
                  <button key={a.id} onClick={() => saveArea(a)}>
                    <span className="result-pin">
                      <MapPin size={16} />
                    </span>
                    <span>
                      <strong>{a.name}</strong>
                      <small>{a.region}</small>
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
              <Check size={14} /> Search uses a built-in sample list. No
              external services are contacted.
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
