import { useState, type KeyboardEvent } from 'react';
import { GENERATED_ASSETS } from '../data/projects';
import { MediaFrame } from '../components/MediaFrame';

type TabId = 'history' | 'vision' | 'goals';

interface TabContent {
  id: TabId;
  label: string;
  heading: string;
  body: string;
  bullets: string[];
}

const ABOUT_TABS: readonly TabContent[] = [
  {
    id: 'history',
    label: 'History',
    heading: 'Where the project started',
    body: 'Originally structured as fifteen compact vanilla JavaScript exercises, each project teaches one durable browser skill—from click events and array filtering to intervals and localStorage.',
    bullets: [
      'Built first with plain HTML, CSS, and DOM selectors.',
      'Adopted by thousands of learners as a practical warm-up series.',
      'Rebuilt here using strict TypeScript and composable React hooks.',
    ],
  },
  {
    id: 'vision',
    label: 'Vision',
    heading: 'Declarative state over DOM patching',
    body: 'Instead of manually synchronizing element classes and text nodes across multiple event handlers, every screen derives directly from a single, predictable piece of React state.',
    bullets: [
      'Eliminates stale UI states between controls and indicators.',
      'Improves keyboard navigation and screen reader semantics.',
      'Makes every pattern straightforward to copy into larger apps.',
    ],
  },
  {
    id: 'goals',
    label: 'Goals',
    heading: 'Clean engineering habits',
    body: 'Great component libraries start with small, boringly reliable primitives that handle edge cases gracefully—empty search results, rapid clicks, and viewport resizing.',
    bullets: [
      'Zero external data dependencies or fragile broken asset links.',
      'Proper cleanup for timers, scroll listeners, and key handlers.',
      'Responsive Tailwind CSS layouts that feel crisp on any screen.',
    ],
  },
];

export function TabsDemo() {
  const [activeId, setActiveId] = useState<TabId>('history');
  const activeTab = ABOUT_TABS.find((tab) => tab.id === activeId) ?? ABOUT_TABS[0];

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      setActiveId(ABOUT_TABS[(index + 1) % ABOUT_TABS.length].id);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setActiveId(ABOUT_TABS[(index - 1 + ABOUT_TABS.length) % ABOUT_TABS.length].id);
    }
  };

  return (
    <div className="grid items-stretch gap-6 lg:grid-cols-2">
      <MediaFrame
        src={GENERATED_ASSETS.heroTech}
        alt="Minimalist studio desk hardware"
        className="min-h-[260px] rounded-2xl border border-slate-200 dark:border-slate-800 lg:h-full"
        fallbackLabel="About visual"
      />

      <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div
          className="grid grid-cols-3 border-b border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-950"
          role="tablist"
          aria-label="About tabs"
        >
          {ABOUT_TABS.map((tab, idx) => {
            const selected = tab.id === activeId;
            return (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`panel-${tab.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveId(tab.id)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                className={`whitespace-nowrap px-4 py-3.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-600 ${
                  selected
                    ? 'bg-white text-blue-600 dark:bg-slate-900 dark:text-blue-400'
                    : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900/60 dark:hover:text-slate-100'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div
          id={`panel-${activeTab.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${activeTab.id}`}
          className="flex flex-1 flex-col justify-center space-y-4 p-6 sm:p-8"
        >
          <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
            {activeTab.heading}
          </h3>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {activeTab.body}
          </p>
          <ul className="space-y-2 pt-1 text-sm text-slate-700 dark:text-slate-300">
            {activeTab.bullets.map((bullet) => (
              <li key={bullet} className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600 dark:bg-blue-400" aria-hidden="true" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
