import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  Check,
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  Droplets,
  Loader2,
  RefreshCw,
  Search,
  Sun,
  Wind,
} from 'lucide-react';
import type { CurrencyCode } from './CommandPalette';
import type { RadiusScale } from './ThemeCustomizer';
import {
  fetchLiveExchangeRates,
  fetchLiveWeather,
  geocodeCityName,
  SUPPORTED_FX_CURRENCIES,
  WEATHER_CITY_PRESETS,
  type CityPreset,
  type ExtendedCurrencyCode,
  type LiveRatesResponse,
  type LiveWeatherResponse,
} from '../utils/liveApis';

const RADIUS_CARD_MAP: Record<RadiusScale, string> = {
  sharp: 'rounded-md',
  balanced: 'rounded-2xl',
  soft: 'rounded-3xl',
};

function formatTemp(celsius: number, unit: 'C' | 'F'): string {
  const val = unit === 'F' ? (celsius * 9) / 5 + 32 : celsius;
  return `${Math.round(val)}°${unit}`;
}

function WeatherGlyph({ code, className }: { code: number; className?: string }) {
  if (code === 0) return <Sun className={className} aria-hidden="true" />;
  if (code === 45 || code === 48) return <CloudFog className={className} aria-hidden="true" />;
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return <CloudRain className={className} aria-hidden="true" />;
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return <CloudSnow className={className} aria-hidden="true" />;
  }
  if (code >= 95) return <CloudLightning className={className} aria-hidden="true" />;
  return <Cloud className={className} aria-hidden="true" />;
}

interface LiveApiShowcaseProps {
  accentColor?: string;
  radiusScale?: RadiusScale;
  defaultMode?: 'fx' | 'weather';
  activeCurrency?: CurrencyCode;
  onSyncPricingRates?: (rates: Record<CurrencyCode, number>, updatedAtLabel: string) => void;
  pricingUsingLiveRates?: boolean;
}

