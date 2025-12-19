import type { ComponentType } from "react";
import {
  WiCloudy,
  WiDayCloudy,
  WiDaySunny,
  WiFog,
  WiNa,
  WiNightAltCloudy,
  WiNightClear,
  WiRain,
  WiShowers,
  WiSnow,
  WiSnowWind,
  WiSprinkle,
  WiThunderstorm,
} from "react-icons/wi";

type Props = {
  weatherCode: number;
  isDay?: boolean | null;
  className?: string;
  title?: string;
};

function iconFromCode(
  weatherCode: number,
  isDay: boolean | null | undefined,
): ComponentType<{ className?: string; title?: string }> {
  const day = isDay ?? true;

  if (weatherCode === 0) return day ? WiDaySunny : WiNightClear;
  if (weatherCode === 1) return day ? WiDayCloudy : WiNightAltCloudy;
  if (weatherCode === 2) return day ? WiDayCloudy : WiNightAltCloudy;
  if (weatherCode === 3) return WiCloudy;
  if (weatherCode === 45 || weatherCode === 48) return WiFog;

  if (weatherCode >= 51 && weatherCode <= 57) return WiSprinkle;
  if (weatherCode >= 61 && weatherCode <= 67) return WiRain;
  if (weatherCode >= 71 && weatherCode <= 77) return WiSnow;
  if (weatherCode >= 80 && weatherCode <= 82) return WiShowers;
  if (weatherCode >= 85 && weatherCode <= 86) return WiSnowWind;
  if (weatherCode === 95 || weatherCode === 96 || weatherCode === 99)
    return WiThunderstorm;

  return WiNa;
}

export function WeatherIcon({
  weatherCode,
  isDay = null,
  className,
  title,
}: Props) {
  const Icon = iconFromCode(weatherCode, isDay);
  return <Icon className={className} title={title} />;
}


