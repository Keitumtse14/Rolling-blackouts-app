"use client";

import { ArrowLeft, Bell, LocateFixed, Moon, Sun, Trash2 } from "lucide-react";
import Link from "next/link";
import { type ReactNode, useEffect, useState } from "react";
export default function SettingsPage() {
  const [dark, setDark] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const [autoLocation, setAutoLocation] = useState(false);
  useEffect(() => {
    const savedDark = localStorage.getItem("grid-theme") === "dark";
    setDark(savedDark);
    document.documentElement.dataset.theme = savedDark ? "dark" : "light";
    setNotifications(localStorage.getItem("grid-notifications") === "true");
    setAutoLocation(localStorage.getItem("grid-auto-location") === "true");
  }, []);
  const theme = (v: boolean) => {
    setDark(v);
    localStorage.setItem("grid-theme", v ? "dark" : "light");
    document.documentElement.dataset.theme = v ? "dark" : "light";
  };
  const toggle = (v: boolean, key: string, set: (x: boolean) => void) => {
    set(v);
    localStorage.setItem(key, String(v));
  };
  return (
    <main className="app-shell settings-page">
      <header className="topbar">
        <Link href="/" className="brand">
          <span className="brand-mark">GRID</span>
          <span>
            GRID<span className="brand-dot">.</span>
          </span>
        </Link>
        <Link className="icon-button" href="/" aria-label="Back">
          <ArrowLeft size={18} />
        </Link>
      </header>
      <section className="settings-intro">
        <div className="eyebrow">PREFERENCES</div>
        <h1>
          Make GRID
          <br />
          <span>work for you.</span>
        </h1>
        <p>Manage your experience and how you stay informed.</p>
      </section>
      <section className="settings-list">
        <Setting
          icon={<Bell size={18} />}
          title="Notifications"
          description="Get notified about upcoming outages"
        >
          <Switch
            checked={notifications}
            onChange={(v) => toggle(v, "grid-notifications", setNotifications)}
          />
        </Setting>
        <Setting
          icon={<LocateFixed size={18} />}
          title="Auto location"
          description="Use your location to find the nearest area"
        >
          <Switch
            checked={autoLocation}
            onChange={(v) => toggle(v, "grid-auto-location", setAutoLocation)}
          />
        </Setting>
        <Setting
          icon={dark ? <Moon size={18} /> : <Sun size={18} />}
          title="Appearance"
          description={dark ? "Dark theme enabled" : "Light theme enabled"}
        >
          <Switch checked={dark} onChange={theme} />
        </Setting>
        <button
          type="button"
          className="clear-data"
          onClick={() => {
            localStorage.removeItem("grid-areas");
            window.location.href = "/";
          }}
        >
          <Trash2 size={17} /> Clear saved areas
        </button>
      </section>
      <footer className="footer">
        <span className="footer-brand">
          GRID<span className="brand-dot">.</span>
        </span>
        <Link href="/">Back to tracker</Link>
      </footer>
    </main>
  );
}
function Setting({
  icon,
  title,
  description,
  children,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="setting-row">
      <div className="setting-icon">{icon}</div>
      <div className="setting-text">
        <strong>{title}</strong>
        <span>{description}</span>
      </div>
      {children}
    </div>
  );
}
function Switch({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className={`switch ${checked ? "on" : ""}`}
      onClick={() => onChange(!checked)}
    >
      <span />
    </button>
  );
}
