import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Check,
  Download,
  Mail,
  Minus,
  Plus,
  RotateCcw,
  Shuffle,
} from 'lucide-react';
import type { ProjectId } from '../data/projects';
import type { RadiusScale } from './ThemeCustomizer';
import { downloadFreeSamplePackZip } from '../utils/kitExports';
import { loadCapturedLeads, saveCapturedLead } from '../utils/leadsStorage';

const RADIUS_CARD_MAP: Record<RadiusScale, string> = {
  sharp: 'rounded-md',
  balanced: 'rounded-2xl',
  soft: 'rounded-3xl',
};

const SWATCH_PRESETS = ['#2563EB', '#0D9488', '#7C3AED', '#0F172A'] as const;
const HEX_DIGITS = '0123456789ABCDEF';

function randomHexColor(): string {
  let out = '#';
  for (let i = 0; i < 6; i += 1) {
    out += HEX_DIGITS[Math.floor(Math.random() * HEX_DIGITS.length)];
  }
  return out;
}

function getLuminance(hex: string): number {
  const clean = hex.replace('#', '').padEnd(6, '0').slice(0, 6);
  const val = Number.parseInt(clean, 16);
  const [r, g, b] = [(val >> 16) & 255, (val >> 8) & 255, val & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastVsWhite(hex: string): number {
  const l = getLuminance(hex);
  return (1.0 + 0.05) / (l + 0.05);
}

interface HomeInteractiveProps {
  accentColor: string;
  radiusScale: RadiusScale;
  onOpenProject: (id: ProjectId) => void;
  onOpenHub: () => void;
}

export function HomeMiniDemos({
  accentColor,
  radiusScale,
  onOpenProject,
  onOpenHub,
}: HomeInteractiveProps) {
  const cardRadius = RADIUS_CARD_MAP[radiusScale];

  // Mini Demo 1: Color Flipper
  const [demoHex, setDemoHex] = useState<string>(accentColor);
  const wcagRatio = contrastVsWhite(demoHex);

  // Mini Demo 2: Step Counter
  const [count, setCount] = useState(4);
  const [step, setStep] = useState<1 | 5>(1);

  // Mini Demo 3: Countdown snapshot
  const [sprintMode, setSprintMode] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(878400); // ~10d 4h

  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const days = Math.floor(secondsLeft / 86400);
  const hours = Math.floor((secondsLeft % 86400) / 3600);
  const mins = Math.floor((secondsLeft % 3600) / 60);
  const secs = secondsLeft % 60;

  return (
    <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Hands-on preview <span aria-hidden="true">·</span> Real React state
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
            Try live components right here
          </h2>
        </div>
        <button
          type="button"
          onClick={onOpenHub}
          className="inline-flex items-center gap-1.5 self-start text-sm font-semibold transition-opacity hover:opacity-80 md:self-end"
          style={{ color: accentColor }}
        >
          <span>Browse all 15 in Hub</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Mini Demo 1: WCAG Color Flipper */}
        <article
          className={`flex flex-col justify-between border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 ${cardRadius}`}
        >
          <div>
            <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono">01 · Color Flipper</span>
              <span
                className={`font-mono font-semibold tabular-nums ${
                  wcagRatio >= 4.5
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                {wcagRatio.toFixed(2)}:1 {wcagRatio >= 4.5 ? 'AA' : 'Low'}
              </span>
            </div>

            <div
              className="mt-4 flex h-24 items-center justify-center rounded-xl border border-black/10 transition-colors"
              style={{ backgroundColor: demoHex }}
            >
              <span className="rounded-md bg-slate-950/65 px-3 py-1 font-mono text-sm font-semibold text-white">
                {demoHex.toUpperCase()}
              </span>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {SWATCH_PRESETS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setDemoHex(hex)}
                    aria-label={`Select color ${hex}`}
                    className={`h-7 w-7 rounded-md border transition-transform hover:scale-105 ${
                      demoHex.toUpperCase() === hex
                        ? 'ring-2 ring-slate-900 ring-offset-1 dark:ring-white dark:ring-offset-slate-900'
                        : 'border-black/15'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setDemoHex(randomHexColor())}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Flip</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenProject('color-flipper')}
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold transition-opacity hover:opacity-80"
            style={{ color: accentColor }}
          >
            <span>Inspect full code & palette export</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </article>

        {/* Mini Demo 2: Step Counter */}
        <article
          className={`flex flex-col justify-between border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 ${cardRadius}`}
        >
          <div>
            <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono">02 · Counter</span>
              <div className="flex items-center gap-1">
                {([1, 5] as const).map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setStep(val)}
                    className={`rounded px-2 py-0.5 font-mono text-[11px] font-medium ${
                      step === val
                        ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                        : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    ±{val}
                  </button>
                ))}
              </div>
            </div>

            <div className="my-5 text-center font-mono text-5xl font-semibold tracking-tight tabular-nums text-slate-900 dark:text-slate-100">
              {count}
            </div>

            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setCount((prev) => prev - step)}
                aria-label="Decrease counter"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Minus className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setCount(0)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
              <button
                type="button"
                onClick={() => setCount((prev) => prev + step)}
                aria-label="Increase counter"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white"
                style={{ backgroundColor: accentColor }}
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenProject('counter')}
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold transition-opacity hover:opacity-80"
            style={{ color: accentColor }}
          >
            <span>Open Counter with keyboard shortcuts</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </article>

        {/* Mini Demo 3: Live Countdown Snapshot */}
        <article
          className={`flex flex-col justify-between border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 ${cardRadius}`}
        >
          <div>
            <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono">12 · Countdown Timer</span>
              <button
                type="button"
                onClick={() => {
                  const nextSprint = !sprintMode;
                  setSprintMode(nextSprint);
                  setSecondsLeft(nextSprint ? 15 : 878400);
                }}
                className="rounded border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {sprintMode ? 'Reset 10d' : 'Try 15s'}
              </button>
            </div>

            <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
              {sprintMode ? 'Flash sprint timer' : 'Next Harbor Kit release window'}
            </p>

            <div className="mt-4 grid grid-cols-4 gap-2">
              {[
                { val: days, unit: 'Days' },
                { val: hours, unit: 'Hrs' },
                { val: mins, unit: 'Min' },
                { val: secs, unit: 'Sec' },
              ].map((cell) => (
                <div
                  key={cell.unit}
                  className="rounded-xl bg-slate-900 px-2 py-3 text-center text-white dark:bg-slate-950"
                >
                  <span className="block font-mono text-xl font-semibold tabular-nums">
                    {cell.val < 10 ? `0${cell.val}` : cell.val}
                  </span>
                  <span className="text-[10px] text-slate-400">{cell.unit}</span>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenProject('countdown-timer')}
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold transition-opacity hover:opacity-80"
            style={{ color: accentColor }}
          >
            <span>Open custom date & time picker</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </article>
      </div>
    </section>
  );
}

interface HomeLeadCaptureProps {
  accentColor: string;
  radiusScale: RadiusScale;
  onOpenHub: () => void;
}

export function HomeLeadCapture({
  accentColor,
  radiusScale,
  onOpenHub,
}: HomeLeadCaptureProps) {
  const cardRadius = RADIUS_CARD_MAP[radiusScale];
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [leadCount, setLeadCount] = useState<number>(() => loadCapturedLeads().length);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleTriggerDownload = async () => {
    if (isDownloading) return;
    setIsDownloading(true);
    try {
      await downloadFreeSamplePackZip();
    } finally {
      setIsDownloading(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim()) return;
    const { leads, saved } = saveCapturedLead({
      name,
      email,
      source: 'home-sample-pack',
    });
    setLeadCount(leads.length);
    setSubmittedEmail(saved.email);
    await handleTriggerDownload();
  };

  return (
    <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
      <div
        className={`grid gap-8 border border-slate-200 bg-white p-7 sm:p-10 lg:grid-cols-12 lg:items-center dark:border-slate-800 dark:bg-slate-900 ${cardRadius}`}
      >
        <div className="space-y-3 lg:col-span-6">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Free starter download <span aria-hidden="true">·</span> Release updates
          </p>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
            Grab 3 free TypeScript components in a ready-to-run ZIP
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Get ColorFlipper, Counter, and Reviews packaged with a README in one ZIP archive, plus occasional release notes from Ismayil Tahmazov. Stored locally in your browser.
          </p>
          {leadCount > 0 ? (
            <p className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {leadCount} local {leadCount === 1 ? 'subscriber' : 'subscribers'} saved in seller analytics
            </p>
          ) : null}
        </div>

        <div className="lg:col-span-6">
          {submittedEmail ? (
            <div className="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-6 dark:border-emerald-900 dark:bg-emerald-950/30">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                  <Check className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    Sample pack unlocked for {submittedEmail}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    Your download (<span className="font-mono">harbor-starter-sample.zip</span>) started automatically and your lead was added to Pricing analytics.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  disabled={isDownloading}
                  onClick={handleTriggerDownload}
                  className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
                  style={{ backgroundColor: accentColor }}
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isDownloading ? 'Compressing ZIP...' : 'Download ZIP again'}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenHub}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Open all 15 in Hub
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedEmail(null);
                    setEmail('');
                    setName('');
                  }}
                  className="px-2 py-2 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                >
                  Add another email
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    First name (optional)
                  </span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    Work or personal email
                  </span>
                  <div className="relative">
                    <Mail
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@studio.dev"
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                  </div>
                </label>
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-95"
                style={{ backgroundColor: accentColor }}
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Send & download free 3-component ZIP</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
