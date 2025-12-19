# Weather App (Next.js)

Recreates a polished weather UI with ZIP Code search, current conditions, a 5‑day forecast, and a °F/°C toggle.

## Running locally

### Prerequisites
- Node.js **18+** (this project was generated and tested with Node 18)

### Install & run

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

## Features
- **ZIP Code search (US)** → shows **City, State**
- **Current temperature** + **weather icon/description**
- **5‑day forecast** (high/low + icon)
- **°F / °C toggle** (refetches from the API to avoid conversion drift)
- **Graceful states**: idle, loading, and error messaging

## APIs used (no API keys)
- **ZIP → City/State/Lat/Lon**: Zippopotam.us (`https://api.zippopotam.us/us/{zip}`)
  - Pros: free, simple, no auth
  - Cons: US‑only (by design in this take‑home)
- **Weather**: Open‑Meteo Forecast API (`https://api.open-meteo.com/v1/forecast`)
  - Pros: free, no auth, supports daily forecasts + unit selection
  - Cons: requires lat/lon (hence the ZIP lookup step)

## Icons
- **`react-icons`** using the Weather Icons set (`react-icons/wi`), mapped from Open‑Meteo/WMO weather codes.

## Project structure
- **`src/app/page.tsx`**: renders the app UI
- **`src/components/WeatherApp.tsx`**: main client component (state + interactions)
- **`src/lib/zip.ts`**: ZIP lookup + validation
- **`src/lib/weather.ts`**: Open‑Meteo fetch + typed parsing

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.
