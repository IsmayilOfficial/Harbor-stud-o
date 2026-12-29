import { useEffect, useState } from 'react';
import { Loader2, Pause, Play, RotateCcw } from 'lucide-react';
import { GENERATED_ASSETS } from '../data/projects';

export function VideoDemo() {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isLoading) return;
    const timer = window.setTimeout(() => setIsLoading(false), 1200);
    return () => window.clearTimeout(timer);
  }, [isLoading]);

  return (
    <div className="space-y-4">
      <div className="relative h-[420px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 dark:border-slate-800">
        {/* Ambient GPU-composited motion stage */}
        <img
          src={GENERATED_ASSETS.heroTech}
          alt="Ambient hardware hero showcase"
          referrerPolicy="no-referrer"
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
            isPlaying ? 'animate-kenburns opacity-80' : 'animate-kenburns-paused opacity-65'
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-slate-950/20" />

        {/* Centered title */}
        <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center text-white">
          <h3 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Video Project
          </h3>
          <p className="mt-3 max-w-md text-sm text-slate-200">
            Ambient background playback powered by compositor-only CSS motion with an interactive play switch and preloader veil.
          </p>
        </div>

        {/* Bottom controls */}
        <div className="absolute bottom-6 left-6 right-6 z-20 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setIsPlaying((prev) => !prev)}
            aria-pressed={!isPlaying}
            className="relative inline-flex h-10 w-36 items-center justify-between rounded-lg bg-white p-1 text-xs font-semibold text-slate-700 shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <span
              className={`flex h-full flex-1 items-center justify-center gap-1 rounded-md transition-colors ${
                isPlaying ? 'text-white' : 'text-slate-600'
              }`}
              style={{ zIndex: 2 }}
            >
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              <span>Play</span>
            </span>
            <span
              className={`flex h-full flex-1 items-center justify-center gap-1 rounded-md transition-colors ${
                !isPlaying ? 'text-white' : 'text-slate-600'
              }`}
              style={{ zIndex: 2 }}
            >
              <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              <span>Pause</span>
            </span>
            <span
              aria-hidden="true"
              className={`absolute bottom-1 top-1 w-[calc(50%-4px)] rounded-md bg-blue-600 transition-transform duration-200 ease-out ${
                isPlaying ? 'left-1 translate-x-0' : 'left-1 translate-x-full'
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => setIsLoading(true)}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-white/25 bg-slate-950/60 px-4 py-2 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:bg-slate-950/80"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Replay preloader</span>
          </button>
        </div>

        {/* Preloader overlay */}
        <div
          aria-hidden={!isLoading}
          className={`absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-white text-slate-900 transition-opacity duration-300 dark:bg-slate-950 dark:text-slate-100 ${
            isLoading ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" aria-hidden="true" />
          <p className="text-sm font-medium">Loading media preview...</p>
        </div>
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        Motion state: <span className="font-medium text-slate-700 dark:text-slate-200">{isPlaying ? 'Playing' : 'Paused'}</span>
      </p>
    </div>
  );
}
