import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  Check,
  ChevronLeft,
  ChevronRight,
  Keyboard,
  LayoutGrid,
  Loader2,
  Menu as MenuIcon,
  Minus,
  Moon,
  Palette,
  Pause,
  Play,
  Plus,
  Quote,
  RotateCcw,
  Search,
  Shuffle,
  Star,
  Sun,
  X,
} from 'lucide-react';
import { GENERATED_ASSETS, PROJECTS, type ProjectId } from '../data/projects';
import { Menu } from '../projects/Menu';
import { TabsDemo } from '../projects/TabsDemo';
import { CountdownTimer } from '../projects/CountdownTimer';
import { GroceryBud } from '../projects/GroceryBud';
import { LoremIpsum } from '../projects/LoremIpsum';
import { Questions } from '../projects/Questions';
import { MediaFrame } from './MediaFrame';
import { PricingSection } from './PricingSection';
import { LaunchKitSection } from './LaunchKitSection';
import { HomeLeadCapture, HomeMiniDemos } from './HomeInteractiveBlocks';
import { LiveApiShowcase } from './LiveApiShowcase';
import { PWAInstallButton } from './PWAInstallUI';
import type { CurrencyCode, SiteSectionTab } from './CommandPalette';
import type { RadiusScale } from './ThemeCustomizer';

interface MixedWebsiteProps {
  activeTab: SiteSectionTab;
  onSelectTab: (tab: SiteSectionTab) => void;
  accentColor: string;
  radiusScale: RadiusScale;
  currency: CurrencyCode;
  onChangeCurrency: (currency: CurrencyCode) => void;
  liveRates?: Record<CurrencyCode, number> | null;
  liveRatesUpdatedAt?: string | null;
  onSyncLiveRates?: (rates: Record<CurrencyCode, number>, updatedAtLabel: string) => void;
  onResetLiveRates?: () => void;
  autoSyncFx?: boolean;
  onToggleAutoSyncFx?: () => void;
  onRequestSyncLiveFx?: () => Promise<void> | void;
  fxSyncing?: boolean;
  fxSyncError?: string | null;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenCommand: () => void;
  onOpenTheme: () => void;
  onOpenShortcuts?: () => void;
  onOpenHub: () => void;
  onOpenProject: (id: ProjectId) => void;
}

const NAV_TABS: Array<{ id: SiteSectionTab; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'demos', label: 'Demos' },
  { id: 'launch', label: 'Launch Kit' },
  { id: 'pricing', label: 'Pricing' },
];

const RADIUS_CLASS_MAP: Record<RadiusScale, string> = {
  sharp: 'rounded-md',
  balanced: 'rounded-2xl',
  soft: 'rounded-3xl',
};

const SLIDER_HIGHLIGHTS = [
  {
    id: 1,
    kicker: 'House Signature',
    title: 'Buttermilk Pancakes',
    caption: 'Whipped cultured butter, wild blueberries, and warm Vermont amber maple syrup.',
    image: GENERATED_ASSETS.pancakes,
  },
  {
    id: 2,
    kicker: 'Griddle Favorite',
    title: 'Diner Double Burger',
    caption: 'Seared double patties, melted aged cheddar, crisp greens, and herb shoestring fries.',
    image: GENERATED_ASSETS.burger,
  },
  {
    id: 3,
    kicker: 'Hand-Spun',
    title: 'Strawberry Milkshake',
    caption: 'Sweet cream ice cream folded with peak-season strawberries in a frosted fluted glass.',
    image: GENERATED_ASSETS.milkshake,
  },
  {
    id: 4,
    kicker: 'Giveaway Spotlight',
    title: 'Hardware & Studio Collection',
    caption: 'Enter our seasonal giveaway before the live countdown timer reaches zero.',
    image: GENERATED_ASSETS.heroTech,
  },
] as const;

