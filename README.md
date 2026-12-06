# GRID — Rolling Blackouts Tracker

A modern, responsive Next.js + React prototype for exploring a rolling-blackouts tracker. This version is intentionally **mock-data only**: it makes no API requests and needs no API keys or environment variables.

## Features

- National sample load-shedding status with a six-stage severity meter
- Searchable built-in list of South African sample areas
- Add, select and remove multiple tracked areas
- Seven-day sample schedule cards and an outage timeline
- Dedicated area detail pages with a browsable weekly calendar and outage breakdown
- Next scheduled sample outage summary
- Light and dark themes
- Locally persisted theme, areas and settings
- Responsive layouts for mobile and desktop

> **Demo disclaimer:** All stages, dates and outage windows are illustrative sample data. They are not live Eskom information and must not be used to plan around actual outages. The “Use sample location” action selects Newtown, Johannesburg; it does not access device geolocation.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

No `.env.local` file is required.

## Stack

- Next.js 15 App Router
- React 19 + TypeScript
- Custom CSS
- Lucide icons
- Browser localStorage for preferences and tracked areas
