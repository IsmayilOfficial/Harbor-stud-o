import { useMemo, useState } from 'react';
import { Check, Copy, Download, Moon, RefreshCw, Sun, X } from 'lucide-react';

export type RadiusScale = 'sharp' | 'balanced' | 'soft';

const ACCENT_PRESETS = [
  { name: 'Cobalt', hex: '#2563EB' },
  { name: 'Teal', hex: '#0D9488' },
  { name: 'Crimson', hex: '#DC2626' },
  { name: 'Violet', hex: '#7C3AED' },
  { name: 'Amber', hex: '#D97706' },
  { name: 'Slate', hex: '#0F172A' },
] as const;

const RADIUS_VALUES: Record<RadiusScale, { label: string; px: string }> = {
  sharp: { label: 'Sharp', px: '0.375rem' },
  balanced: { label: 'Balanced', px: '0.75rem' },
  soft: { label: 'Soft', px: '1.25rem' },
};

const HEX_CHARS = '0123456789ABCDEF';

function generateHex(): string {
  let out = '#';
  for (let i = 0; i < 6; i += 1) {
    out += HEX_CHARS[Math.floor(Math.random() * HEX_CHARS.length)];
  }
  return out;
}

function relativeLuminance(hex: string): number {
  const clean = hex.replace('#', '').padEnd(6, '0').slice(0, 6);
  const val = Number.parseInt(clean, 16);
  const [r, g, b] = [(val >> 16) & 255, (val >> 8) & 255, val & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a: string, b: string): number {
  const l1 = relativeLuminance(a);
  const l2 = relativeLuminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

interface ThemeCustomizerProps {
  open: boolean;
  onClose: () => void;
  accentColor: string;
  onChangeAccent: (hex: string) => void;
  radiusScale: RadiusScale;
  onChangeRadius: (scale: RadiusScale) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export function ThemeCustomizer({
  open,
  onClose,
  accentColor,
  onChangeAccent,
  radiusScale,
  onChangeRadius,
  darkMode,
  onToggleDarkMode,
}: ThemeCustomizerProps) {
  const [copied, setCopied] = useState(false);

  const whiteRatio = useMemo(() => contrastRatio(accentColor, '#FFFFFF'), [accentColor]);
  const slateRatio = useMemo(() => contrastRatio(accentColor, '#0F172A'), [accentColor]);

  const tailwindCss = useMemo(() => {
    return `@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));

@theme {
  --color-brand: ${accentColor.toUpperCase()};
  --radius-card: ${RADIUS_VALUES[radiusScale].px};
  --font-display: "Plus Jakarta Sans", system-ui, sans-serif;
  --font-sans: "DM Sans", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;
}

:root {
  --accent-color: ${accentColor.toUpperCase()};
  --site-radius: ${RADIUS_VALUES[radiusScale].px};
}`;
  }, [accentColor, radiusScale]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(tailwindCss);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([tailwindCss], { type: 'text/css' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'harbor-theme.css';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-[65] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Theme token customizer"
    >
      <div
        className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative z-10 flex h-full w-full max-w-sm flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
              Theme Customizer
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Edit & export Tailwind v4 tokens
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close theme customizer"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          {/* Accent Picker */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Brand accent
              </span>
              <button
                type="button"
                onClick={() => onChangeAccent(generateHex())}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <RefreshCw className="h-3 w-3" aria-hidden="true" />
                <span>Randomize</span>
              </button>
            </div>

            <div className="grid grid-cols-6 gap-2">
              {ACCENT_PRESETS.map((preset) => (
                <button
                  key={preset.hex}
                  type="button"
                  onClick={() => onChangeAccent(preset.hex)}
                  title={preset.name}
                  aria-label={`Set ${preset.name} (${preset.hex})`}
                  className={`h-9 rounded-lg border transition-transform hover:scale-105 ${
                    accentColor.toUpperCase() === preset.hex
                      ? 'ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-slate-900'
                      : 'border-black/15'
                  }`}
                  style={{ backgroundColor: preset.hex }}
                />
              ))}
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <input
                type="color"
                value={accentColor}
                onChange={(e) => onChangeAccent(e.target.value.toUpperCase())}
                aria-label="Custom accent color picker"
                className="h-9 w-12 cursor-pointer rounded border border-slate-200 bg-transparent dark:border-slate-700"
              />
              <input
                type="text"
                value={accentColor.toUpperCase()}
                onChange={(e) => {
                  const val = e.target.value.trim();
                  if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
                    onChangeAccent(val.toUpperCase());
                  }
                }}
                aria-label="Hex value"
                className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900 uppercase tabular-nums dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            {/* WCAG Contrast Readouts */}
            <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
              <div className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-800">
                <p className="text-slate-500 dark:text-slate-400">vs White</p>
                <p className="mt-0.5 font-mono font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                  {whiteRatio.toFixed(2)}:1{' '}
                  <span
                    className={
                      whiteRatio >= 4.5
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }
                  >
                    {whiteRatio >= 4.5 ? 'AA' : 'Low'}
                  </span>
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-800">
                <p className="text-slate-500 dark:text-slate-400">vs Slate</p>
                <p className="mt-0.5 font-mono font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                  {slateRatio.toFixed(2)}:1{' '}
                  <span
                    className={
                      slateRatio >= 4.5
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }
                  >
                    {slateRatio >= 4.5 ? 'AA' : 'Low'}
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Radius Scale */}
          <div className="space-y-2.5 border-t border-slate-100 pt-5 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Corner radius scale
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(['sharp', 'balanced', 'soft'] as const).map((scale) => (
                <button
                  key={scale}
                  type="button"
                  onClick={() => onChangeRadius(scale)}
                  className={`rounded-lg border px-2 py-2.5 text-center text-xs font-medium transition-colors ${
                    radiusScale === scale
                      ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {RADIUS_VALUES[scale].label}
                </button>
              ))}
            </div>
          </div>

          {/* Appearance Mode */}
          <div className="space-y-2.5 border-t border-slate-100 pt-5 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Appearance
            </span>
            <button
              type="button"
              onClick={onToggleDarkMode}
              className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              <span className="flex items-center gap-2">
                {darkMode ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                <span>{darkMode ? 'Dark mode' : 'Light mode'}</span>
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">Toggle</span>
            </button>
          </div>

          {/* Exportable Tailwind v4 CSS */}
          <div className="space-y-2.5 border-t border-slate-100 pt-5 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Tailwind v4 CSS output
            </span>
            <pre className="overflow-x-auto rounded-xl bg-slate-950 p-3.5 font-mono text-[11px] leading-relaxed text-slate-200">
              <code>{tailwindCss}</code>
            </pre>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied' : 'Copy CSS'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold text-white"
                style={{ backgroundColor: accentColor }}
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download</span>
              </button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