export function LiveApiShowcase({
  accentColor = '#2563EB',
  radiusScale = 'balanced',
  defaultMode = 'fx',
  activeCurrency = 'USD',
  onSyncPricingRates,
  pricingUsingLiveRates = false,
}: LiveApiShowcaseProps) {
  const cardRadius = RADIUS_CARD_MAP[radiusScale];
  const [mode, setMode] = useState<'fx' | 'weather'>(defaultMode);

  // Currency FX state
  const [amountInput, setAmountInput] = useState('49');
  const [fromCurrency, setFromCurrency] = useState<ExtendedCurrencyCode>('USD');
  const [toCurrency, setToCurrency] = useState<ExtendedCurrencyCode>(
    activeCurrency === 'USD' ? 'AZN' : activeCurrency
  );
  const [fxData, setFxData] = useState<LiveRatesResponse | null>(null);
  const [fxLoading, setFxLoading] = useState(false);
  const [fxError, setFxError] = useState<string | null>(null);
  const [fxNonce, setFxNonce] = useState(0);
  const [syncedNotice, setSyncedNotice] = useState(false);

  // Weather state
  const [selectedCity, setSelectedCity] = useState<CityPreset>(WEATHER_CITY_PRESETS[0]);
  const [cityQuery, setCityQuery] = useState('');
  const [tempUnit, setTempUnit] = useState<'C' | 'F'>('C');
  const [weatherData, setWeatherData] = useState<LiveWeatherResponse | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [weatherNonce, setWeatherNonce] = useState(0);

  // Fetch FX rates whenever FX tab is active or base currency/refresh changes
  useEffect(() => {
    if (mode !== 'fx') return;
    const controller = new AbortController();
    setFxLoading(true);
    setFxError(null);

    fetchLiveExchangeRates(fromCurrency, controller.signal)
      .then((res) => {
        setFxData(res);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setFxError(err instanceof Error ? err.message : 'Could not fetch live exchange rates.');
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setFxLoading(false);
        }
      });

    return () => controller.abort();
  }, [fromCurrency, fxNonce, mode]);

  // Fetch weather telemetry whenever Weather tab is active or selected city/refresh changes
  useEffect(() => {
    if (mode !== 'weather') return;
    const controller = new AbortController();
    setWeatherLoading(true);
    setWeatherError(null);

    fetchLiveWeather(selectedCity, controller.signal)
      .then((res) => {
        setWeatherData(res);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setWeatherError(err instanceof Error ? err.message : 'Could not fetch weather forecast.');
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setWeatherLoading(false);
        }
      });

    return () => controller.abort();
  }, [mode, selectedCity, weatherNonce]);

  const handleCitySearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!cityQuery.trim()) return;
    setWeatherLoading(true);
    setWeatherError(null);
    try {
      const city = await geocodeCityName(cityQuery);
      setSelectedCity(city);
      setCityQuery('');
    } catch (err: unknown) {
      setWeatherLoading(false);
      setWeatherError(err instanceof Error ? err.message : 'City lookup failed.');
    }
  };

  const handleSwapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  const handleSyncToPricing = useCallback(() => {
    if (!fxData || !onSyncPricingRates) return;
    const usdPerBase = fxData.rates.USD;
    if (!usdPerBase || usdPerBase <= 0) return;

    const normalized: Record<CurrencyCode, number> = {
      USD: 1,
      EUR: (fxData.rates.EUR ?? 0.92) / usdPerBase,
      GBP: (fxData.rates.GBP ?? 0.79) / usdPerBase,
      AZN: (fxData.rates.AZN ?? 1.7) / usdPerBase,
    };
    onSyncPricingRates(normalized, fxData.updatedAtLabel);
    setSyncedNotice(true);
    window.setTimeout(() => setSyncedNotice(false), 2200);
  }, [fxData, onSyncPricingRates]);

  const numericAmount = Math.max(0, Number.parseFloat(amountInput) || 0);
  const targetRate = fxData?.rates[toCurrency];
  const convertedTotal =
    typeof targetRate === 'number' ? numericAmount * targetRate : null;
  const targetMeta = SUPPORTED_FX_CURRENCIES.find((c) => c.code === toCurrency);

  return (
    <div
      className={`border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900 ${cardRadius}`}
    >
      {/* Header & Mode Switch */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-center dark:border-slate-800">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Real-world data fetching <span aria-hidden="true">·</span> Live REST APIs{' '}
            <span aria-hidden="true">·</span> Zero API key
          </p>
          <h3 className="mt-1 font-display text-xl font-bold text-slate-900 sm:text-2xl dark:text-slate-100">
            {mode === 'fx' ? 'Live Currency Exchange Converter' : 'Live City Weather Forecast'}
          </h3>
        </div>

        <div
          className="inline-flex shrink-0 items-center self-start rounded-lg border border-slate-200 bg-slate-100 p-1 md:self-auto dark:border-slate-800 dark:bg-slate-950"
          role="tablist"
          aria-label="Live API mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'fx'}
            onClick={() => setMode('fx')}
            className={`whitespace-nowrap shrink-0 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
              mode === 'fx'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            Currency FX API
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'weather'}
            onClick={() => setMode('weather')}
            className={`whitespace-nowrap shrink-0 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
              mode === 'weather'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            Weather API
          </button>
        </div>
      </div>

      {/* === MODE 1: LIVE CURRENCY CONVERTER === */}
      {mode === 'fx' ? (
        <div className="mt-6 space-y-6">
          <div className="grid items-end gap-3 md:grid-cols-12">
            <label className="block space-y-1.5 md:col-span-3">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Amount
              </span>
              <input
                type="number"
                min={0}
                step="any"
                aria-label="Amount to convert"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </label>

            <label className="block space-y-1.5 md:col-span-4">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                From currency
              </span>
              <select
                aria-label="Source currency"
                value={fromCurrency}
                onChange={(e) => setFromCurrency(e.target.value as ExtendedCurrencyCode)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {SUPPORTED_FX_CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} — {c.name}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex justify-center md:col-span-1">
              <button
                type="button"
                onClick={handleSwapCurrencies}
                aria-label="Swap currencies"
                className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <label className="block space-y-1.5 md:col-span-4">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                To currency
              </span>
              <select
                aria-label="Target currency"
                value={toCurrency}
                onChange={(e) => setToCurrency(e.target.value as ExtendedCurrencyCode)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {SUPPORTED_FX_CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} — {c.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {fxError ? (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300"
            >
              <span className="flex items-center gap-2 font-medium">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{fxError}</span>
              </span>
              <button
                type="button"
                onClick={() => setFxNonce((n) => n + 1)}
                className="rounded-md border border-rose-300 bg-white px-3 py-1 font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:bg-slate-900 dark:text-rose-300"
              >
                Retry
              </button>
            </div>
          ) : (
            <div className="flex flex-col justify-between gap-5 rounded-xl bg-slate-50 p-5 sm:flex-row sm:items-center dark:bg-slate-950/60">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {numericAmount.toLocaleString()} {fromCurrency} equals
                </p>
                <p className="mt-1 font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-4xl dark:text-slate-100">
                  {fxLoading && convertedTotal === null ? (
                    <span className="text-lg font-normal text-slate-400">Fetching live rate...</span>
                  ) : convertedTotal !== null ? (
                    `${targetMeta?.symbol ?? ''}${convertedTotal.toFixed(2)} ${toCurrency}`
                  ) : (
                    '—'
                  )}
                </p>
                <p className="mt-1.5 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                  {typeof targetRate === 'number'
                    ? `1 ${fromCurrency} = ${targetRate.toFixed(4)} ${toCurrency}`
                    : 'Waiting for rate'}{' '}
                  {fxData ? `· Updated ${fxData.updatedAtLabel}` : ''}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {onSyncPricingRates ? (
                  <button
                    type="button"
                    disabled={!fxData || fxLoading}
                    onClick={handleSyncToPricing}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-50"
                    style={{ backgroundColor: accentColor }}
                  >
                    {syncedNotice || pricingUsingLiveRates ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : null}
                    <span>
                      {syncedNotice
                        ? 'Synced to Pricing'
                        : pricingUsingLiveRates
                        ? 'Live rates active in Pricing'
                        : 'Apply rates to Pricing'}
                    </span>
                  </button>
                ) : null}

                <button
                  type="button"
                  disabled={fxLoading}
                  onClick={() => setFxNonce((n) => n + 1)}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {fxLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>Refresh</span>
                </button>
              </div>
            </div>
          )}

          {/* Storefront 4-currency reference strip */}
          {fxData ? (
            <div className="grid grid-cols-2 divide-x divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 sm:grid-cols-4 sm:divide-y-0 dark:divide-slate-800 dark:border-slate-800">
              {(['USD', 'EUR', 'GBP', 'AZN'] as const).map((code) => {
                const rate = fxData.rates[code];
                const meta = SUPPORTED_FX_CURRENCIES.find((c) => c.code === code);
                const val = typeof rate === 'number' ? numericAmount * rate : null;
                return (
                  <div key={code} className="px-4 py-3">
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {code} · {meta?.name}
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                      {val !== null ? `${meta?.symbol ?? ''}${val.toFixed(2)}` : '—'}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>
      ) : (
        /* === MODE 2: LIVE WEATHER FORECAST === */
        <div className="mt-6 space-y-6">
          <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
            <div className="flex flex-wrap items-center gap-1.5">
              {WEATHER_CITY_PRESETS.map((city) => {
                const active = selectedCity.id === city.id;
                return (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => setSelectedCity(city)}
                    className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {city.name}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <form onSubmit={handleCitySearch} className="flex items-center gap-2">
                <label className="relative">
                  <span className="sr-only">Search any city</span>
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={cityQuery}
                    onChange={(e) => setCityQuery(e.target.value)}
                    placeholder="Search city..."
                    aria-label="Search city for weather"
                    className="w-40 rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none sm:w-48 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </label>
                <button
                  type="submit"
                  className="whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white"
                  style={{ backgroundColor: accentColor }}
                >
                  Look up
                </button>
              </form>

              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-800 dark:bg-slate-950">
                {(['C', 'F'] as const).map((unit) => (
                  <button
                    key={unit}
                    type="button"
                    onClick={() => setTempUnit(unit)}
                    className={`rounded-md px-2.5 py-1 font-mono text-xs font-medium ${
                      tempUnit === unit
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
                    }`}
                  >
                    °{unit}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {weatherError ? (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300"
            >
              <span className="flex items-center gap-2 font-medium">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{weatherError}</span>
              </span>
              <button
                type="button"
                onClick={() => setWeatherNonce((n) => n + 1)}
                className="rounded-md border border-rose-300 bg-white px-3 py-1 font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:bg-slate-900 dark:text-rose-300"
              >
                Retry
              </button>
            </div>
          ) : weatherLoading && !weatherData ? (
            <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-5 py-8 text-sm text-slate-500 dark:bg-slate-950/60 dark:text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Fetching live Open-Meteo telemetry for {selectedCity.name}...</span>
            </div>
          ) : weatherData ? (
            <div className="space-y-4">
              <div className="flex flex-col justify-between gap-5 rounded-xl bg-slate-50 p-5 sm:flex-row sm:items-center dark:bg-slate-950/60">
                <div className="flex items-center gap-4">
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white"
                    style={{ backgroundColor: accentColor }}
                  >
                    <WeatherGlyph code={weatherData.weatherCode} className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {weatherData.city}
                      {weatherData.country ? `, ${weatherData.country}` : ''} ·{' '}
                      {weatherData.condition}
                    </p>
                    <p className="mt-0.5 font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-4xl dark:text-slate-100">
                      {formatTemp(weatherData.temperatureC, tempUnit)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-5 text-xs text-slate-600 dark:text-slate-300">
                  <span className="font-mono tabular-nums">
                    Feels like {formatTemp(weatherData.apparentTempC, tempUnit)}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                    <Droplets className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    {weatherData.humidityPercent}%
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                    <Wind className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    {Math.round(weatherData.windSpeedKmh)} km/h
                  </span>
                  <button
                    type="button"
                    disabled={weatherLoading}
                    onClick={() => setWeatherNonce((n) => n + 1)}
                    aria-label="Refresh weather"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${weatherLoading ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    <span>Refresh</span>
                  </button>
                </div>
              </div>

              {weatherData.daily.length > 0 ? (
                <div className="grid grid-cols-1 divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 sm:grid-cols-3 sm:divide-x sm:divide-y-0 dark:divide-slate-800 dark:border-slate-800">
                  {weatherData.daily.map((day) => (
                    <div key={day.date} className="flex items-center justify-between px-4 py-3">
                      <div>
                        <p className="font-mono text-xs font-medium text-slate-700 tabular-nums dark:text-slate-200">
                          {day.date}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {day.condition}
                        </p>
                      </div>
                      <p className="font-mono text-xs font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                        {formatTemp(day.tempMaxC, tempUnit)} / {formatTemp(day.tempMinC, tempUnit)}
                      </p>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
