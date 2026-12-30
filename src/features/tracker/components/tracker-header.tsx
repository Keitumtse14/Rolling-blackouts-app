
"use client";

import { Moon, Settings2, Sun, Zap } from "lucide-react";
import Link from "next/link";

type TrackerHeaderProps = {
  dark: boolean;
  onToggleTheme: () => void;
};

export function TrackerHeader({
  dark,
  onToggleTheme,
}: TrackerHeaderProps) {
  return (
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
          onClick={onToggleTheme}
        >
          {dark ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <Link
          className="icon-button"
          aria-label="Settings"
          href="/settings"
        >
          <Settings2 size={19} />
        </Link>
      </div>
    </header>
  );
}