const GUEST_REVIEWS = [
  {
    id: 1,
    name: 'Anna Johnson',
    role: 'Frontend Developer · Northwind Studio',
    rating: 5,
    image: GENERATED_ASSETS.annaPortrait,
    initials: 'AJ',
    bg: 'bg-slate-800',
    quote:
      'Seeing all sixteen interactive patterns working together inside one cohesive page makes state management, modals, and scroll choreography feel completely natural.',
  },
  {
    id: 2,
    name: 'Marcus Jones',
    role: 'Product Designer · Harbor Systems',
    rating: 5,
    image: GENERATED_ASSETS.marcusPortrait,
    initials: 'MJ',
    bg: 'bg-blue-700',
    quote:
      'The menu filters, live theme customizer, and market planner flow cleanly without clutter. Every button gives instant feedback and handles keyboard navigation gracefully.',
  },
  {
    id: 3,
    name: 'Susan Smith',
    role: 'Web Engineer · Cinder Labs',
    rating: 5,
    initials: 'SS',
    bg: 'bg-emerald-700',
    quote:
      'Having the Grocery Bud shopping list saved right in localStorage beside the copy generator makes this feel like a real everyday workspace instead of isolated toy demos.',
  },
  {
    id: 4,
    name: 'Bill Anderson',
    role: 'Engineering Lead · Redwood Digital',
    rating: 4,
    initials: 'BA',
    bg: 'bg-indigo-700',
    quote:
      'From smooth sticky scroll transitions to accessible FAQ accordions and the reservation dialog, every section demonstrates production-ready React and TypeScript habits.',
  },
] as const;

