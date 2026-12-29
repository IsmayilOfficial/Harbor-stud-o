import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LiveApiShowcase } from './LiveApiShowcase';

describe('LiveApiShowcase', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('fetches live FX rates, converts amounts, swaps currencies, and syncs rates to Pricing', async () => {
    const user = userEvent.setup();
    const onSyncPricingRates = vi.fn();

    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/latest/AZN')) {
        return {
          ok: true,
          json: async () => ({
            result: 'success',
            time_last_update_utc: 'Mon, 29 Dec 2026 00:00:01 +0000',
            rates: { USD: 0.5882, EUR: 0.54, GBP: 0.46, AZN: 1, TRY: 20.5, JPY: 90, CAD: 0.8 },
          }),
        } as Response;
      }
      return {
        ok: true,
        json: async () => ({
          result: 'success',
          time_last_update_utc: 'Mon, 29 Dec 2026 00:00:01 +0000',
          rates: { USD: 1, EUR: 0.92, GBP: 0.79, AZN: 1.7, TRY: 35.1, JPY: 154, CAD: 1.38 },
        }),
      } as Response;
    });

    render(<LiveApiShowcase onSyncPricingRates={onSyncPricingRates} />);

    // Default 49 USD -> 83.30 AZN
    await waitFor(() => {
      expect(screen.getByText('₼83.30 AZN')).toBeInTheDocument();
    });
    expect(screen.getByText(/1 USD = 1\.7000 AZN/)).toBeInTheDocument();

    // Update amount to 100
    const amountInput = screen.getByLabelText('Amount to convert');
    fireEvent.change(amountInput, { target: { value: '100' } });
    expect(screen.getByText('₼170.00 AZN')).toBeInTheDocument();

    // Sync live rates to Pricing
    await user.click(screen.getByRole('button', { name: /Apply rates to Pricing/i }));
    expect(onSyncPricingRates).toHaveBeenCalledWith(
      { USD: 1, EUR: 0.92, GBP: 0.79, AZN: 1.7 },
      'Mon, 29 Dec 2026 00:00:01 UTC'
    );

    // Swap USD <-> AZN triggers fetch for AZN base
    await user.click(screen.getByRole('button', { name: /Swap currencies/i }));
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        'https://open.er-api.com/v6/latest/AZN',
        expect.objectContaining({ signal: expect.any(AbortSignal) })
      );
      expect(screen.getByText('$58.82 USD')).toBeInTheDocument();
    });
  });

  it('displays an explicit error alert and retries on network failure', async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockRejectedValueOnce(new Error('Network offline'))
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          result: 'success',
          time_last_update_utc: 'Mon, 29 Dec 2026 00:00:01 +0000',
          rates: { USD: 1, EUR: 0.92, GBP: 0.79, AZN: 1.7, TRY: 35, JPY: 150, CAD: 1.35 },
        }),
      } as Response);

    render(<LiveApiShowcase />);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Network offline');
    });

    await user.click(screen.getByRole('button', { name: 'Retry' }));
    await waitFor(() => {
      expect(screen.getByText('₼83.30 AZN')).toBeInTheDocument();
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('fetches live weather telemetry, toggles °C/°F, and searches custom cities', async () => {
    const user = userEvent.setup();

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('geocoding-api.open-meteo.com')) {
        return {
          ok: true,
          json: async () => ({
            results: [
              { id: 99, name: 'Berlin', country: 'Germany', latitude: 52.52, longitude: 13.4 },
            ],
          }),
        } as Response;
      }
      if (url.includes('latitude=52.52')) {
        return {
          ok: true,
          json: async () => ({
            current: {
              time: '2026-12-29T10:00',
              temperature_2m: 4,
              apparent_temperature: 1,
              relative_humidity_2m: 81,
              wind_speed_10m: 18,
              weather_code: 61,
            },
            daily: {
              time: ['2026-12-29', '2026-12-30', '2026-12-31'],
              temperature_2m_max: [6, 5, 7],
              temperature_2m_min: [1, 0, 2],
              weather_code: [61, 3, 1],
            },
          }),
        } as Response;
      }
      return {
        ok: true,
        json: async () => ({
          current: {
            time: '2026-12-29T10:00',
            temperature_2m: 10,
            apparent_temperature: 8,
            relative_humidity_2m: 64,
            wind_speed_10m: 22,
            weather_code: 0,
          },
          daily: {
            time: ['2026-12-29', '2026-12-30', '2026-12-31'],
            temperature_2m_max: [12, 13, 11],
            temperature_2m_min: [6, 7, 5],
            weather_code: [0, 2, 3],
          },
        }),
      } as Response;
    });

    render(<LiveApiShowcase defaultMode="weather" />);

    await waitFor(() => {
      expect(screen.getByText('10°C')).toBeInTheDocument();
      expect(screen.getByText(/Baku, Azerbaijan · Clear sky/)).toBeInTheDocument();
      expect(screen.getByText('64%')).toBeInTheDocument();
    });

    // Toggle °F (10°C -> 50°F)
    await user.click(screen.getByRole('button', { name: '°F' }));
    expect(screen.getByText('50°F')).toBeInTheDocument();

    // Search custom city Berlin
    await user.type(screen.getByLabelText('Search city for weather'), 'Berlin');
    await user.click(screen.getByRole('button', { name: 'Look up' }));

    await waitFor(() => {
      expect(screen.getByText(/Berlin, Germany · Rain/)).toBeInTheDocument();
      expect(screen.getByText('39°F')).toBeInTheDocument();
    });
  });
});
