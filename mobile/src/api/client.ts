import type { AuthResponse, LakeForecastResponse, RegionWithLakes, SmartSearchResult } from "../types/api";

const apiUrl = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:4000";

type RequestOptions = {
  method?: "GET" | "POST";
  token?: string | null;
  body?: unknown;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const response = await fetch(`${apiUrl}${path}`, {
    method: options.method ?? "GET",
    headers: {
      "Content-Type": "application/json",
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {})
    },
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.message ?? "Request failed");
  }

  return payload as T;
}

export const api = {
  register(input: { name: string; email: string; password: string }) {
    return request<AuthResponse>("/api/auth/register", { method: "POST", body: input });
  },
  login(input: { email: string; password: string }) {
    return request<AuthResponse>("/api/auth/login", { method: "POST", body: input });
  },
  getLakes() {
    return request<{ regions: RegionWithLakes[] }>("/api/lakes");
  },
  getLakeForecast(lakeId: string, date?: string) {
    const query = date ? `?date=${encodeURIComponent(date)}` : "";
    return request<LakeForecastResponse>(`/api/lakes/${lakeId}/forecast${query}`);
  },
  smartSearch(input: { token: string; date: string; latitude: number; longitude: number }) {
    const query = new URLSearchParams({
      date: input.date,
      lat: String(input.latitude),
      lng: String(input.longitude)
    });
    return request<{ results: SmartSearchResult[] }>(`/api/lakes/smart-search?${query.toString()}`, {
      token: input.token
    });
  }
};
