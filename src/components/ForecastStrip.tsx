import type { DailyForecast, TemperatureUnit } from "@/lib/weather";
import { weatherLabelFromCode } from "@/lib/weather";
import { WeatherIcon } from "@/components/WeatherIcon";

function formatDay(dateISO: string): string {
  // Open-Meteo gives YYYY-MM-DD
  const d = new Date(`${dateISO}T12:00:00`);
  return new Intl.DateTimeFormat(undefined, { weekday: "short" })
    .format(d)
    .toUpperCase();
}

type Props = {
  days: DailyForecast[];
  unit: TemperatureUnit;
};

export function ForecastStrip({ days, unit }: Props) {
  return (
    <div className="grid grid-cols-5 gap-3">
      {days.map((d) => (
        <div
          key={d.date}
          className="rounded-2xl bg-slate-100 px-3 py-3 text-center"
        >
          <div className="mx-auto mt-1 flex items-center justify-center">
            <WeatherIcon
              weatherCode={d.weatherCode}
              className="text-3xl text-[#5b3ac8]"
              title={weatherLabelFromCode(d.weatherCode)}
            />
          </div>
          <div className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
            {Math.round(d.tempMax)}
            <span className="align-top text-xs font-semibold text-slate-500">
              °{unit.toUpperCase()}
            </span>
          </div>
          <div className="mt-0.5 text-xs font-semibold tracking-wide text-slate-500">
            {formatDay(d.date)}
          </div>
        </div>
      ))}
    </div>
  );
}


