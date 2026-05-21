import { getMoonPhase } from "./moonService.js";

export type WeatherDay = {
  date: string;
  temperatureC: number;
  pressureHpa: number;
  pressureTrendHpa: number;
  windSpeedKmh: number;
  moon: ReturnType<typeof getMoonPhase>;
};

type OpenMeteoResponse = {
  hourly?: {
    time?: string[];
    temperature_2m?: number[];
    pressure_msl?: number[];
    wind_speed_10m?: number[];
  };
};

type HourlyPoint = {
  temperatureC: number;
  pressureHpa: number;
  windSpeedKmh: number;
};

export async function getFiveDayForecast(latitude: number, longitude: number, startDate?: string): Promise<WeatherDay[]> {
  const safeStartDate = startDate ?? new Date().toISOString().slice(0, 10);
  const endDate = addDays(safeStartDate, 4);
  const url = new URL("https://api.open-meteo.com/v1/forecast");

  url.searchParams.set("latitude", String(latitude));
  url.searchParams.set("longitude", String(longitude));
  url.searchParams.set("hourly", "temperature_2m,pressure_msl,wind_speed_10m");
  url.searchParams.set("start_date", safeStartDate);
  url.searchParams.set("end_date", endDate);
  url.searchParams.set("timezone", "Asia/Tbilisi");
  url.searchParams.set("wind_speed_unit", "kmh");

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Open-Meteo request failed with status ${response.status}`);
  }

  const data = (await response.json()) as OpenMeteoResponse;
  const hourly = data.hourly;

  if (!hourly?.time?.length || !hourly.temperature_2m || !hourly.pressure_msl || !hourly.wind_speed_10m) {
    throw new Error("Open-Meteo response did not include required hourly weather data");
  }

  const grouped = new Map<string, HourlyPoint[]>();

  for (let index = 0; index < hourly.time.length; index += 1) {
    const date = hourly.time[index]?.slice(0, 10);
    const temperatureC = hourly.temperature_2m[index];
    const pressureHpa = hourly.pressure_msl[index];
    const windSpeedKmh = hourly.wind_speed_10m[index];

    if (!date || temperatureC == null || pressureHpa == null || windSpeedKmh == null) {
      continue;
    }

    const points = grouped.get(date) ?? [];
    points.push({ temperatureC, pressureHpa, windSpeedKmh });
    grouped.set(date, points);
  }

  const days = Array.from(grouped.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(0, 5);

  return days.map(([date, points], index) => {
    const previousPoints = index > 0 ? days[index - 1]?.[1] : undefined;
    const pressureHpa = average(points.map((point) => point.pressureHpa));
    const previousPressure = previousPoints ? average(previousPoints.map((point) => point.pressureHpa)) : pressureHpa;

    return {
      date,
      temperatureC: round1(average(points.map((point) => point.temperatureC))),
      pressureHpa: round1(pressureHpa),
      pressureTrendHpa: round1(pressureHpa - previousPressure),
      windSpeedKmh: round1(average(points.map((point) => point.windSpeedKmh))),
      moon: getMoonPhase(date)
    };
  });
}

function average(values: number[]) {
  return values.reduce((sum, value) => sum + value, 0) / Math.max(values.length, 1);
}

function round1(value: number) {
  return Math.round(value * 10) / 10;
}

function addDays(dateIso: string, days: number) {
  const date = new Date(`${dateIso}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
