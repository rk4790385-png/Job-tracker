export type WeatherSnapshot = {
  id: string;
  locationName: string;
  region: string;
  country: string;
  temperatureC: number;
  feelsLikeC: number;
  condition: string;
  iconUrl?: string;
  isDay: boolean;
  humidity: number;
  windKph: number;
  observationTime: string;
};

const API_KEY = import.meta.env.VITE_WEATHERSTACK_API_KEY;
const BASE_URL =
  import.meta.env.VITE_WEATHERSTACK_BASE_URL ?? "http://api.weatherstack.com";

export class WeatherClientError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "WeatherClientError";
  }
}

export async function fetchCurrentWeather(
  query: string,
): Promise<WeatherSnapshot> {
  if (!query.trim()) {
    throw new WeatherClientError("Please enter a city or location.");
  }

  if (!API_KEY) {
    throw new WeatherClientError(
      "Missing API key. Set VITE_WEATHERSTACK_API_KEY in your environment.",
    );
  }

  const params = new URLSearchParams({
    access_key: API_KEY,
    query: query.trim(),
    units: "m",
  });

  const response = await fetch(`${BASE_URL}/current?${params.toString()}`);

  if (!response.ok) {
    throw new WeatherClientError(
      `Unable to reach weather service (HTTP ${response.status}).`,
    );
  }

  const data = await response.json();

  if (data.error) {
    const message =
      typeof data.error.info === "string"
        ? data.error.info
        : "Unable to fetch weather for that location.";
    throw new WeatherClientError(message);
  }

  const location = data.location ?? {};
  const current = data.current ?? {};

  const description =
    Array.isArray(current.weather_descriptions) &&
    current.weather_descriptions.length > 0
      ? current.weather_descriptions[0]
      : "Unknown";

  const icon =
    Array.isArray(current.weather_icons) && current.weather_icons.length > 0
      ? current.weather_icons[0]
      : undefined;

  return {
    id: `${location.name ?? "Unknown"},${location.country ?? "Unknown"}`.toLowerCase(),
    locationName: location.name ?? "Unknown",
    region: location.region ?? "",
    country: location.country ?? "",
    temperatureC: typeof current.temperature === "number" ? current.temperature : 0,
    feelsLikeC:
      typeof current.feelslike === "number" ? current.feelslike : current.temperature ?? 0,
    condition: description,
    iconUrl: icon,
    isDay: current.is_day === "yes" || current.is_day === 1,
    humidity: typeof current.humidity === "number" ? current.humidity : 0,
    windKph: typeof current.wind_speed === "number" ? current.wind_speed : 0,
    observationTime: current.observation_time ?? "",
  };
}

