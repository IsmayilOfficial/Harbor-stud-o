import { useEffect, useState } from 'react';
import { Minus, Plus, RotateCcw } from 'lucide-react';

const STEP_OPTIONS = [1, 5, 10] as const;

export function Counter() {
  const [count, setCount] = useState(0);
  const [step, setStep] = useState<number>(1);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) {
        return;
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        setCount((prev) => prev + step);
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        setCount((prev) => prev - step);
      } else if (event.key.toLowerCase() === 'r') {
        setCount(0);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [step]);

  const signLabel = count > 0 ? 'Positive' : count < 0 ? 'Negative' : 'Zero';
  const countColor =
    count > 0
      ? 'text-emerald-600 dark:text-emerald-400'
      : count < 0
      ? 'text-rose-600 dark:text-rose-400'
      : 'text-slate-900 dark:text-slate-100';

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-14 dark:border-slate-800 dark:bg-slate-900">
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
        Current state: <span className={`font-semibold ${countColor}`}>{signLabel}</span>
      </p>

      <div
        className={`my-6 font-mono text-7xl font-semibold tracking-tight tabular-nums transition-colors sm:text-8xl ${countColor}`}
        aria-live="polite"
      >
        {count}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setCount((prev) => prev - step)}
          className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <Minus className="h-4 w-4" aria-hidden="true" />
          <span>Decrease</span>
        </button>

        <button
          type="button"
          onClick={() => setCount(0)}
          className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Reset</span>
        </button>

        <button
          type="button"
          onClick={() => setCount((prev) => prev + step)}
          className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Increase</span>
        </button>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-4 border-t border-slate-100 pt-6 dark:border-slate-800">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Step size</span>
        <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-950">
          {STEP_OPTIONS.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setStep(value)}
              className={`min-w-[44px] rounded-md px-3 py-1 font-mono text-xs font-medium tabular-nums transition-colors ${
                step === value
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              ±{value}
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-400 dark:text-slate-500">
          Keys: Up, Down, R
        </span>
      </div>
    </div>
  );
}
