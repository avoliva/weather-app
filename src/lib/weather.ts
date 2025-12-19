export type TemperatureUnit = "f" | "c";

export type DailyForecast = {
  date: string; // YYYY-MM-DD
  weatherCode: number;
  tempMax: number;
  tempMin: number;
};

export type WeatherResult = {
  currentTemp: number;
  currentWeatherCode: number;
  isDay: boolean | null;
  daily: DailyForecast[];
};

type OpenMeteoResponse = {
  current?: {
    temperature_2m?: number;
    weather_code?: number;
    is_day?: number;
  };
  daily?: {
    time?: string[];
    weather_code?: number[];
    temperature_2m_max?: number[];
    temperature_2m_min?: number[];
  };
};

function toOpenMeteoTemperatureUnit(unit: TemperatureUnit): "fahrenheit" | "celsius" {
  return unit === "f" ? "fahrenheit" : "celsius";
}

export function formatTemp(value: number, unit: TemperatureUnit): string {
  const rounded = Math.round(value);
  return `${rounded}°${unit.toUpperCase()}`;
}

export async function fetchWeather(
  latitude: number,
  longitude: number,
  unit: TemperatureUnit,
  signal?: AbortSignal,
): Promise<WeatherResult> {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(latitude));
  url.searchParams.set("longitude", String(longitude));
  url.searchParams.set("current", "temperature_2m,weather_code,is_day");
  url.searchParams.set(
    "daily",
    "weather_code,temperature_2m_max,temperature_2m_min",
  );
  url.searchParams.set("forecast_days", "5");
  url.searchParams.set("temperature_unit", toOpenMeteoTemperatureUnit(unit));
  url.searchParams.set("timezone", "auto");

  const res = await fetch(url.toString(), {
    signal,
    headers: { Accept: "application/json" },
  });

  if (!res.ok) {
    throw new Error("Unable to fetch weather right now. Please try again.");
  }

  const data: OpenMeteoResponse = (await res.json()) as OpenMeteoResponse;
  const currentTemp = data.current?.temperature_2m;
  const currentWeatherCode = data.current?.weather_code;
  if (typeof currentTemp !== "number" || typeof currentWeatherCode !== "number") {
    throw new Error("Weather API returned missing current conditions.");
  }

  const isDayRaw = data.current?.is_day;
  const isDay = typeof isDayRaw === "number" ? isDayRaw === 1 : null;

  const times = data.daily?.time ?? [];
  const codes = data.daily?.weather_code ?? [];
  const maxes = data.daily?.temperature_2m_max ?? [];
  const mins = data.daily?.temperature_2m_min ?? [];

  const daily: DailyForecast[] = times.slice(0, 5).map((date, idx) => {
    const weatherCode = codes[idx] ?? currentWeatherCode;
    const tempMax = maxes[idx];
    const tempMin = mins[idx];
    if (typeof tempMax !== "number" || typeof tempMin !== "number") {
      throw new Error("Weather API returned incomplete daily forecast data.");
    }
    return { date, weatherCode, tempMax, tempMin };
  });

  return { currentTemp, currentWeatherCode, isDay, daily };
}

export function weatherLabelFromCode(code: number): string {
  // WMO Weather interpretation codes:
  // https://open-meteo.com/en/docs#weathervariables
  if (code === 0) return "Clear";
  if (code === 1) return "Mostly clear";
  if (code === 2) return "Partly cloudy";
  if (code === 3) return "Overcast";
  if (code === 45 || code === 48) return "Fog";
  if (code >= 51 && code <= 57) return "Drizzle";
  if (code >= 61 && code <= 67) return "Rain";
  if (code >= 71 && code <= 77) return "Snow";
  if (code >= 80 && code <= 82) return "Showers";
  if (code >= 85 && code <= 86) return "Snow showers";
  if (code === 95) return "Thunderstorm";
  if (code === 96 || code === 99) return "Thunderstorm (hail)";
  return "Unknown";
}


