import { useEffect, useMemo, useState } from 'react';
import { CalendarClock } from 'lucide-react';
import { GENERATED_ASSETS } from '../data/projects';
import { MediaFrame } from '../components/MediaFrame';

const MS_SECOND = 1000;
const MS_MINUTE = 60 * MS_SECOND;
const MS_HOUR = 60 * MS_MINUTE;
const MS_DAY = 24 * MS_HOUR;

function pad(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

function toDatetimeLocalValue(timestamp: number): string {
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const mins = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${mins}`;
}

type TargetPreset = '10d' | '15s' | 'expired' | 'custom';

function computeTargetTimestamp(preset: Exclude<TargetPreset, 'custom'>): number {
  const now = new Date();
  if (preset === '15s') {
    return now.getTime() + 15 * MS_SECOND;
  }
  if (preset === 'expired') {
    return now.getTime() - MS_HOUR;
  }
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 10, 11, 30, 0).getTime();
}

export function CountdownTimer() {
  const [preset, setPreset] = useState<TargetPreset>('10d');
  const [eventTitle, setEventTitle] = useState('Phone & watch giveaway');
  const [targetMs, setTargetMs] = useState<number>(() => computeTargetTimestamp('10d'));
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const remaining = Math.max(0, targetMs - nowMs);
  const expired = targetMs - nowMs <= 0;

  const days = Math.floor(remaining / MS_DAY);
  const hours = Math.floor((remaining % MS_DAY) / MS_HOUR);
  const mins = Math.floor((remaining % MS_HOUR) / MS_MINUTE);
  const secs = Math.floor((remaining % MS_MINUTE) / MS_SECOND);

  const formattedDeadline = useMemo(() => {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(targetMs));
  }, [targetMs]);

  const selectPreset = (nextPreset: Exclude<TargetPreset, 'custom'>) => {
    setPreset(nextPreset);
    setTargetMs(computeTargetTimestamp(nextPreset));
    setNowMs(Date.now());
  };

  const handleCustomDateChange = (raw: string) => {
    if (!raw) return;
    const parsed = new Date(raw).getTime();
    if (!Number.isNaN(parsed)) {
      setPreset('custom');
      setTargetMs(parsed);
      setNowMs(Date.now());
    }
  };

  return (
    <div className="space-y-5">
      {/* Custom target toolbar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 lg:flex-row lg:items-end lg:justify-between dark:border-slate-800 dark:bg-slate-900">
        <div className="grid flex-1 gap-4 sm:grid-cols-2">
          <label className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Event label
            </span>
            <input
              type="text"
              value={eventTitle}
              onChange={(e) => setEventTitle(e.target.value)}
              placeholder="Giveaway title"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </label>

          <label className="space-y-1.5">
            <span className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400">
              <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Custom date & time</span>
            </span>
            <input
              type="datetime-local"
              value={toDatetimeLocalValue(targetMs)}
              onChange={(e) => handleCustomDateChange(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900 tabular-nums focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </label>
        </div>

        <div className="space-y-1.5">
          <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Quick presets
          </span>
          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-950">
            {(
              [
                { id: '10d', label: '10 days' },
                { id: '15s', label: 'Final 15s' },
                { id: 'expired', label: 'Expired' },
              ] as const
            ).map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => selectPreset(option.id)}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  preset === option.id
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main countdown display */}
      <div className="grid items-stretch gap-6 lg:grid-cols-2">
        <MediaFrame
          src={GENERATED_ASSETS.heroTech}
          alt="Smartphone and aluminum watch giveaway prize"
          className="min-h-[260px] rounded-2xl border border-slate-200 dark:border-slate-800 lg:h-full"
          fallbackLabel="Giveaway prize"
        />

        <div className="flex flex-col justify-center rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <h3 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            {eventTitle.trim() || 'Countdown event'}
          </h3>
          <p className="mt-1.5 text-sm font-medium text-blue-600 dark:text-blue-400">
            {preset === 'custom' ? 'Custom target: ' : 'Ends on '}
            {formattedDeadline}
          </p>
          <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Pick any future date above or switch to Final 15s to watch the timer tick down and transition into its expired state automatically.
          </p>

          {expired ? (
            <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
              This countdown has finished. Choose a future date or preset above to restart.
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-4 gap-3" aria-live="off">
              {[
                { label: 'Days', value: pad(days) },
                { label: 'Hours', value: pad(hours) },
                { label: 'Mins', value: pad(mins) },
                { label: 'Secs', value: pad(secs) },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="flex flex-col items-center justify-center rounded-xl bg-slate-900 px-2 py-4 text-white dark:bg-slate-800"
                >
                  <span className="font-mono text-2xl font-semibold tabular-nums sm:text-3xl">
                    {unit.value}
                  </span>
                  <span className="mt-1 text-xs text-slate-300">{unit.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