export function MixedWebsite({
  activeTab,
  onSelectTab,
  accentColor,
  radiusScale,
  currency,
  onChangeCurrency,
  liveRates = null,
  liveRatesUpdatedAt = null,
  onSyncLiveRates,
  onResetLiveRates,
  autoSyncFx = false,
  onToggleAutoSyncFx,
  onRequestSyncLiveFx,
  fxSyncing = false,
  fxSyncError = null,
  darkMode,
  onToggleDarkMode,
  onOpenCommand,
  onOpenTheme,
  onOpenShortcuts,
  onOpenHub,
  onOpenProject,
}: MixedWebsiteProps) {
  const [scrolled, setScrolled] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Overlays local to storefront
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  // Hero media state
  const [heroPlaying, setHeroPlaying] = useState(true);
  const [preloaderActive, setPreloaderActive] = useState(false);

  // Slider state
  const [slideIndex, setSlideIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  // Reviews & RSVP Counter state
  const [reviewIndex, setReviewIndex] = useState(0);
  const [guestCount, setGuestCount] = useState(4);
  const [guestStep, setGuestStep] = useState(1);

  // Reservation modal state
  const [rsvpName, setRsvpName] = useState('');
  const [rsvpEmail, setRsvpEmail] = useState('');
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);

  const cardRadius = RADIUS_CLASS_MAP[radiusScale];

  // Close local storefront overlays on Escape
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDrawerOpen(false);
        setModalOpen(false);
        setMobileNavOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Scroll listener for sticky navbar contrast & back-to-top
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      setShowTop(window.scrollY > 420);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!preloaderActive) return;
    const timer = window.setTimeout(() => setPreloaderActive(false), 1100);
    return () => window.clearTimeout(timer);
  }, [preloaderActive]);

  useEffect(() => {
    if (!autoPlay || activeTab !== 'home') return;
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % SLIDER_HIGHLIGHTS.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [activeTab, autoPlay]);

  const selectTab = (tab: SiteSectionTab) => {
    setMobileNavOpen(false);
    setDrawerOpen(false);
    onSelectTab(tab);
  };

  const handleRandomReview = useCallback(() => {
    let next = Math.floor(Math.random() * GUEST_REVIEWS.length);
    if (next === reviewIndex) {
      next = (reviewIndex + 1) % GUEST_REVIEWS.length;
    }
    setReviewIndex(next);
  }, [reviewIndex]);

  const currentReview = GUEST_REVIEWS[reviewIndex];
  const currentYear = new Date().getFullYear();
  const solidHeader = activeTab !== 'home' || scrolled || mobileNavOpen;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Top Bar Contract (sticky) */}
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-200 ${
          solidHeader
            ? 'border-b border-slate-200 bg-white/95 text-slate-900 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 dark:text-slate-100'
            : 'bg-slate-950/35 text-white backdrop-blur-xs'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-3.5 sm:px-8">
          {/* Zone 1: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => selectTab('home')}
            className="font-display text-lg font-bold tracking-tight whitespace-nowrap shrink-0"
          >
            Harbor Studio
          </button>

          {/* Zone 2: 4 clean single-line navigation tabs */}
          <nav className="hidden items-center gap-7 md:flex" aria-label="Site views">
            {NAV_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => selectTab(tab.id)}
                  className={`whitespace-nowrap shrink-0 text-sm font-medium transition-colors ${
                    isActive
                      ? solidHeader
                        ? 'underline decoration-2 underline-offset-8'
                        : 'text-white underline decoration-2 underline-offset-8'
                      : solidHeader
                      ? 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                      : 'text-white/80 hover:text-white'
                  }`}
                  style={isActive && solidHeader ? { color: accentColor } : undefined}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Command trigger + Primary action */}
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenCommand}
              aria-label="Open command palette (Cmd or Ctrl K)"
              className={`hidden h-9 items-center gap-2 whitespace-nowrap rounded-lg border px-3 text-xs font-medium transition-colors sm:inline-flex ${
                solidHeader
                  ? 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  : 'border-white/25 bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="font-mono text-[11px] opacity-80">⌘K</span>
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="hidden h-9 whitespace-nowrap rounded-lg px-4 text-xs font-semibold text-white transition-transform hover:opacity-95 active:scale-[0.98] sm:inline-flex sm:items-center sm:gap-1.5"
              style={{ backgroundColor: accentColor }}
            >
              <span>Directory</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-expanded={mobileNavOpen}
              aria-label="Toggle navigation menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-current/20 md:hidden"
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Collapsible mobile nav */}
        <div
          className={`grid transition-[grid-template-rows,opacity] duration-200 md:hidden ${
            mobileNavOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="overflow-hidden border-t border-slate-200/70 bg-white text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
            <div className="space-y-1 px-4 py-3">
              {NAV_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => selectTab(tab.id)}
                  className={`block w-full rounded-lg px-3 py-2 text-left text-sm font-medium ${
                    activeTab === tab.id
                      ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100'
                      : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
              <div className="flex gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    onOpenTheme();
                  }}
                  className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-center text-xs font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
                >
                  Theme
                </button>
                <button
                  type="button"
                  onClick={onOpenHub}
                  className="flex-1 rounded-lg px-3 py-2 text-center text-xs font-semibold text-white"
                  style={{ backgroundColor: accentColor }}
                >
                  {PROJECTS.length}-Project Hub
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Slide-out Site Directory Drawer */}
      {drawerOpen ? (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Site directory drawer"
        >
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-80 max-w-[88vw] flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
              <span className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                Site Directory
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close drawer"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto px-4 py-5">
              <div className="space-y-1.5">
                <p className="mb-2 px-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  Workspace tools
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenHub();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                >
                  <LayoutGrid className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                  <span>Open {PROJECTS.length}-Project Hub</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenTheme();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Palette className="h-4 w-4" />
                  <span>Theme Token Customizer</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleDarkMode}
                  className="flex w-full items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  <span>{darkMode ? 'Switch to light mode' : 'Switch to dark mode'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenCommand();
                  }}
                  className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <span className="flex items-center gap-2.5">
                    <Search className="h-4 w-4" />
                    <span>Command palette</span>
                  </span>
                  <span className="font-mono text-xs text-slate-400">⌘K</span>
                </button>
                {onOpenShortcuts ? (
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      onOpenShortcuts();
                    }}
                    className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <span className="flex items-center gap-2.5">
                      <Keyboard className="h-4 w-4" />
                      <span>Keyboard shortcuts</span>
                    </span>
                    <span className="font-mono text-xs text-slate-400">?</span>
                  </button>
                ) : null}
                <div className="pt-1">
                  <PWAInstallButton accentColor={accentColor} />
                </div>
              </div>

              <div>
                <p className="mb-2 px-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  Jump to individual project code
                </p>
                <ul className="space-y-0.5">
                  {PROJECTS.map((project) => (
                    <li key={project.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setDrawerOpen(false);
                          onOpenProject(project.id);
                        }}
                        className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-xs text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                      >
                        <span className="font-mono text-slate-400 tabular-nums">
                          {project.number}
                        </span>
                        <span className="truncate font-medium">{project.title}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>
        </div>
      ) : null}

      {/* Reservation Modal */}
      {modalOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setModalOpen(false)}
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="site-modal-title"
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-md border border-slate-200 bg-white p-7 shadow-2xl dark:border-slate-700 dark:bg-slate-900 ${cardRadius}`}
          >
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Close reservation modal"
              className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <X className="h-5 w-5" />
            </button>

            {rsvpSubmitted ? (
              <div className="space-y-3 py-6 text-center">
                <div
                  className="mx-auto flex h-12 w-12 items-center justify-center rounded-full text-white"
                  style={{ backgroundColor: accentColor }}
                >
                  <Check className="h-6 w-6" />
                </div>
                <h3
                  id="site-modal-title"
                  className="text-xl font-semibold text-slate-900 dark:text-slate-100"
                >
                  Request received
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  We saved a spot for <strong className="font-mono">{guestCount}</strong> guest
                  {guestCount === 1 ? '' : 's'} under {rsvpName.trim() || 'your name'}.
                </p>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="mt-2 rounded-lg px-5 py-2 text-sm font-semibold text-white"
                  style={{ backgroundColor: accentColor }}
                >
                  Done
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setRsvpSubmitted(true);
                }}
                className="space-y-4"
              >
                <div>
                  <h3
                    id="site-modal-title"
                    className="pr-8 text-xl font-semibold text-slate-900 dark:text-slate-100"
                  >
                    Reserve a table
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    Booking for{' '}
                    <span className="font-mono font-semibold tabular-nums">{guestCount}</span> guest
                    {guestCount === 1 ? '' : 's'}.
                  </p>
                </div>

                <label className="block space-y-1">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Name</span>
                  <input
                    type="text"
                    required
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Email</span>
                  <input
                    type="email"
                    required
                    value={rsvpEmail}
                    onChange={(e) => setRsvpEmail(e.target.value)}
                    placeholder="alex@example.com"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </label>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg px-5 py-2 text-sm font-semibold text-white"
                    style={{ backgroundColor: accentColor }}
                  >
                    Confirm reservation
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      ) : null}

      {/* === TAB 1: FOCUSED HOME === */}
      {activeTab === 'home' ? (
        <main>
          <section className="relative flex min-h-[78vh] items-center justify-center overflow-hidden bg-slate-950 px-5 pt-24 pb-16 text-white sm:px-8">
            <img
              src={GENERATED_ASSETS.heroTech}
              alt="Harbor Studio flagship backdrop"
              referrerPolicy="no-referrer"
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
                heroPlaying ? 'animate-kenburns opacity-60' : 'animate-kenburns-paused opacity-45'
              }`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/55 to-slate-950/35" />

            <div
              aria-hidden={!preloaderActive}
              className={`absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-slate-950 text-white transition-opacity duration-300 ${
                preloaderActive ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
              }`}
            >
              <Loader2 className="h-8 w-8 animate-spin" style={{ color: accentColor }} />
              <p className="text-sm font-medium text-slate-200">Loading Harbor Studio...</p>
            </div>

            <div className="relative z-10 mx-auto max-w-4xl text-center">
              <p className="text-xs font-medium tracking-wide text-slate-300 sm:text-sm">
                Harbor Studio UI Kit <span aria-hidden="true">·</span> By Ismayil Tahmazov
              </p>
              <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-balance sm:text-6xl">
                Ship {PROJECTS.length} production-ready React patterns in one afternoon
              </h1>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
                Clean React 19 + TypeScript components, live Tailwind v4 theme export, side-by-side Vanilla JS diffs, and a ready-to-launch seller kit.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => selectTab('pricing')}
                  className="whitespace-nowrap rounded-lg px-6 py-3 text-sm font-semibold text-white transition-transform hover:opacity-95 active:scale-[0.98]"
                  style={{ backgroundColor: accentColor }}
                >
                  View pricing & licenses
                </button>
                <button
                  type="button"
                  onClick={() => selectTab('demos')}
                  className="whitespace-nowrap rounded-lg border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                >
                  Explore live demos
                </button>
                <button
                  type="button"
                  onClick={onOpenHub}
                  className="whitespace-nowrap rounded-lg border border-white/20 px-5 py-3 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
                >
                  Open {PROJECTS.length}-project hub
                </button>
              </div>
            </div>

            {/* Bottom compact utility controls */}
            <div className="absolute bottom-6 left-5 right-5 z-20 mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 sm:left-8 sm:right-8">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHeroPlaying((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-slate-950/65 px-3.5 py-2 text-xs font-medium text-white backdrop-blur-sm hover:bg-slate-950/85"
                >
                  {heroPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{heroPlaying ? 'Pause motion' : 'Play motion'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreloaderActive(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-slate-950/65 px-3 py-2 text-xs font-medium text-slate-200 backdrop-blur-sm hover:bg-slate-950/85 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Replay loader</span>
                </button>
              </div>

              <button
                type="button"
                onClick={onOpenTheme}
                className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-slate-950/65 px-3.5 py-2 text-xs font-medium text-white backdrop-blur-sm hover:bg-slate-950/85"
              >
                <span
                  className="h-3.5 w-3.5 rounded-sm border border-white/40"
                  style={{ backgroundColor: accentColor }}
                  aria-hidden="true"
                />
                <Palette className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Customize theme</span>
              </button>
            </div>
          </section>

          {/* 4-column proof strip */}
          <div className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-slate-200 sm:grid-cols-4 sm:divide-y-0 dark:divide-slate-800">
              {[
                { value: String(PROJECTS.length), label: 'Interactive components' },
                { value: '100%', label: 'Typed in TypeScript' },
                { value: '4', label: 'Pricing currencies' },
                { value: '$49', label: 'One-time Pro license' },
              ].map((stat) => (
                <div key={stat.label} className="px-6 py-6 text-center">
                  <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums sm:text-3xl dark:text-slate-100">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 3-card focused view router */}
          <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
            <div className="grid gap-6 md:grid-cols-3">
              {[
                {
                  tab: 'demos' as const,
                  kicker: 'Try everything live',
                  title: 'Interactive Demos & Live APIs',
                  desc: '12-item Menu, Story Tabs, Countdown Timer, Reviews, Grocery Bud, plus live Weather & Currency FX API fetching.',
                  action: 'Open Demos',
                },
                {
                  tab: 'launch' as const,
                  kicker: 'Built to sell',
                  title: 'Launch Kit & Docs',
                  desc: 'Playable 5-chapter walkthrough tour, screenshot lightbox, 5-role brief with revenue modeler, and downloadable README/LICENSE/CHANGELOG.',
                  action: 'Open Launch Kit',
                },
                {
                  tab: 'pricing' as const,
                  kicker: 'Multi-currency checkout',
                  title: 'Pricing & Licenses',
                  desc: 'Transparent Starter ($0), Pro ($49), and Agency ($149) tiers in USD, EUR, GBP, and AZN with HARBOR20 promo code and saved order history.',
                  action: 'View Pricing',
                },
              ].map((card) => (
                <article
                  key={card.tab}
                  className={`flex flex-col justify-between border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 ${cardRadius}`}
                >
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {card.kicker}
                    </p>
                    <h2 className="mt-2 font-display text-xl font-bold text-slate-900 dark:text-slate-100">
                      {card.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {card.desc}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => selectTab(card.tab)}
                    className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold transition-colors hover:opacity-80"
                    style={{ color: accentColor }}
                  >
                    <span>{card.action}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </article>
              ))}
            </div>
          </section>

          {/* Featured Carousel */}
          <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Visual highlights
              </h2>
              <button
                type="button"
                onClick={() => setAutoPlay((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {autoPlay ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{autoPlay ? 'Pause' : 'Play'}</span>
              </button>
            </div>

            <div className={`relative overflow-hidden border border-slate-200 bg-slate-950 dark:border-slate-800 ${cardRadius}`}>
              <div
                className="flex h-[320px] transition-transform duration-300 ease-out sm:h-[380px]"
                style={{ transform: `translateX(-${slideIndex * 100}%)` }}
              >
                {SLIDER_HIGHLIGHTS.map((slide) => (
                  <div key={slide.id} className="relative h-full w-full shrink-0">
                    <img
                      src={slide.image}
                      alt={slide.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />
                    <div className="absolute bottom-8 left-8 right-8 text-white">
                      <p className="text-xs font-medium text-slate-300">{slide.kicker}</p>
                      <h3 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
                        {slide.title}
                      </h3>
                      <p className="mt-2 max-w-xl text-sm text-slate-200">{slide.caption}</p>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() =>
                  setSlideIndex(
                    (prev) => (prev - 1 + SLIDER_HIGHLIGHTS.length) % SLIDER_HIGHLIGHTS.length
                  )
                }
                aria-label="Previous slide"
                className="absolute left-4 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-md hover:bg-white"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={() => setSlideIndex((prev) => (prev + 1) % SLIDER_HIGHLIGHTS.length)}
                aria-label="Next slide"
                className="absolute right-4 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-md hover:bg-white"
              >
                <ChevronRight className="h-5 w-5" />
              </button>

              <div className="absolute bottom-4 right-8 flex items-center gap-2">
                {SLIDER_HIGHLIGHTS.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    aria-label={`Slide ${slide.id}`}
                    onClick={() => setSlideIndex(idx)}
                    className={`h-2 rounded-full transition-all ${
                      idx === slideIndex ? 'w-6 bg-white' : 'w-2 bg-white/45 hover:bg-white/75'
                    }`}
                  />
                ))}
              </div>
            </div>
          </section>

          {/* Live Interactive Mini-Demos */}
          <HomeMiniDemos
            accentColor={accentColor}
            radiusScale={radiusScale}
            onOpenProject={onOpenProject}
            onOpenHub={onOpenHub}
          />

          {/* Newsletter & Free Sample Pack Lead Capture */}
          <HomeLeadCapture
            accentColor={accentColor}
            radiusScale={radiusScale}
            onOpenHub={onOpenHub}
          />

          {/* FAQ */}
          <section className="border-t border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="mx-auto max-w-7xl px-5 sm:px-8">
              <div className="mb-10 space-y-2 text-center">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Help center
                </p>
                <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                  Frequently asked questions
                </h2>
              </div>
              <Questions />
            </div>
          </section>
        </main>
      ) : null}

      {/* === TAB 2: INTERACTIVE DEMOS === */}
      {activeTab === 'demos' ? (
        <main className="hub-themed-preview mx-auto max-w-7xl space-y-20 px-5 pb-20 pt-28 sm:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-8 md:flex-row md:items-end dark:border-slate-800">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                All interactive modules <span aria-hidden="true">·</span> Live sandbox
              </p>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-100">
                Combined component demos
              </h1>
              <p className="text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
                Interact with the upgraded Menu, Tabs, Countdown Timer, Reviews, Party Counter, Grocery Bud, and Copy Generator in one focused workspace.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenHub}
              className="inline-flex shrink-0 items-center gap-2 self-start whitespace-nowrap rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 md:self-end dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              <span>Inspect code diffs</span>
            </button>
          </div>

          <section className="space-y-6">
            <div className="space-y-1">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Live REST API fetching (Currency FX & Weather)
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Real-time browser fetch calls with AbortController cancellation, loading states, and retry handling alongside the static dataset demos below.
              </p>
            </div>
            <LiveApiShowcase
              accentColor={accentColor}
              radiusScale={radiusScale}
              activeCurrency={currency}
              onSyncPricingRates={onSyncLiveRates}
              pricingUsingLiveRates={Boolean(liveRates)}
            />
          </section>

          <section className="space-y-6 border-t border-slate-200 pt-14 dark:border-slate-800">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Filterable menu (12 dishes · static dataset)
            </h2>
            <Menu />
          </section>

          <section className="space-y-6 border-t border-slate-200 pt-14 dark:border-slate-800">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Story tabs & custom countdown
            </h2>
            <TabsDemo />
            <div className="pt-6">
              <CountdownTimer />
            </div>
          </section>

          <section className="space-y-6 border-t border-slate-200 pt-14 dark:border-slate-800">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Reviews & reservation counter
            </h2>
            <div className="grid items-stretch gap-8 lg:grid-cols-12">
              <div
                className={`flex flex-col justify-between border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900 lg:col-span-7 ${cardRadius}`}
              >
                <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
                  <div className="relative shrink-0">
                    {'image' in currentReview && currentReview.image ? (
                      <MediaFrame
                        src={currentReview.image}
                        alt={currentReview.name}
                        className="h-20 w-20 rounded-full border-2 border-slate-200 dark:border-slate-700"
                        fallbackLabel={currentReview.initials}
                      />
                    ) : (
                      <div
                        className={`flex h-20 w-20 items-center justify-center rounded-full text-xl font-semibold text-white ${currentReview.bg}`}
                      >
                        {currentReview.initials}
                      </div>
                    )}
                    <span
                      className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full text-white"
                      style={{ backgroundColor: accentColor }}
                    >
                      <Quote className="h-3.5 w-3.5 fill-current" />
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                      {currentReview.name}
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {currentReview.role}
                    </p>
                    <div className="mt-1.5 flex items-center gap-0.5">
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${
                            i < currentReview.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-200 dark:text-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <blockquote className="my-6 text-base leading-relaxed text-slate-700 dark:text-slate-300">
                  {currentReview.quote}
                </blockquote>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setReviewIndex(
                          (prev) => (prev - 1 + GUEST_REVIEWS.length) % GUEST_REVIEWS.length
                        )
                      }
                      aria-label="Previous review"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <span className="min-w-[42px] text-center font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                      {reviewIndex + 1} / {GUEST_REVIEWS.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setReviewIndex((prev) => (prev + 1) % GUEST_REVIEWS.length)}
                      aria-label="Next review"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleRandomReview}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
                  >
                    <Shuffle className="h-3.5 w-3.5" />
                    <span>Surprise me</span>
                  </button>
                </div>
              </div>

              <div
                className={`flex flex-col items-center justify-between border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900 lg:col-span-5 ${cardRadius}`}
              >
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Table reservation counter
                  </p>
                  <h3 className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-100">
                    How many guests?
                  </h3>
                </div>

                <div className="my-6 font-mono text-7xl font-semibold tracking-tight tabular-nums text-slate-900 dark:text-slate-100">
                  {guestCount}
                </div>

                <div className="w-full space-y-4">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setGuestCount((prev) => Math.max(0, prev - guestStep))}
                      aria-label="Decrease guests"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setGuestCount(0)}
                      className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 px-4 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Reset</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setGuestCount((prev) => Math.min(99, prev + guestStep))}
                      aria-label="Increase guests"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-white"
                      style={{ backgroundColor: accentColor }}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>Step:</span>
                    {[1, 2, 5].map((step) => (
                      <button
                        key={step}
                        type="button"
                        onClick={() => setGuestStep(step)}
                        className={`rounded px-2 py-0.5 font-mono tabular-nums ${
                          guestStep === step
                            ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                            : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        ±{step}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setRsvpSubmitted(false);
                      setModalOpen(true);
                    }}
                    className="w-full rounded-lg py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-95"
                    style={{ backgroundColor: accentColor }}
                  >
                    Book table for {guestCount}
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section className="space-y-6 border-t border-slate-200 pt-14 dark:border-slate-800">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Market list & copy notes
            </h2>
            <div className="grid items-start gap-8 xl:grid-cols-2">
              <GroceryBud />
              <LoremIpsum />
            </div>
          </section>
        </main>
      ) : null}

      {/* === TAB 3: LAUNCH KIT === */}
      {activeTab === 'launch' ? (
        <main className="pt-16">
          <LaunchKitSection
            accentColor={accentColor}
            radiusScale={radiusScale}
            onOpenHub={onOpenHub}
            onOpenProject={onOpenProject}
          />
        </main>
      ) : null}

      {/* === TAB 4: PRICING === */}
      {activeTab === 'pricing' ? (
        <main className="pt-16">
          <PricingSection
            accentColor={accentColor}
            currency={currency}
            onChangeCurrency={onChangeCurrency}
            onSelectFree={onOpenHub}
            liveRates={liveRates}
            liveRatesUpdatedAt={liveRatesUpdatedAt}
            onResetLiveRates={onResetLiveRates}
            autoSyncFx={autoSyncFx}
            onToggleAutoSyncFx={onToggleAutoSyncFx}
            onRequestSyncLiveFx={onRequestSyncLiveFx}
            fxSyncing={fxSyncing}
            fxSyncError={fxSyncError}
          />
        </main>
      ) : null}

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-900 px-5 py-10 text-slate-300 sm:px-8 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-sm sm:flex-row">
          <span className="font-display font-semibold text-white">Harbor Studio</span>
          <p className="text-center text-xs text-slate-400">
            Copyright {currentYear} Ismayil Tahmazov ·{' '}
            <a
              href="https://github.com/IsmayilOfficial"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-200 underline decoration-slate-500 underline-offset-4 hover:text-white"
            >
              github.com/IsmayilOfficial
            </a>
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
            <PWAInstallButton accentColor={accentColor} compact />
            {onOpenShortcuts ? (
              <button
                type="button"
                onClick={onOpenShortcuts}
                className="font-medium text-slate-300 hover:text-white"
              >
                Shortcuts (?)
              </button>
            ) : null}
            <button
              type="button"
              onClick={onOpenTheme}
              className="font-medium text-slate-300 hover:text-white"
            >
              Theme tokens
            </button>
            <button
              type="button"
              onClick={onOpenHub}
              className="font-medium text-slate-300 hover:text-white"
            >
              Learning Hub
            </button>
          </div>
        </div>
      </footer>

      {/* Back to top */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Scroll back to top"
        className={`fixed bottom-6 right-6 z-30 inline-flex h-11 w-11 items-center justify-center rounded-full text-white shadow-lg transition-all duration-200 hover:opacity-95 ${
          showTop ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
        }`}
        style={{ backgroundColor: accentColor }}
      >
        <ArrowUp className="h-5 w-5" />
      </button>
    </div>
  );
}
