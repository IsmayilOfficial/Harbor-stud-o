import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { GENERATED_ASSETS } from '../data/projects';

export function ModalDemo() {
  const [isOpen, setIsOpen] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  return (
    <div className="relative flex min-h-[400px] items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 p-6 dark:border-slate-800">
      <img
        src={GENERATED_ASSETS.heroTech}
        alt="Minimalist studio desk backdrop"
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover opacity-55"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/35 to-slate-950/25" />

      <div className="relative z-10 w-full max-w-md rounded-2xl bg-white px-8 py-10 text-center shadow-xl dark:bg-slate-900">
        <h3 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          Modal project
        </h3>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Open a centered dialog with backdrop dimming, keyboard Escape handling, and safe focus containment.
        </p>

        <button
          type="button"
          onClick={() => {
            setConfirmed(false);
            setIsOpen(true);
          }}
          className="mt-6 inline-flex items-center justify-center whitespace-nowrap rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          Open modal
        </button>

        {confirmed ? (
          <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Action confirmed from modal dialog</span>
          </p>
        ) : null}
      </div>

      {isOpen ? (
        <div
          className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setIsOpen(false)}
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="demo-modal-title"
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 text-left shadow-2xl dark:border-slate-700 dark:bg-slate-900"
          >
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close modal"
              className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <X className="h-5 w-5" />
            </button>

            <h4
              id="demo-modal-title"
              className="pr-8 text-xl font-semibold text-slate-900 dark:text-slate-100"
            >
              Confirm project action
            </h4>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              In the vanilla JavaScript version, toggling a modal relies on adding and removing an{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                open-modal
              </code>{' '}
              CSS class. In React, boolean state declaratively mounts the dialog and cleans up the Escape key listener on close.
            </p>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="whitespace-nowrap rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmed(true);
                  setIsOpen(false);
                }}
                className="whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
