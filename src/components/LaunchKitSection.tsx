import { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  FolderArchive,
  Loader2,
  Maximize2,
  Palette,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { GENERATED_ASSETS, type ProjectId } from '../data/projects';
import { SELLER_DOCS, type SellerDoc } from '../data/sellerDocs';
import {
  buildFullUiKitEntries,
  downloadFullUiKitZip,
  downloadSellerLaunchKitZip,
  type ZipExportResult,
} from '../utils/kitExports';
import type { RadiusScale } from './ThemeCustomizer';

interface LaunchKitSectionProps {
  accentColor: string;
  radiusScale: RadiusScale;
  onOpenHub: () => void;
  onOpenProject: (id: ProjectId) => void;
}

const CREATOR_GITHUB = 'https://github.com/IsmayilOfficial';
const CREATOR_NAME = 'Ismayil Tahmazov';

interface TourChapter {
  id: string;
  timestamp: string;
  title: string;
  summary: string;
  highlights: string[];
  image: string;
  targetProject: ProjectId | 'hub';
  durationSec: number;
}

const TOUR_CHAPTERS: readonly TourChapter[] = [
  {
    id: 'tour-hero',
    timestamp: '00:00',
    title: 'Unified Storefront & Live Accent Engine',
    summary:
      'Open the flagship Harbor Studio landing experience with smooth GPU-composited motion, sticky scroll navigation, and instant WCAG-checked brand color flipping.',
    highlights: ['Live accent color switcher', 'WCAG contrast ratio readout', 'Ambient motion play/pause'],
    image: GENERATED_ASSETS.heroTech,
    targetProject: 'color-flipper',
    durationSec: 6,
  },
  {
    id: 'tour-menu',
    timestamp: '00:18',
    title: 'Featured Slider & 12-Item Kitchen Menu',
    summary:
      'Browse a responsive horizontal carousel paired with a multi-filter menu supporting category counts, dietary preferences, live keyword search, and price sorting.',
    highlights: ['Dynamic category counters', 'Vegetarian & Gluten-Free filters', 'Tabular pricing alignment'],
    image: GENERATED_ASSETS.burger,
    targetProject: 'menu',
    durationSec: 6,
  },
  {
    id: 'tour-grocery',
    timestamp: '00:36',
    title: 'Persistent Market Planner & Copy Tools',
    summary:
      'Demonstrate real CRUD state backed by localStorage: add items with quantities and aisle categories, check off purchases, and export Markdown checklists or JSON files.',
    highlights: ['Zero-flicker localStorage sync', 'Quantity steppers & filters', 'One-click Markdown/JSON export'],
    image: GENERATED_ASSETS.pancakes,
    targetProject: 'grocery-bud',
    durationSec: 6,
  },
  {
    id: 'tour-hub',
    timestamp: '00:54',
    title: '16-Project Hub & Side-by-Side Code Diffs',
    summary:
      'Switch effortlessly into the dedicated learning hub to track completed or bookmarked projects, deep-link any URL hash, and copy Vanilla JS vs. React code snippets.',
    highlights: ['Hash-based deep linking', 'Completion progress bar', 'Copyable Vanilla vs. React diffs'],
    image: GENERATED_ASSETS.milkshake,
    targetProject: 'hub',
    durationSec: 6,
  },
  {
    id: 'tour-checkout',
    timestamp: '01:12',
    title: 'Tiered Licensing & Demo Checkout Flow',
    summary:
      'Convert visitors cleanly with Free Starter, $49 Pro, and $149 Agency plans, a feature comparison matrix, HARBOR20 promo discount math, and downloadable license JSON receipts.',
    highlights: ['One-time transparent pricing', 'Live promo code calculator', 'Instant JSON receipt download'],
    image: GENERATED_ASSETS.annaPortrait,
    targetProject: 'reviews',
    durationSec: 6,
  },
];

interface ScreenshotItem {
  id: string;
  title: string;
  category: string;
  caption: string;
  resolution: string;
  image: string;
}

const SCREENSHOTS: readonly ScreenshotItem[] = [
  {
    id: 'shot-hero',
    title: 'Hero & Countdown Showcase',
    category: 'Storefront',
    caption: 'Flagship dark hero surface with ambient motion controls, live theme accent picker, and countdown prize framing.',
    resolution: '1440 × 900 · Desktop',
    image: GENERATED_ASSETS.heroTech,
  },
  {
    id: 'shot-menu',
    title: 'Filterable Dining Grid',
    category: 'Data & Forms',
    caption: '12-dish catalog with live category counters, dietary toggles, price sorting, and aligned tabular numerals.',
    resolution: '1440 × 900 · Desktop',
    image: GENERATED_ASSETS.pancakes,
  },
  {
    id: 'shot-slider',
    title: 'Featured Carousel Stage',
    category: 'Media & Motion',
    caption: 'GPU-accelerated translateX slide transitions with keyboard arrows, dots, and optional auto-advance.',
    resolution: '1440 × 900 · Desktop',
    image: GENERATED_ASSETS.burger,
  },
  {
    id: 'shot-reviews',
    title: 'Editorial Reviews Module',
    category: 'Social Proof',
    caption: 'High-contrast portrait framing with star ratings, project metadata, and non-repeating Surprise Me control.',
    resolution: '1080 × 1080 · Responsive',
    image: GENERATED_ASSETS.marcusPortrait,
  },
];

type RoleId = 'developer' | 'designer' | 'product' | 'finance' | 'executive';

const ROLE_TABS: Array<{ id: RoleId; label: string; icon: typeof Code2 }> = [
  { id: 'developer', label: 'Senior Developer', icon: Code2 },
  { id: 'designer', label: 'UI/UX Designer', icon: Palette },
  { id: 'product', label: 'Product Manager', icon: Briefcase },
  { id: 'finance', label: 'Finance Manager', icon: TrendingUp },
  { id: 'executive', label: 'Head of Company', icon: Users },
];

export function LaunchKitSection({
  accentColor,
  radiusScale,
  onOpenHub,
  onOpenProject,
}: LaunchKitSectionProps) {
  // Interactive Walkthrough Player state
  const [chapterIndex, setChapterIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<1 | 1.5 | 2>(1);
  const [progress, setProgress] = useState(0);

  // Screenshot Lightbox state
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  // Role Lens Tabs state
  const [activeRole, setActiveRole] = useState<RoleId>('developer');

  // Interactive Finance Model state (Finance Manager lens)
  const [monthlyVisitors, setMonthlyVisitors] = useState(2500);
  const [conversionRate, setConversionRate] = useState(2.2);
  const [proShare, setProShare] = useState(75);
  const [platformFeePct, setPlatformFeePct] = useState(5);

  // Seller Docs & JSZip packager state
  const [activeDocId, setActiveDocId] = useState<SellerDoc['id']>('readme');
  const [docCopied, setDocCopied] = useState(false);
  const [manifestOpen, setManifestOpen] = useState(false);
  const [zipTarget, setZipTarget] = useState<'kit' | 'docs' | null>(null);
  const [zipProgress, setZipProgress] = useState(0);
  const [lastZipResult, setLastZipResult] = useState<ZipExportResult | null>(null);

  const activeDoc = SELLER_DOCS.find((d) => d.id === activeDocId) ?? SELLER_DOCS[0];
  const fullKitManifest = useMemo(
    () => buildFullUiKitEntries(accentColor, radiusScale),
    [accentColor, radiusScale]
  );

  const activeChapter = TOUR_CHAPTERS[chapterIndex];

  useEffect(() => {
    if (!isPlaying) return;
    const stepMs = 100;
    const increment = (stepMs / (activeChapter.durationSec * 1000)) * 100 * speed;
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev + increment >= 100) {
          setChapterIndex((idx) => (idx + 1) % TOUR_CHAPTERS.length);
          return 0;
        }
        return prev + increment;
      });
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [activeChapter.durationSec, isPlaying, speed]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % SCREENSHOTS.length));
      if (e.key === 'ArrowLeft')
        setLightboxIdx((prev) => (prev === null ? null : (prev - 1 + SCREENSHOTS.length) % SCREENSHOTS.length));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx]);

  const selectChapter = (idx: number) => {
    setChapterIndex(idx);
    setProgress(0);
  };

  // Financial projection calculations (editable assumptions)
  const financeMetrics = useMemo(() => {
    const monthlyOrders = Math.round(monthlyVisitors * (conversionRate / 100));
    const proOrders = Math.round(monthlyOrders * (proShare / 100));
    const agencyOrders = Math.max(0, monthlyOrders - proOrders);
    const grossMonthly = proOrders * 49 + agencyOrders * 149;
    const feesMonthly = Math.round(grossMonthly * (platformFeePct / 100));
    const netMonthly = grossMonthly - feesMonthly;
    const netAnnual = netMonthly * 12;
    const arpu = monthlyOrders > 0 ? grossMonthly / monthlyOrders : 0;
    return { monthlyOrders, proOrders, agencyOrders, grossMonthly, feesMonthly, netMonthly, netAnnual, arpu };
  }, [conversionRate, monthlyVisitors, platformFeePct, proShare]);

  const copyActiveDoc = async () => {
    try {
      await navigator.clipboard.writeText(activeDoc.content);
      setDocCopied(true);
      window.setTimeout(() => setDocCopied(false), 1800);
    } catch {
      setDocCopied(false);
    }
  };

  const downloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadSellerDocsZip = async () => {
    if (zipTarget) return;
    setZipTarget('docs');
    setZipProgress(0);
    try {
      const result = await downloadSellerLaunchKitZip(accentColor, radiusScale, setZipProgress);
      setLastZipResult(result);
    } finally {
      setZipTarget(null);
    }
  };

  const handleDownloadFullKitZip = async () => {
    if (zipTarget) return;
    setZipTarget('kit');
    setZipProgress(0);
    try {
      const result = await downloadFullUiKitZip(accentColor, radiusScale, setZipProgress);
      setLastZipResult(result);
    } finally {
      setZipTarget(null);
    }
  };

  return (
    <section
      id="site-launch"
      className="border-t border-slate-200 bg-slate-50 py-20 dark:border-slate-800 dark:bg-slate-950"
    >
      <div className="mx-auto max-w-7xl space-y-20 px-5 sm:px-8">
        {/* Creator header */}
        <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-8 md:flex-row md:items-end dark:border-slate-800">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Complete launch package <span aria-hidden="true">·</span> By {CREATOR_NAME}
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-100">
              Walkthrough, screenshots & business case
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
              Everything a serious buyer, client, or hiring team expects before purchasing: an interactive guided tour, high-res captures, repository README, and cross-functional review.
            </p>
          </div>

          <a
            href={CREATOR_GITHUB}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 self-start whitespace-nowrap rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100 md:self-end dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
          >
            <span>github.com/IsmayilOfficial</span>
            <ExternalLink className="h-4 w-4 text-slate-400" aria-hidden="true" />
          </a>
        </div>

        {/* 1. Interactive Guided Walkthrough Player */}
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                Interactive walkthrough tour
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                5-chapter guided product presentation · Click Play or jump to any chapter
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
              {([1, 1.5, 2] as const).map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => setSpeed(rate)}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs font-medium tabular-nums transition-colors ${
                    speed === rate
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                      : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {rate}×
                </button>
              ))}
            </div>
          </div>

          <div className="grid items-stretch gap-6 lg:grid-cols-12">
            {/* Stage screen */}
            <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 text-white lg:col-span-8 dark:border-slate-800">
              <div className="relative h-[300px] sm:h-[380px]">
                <img
                  src={activeChapter.image}
                  alt={activeChapter.title}
                  referrerPolicy="no-referrer"
                  className={`h-full w-full object-cover transition-transform duration-500 ${
                    isPlaying ? 'scale-105 opacity-75' : 'scale-100 opacity-65'
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/45 to-slate-950/20" />

                <div className="absolute bottom-6 left-6 right-6 space-y-2.5">
                  <p className="font-mono text-xs text-slate-300 tabular-nums">
                    Chapter 0{chapterIndex + 1} / 0{TOUR_CHAPTERS.length} · {activeChapter.timestamp}
                  </p>
                  <h4 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                    {activeChapter.title}
                  </h4>
                  <p className="max-w-xl text-sm text-slate-200">{activeChapter.summary}</p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs text-slate-300">
                    {activeChapter.highlights.map((h, i) => (
                      <span key={h}>
                        {i > 0 ? <span className="mr-3 text-slate-500" aria-hidden="true">·</span> : null}
                        {h}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Timeline scrubber & playback controls */}
              <div className="space-y-3 border-t border-slate-800 bg-slate-950 px-5 py-4">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full transition-all duration-100"
                    style={{ width: `${progress}%`, backgroundColor: accentColor }}
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        selectChapter((chapterIndex - 1 + TOUR_CHAPTERS.length) % TOUR_CHAPTERS.length)
                      }
                      aria-label="Previous chapter"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 text-slate-200 hover:bg-slate-800"
                    >
                      <SkipBack className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsPlaying((prev) => !prev)}
                      className="inline-flex h-9 items-center gap-2 rounded-lg px-4 text-xs font-semibold text-white"
                      style={{ backgroundColor: accentColor }}
                    >
                      {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                      <span>{isPlaying ? 'Pause tour' : 'Play tour'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => selectChapter((chapterIndex + 1) % TOUR_CHAPTERS.length)}
                      aria-label="Next chapter"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 text-slate-200 hover:bg-slate-800"
                    >
                      <SkipForward className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (activeChapter.targetProject === 'hub') {
                        onOpenHub();
                      } else {
                        onOpenProject(activeChapter.targetProject);
                      }
                    }}
                    className="text-xs font-medium text-slate-300 hover:text-white hover:underline"
                  >
                    Jump to live component
                  </button>
                </div>
              </div>
            </div>

            {/* Chapter playlist */}
            <div className="flex flex-col divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white lg:col-span-4 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
              {TOUR_CHAPTERS.map((chapter, idx) => {
                const active = idx === chapterIndex;
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    onClick={() => selectChapter(idx)}
                    className={`flex flex-1 items-start gap-3 px-5 py-4 text-left transition-colors ${
                      active
                        ? 'bg-slate-100 dark:bg-slate-800'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <span
                      className="mt-0.5 font-mono text-xs font-medium tabular-nums"
                      style={active ? { color: accentColor } : undefined}
                    >
                      {chapter.timestamp}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-semibold ${
                          active
                            ? 'text-slate-900 dark:text-slate-100'
                            : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {chapter.title}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                        {chapter.highlights.join(' · ')}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 2. Product Screenshots Gallery */}
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
              Screenshots & visual captures
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Click any preview to inspect full frame with keyboard arrow navigation
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SCREENSHOTS.map((shot, idx) => (
              <button
                key={shot.id}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-left transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
              >
                <div className="relative h-40 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <img
                    src={shot.image}
                    alt={shot.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-md bg-slate-950/70 text-white opacity-0 transition-opacity group-hover:opacity-100">
                    <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
                <div className="space-y-1 p-4">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {shot.category} <span aria-hidden="true">·</span>{' '}
                    <span className="font-mono tabular-nums">{shot.resolution}</span>
                  </p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {shot.title}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* 3. Five-Role Executive Launch Review */}
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
              Cross-functional launch brief
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Evaluated across engineering, design, product, finance, and company leadership
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div
              className="flex flex-wrap border-b border-slate-200 bg-slate-50 p-1.5 dark:border-slate-800 dark:bg-slate-950/60"
              role="tablist"
              aria-label="Launch perspectives"
            >
              {ROLE_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeRole === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveRole(tab.id)}
                    className={`inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-medium transition-colors sm:text-sm ${
                      active
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" style={active ? { color: accentColor } : undefined} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="p-6 sm:p-8">
              {activeRole === 'developer' ? (
                <div className="grid gap-8 md:grid-cols-2">
                  <div className="space-y-3">
                    <h4 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                      Production-clean architecture
                    </h4>
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      Every module is authored as a self-contained functional React component with strict TypeScript verification (`tsc --noEmit`), proper effect cleanup for timers/scroll/keyboard listeners, and zero fragile third-party media URLs.
                    </p>
                  </div>
                  <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                    {[
                      'React 19 + TypeScript + Tailwind v4 with @custom-variant dark',
                      'Zero runtime errors — validated with Vite production build & tsc',
                      'Hash-based deep linking works on static hosts (GitHub Pages, Vercel, Netlify)',
                      'Resilient localStorage parsing guards against corrupted browser state',
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {activeRole === 'designer' ? (
                <div className="grid gap-8 md:grid-cols-2">
                  <div className="space-y-3">
                    <h4 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                      Cohesive design system & accessibility
                    </h4>
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      Built on disciplined neutral surfaces, paired Plus Jakarta Sans / DM Sans / JetBrains Mono typography, tabular figures across all numbers, and real WCAG 2.1 contrast calculation built right into the Color Flipper.
                    </p>
                  </div>
                  <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                    {[
                      '60-30-10 color balance with live customizable brand accent',
                      'Full keyboard support: Escape modals/drawers, arrow tabs, counter shortcuts',
                      'Explicit text + icon feedback instead of hue-only signaling',
                      'Single-level flat borders and consistent mobile-to-1440px spacing rhythm',
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {activeRole === 'product' ? (
                <div className="grid gap-8 md:grid-cols-2">
                  <div className="space-y-3">
                    <h4 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                      Free-to-paid value ladder
                    </h4>
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      Free clones of basic JS exercises are everywhere. Harbor Studio differentiates by bundling all 16 patterns into a finished sellable storefront, adding side-by-side diffs, progress tracking, and commercial client rights.
                    </p>
                  </div>
                  <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                    {[
                      'Top of funnel: Free Starter Kit & GitHub README attract developers organically',
                      'Core offer: $49 Pro License saves freelancers days of UI scaffolding',
                      'Expansion: $149 Agency License captures small teams & SaaS redistribution',
                      'Launch incentive: HARBOR20 (20% off) creates clear early-buyer urgency',
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {activeRole === 'finance' ? (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                      Interactive revenue model (editable assumptions)
                    </h4>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Digital product margin · Near-zero hosting cost
                    </span>
                  </div>

                  <div className="grid gap-6 lg:grid-cols-2">
                    <div className="space-y-4">
                      <label className="block space-y-1.5">
                        <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
                          <span>Monthly visitors</span>
                          <span className="font-mono text-slate-900 tabular-nums dark:text-slate-100">
                            {monthlyVisitors.toLocaleString()}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={200}
                          max={20000}
                          step={100}
                          value={monthlyVisitors}
                          onChange={(e) => setMonthlyVisitors(Number(e.target.value))}
                          className="w-full accent-blue-600"
                        />
                      </label>

                      <label className="block space-y-1.5">
                        <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
                          <span>Conversion rate (%)</span>
                          <span className="font-mono text-slate-900 tabular-nums dark:text-slate-100">
                            {conversionRate.toFixed(1)}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0.5}
                          max={8}
                          step={0.1}
                          value={conversionRate}
                          onChange={(e) => setConversionRate(Number(e.target.value))}
                          className="w-full accent-blue-600"
                        />
                      </label>

                      <label className="block space-y-1.5">
                        <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
                          <span>Pro vs. Agency mix (% Pro @ $49)</span>
                          <span className="font-mono text-slate-900 tabular-nums dark:text-slate-100">
                            {proShare}% Pro / {100 - proShare}% Agency
                          </span>
                        </div>
                        <input
                          type="range"
                          min={20}
                          max={95}
                          step={5}
                          value={proShare}
                          onChange={(e) => setProShare(Number(e.target.value))}
                          className="w-full accent-blue-600"
                        />
                      </label>

                      <label className="block space-y-1.5">
                        <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
                          <span>Payment processor fee (%)</span>
                          <span className="font-mono text-slate-900 tabular-nums dark:text-slate-100">
                            {platformFeePct}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min={2}
                          max={15}
                          step={1}
                          value={platformFeePct}
                          onChange={(e) => setPlatformFeePct(Number(e.target.value))}
                          className="w-full accent-blue-600"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-2 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950/60">
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Est. monthly orders</p>
                        <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                          {financeMetrics.monthlyOrders}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {financeMetrics.proOrders} Pro · {financeMetrics.agencyOrders} Agency
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Blended ARPU</p>
                        <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                          ${financeMetrics.arpu.toFixed(0)}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Before fees
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Projected net / mo</p>
                        <p className="mt-1 font-mono text-2xl font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                          ${financeMetrics.netMonthly.toLocaleString()}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Fees: -${financeMetrics.feesMonthly.toLocaleString()}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Projected net / yr</p>
                        <p className="mt-1 font-mono text-2xl font-semibold text-blue-600 tabular-nums dark:text-blue-400">
                          ${financeMetrics.netAnnual.toLocaleString()}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Static projection
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}

              {activeRole === 'executive' ? (
                <div className="grid gap-8 md:grid-cols-2">
                  <div className="space-y-3">
                    <h4 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                      Go-to-market plan for {CREATOR_NAME}
                    </h4>
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      Turn the GitHub repository into a credible creator storefront: publish the polished README with walkthrough clips, route buyers to Lemon Squeezy or Stripe, and ship a clean launch post across developer communities.
                    </p>
                  </div>
                  <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                    {[
                      'Step 1: Push source + README.md to github.com/IsmayilOfficial',
                      'Step 2: Record the 5-chapter walkthrough above via Loom / Screen Studio',
                      'Step 3: Connect Stripe or Lemon Squeezy checkout links for $49 & $149 tiers',
                      'Step 4: Announce on LinkedIn, X, and Product Hunt with the live demo link',
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        {/* 4. JSZip Kit Packager & Seller Docs (Synced README, LICENSE, CHANGELOG, Launch Copy) */}
        <div className="space-y-6">
          {/* JSZip Packager Banner */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div className="flex items-start gap-3.5">
                <span
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
                  style={{ backgroundColor: accentColor }}
                >
                  <FolderArchive className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    Client-side JSZip kit packager
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Compresses all 16 React + TypeScript components, seller documentation, <span className="font-mono">package.json</span>, and live Tailwind v4 theme CSS into one archive (<span className="font-mono tabular-nums">{fullKitManifest.length}</span> files).
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setManifestOpen((prev) => !prev)}
                  aria-expanded={manifestOpen}
                  className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {manifestOpen ? 'Hide file list' : `Inspect files (${fullKitManifest.length})`}
                </button>
                <button
                  type="button"
                  disabled={zipTarget !== null}
                  onClick={handleDownloadSellerDocsZip}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {zipTarget === 'docs' ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {zipTarget === 'docs' ? `Zipping ${zipProgress}%` : 'Seller Docs (.zip)'}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={zipTarget !== null}
                  onClick={handleDownloadFullKitZip}
                  className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-60"
                  style={{ backgroundColor: accentColor }}
                >
                  {zipTarget === 'kit' ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {zipTarget === 'kit'
                      ? `Compressing ${zipProgress}%`
                      : 'Download Complete Kit (.zip)'}
                  </span>
                </button>
              </div>
            </div>

            {lastZipResult ? (
              <p className="mt-4 flex items-center gap-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Generated <span className="font-mono">{lastZipResult.filename}</span> ({lastZipResult.fileCount} files · {lastZipResult.sizeKb} KB compressed)
                </span>
              </p>
            ) : null}

            {manifestOpen ? (
              <div className="mt-4 grid gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 lg:grid-cols-3 dark:border-slate-800 dark:bg-slate-950/60">
                {fullKitManifest.map((entry) => (
                  <div
                    key={entry.name}
                    className="truncate font-mono text-[11px] text-slate-600 dark:text-slate-300"
                    title={entry.name}
                  >
                    {entry.name}
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-200 px-6 py-4 lg:flex-row lg:items-center dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-950">
                {SELLER_DOCS.map((doc) => (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => {
                      setActiveDocId(doc.id);
                      setDocCopied(false);
                    }}
                    className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      activeDocId === doc.id
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                    }`}
                  >
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{doc.label}</span>
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={copyActiveDoc}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {docCopied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{docCopied ? 'Copied' : `Copy ${activeDoc.filename}`}</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadFile(activeDoc.filename, activeDoc.content)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download {activeDoc.filename}</span>
                </button>
              </div>
            </div>

            <div className="border-b border-slate-800 bg-slate-900 px-6 py-2 text-xs text-slate-400">
              {activeDoc.description}
            </div>

            <pre className="max-h-[420px] overflow-auto bg-slate-950 p-6 font-mono text-xs leading-relaxed text-slate-200">
              <code>{activeDoc.content}</code>
            </pre>
          </div>
        </div>
      </div>

      {/* Screenshot Lightbox */}
      {lightboxIdx !== null ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-xs"
          onClick={() => setLightboxIdx(null)}
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={SCREENSHOTS[lightboxIdx].title}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3 text-white">
              <div>
                <p className="text-sm font-semibold">{SCREENSHOTS[lightboxIdx].title}</p>
                <p className="text-xs text-slate-400">{SCREENSHOTS[lightboxIdx].resolution}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Close lightbox"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative bg-slate-950">
              <img
                src={SCREENSHOTS[lightboxIdx].image}
                alt={SCREENSHOTS[lightboxIdx].title}
                referrerPolicy="no-referrer"
                className="max-h-[65vh] w-full object-contain"
              />
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((lightboxIdx - 1 + SCREENSHOTS.length) % SCREENSHOTS.length)
                }
                aria-label="Previous screenshot"
                className="absolute left-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-slate-900/80 text-white hover:bg-slate-800"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setLightboxIdx((lightboxIdx + 1) % SCREENSHOTS.length)}
                aria-label="Next screenshot"
                className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-slate-900/80 text-white hover:bg-slate-800"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            <p className="px-5 py-3.5 text-sm text-slate-300">
              {SCREENSHOTS[lightboxIdx].caption}
            </p>
          </div>
        </div>
      ) : null}
    </section>
  );
}
