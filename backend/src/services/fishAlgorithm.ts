import type { FishSpecies } from "@prisma/client";
import type { MoonPhaseInfo } from "./moonService.js";
import type { WeatherDay } from "./weatherService.js";

export type FishActivity = {
  speciesId: string;
  name: string;
  nameKa: string;
  slug: string;
  activityIndex: number;
  rating: "Low" | "Moderate" | "Good" | "Excellent";
};

export function calculateFishActivity(weather: WeatherDay, species: FishSpecies[]): FishActivity[] {
  return species.map((fish) => {
    const temperatureScore = scoreTemperature(weather.temperatureC, fish.preferredMinC, fish.preferredMaxC);
    const pressureScore = scorePressure(weather.pressureHpa, weather.pressureTrendHpa, fish.pressureBias);
    const moonScore = scoreMoon(weather.moon, fish.moonWeight, fish.slug);
    const windScore = scoreWind(weather.windSpeedKmh);
    const activityIndex = clamp(
      Math.round(temperatureScore * 0.34 + pressureScore * 0.3 + moonScore * 0.22 + windScore * 0.14),
      0,
      100
    );

    return {
      speciesId: fish.id,
      name: fish.name,
      nameKa: fish.nameKa,
      slug: fish.slug,
      activityIndex,
      rating: ratingFor(activityIndex)
    };
  });
}

function scoreTemperature(temperatureC: number, min: number, max: number) {
  if (temperatureC >= min && temperatureC <= max) {
    return 100;
  }

  const distance = temperatureC < min ? min - temperatureC : temperatureC - max;
  return clamp(100 - distance * 8, 20, 100);
}

function scorePressure(pressureHpa: number, pressureTrendHpa: number, preferredPressure: number) {
  const pressureDistance = Math.abs(pressureHpa - preferredPressure);
  const pressureBase = clamp(100 - pressureDistance * 4, 20, 100);
  const trendBonus = pressureTrendHpa <= 0 && pressureTrendHpa >= -3 ? 10 : 0;
  const strongChangePenalty = Math.abs(pressureTrendHpa) > 6 ? 18 : 0;
  const risingPenalty = pressureTrendHpa > 4 ? 10 : 0;

  return clamp(pressureBase + trendBonus - strongChangePenalty - risingPenalty, 0, 100);
}

function scoreMoon(moon: MoonPhaseInfo, moonWeight: number, slug: string) {
  const fullOrNewBonus = moon.phase === "Full Moon" || moon.phase === "New Moon" ? 100 : 0;
  const quarterScore = moon.phase === "First Quarter" || moon.phase === "Last Quarter" ? 68 : 0;
  const crescentScore = moon.phase.includes("Crescent") ? 76 : 0;
  const gibbousScore = moon.phase.includes("Gibbous") ? 84 : 0;
  const base = Math.max(fullOrNewBonus, quarterScore, crescentScore, gibbousScore, 65);
  const catfishLowLightBoost = slug === "catfish" && (moon.phase === "New Moon" || moon.illumination < 25) ? 10 : 0;

  return clamp(base * moonWeight + catfishLowLightBoost, 0, 100);
}

function scoreWind(windSpeedKmh: number) {
  if (windSpeedKmh <= 12) return 100;
  if (windSpeedKmh <= 22) return 82;
  if (windSpeedKmh <= 34) return 58;
  return 30;
}

function ratingFor(score: number): FishActivity["rating"] {
  if (score >= 82) return "Excellent";
  if (score >= 65) return "Good";
  if (score >= 45) return "Moderate";
  return "Low";
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}
