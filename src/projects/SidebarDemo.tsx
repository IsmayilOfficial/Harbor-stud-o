import { useEffect, useState } from 'react';
import { Github, Globe, Mail, Menu, X } from 'lucide-react';

const SIDEBAR_ITEMS = [
  { id: 'home', label: 'Home', description: 'Welcome to the slide-over workspace overview.' },
  { id: 'about', label: 'About', description: 'How classList toggles translate to declarative React state.' },
  { id: 'projects', label: 'Projects', description: 'Browse fifteen foundational frontend patterns.' },
  { id: 'contact', label: 'Contact', description: 'Connect with the design and engineering team.' },
] as const;

export function SidebarDemo() {
  const [isOpen, setIsOpen] = useState(true);
  const [activeId, setActiveId] = useState<string>('home');

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const currentItem = SIDEBAR_ITEMS.find((item) => item.id === activeId) ?? SIDEBAR_ITEMS[0];

  return (
    <div className="relative h-[420px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/70">
      {/* Main demo canvas */}
      <div className="flex h-full flex-col justify-between p-6">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Canvas view
          </span>
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            aria-label={isOpen ? 'Close sidebar drawer' : 'Open sidebar drawer'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-800 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>

        <div className="mx-auto max-w-md text-center">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Selected view</p>
          <h3 className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-100">
            {currentItem.label}
          </h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {currentItem.description}
          </p>
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="mt-5 inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
            <span>Open sidebar</span>
          </button>
        </div>

        <p className="text-center text-xs text-slate-400 dark:text-slate-500">
          Click the backdrop or press Escape to dismiss the drawer.
        </p>
      </div>

      {/* Backdrop */}
      {isOpen ? (
        <div
          className="absolute inset-0 bg-slate-950/30 transition-opacity dark:bg-slate-950/60"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      {/* Slide-out panel */}
      <aside
        aria-label="Demo sidebar drawer"
        aria-hidden={!isOpen}
        className={`absolute inset-y-0 left-0 flex w-72 max-w-[85%] flex-col border-r border-slate-200 bg-white shadow-xl transition-transform duration-200 ease-out dark:border-slate-800 dark:bg-slate-900 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Studio Drawer
          </span>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close sidebar"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4">
          <ul className="space-y-1">
            {SIDEBAR_ITEMS.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    setActiveId(item.id);
                    setIsOpen(false);
                  }}
                  className={`block w-full rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                    activeId === item.id
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center justify-center gap-4 border-t border-slate-100 px-5 py-4 text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <a
            href="#github"
            onClick={(e) => {
              e.preventDefault();
              setIsOpen(false);
            }}
            aria-label="GitHub"
            className="rounded p-1.5 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <Github className="h-4 w-4" />
          </a>
          <a
            href="#website"
            onClick={(e) => {
              e.preventDefault();
              setIsOpen(false);
            }}
            aria-label="Website"
            className="rounded p-1.5 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <Globe className="h-4 w-4" />
          </a>
          <a
            href="#mail"
            onClick={(e) => {
              e.preventDefault();
              setIsOpen(false);
            }}
            aria-label="Email"
            className="rounded p-1.5 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <Mail className="h-4 w-4" />
          </a>
        </div>
      </aside>
    </div>
  );
}
