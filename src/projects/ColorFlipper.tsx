import { useCallback, useEffect, useMemo, useState } from 'react';
import { Bookmark, Check, Copy, Download, RefreshCw, Trash2 } from 'lucide-react';

type ColorMode = 'simple' | 'hex';

const SIMPLE_COLORS: readonly string[] = [
  '#15803D',
  '#DC2626',
  '#857AC8',
  '#F15025',
  '#4682B4',
  '#FF7F50',
  '#0D9488',
  '#6A5ACD',
];

const PALETTE_STORAGE_KEY = 'js-basic-projects-color-palette-v1';
const HEX_CHARS = '0123456789ABCDEF';

function generateHexColor(): string {
  let result = '#';
  for (let i = 0; i < 6; i += 1) {
    result += HEX_CHARS[Math.floor(Math.random() * HEX_CHARS.length)];
  }
  return result;
}

function parseHexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3
    ? clean.split('').map((ch) => ch + ch).join('')
    : clean.padEnd(6, '0').slice(0, 6);
  const value = Number.parseInt(full, 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHexToRgb(hex).map((channel) => {
    const srgb = channel / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function wcagLevel(ratio: number): string {
  if (ratio >= 7) return 'AAA Pass';
  if (ratio >= 4.5) return 'AA Pass';
  if (ratio >= 3) return 'AA Large';
  return 'Fail';
}

function loadSavedPalette(): string[] {
  try {
    const raw = window.localStorage.getItem(PALETTE_STORAGE_KEY);
    if (!raw) return ['#2563EB', '#0F172A', '#0D9488'];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((c): c is string => typeof c === 'string' && /^#[0-9A-Fa-f]{6}$/.test(c));
    }
    return ['#2563EB', '#0F172A', '#0D9488'];
  } catch {
    return ['#2563EB', '#0F172A', '#0D9488'];
  }
}

export function ColorFlipper() {
  const [mode, setMode] = useState<ColorMode>('hex');
  const [color, setColor] = useState<string>('#2563EB');
  const [history, setHistory] = useState<string[]>(['#2563EB', '#0F172A', '#0D9488', '#F15025']);
  const [savedPalette, setSavedPalette] = useState<string[]>(loadSavedPalette);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(PALETTE_STORAGE_KEY, JSON.stringify(savedPalette));
    } catch {
      // Ignore storage errors.
    }
  }, [savedPalette]);

  const flipColor = useCallback(() => {
    let nextColor: string;
    if (mode === 'simple') {
      const pool = SIMPLE_COLORS.filter((c) => c !== color);
      nextColor = pool[Math.floor(Math.random() * pool.length)];
    } else {
      nextColor = generateHexColor();
    }
    setColor(nextColor);
    setCopiedKey(null);
    setHistory((prev) => [nextColor, ...prev.filter((item) => item !== nextColor)].slice(0, 8));
  }, [color, mode]);

  const whiteContrast = useMemo(() => contrastRatio(color, '#FFFFFF'), [color]);
  const darkContrast = useMemo(() => contrastRatio(color, '#0F172A'), [color]);
  const isSaved = savedPalette.includes(color.toUpperCase());

  const flashCopy = (key: string) => {
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1800);
  };

  const handleCopyColor = async () => {
    try {
      await navigator.clipboard.writeText(color);
      flashCopy('color');
    } catch {
      // Ignore clipboard failures.
    }
  };

  const toggleSaveColor = () => {
    const normalized = color.toUpperCase();
    setSavedPalette((prev) =>
      prev.includes(normalized)
        ? prev.filter((item) => item !== normalized)
        : [normalized, ...prev].slice(0, 12)
    );
  };

  const exportCssVars = async () => {
    if (savedPalette.length === 0) return;
    const css = `:root {\n${savedPalette.map((hex, i) => `  --palette-${i + 1}: ${hex};`).join('\n')}\n}`;
    try {
      await navigator.clipboard.writeText(css);
      flashCopy('css');
    } catch {
      // Ignore clipboard failures.
    }
  };

  const downloadJson = () => {
    if (savedPalette.length === 0) return;
    const payload = JSON.stringify({ name: 'Saved Palette', colors: savedPalette }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'color-palette.json';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900"
          role="tablist"
          aria-label="Color mode"
        >
          {(['simple', 'hex'] as const).map((option) => (
            <button
              key={option}
              type="button"
              role="tab"
              aria-selected={mode === option}
              onClick={() => setMode(option)}
              className={`whitespace-nowrap rounded-md px-4 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                mode === option
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              {option === 'simple' ? 'Simple palette' : 'Random hex'}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleSaveColor}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
              isSaved
                ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-300'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
            <span>{isSaved ? 'Saved' : 'Save color'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyColor}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {copiedKey === 'color' ? (
              <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            <span>{copiedKey === 'color' ? 'Copied' : 'Copy hex'}</span>
          </button>
        </div>
      </div>

      {/* Main color stage */}
      <div
        className="flex min-h-[290px] flex-col items-center justify-center rounded-2xl border border-slate-200 p-8 text-center transition-colors duration-200 dark:border-slate-800"
        style={{ backgroundColor: color }}
      >
        <div className="space-y-4 rounded-xl bg-slate-950/88 px-8 py-6 text-white backdrop-blur-sm">
          <p className="text-xs font-medium text-slate-300">Background color</p>
          <p className="font-mono text-2xl font-semibold tracking-tight tabular-nums sm:text-4xl">
            {color.toUpperCase()}
          </p>
          <button
            type="button"
            onClick={flipColor}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-white px-6 py-2.5 text-sm font-semibold text-slate-900 transition-transform duration-150 hover:bg-slate-100 active:scale-[0.98]"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Generate color</span>
          </button>
        </div>
      </div>

      {/* WCAG Contrast readout */}
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          { label: 'On White (#FFFFFF)', fg: '#FFFFFF', ratio: whiteContrast },
          { label: 'On Slate (#0F172A)', fg: '#0F172A', ratio: darkContrast },
        ].map((check) => {
          const level = wcagLevel(check.ratio);
          const passes = check.ratio >= 4.5;
          return (
            <div
              key={check.label}
              className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center gap-3.5">
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-black/10 font-display text-base font-bold"
                  style={{ backgroundColor: color, color: check.fg }}
                  aria-hidden="true"
                >
                  Aa
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{check.label}</p>
                  <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                    {check.ratio.toFixed(2)}:1
                  </p>
                </div>
              </div>
              <span
                className={`text-xs font-semibold ${
                  passes
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {level}
              </span>
            </div>
          );
        })}
      </div>

      {/* Recent swatches */}
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Recent</span>
        <div className="flex flex-wrap items-center gap-2">
          {history.map((swatch) => (
            <button
              key={swatch}
              type="button"
              onClick={() => {
                setColor(swatch);
                setCopiedKey(null);
              }}
              aria-label={`Apply color ${swatch}`}
              className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 font-mono text-xs transition-colors ${
                color.toUpperCase() === swatch.toUpperCase()
                  ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-400 dark:bg-blue-950/40 dark:text-blue-300'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <span
                className="h-3.5 w-3.5 rounded-sm border border-black/15"
                style={{ backgroundColor: swatch }}
                aria-hidden="true"
              />
              <span className="tabular-nums">{swatch.toUpperCase()}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Saved palette export */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Saved palette ({savedPalette.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Stored locally in your browser. Export as CSS variables or JSON.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={exportCssVars}
              disabled={savedPalette.length === 0}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {copiedKey === 'css' ? (
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedKey === 'css' ? 'Copied CSS' : 'Copy CSS vars'}</span>
            </button>
            <button
              type="button"
              onClick={downloadJson}
              disabled={savedPalette.length === 0}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export JSON</span>
            </button>
          </div>
        </div>

        {savedPalette.length === 0 ? (
          <p className="text-xs text-slate-400 dark:text-slate-500">
            Click Save color above to collect swatches into your palette.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-6">
            {savedPalette.map((hex) => (
              <div
                key={hex}
                className="group overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700"
              >
                <button
                  type="button"
                  onClick={() => setColor(hex)}
                  aria-label={`Apply saved color ${hex}`}
                  className="block h-12 w-full"
                  style={{ backgroundColor: hex }}
                />
                <div className="flex items-center justify-between bg-slate-50 px-2 py-1 dark:bg-slate-800">
                  <span className="font-mono text-[11px] text-slate-700 tabular-nums dark:text-slate-300">
                    {hex}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSavedPalette((prev) => prev.filter((item) => item !== hex))}
                    aria-label={`Remove ${hex} from saved palette`}
                    className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
