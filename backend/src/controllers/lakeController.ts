import type { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { calculateFishActivity } from "../services/fishAlgorithm.js";
import { getFiveDayForecast } from "../services/weatherService.js";
import { haversineDistanceKm } from "../utils/haversine.js";

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must use YYYY-MM-DD format");

const smartSearchSchema = z.object({
  date: dateSchema,
  lat: z.coerce.number().min(40).max(44),
  lng: z.coerce.number().min(39).max(47)
});

export async function getLakes(_req: Request, res: Response) {
  const regions = await prisma.region.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      lakes: {
        orderBy: { name: "asc" },
        include: {
          species: {
            include: { fishSpecies: true }
          }
        }
      }
    }
  });

  return res.json({
    regions: regions.map((region) => ({
      id: region.id,
      name: region.name,
      nameKa: region.nameKa,
      lakes: region.lakes.map(formatLake)
    }))
  });
}

export async function getLakeForecast(req: Request, res: Response) {
  const parsedDate = req.query.date ? dateSchema.safeParse(req.query.date) : undefined;

  if (parsedDate && !parsedDate.success) {
    return res.status(400).json({ message: parsedDate.error.issues[0]?.message ?? "Invalid date" });
  }

  const lake = await prisma.lake.findUnique({
    where: { id: req.params.id },
    include: {
      region: true,
      species: {
        include: { fishSpecies: true }
      }
    }
  });

  if (!lake) {
    return res.status(404).json({ message: "Lake not found" });
  }

  const species = lake.species.map((item) => item.fishSpecies);
  const forecast = await getFiveDayForecast(lake.latitude, lake.longitude, parsedDate?.data);

  return res.json({
    lake: formatLake(lake),
    forecast: forecast.map((day) => ({
      ...day,
      fishActivity: calculateFishActivity(day, species)
    }))
  });
}

export async function smartSearch(req: Request, res: Response) {
  const parsed = smartSearchSchema.safeParse(req.query);

  if (!parsed.success) {
    return res.status(400).json({ message: parsed.error.issues[0]?.message ?? "Invalid smart search parameters" });
  }

  const lakes = await prisma.lake.findMany({
    include: {
      region: true,
      species: {
        include: { fishSpecies: true }
      }
    },
    orderBy: { name: "asc" }
  });

  const results = await Promise.all(
    lakes.map(async (lake) => {
      const forecast = await getFiveDayForecast(lake.latitude, lake.longitude, parsed.data.date);
      const targetDay = forecast.find((day) => day.date === parsed.data.date) ?? forecast[0];
      const species = lake.species.map((item) => item.fishSpecies);
      const fishActivity = calculateFishActivity(targetDay, species).sort((a, b) => b.activityIndex - a.activityIndex);
      const averageActivity = Math.round(
        fishActivity.reduce((sum, item) => sum + item.activityIndex, 0) / Math.max(fishActivity.length, 1)
      );

      return {
        lake: formatLake(lake),
        distanceKm: haversineDistanceKm(
          { latitude: parsed.data.lat, longitude: parsed.data.lng },
          { latitude: lake.latitude, longitude: lake.longitude }
        ),
        date: targetDay.date,
        weather: {
          temperatureC: targetDay.temperatureC,
          pressureHpa: targetDay.pressureHpa,
          pressureTrendHpa: targetDay.pressureTrendHpa,
          windSpeedKmh: targetDay.windSpeedKmh,
          moon: targetDay.moon
        },
        bestSpecies: fishActivity[0],
        averageActivity,
        fishActivity
      };
    })
  );

  return res.json({
    date: parsed.data.date,
    origin: { latitude: parsed.data.lat, longitude: parsed.data.lng },
    results: results.sort((a, b) => a.distanceKm - b.distanceKm)
  });
}

function formatLake(lake: {
  id: string;
  name: string;
  nameKa: string;
  description: string;
  latitude: number;
  longitude: number;
  region?: { id: string; name: string; nameKa: string };
  species?: { fishSpecies: { id: string; name: string; nameKa: string; slug: string } }[];
}) {
  return {
    id: lake.id,
    name: lake.name,
    nameKa: lake.nameKa,
    description: lake.description,
    latitude: lake.latitude,
    longitude: lake.longitude,
    region: lake.region
      ? {
          id: lake.region.id,
          name: lake.region.name,
          nameKa: lake.region.nameKa
        }
      : undefined,
    species: lake.species?.map((item) => ({
      id: item.fishSpecies.id,
      name: item.fishSpecies.name,
      nameKa: item.fishSpecies.nameKa,
      slug: item.fishSpecies.slug
    }))
  };
}
