"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ForecastStrip } from "@/components/ForecastStrip";
import { UnitToggle } from "@/components/UnitToggle";
import { WeatherIcon } from "@/components/WeatherIcon";
import { FiSearch } from "react-icons/fi";
import { fetchWeather, weatherLabelFromCode } from "@/lib/weather";
import type { TemperatureUnit, WeatherResult } from "@/lib/weather";
import { lookupZip, normalizeZip } from "@/lib/zip";

type ViewModel = {
  zip: string;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
  weather: WeatherResult;
};

type Status = "idle" | "loading" | "success" | "error";

function Spinner() {
  return (
    <div
      className="size-5 animate-spin rounded-full border-2 border-white/40 border-t-white"
      aria-hidden="true"
    />
  );
}

export function WeatherApp() {
  const [zipInput, setZipInput] = useState("");
  const [unit, setUnit] = useState<TemperatureUnit>("f");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ViewModel | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  const subtitle = useMemo(() => {
    if (!data) return "Enter a ZIP Code to see current conditions and a 5‑day forecast.";
    return `${data.city}, ${data.state} • ${data.zip}`;
  }, [data]);

  async function run(zip: string, nextUnit: TemperatureUnit) {
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;

    setStatus("loading");
    setError(null);

    try {
      const place = await lookupZip(zip, ac.signal);
      const weather = await fetchWeather(
        place.latitude,
        place.longitude,
        nextUnit,
        ac.signal,
      );

      setData({ ...place, weather });
      setStatus("success");
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      const message = e instanceof Error ? e.message : "Something went wrong.";
      setStatus("error");
      setError(message);
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const zip = normalizeZip(zipInput);
    await run(zip, unit);
  }

  // If the user toggles units after a successful fetch, refetch in the new unit
  const zipForRefetch = data?.zip ?? null;
  useEffect(() => {
    if (!zipForRefetch) return;
    void run(zipForRefetch, unit);
  }, [zipForRefetch, unit]);

  const currentLabel = data
    ? weatherLabelFromCode(data.weather.currentWeatherCode)
    : null;

  return (
    <main className="min-h-screen px-4 py-12">
      <div className="mx-auto w-full max-w-xl">
        <h1 className="text-center text-xl font-semibold text-slate-900">
          Weather
        </h1>
        <p className="mt-2 text-center text-sm text-slate-500">{subtitle}</p>

        <form onSubmit={onSubmit} className="mt-8">
          <div className="relative">
            <label className="sr-only" htmlFor="zip">
              Zip Code
            </label>
            <input
              id="zip"
              inputMode="numeric"
              autoComplete="postal-code"
              placeholder="Zip Code"
              value={zipInput}
              onChange={(e) => setZipInput(e.target.value)}
              className="w-full rounded-full bg-white px-6 py-4 text-base text-slate-900 shadow-sm ring-1 ring-slate-200 placeholder:text-slate-400 outline-none transition focus:ring-2 focus:ring-[#5b3ac8]/40"
            />
            <button
              type="submit"
              disabled={status === "loading"}
              className="absolute right-3 top-1/2 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#5b3ac8] text-white shadow-sm transition hover:bg-[#4e32b1] disabled:cursor-not-allowed disabled:opacity-70"
              aria-label="Search"
            >
              {status === "loading" ? <Spinner /> : <FiSearch className="text-xl" />}
            </button>
          </div>
        </form>

        {status === "error" && error ? (
          <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        <div className="mt-8 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          {data && status === "success" ? (
            <>
              <div className="flex items-start justify-between gap-6">
                <div>
                  <div className="text-sm font-semibold tracking-wide text-slate-700">
                    {data.city.toUpperCase()}, {data.state.toUpperCase()}
                  </div>
                  <div className="mt-2 flex items-start">
                    <div className="text-7xl font-semibold leading-none tracking-tight text-[#5b3ac8]">
                      {Math.round(data.weather.currentTemp)}
                    </div>
                    <div className="ml-2 mt-2 text-2xl font-semibold text-[#5b3ac8]">
                      °{unit.toUpperCase()}
                    </div>
                  </div>
                </div>

                <div className="mt-2 flex flex-col items-end">
                  <WeatherIcon
                    weatherCode={data.weather.currentWeatherCode}
                    isDay={data.weather.isDay}
                    className="text-7xl text-[#5b3ac8]"
                    title={currentLabel ?? undefined}
                  />
                  <div className="mt-2 text-sm text-slate-500">{currentLabel}</div>
                </div>
              </div>

              <div className="mt-6">
                <ForecastStrip days={data.weather.daily} unit={unit} />
              </div>
            </>
          ) : (
            <div className="rounded-2xl bg-slate-50 px-4 py-10 text-center text-sm text-slate-500">
              Enter a ZIP Code to see current weather and a 5‑day forecast.
            </div>
          )}
        </div>

        <div className="mt-10">
          <UnitToggle value={unit} onChange={setUnit} disabled={status === "loading"} />
        </div>
      </div>
    </main>
  );
}


