import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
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
  RefreshCw,
  RotateCcw,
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

interface MixedWebsiteProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenHub: () => void;
  onOpenProject: (id: ProjectId) => void;
}

const SECTION_LINKS = [
  { id: 'site-hero', label: 'Home' },
  { id: 'site-menu', label: 'Demos' },
  { id: 'site-story', label: 'Story' },
  { id: 'site-launch', label: 'Launch Kit' },
  { id: 'site-pricing', label: 'Pricing' },
  { id: 'site-faq', label: 'FAQ' },
] as const;

const ACCENT_PRESETS = ['#2563EB', '#0D9488', '#DC2626', '#7C3AED', '#EA580C', '#0F172A'] as const;
const HEX_CHARS = '0123456789ABCDEF';

function randomHex(): string {
  let out = '#';
  for (let i = 0; i < 6; i += 1) {
    out += HEX_CHARS[Math.floor(Math.random() * HEX_CHARS.length)];
  }
  return out;
}

function luminance(hex: string): number {
  const clean = hex.replace('#', '');
  const val = Number.parseInt(clean, 16);
  const channels = [(val >> 16) & 255, (val >> 8) & 255, val & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function getContrastRatio(a: string, b: string): number {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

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
      'Seeing all fifteen interactive patterns working together inside one cohesive page makes state management, modals, and scroll choreography feel completely natural.',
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
      'The menu filters, live theme accent flipper, and market planner flow cleanly without clutter. Every button gives instant feedback and handles keyboard navigation gracefully.',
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
  darkMode,
  onToggleDarkMode,
  onOpenHub,
  onOpenProject,
}: MixedWebsiteProps) {
  // 04 Navbar & 10 Scroll
  const [scrolled, setScrolled] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('site-hero');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // 05 Sidebar drawer
  const [drawerOpen, setDrawerOpen] = useState(false);

  // 06 Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [rsvpName, setRsvpName] = useState('');
  const [rsvpEmail, setRsvpEmail] = useState('');
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);

  // 09 Video hero
  const [heroPlaying, setHeroPlaying] = useState(true);
  const [preloaderActive, setPreloaderActive] = useState(false);

  // 01 Color Flipper (live site accent)
  const [accentColor, setAccentColor] = useState<string>('#2563EB');
  const [accentCopied, setAccentCopied] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  // 15 Slider
  const [slideIndex, setSlideIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  // 03 Reviews
  const [reviewIndex, setReviewIndex] = useState(0);

  // 02 Counter (RSVP Guest Count)
  const [guestCount, setGuestCount] = useState(4);
  const [guestStep, setGuestStep] = useState(1);

  const heroRef = useRef<HTMLElement>(null);

  // Scroll listener for sticky navbar + active section + back-to-top
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 56);
      setShowTop(y > 480);

      let current: string = SECTION_LINKS[0].id;
      for (const link of SECTION_LINKS) {
        const node = document.getElementById(link.id);
        if (node && node.offsetTop - 140 <= y) {
          current = link.id;
        }
      }
      setActiveSection(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Global Escape handler for Sidebar & Modal
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDrawerOpen(false);
        setModalOpen(false);
        setMobileNavOpen(false);
        setPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Preloader replay timer
  useEffect(() => {
    if (!preloaderActive) return;
    const timer = window.setTimeout(() => setPreloaderActive(false), 1100);
    return () => window.clearTimeout(timer);
  }, [preloaderActive]);

  // Featured slider auto-play
  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % SLIDER_HIGHLIGHTS.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [autoPlay]);

  const jumpTo = (id: string) => {
    const node = document.getElementById(id);
    if (node) {
      const offset = node.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top: Math.max(0, offset), behavior: 'smooth' });
    }
    setMobileNavOpen(false);
    setDrawerOpen(false);
  };

  const handleRandomAccent = () => {
    const next = randomHex();
    setAccentColor(next);
    setAccentCopied(false);
  };

  const copyAccentHex = async () => {
    try {
      await navigator.clipboard.writeText(accentColor);
      setAccentCopied(true);
      window.setTimeout(() => setAccentCopied(false), 1600);
    } catch {
      // Ignore clipboard errors.
    }
  };

  const handleRandomReview = useCallback(() => {
    let next = Math.floor(Math.random() * GUEST_REVIEWS.length);
    if (next === reviewIndex) {
      next = (reviewIndex + 1) % GUEST_REVIEWS.length;
    }
    setReviewIndex(next);
  }, [reviewIndex]);

  const accentRatio = getContrastRatio(accentColor, '#FFFFFF');
  const currentReview = GUEST_REVIEWS[reviewIndex];
  const currentYear = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* 04 Navbar + 10 Sticky Scroll Bar */}
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-200 ${
          scrolled || mobileNavOpen
            ? 'border-b border-slate-200 bg-white/95 text-slate-900 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 dark:text-slate-100'
            : 'bg-slate-950/35 text-white backdrop-blur-xs'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-3.5 sm:px-8">
          {/* Zone 1: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => jumpTo('site-hero')}
            className="font-display text-lg font-bold tracking-tight whitespace-nowrap shrink-0"
          >
            Harbor Studio
          </button>

          {/* Zone 2: Clean single-line text nav links */}
          <nav className="hidden items-center gap-6 md:flex" aria-label="Main navigation">
            {SECTION_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => jumpTo(link.id)}
                className={`whitespace-nowrap shrink-0 text-sm font-medium transition-colors ${
                  activeSection === link.id
                    ? scrolled
                      ? 'underline decoration-2 underline-offset-8'
                      : 'text-white underline decoration-2 underline-offset-8'
                    : scrolled
                    ? 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                    : 'text-white/80 hover:text-white'
                }`}
                style={activeSection === link.id && scrolled ? { color: accentColor } : undefined}
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 primary action + compact mobile menu trigger */}
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="hidden whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold text-white transition-transform hover:opacity-95 active:scale-[0.98] sm:inline-flex sm:items-center sm:gap-1.5"
              style={{ backgroundColor: accentColor }}
            >
              <MenuIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Explore</span>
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
              {SECTION_LINKS.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => jumpTo(link.id)}
                  className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {link.label}
                </button>
              ))}
              <div className="flex gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    setDrawerOpen(true);
                  }}
                  className="flex-1 rounded-lg px-3 py-2 text-center text-xs font-semibold text-white"
                  style={{ backgroundColor: accentColor }}
                >
                  Open Drawer
                </button>
                <button
                  type="button"
                  onClick={onOpenHub}
                  className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-center text-xs font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
                >
                  15 Projects Hub
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 05 Slide-out Sidebar Drawer */}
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

            <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6">
              <div>
                <p className="mb-2 px-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  Quick actions
                </p>
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      onOpenHub();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                  >
                    <LayoutGrid className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                    <span>Open 15-Project Hub</span>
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
                      setRsvpSubmitted(false);
                      setModalOpen(true);
                    }}
                    className="flex w-full items-center justify-center rounded-lg px-3 py-2.5 text-sm font-semibold text-white"
                    style={{ backgroundColor: accentColor }}
                  >
                    Reserve a table
                  </button>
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
                        <span className="font-mono text-slate-400 tabular-nums">{project.number}</span>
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

      {/* 06 Reservation / Inquiry Modal */}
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
            className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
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
              <div className="py-6 text-center space-y-3">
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
                    Booking for <span className="font-mono font-semibold tabular-nums">{guestCount}</span>{' '}
                    guest{guestCount === 1 ? '' : 's'} (adjust anytime in the RSVP counter below).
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

      {/* SECTION 1: 09 Ambient Video Hero + 01 Color Flipper Accent Control */}
      <section
        id="site-hero"
        ref={heroRef}
        className="relative flex min-h-[82vh] items-center justify-center overflow-hidden bg-slate-950 px-5 pt-24 pb-16 text-white sm:px-8"
      >
        <img
          src={GENERATED_ASSETS.heroTech}
          alt="Harbor Studio flagship backdrop"
          referrerPolicy="no-referrer"
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
            heroPlaying ? 'animate-kenburns opacity-60' : 'animate-kenburns-paused opacity-45'
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/55 to-slate-950/35" />

        {/* Preloader overlay */}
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
            Ship 15 production-ready React patterns in one afternoon
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
            Skip rebuilding menus, modals, sliders, countdown timers, and localStorage checklists from scratch. Buy once, customize every Tailwind token, and launch unlimited projects.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => jumpTo('site-pricing')}
              className="whitespace-nowrap rounded-lg px-6 py-3 text-sm font-semibold text-white transition-transform hover:opacity-95 active:scale-[0.98]"
              style={{ backgroundColor: accentColor }}
            >
              Buy template — $49
            </button>
            <button
              type="button"
              onClick={() => jumpTo('site-menu')}
              className="whitespace-nowrap rounded-lg border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              Explore live demos
            </button>
            <button
              type="button"
              onClick={onOpenHub}
              className="whitespace-nowrap rounded-lg border border-white/20 px-5 py-3 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
            >
              Try code hub free
            </button>
          </div>
        </div>

        {/* Hero bottom interactive utility strip (09 Video controls + 01 Color Flipper) */}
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

          <div className="relative">
            <button
              type="button"
              onClick={() => setPaletteOpen((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-slate-950/65 px-3.5 py-2 text-xs font-medium text-white backdrop-blur-sm hover:bg-slate-950/85"
            >
              <span
                className="h-3.5 w-3.5 rounded-sm border border-white/40"
                style={{ backgroundColor: accentColor }}
                aria-hidden="true"
              />
              <Palette className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="font-mono tabular-nums">{accentColor.toUpperCase()}</span>
            </button>

            {paletteOpen ? (
              <div className="absolute bottom-12 right-0 w-64 rounded-xl border border-slate-200 bg-white p-4 text-left text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">Live site accent</span>
                  <button
                    type="button"
                    onClick={() => setPaletteOpen(false)}
                    aria-label="Close accent picker"
                    className="text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-6 gap-1.5">
                  {ACCENT_PRESETS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => {
                        setAccentColor(hex);
                        setAccentCopied(false);
                      }}
                      aria-label={`Set accent ${hex}`}
                      className={`h-7 rounded-md border transition-transform hover:scale-105 ${
                        accentColor.toUpperCase() === hex ? 'ring-2 ring-slate-900 dark:ring-white' : 'border-black/15'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400">
                    vs White: <strong className="font-mono tabular-nums">{accentRatio.toFixed(1)}:1</strong>
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={copyAccentHex}
                      aria-label="Copy hex color"
                      className="inline-flex h-7 w-7 items-center justify-center rounded border border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                    >
                      {accentCopied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={handleRandomAccent}
                      className="inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-semibold text-white"
                      style={{ backgroundColor: accentColor }}
                    >
                      <RefreshCw className="h-3 w-3" />
                      <span>Flip</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* Deliverable proof strip */}
      <div className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-slate-200 sm:grid-cols-4 sm:divide-y-0 dark:divide-slate-800">
          {[
            { value: '15', label: 'Interactive components' },
            { value: '100%', label: 'Typed in TypeScript' },
            { value: '2', label: 'Full themes (light & dark)' },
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

      {/* SECTION 2: 15 Featured Slider + 08 Full Filterable Menu */}
      <section id="site-menu" className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-xl space-y-2">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Featured showcase <span aria-hidden="true">·</span> Seasonal kitchen
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-100">
              Highlights & full menu
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setAutoPlay((prev) => !prev)}
            className="inline-flex items-center gap-1.5 self-start whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 sm:self-end dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {autoPlay ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{autoPlay ? 'Pause slider' : 'Auto-play slider'}</span>
          </button>
        </div>

        {/* 15 Horizontal Slider */}
        <div className="relative mb-14 overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 dark:border-slate-800">
          <div
            className="flex h-[320px] transition-transform duration-300 ease-out sm:h-[400px]"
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
                  <h3 className="mt-1 font-display text-2xl font-bold sm:text-4xl">
                    {slide.title}
                  </h3>
                  <p className="mt-2 max-w-xl text-sm text-slate-200 sm:text-base">
                    {slide.caption}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              setSlideIndex((prev) => (prev - 1 + SLIDER_HIGHLIGHTS.length) % SLIDER_HIGHLIGHTS.length)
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

        {/* 08 Menu Component */}
        <Menu />
      </section>

      {/* SECTION 3: 11 Story Tabs + 12 Event Countdown */}
      <section
        id="site-story"
        className="border-y border-slate-200 bg-white py-20 dark:border-slate-800 dark:bg-slate-900/50"
      >
        <div className="mx-auto max-w-7xl space-y-20 px-5 sm:px-8">
          <div className="space-y-8">
            <div className="max-w-xl space-y-2">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                About the studio <span aria-hidden="true">·</span> Tabbed overview
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-100">
                Our story & craft
              </h2>
            </div>
            <TabsDemo />
          </div>

          <div className="space-y-8 border-t border-slate-200 pt-16 dark:border-slate-800">
            <div className="max-w-xl space-y-2">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Upcoming release <span aria-hidden="true">·</span> Live timer
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-100">
                Seasonal giveaway countdown
              </h2>
            </div>
            <CountdownTimer />
          </div>
        </div>
      </section>

      {/* SECTION 4: 03 Reviews Carousel + 02 RSVP Guest Counter */}
      <section id="site-reviews" className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="mb-10 max-w-xl space-y-2">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Community voices <span aria-hidden="true">·</span> Table planning
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-100">
            Reviews & party size
          </h2>
        </div>

        <div className="grid items-stretch gap-8 lg:grid-cols-12">
          {/* 03 Reviews */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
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
                <p className="text-sm text-slate-500 dark:text-slate-400">{currentReview.role}</p>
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
                    setReviewIndex((prev) => (prev - 1 + GUEST_REVIEWS.length) % GUEST_REVIEWS.length)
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

          {/* 02 Counter (Party / RSVP Guests) */}
          <div className="flex flex-col items-center justify-between rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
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

      {/* SECTION 5: 14 Grocery Bud Market List + 13 Copy Generator */}
      <section
        id="site-planner"
        className="border-y border-slate-200 bg-white py-20 dark:border-slate-800 dark:bg-slate-900/50"
      >
        <div className="mx-auto max-w-7xl space-y-14 px-5 sm:px-8">
          <div className="max-w-xl space-y-2">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Interactive workspace <span aria-hidden="true">·</span> Saved locally
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-100">
              Market list & copy notes
            </h2>
          </div>

          <div className="grid items-start gap-8 xl:grid-cols-2">
            <GroceryBud />
            <LoremIpsum />
          </div>
        </div>
      </section>

      {/* LAUNCH KIT: Walkthrough Tour, Screenshots, 5-Role Brief & README */}
      <LaunchKitSection
        accentColor={accentColor}
        onOpenHub={onOpenHub}
        onOpenProject={onOpenProject}
      />

      {/* PRICING & LICENSES */}
      <PricingSection accentColor={accentColor} onSelectFree={onOpenHub} />

      {/* SECTION 6: 07 FAQ Accordion + 06 Reservation Callout */}
      <section id="site-faq" className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="mb-10 text-center space-y-2">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Help center <span aria-hidden="true">·</span> Expandable answers
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-100">
            Frequently asked questions
          </h2>
        </div>

        <Questions />

        <div className="mx-auto mt-14 max-w-2xl rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
            Want to inspect each project individually?
          </h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Jump into the learning hub to browse visual cards, check off completed projects, and compare every Vanilla JS vs. React snippet side-by-side.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onOpenHub}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-6 py-2.5 text-sm font-semibold text-white"
              style={{ backgroundColor: accentColor }}
            >
              <Bookmark className="h-4 w-4" aria-hidden="true" />
              <span>Open 15-project hub</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRsvpSubmitted(false);
                setModalOpen(true);
              }}
              className="whitespace-nowrap rounded-lg border border-slate-200 px-6 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Open reservation modal
            </button>
          </div>
        </div>
      </section>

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
          <button
            type="button"
            onClick={onOpenHub}
            className="text-xs font-medium text-slate-300 hover:text-white"
          >
            View Learning Hub
          </button>
        </div>
      </footer>

      {/* 10 Back-to-top floating button */}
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
