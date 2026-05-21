export type AuthUser = {
  id: string;
  name: string;
  email: string;
};

export type AuthResponse = {
  token: string;
  user: AuthUser;
};

export type FishSpecies = {
  id: string;
  name: string;
  nameKa: string;
  slug: string;
};

export type Lake = {
  id: string;
  name: string;
  nameKa: string;
  description: string;
  latitude: number;
  longitude: number;
  region?: {
    id: string;
    name: string;
    nameKa: string;
  };
  species?: FishSpecies[];
};

export type RegionWithLakes = {
  id: string;
  name: string;
  nameKa: string;
  lakes: Lake[];
};

export type Moon = {
  phase: string;
  phaseIndex: number;
  illumination: number;
  ageDays: number;
};

export type FishActivity = {
  speciesId: string;
  name: string;
  nameKa: string;
  slug: string;
  activityIndex: number;
  rating: "Low" | "Moderate" | "Good" | "Excellent";
};

export type ForecastDay = {
  date: string;
  temperatureC: number;
  pressureHpa: number;
  pressureTrendHpa: number;
  windSpeedKmh: number;
  moon: Moon;
  fishActivity: FishActivity[];
};

export type LakeForecastResponse = {
  lake: Lake;
  forecast: ForecastDay[];
};

export type SmartSearchResult = {
  lake: Lake;
  distanceKm: number;
  date: string;
  weather: {
    temperatureC: number;
    pressureHpa: number;
    pressureTrendHpa: number;
    windSpeedKmh: number;
    moon: Moon;
  };
  bestSpecies?: FishActivity;
  averageActivity: number;
  fishActivity: FishActivity[];
};
