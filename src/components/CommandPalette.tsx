import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Code2,
  Coins,
  CreditCard,
  Globe,
  Keyboard,
  LayoutGrid,
  Moon,
  Palette,
  RefreshCw,
  Rocket,
  Search,
  Sparkles,
  Sun,
} from 'lucide-react';
import { PROJECTS, type ProjectId } from '../data/projects';

export type SiteSectionTab = 'home' | 'demos' | 'launch' | 'pricing';
export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'AZN';

interface CommandItem {
  id: string;
  group: string;
  label: string;
  hint: string;
  icon: typeof Search;
  action: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenThemeCustomizer: () => void;
  onSelectSiteTab: (tab: SiteSectionTab) => void;
  onOpenHub: () => void;
  onOpenProject: (id: ProjectId) => void;
  onSelectCurrency: (currency: CurrencyCode) => void;
  onOpenShortcuts?: () => void;
  onSyncLiveFx?: () => void;
}

export function CommandPalette({
  open,
  onClose,
  darkMode,
  onToggleDarkMode,
  onOpenThemeCustomizer,
  onSelectSiteTab,
  onOpenHub,
  onOpenProject,
  onSelectCurrency,
  onOpenShortcuts,
  onSyncLiveFx,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items = useMemo<CommandItem[]>(() => {
    const projectRangeLabel = `Projects (01–${String(PROJECTS.length).padStart(2, '0')})`;
    const base: CommandItem[] = [
      {
        id: 'nav-home',
        group: 'Site Views',
        label: 'Home storefront',
        hint: 'Landing & hero',
        icon: Globe,
        action: () => onSelectSiteTab('home'),
      },
      {
        id: 'nav-demos',
        group: 'Site Views',
        label: 'Interactive demos',
        hint: 'Menu, tabs, timer, list & copy',
        icon: Sparkles,
        action: () => onSelectSiteTab('demos'),
      },
      {
        id: 'nav-launch',
        group: 'Site Views',
        label: 'Launch Kit & Seller Docs',
        hint: 'Walkthrough, brief, README',
        icon: Rocket,
        action: () => onSelectSiteTab('launch'),
      },
      {
        id: 'nav-pricing',
        group: 'Site Views',
        label: 'Pricing & Orders',
        hint: 'Licenses & checkout',
        icon: CreditCard,
        action: () => onSelectSiteTab('pricing'),
      },
      {
        id: 'nav-hub',
        group: 'Site Views',
        label: `Open ${PROJECTS.length}-Project Hub`,
        hint: 'Overview grid & code diffs',
        icon: LayoutGrid,
        action: onOpenHub,
      },
      {
        id: 'act-theme',
        group: 'Actions',
        label: 'Open Theme Token Customizer',
        hint: 'Accent, radius & Tailwind export',
        icon: Palette,
        action: onOpenThemeCustomizer,
      },
      {
        id: 'act-dark',
        group: 'Actions',
        label: darkMode ? 'Switch to light mode' : 'Switch to dark mode',
        hint: 'Appearance',
        icon: darkMode ? Sun : Moon,
        action: onToggleDarkMode,
      },
      ...(onSyncLiveFx
        ? [
            {
              id: 'act-sync-fx',
              group: 'Actions',
              label: 'Sync live FX exchange rates',
              hint: 'Pricing',
              icon: RefreshCw,
              action: () => {
                onSyncLiveFx();
                onSelectSiteTab('pricing');
              },
            },
          ]
        : []),
      ...(onOpenShortcuts
        ? [
            {
              id: 'act-shortcuts',
              group: 'Actions',
              label: 'Keyboard shortcuts cheat-sheet',
              hint: '?',
              icon: Keyboard,
              action: onOpenShortcuts,
            },
          ]
        : []),
      ...(['USD', 'EUR', 'GBP', 'AZN'] as const).map((code) => ({
        id: `cur-${code}`,
        group: 'Currency',
        label: `Set pricing currency to ${code}`,
        hint: 'Pricing',
        icon: Coins,
        action: () => {
          onSelectCurrency(code);
          onSelectSiteTab('pricing');
        },
      })),
    ];

    const projectItems: CommandItem[] = PROJECTS.map((project) => ({
      id: `proj-${project.id}`,
      group: projectRangeLabel,
      label: `${project.number}. ${project.title}`,
      hint: project.category,
      icon: Code2,
      action: () => onOpenProject(project.id),
    }));

    return [...base, ...projectItems];
  }, [
    darkMode,
    onOpenHub,
    onOpenProject,
    onOpenShortcuts,
    onOpenThemeCustomizer,
    onSelectCurrency,
    onSelectSiteTab,
    onSyncLiveFx,
    onToggleDarkMode,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const handleRun = (item: CommandItem) => {
    item.action();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center bg-slate-950/55 px-4 pt-[12vh] backdrop-blur-xs"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            onClose();
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActiveIndex((prev) =>
              filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
            );
          } else if (e.key === 'Enter' && filtered[activeIndex]) {
            e.preventDefault();
            handleRun(filtered[activeIndex]);
          }
        }}
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
          <Search className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a view, project, currency, or action..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-slate-200 px-1.5 py-0.5 font-mono text-[10px] text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            Esc
          </button>
        </div>

        <ul className="max-h-[360px] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <li className="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No commands found for &ldquo;{query}&rdquo;.
            </li>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const isActive = idx === activeIndex;
              const showGroupHeader = idx === 0 || filtered[idx - 1].group !== item.group;
              return (
                <li key={item.id}>
                  {showGroupHeader ? (
                    <p className="px-3 pb-1 pt-2.5 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                      {item.group}
                    </p>
                  ) : null}
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => handleRun(item)}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                      isActive
                        ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <Icon className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                      <span className="truncate font-medium">{item.label}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
                      <span>{item.hint}</span>
                      {isActive ? <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /> : null}
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>

        <div className="flex items-center justify-between border-t border-slate-100 px-4 py-2.5 text-[11px] text-slate-400 dark:border-slate-800 dark:text-slate-500">
          <span>Use ↑ ↓ arrows and Enter</span>
          <span className="font-mono">Cmd / Ctrl + K</span>
        </div>
      </div>
    </div>
  );
}
