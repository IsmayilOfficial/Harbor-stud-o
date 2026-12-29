import type { CurrencyCode } from '../components/CommandPalette';

export type ExtendedCurrencyCode = CurrencyCode | 'TRY' | 'JPY' | 'CAD';

export interface LiveRatesResponse {
  base: ExtendedCurrencyCode;
  rates: Record<ExtendedCurrencyCode, number>;
  updatedAtLabel: string;
  provider: string;
}

export interface CityPreset {
  id: string;
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}

export interface DailyForecastItem {
  date: string;
  tempMaxC: number;
  tempMinC: number;
  weatherCode: number;
  condition: string;
}

export interface LiveWeatherResponse {
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  temperatureC: number;
  apparentTempC: number;
  humidityPercent: number;
  windSpeedKmh: number;
  weatherCode: number;
  condition: string;
  observedAt: string;
  daily: DailyForecastItem[];
}

export const SUPPORTED_FX_CURRENCIES: ReadonlyArray<{
  code: ExtendedCurrencyCode;
  name: string;
  symbol: string;
}> = [
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'AZN', name: 'Azerbaijani Manat', symbol: '₼' },
  { code: 'TRY', name: 'Turkish Lira', symbol: '₺' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
];

export const WEATHER_CITY_PRESETS: readonly CityPreset[] = [
  { id: 'baku', name: 'Baku', country: 'Azerbaijan', latitude: 40.4093, longitude: 49.8671 },
  { id: 'london', name: 'London', country: 'United Kingdom', latitude: 51.5072, longitude: -0.1276 },
  { id: 'new-york', name: 'New York', country: 'United States', latitude: 40.7128, longitude: -74.006 },
  { id: 'tokyo', name: 'Tokyo', country: 'Japan', latitude: 35.6762, longitude: 139.6503 },
  { id: 'san-francisco', name: 'San Francisco', country: 'United States', latitude: 37.7749, longitude: -122.4194 },
];

export function describeWeatherCode(code: number): string {
  if (code === 0) return 'Clear sky';
  if (code === 1 || code === 2) return 'Partly cloudy';
  if (code === 3) return 'Overcast';
  if (code === 45 || code === 48) return 'Fog';
  if (code >= 51 && code <= 57) return 'Drizzle';
  if (code >= 61 && code <= 67) return 'Rain';
  if (code >= 71 && code <= 77) return 'Snow';
  if (code >= 80 && code <= 82) return 'Rain showers';
  if (code >= 85 && code <= 86) return 'Snow showers';
  if (code >= 95) return 'Thunderstorm';
  return 'Mixed conditions';
}

export async function fetchLiveExchangeRates(
  base: ExtendedCurrencyCode,
  signal?: AbortSignal
): Promise<LiveRatesResponse> {
  const url = `https://open.er-api.com/v6/latest/${encodeURIComponent(base)}`;
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Exchange rate request failed (HTTP ${response.status}).`);
  }

  const data = (await response.json()) as {
    result?: string;
    time_last_update_utc?: string;
    rates?: Record<string, number>;
  };

  if (data.result !== 'success' || !data.rates) {
    throw new Error('Exchange rate provider returned an unexpected response.');
  }

  const filteredRates = {} as Record<ExtendedCurrencyCode, number>;
  for (const item of SUPPORTED_FX_CURRENCIES) {
    const rawRate = data.rates[item.code];
    if (typeof rawRate === 'number' && Number.isFinite(rawRate)) {
      filteredRates[item.code] = rawRate;
    }
  }

  if (filteredRates[base] === undefined) {
    filteredRates[base] = 1;
  }

  return {
    base,
    rates: filteredRates,
    updatedAtLabel: data.time_last_update_utc
      ? data.time_last_update_utc.replace(' +0000', ' UTC')
      : new Date().toUTCString(),
    provider: 'open.er-api.com',
  };
}

export async function geocodeCityName(
  query: string,
  signal?: AbortSignal
): Promise<CityPreset> {
  const trimmed = query.trim();
  if (!trimmed) {
    throw new Error('Enter a city name to look up.');
  }

  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    trimmed
  )}&count=1&language=en&format=json`;
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`City lookup failed (HTTP ${response.status}).`);
  }

  const data = (await response.json()) as {
    results?: Array<{
      id?: number;
      name?: string;
      country?: string;
      latitude?: number;
      longitude?: number;
    }>;
  };

  const first = data.results?.[0];
  if (
    !first ||
    typeof first.name !== 'string' ||
    typeof first.latitude !== 'number' ||
    typeof first.longitude !== 'number'
  ) {
    throw new Error(`No city found matching "${trimmed}".`);
  }

  return {
    id: String(first.id ?? first.name.toLowerCase()),
    name: first.name,
    country: first.country ?? '',
    latitude: first.latitude,
    longitude: first.longitude,
  };
}

export async function fetchLiveWeather(
  city: CityPreset,
  signal?: AbortSignal
): Promise<LiveWeatherResponse> {
  const params = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code',
    daily: 'temperature_2m_max,temperature_2m_min,weather_code',
    forecast_days: '3',
    timezone: 'auto',
  });

  const url = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Weather request failed (HTTP ${response.status}).`);
  }

  const data = (await response.json()) as {
    current?: {
      time?: string;
      temperature_2m?: number;
      relative_humidity_2m?: number;
      apparent_temperature?: number;
      wind_speed_10m?: number;
      weather_code?: number;
    };
    daily?: {
      time?: string[];
      temperature_2m_max?: number[];
      temperature_2m_min?: number[];
      weather_code?: number[];
    };
  };

  if (!data.current || typeof data.current.temperature_2m !== 'number') {
    throw new Error('Weather provider returned incomplete telemetry.');
  }

  const dailyTimes = data.daily?.time ?? [];
  const dailyMax = data.daily?.temperature_2m_max ?? [];
  const dailyMin = data.daily?.temperature_2m_min ?? [];
  const dailyCodes = data.daily?.weather_code ?? [];

  const daily: DailyForecastItem[] = dailyTimes.map((date, idx) => {
    const code = typeof dailyCodes[idx] === 'number' ? dailyCodes[idx] : 0;
    return {
      date,
      tempMaxC: typeof dailyMax[idx] === 'number' ? dailyMax[idx] : data.current?.temperature_2m ?? 0,
      tempMinC: typeof dailyMin[idx] === 'number' ? dailyMin[idx] : data.current?.temperature_2m ?? 0,
      weatherCode: code,
      condition: describeWeatherCode(code),
    };
  });

  const currentCode = typeof data.current.weather_code === 'number' ? data.current.weather_code : 0;

  return {
    city: city.name,
    country: city.country,
    latitude: city.latitude,
    longitude: city.longitude,
    temperatureC: data.current.temperature_2m,
    apparentTempC:
      typeof data.current.apparent_temperature === 'number'
        ? data.current.apparent_temperature
        : data.current.temperature_2m,
    humidityPercent:
      typeof data.current.relative_humidity_2m === 'number' ? data.current.relative_humidity_2m : 0,
    windSpeedKmh:
      typeof data.current.wind_speed_10m === 'number' ? data.current.wind_speed_10m : 0,
    weatherCode: currentCode,
    condition: describeWeatherCode(currentCode),
    observedAt: data.current.time ?? new Date().toISOString(),
    daily,
  };
}
