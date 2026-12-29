import { useMemo, useState } from 'react';
import { ArrowRight, Bookmark, Check, Download, Globe, Loader2, RotateCcw, Search } from 'lucide-react';
import {
  GENERATED_ASSETS,
  PROJECT_CATEGORIES,
  PROJECTS,
  type ProjectCategory,
  type ProjectId,
  type ProjectMeta,
} from '../data/projects';
import { downloadFullUiKitZip } from '../utils/kitExports';
import { LiveApiShowcase } from './LiveApiShowcase';
import type { RadiusScale } from './ThemeCustomizer';

type StatusFilter = 'all' | 'completed' | 'bookmarked' | 'remaining';

const CARD_RADIUS_MAP: Record<RadiusScale, string> = {
  sharp: 'rounded-md',
  balanced: 'rounded-2xl',
  soft: 'rounded-3xl',
};

interface OverviewGridProps {
  accentColor: string;
  radiusScale: RadiusScale;
  completedIds: Set<ProjectId>;
  bookmarkedIds: Set<ProjectId>;
  onOpenProject: (id: ProjectId) => void;
  onToggleComplete: (id: ProjectId) => void;
  onToggleBookmark: (id: ProjectId) => void;
  onResetProgress: () => void;
}

function ProjectThumbnail({ project }: { project: ProjectMeta }) {
  switch (project.id) {
    case 'color-flipper':
      return (
        <div className="flex h-full w-full items-center justify-center gap-2 bg-slate-100 p-4 dark:bg-slate-800/80">
          {['#2563EB', '#0D9488', '#F15025', '#0F172A'].map((swatch) => (
            <div
              key={swatch}
              className="h-16 flex-1 rounded-lg border border-black/10 shadow-xs"
              style={{ backgroundColor: swatch }}
            />
          ))}
        </div>
      );
    case 'counter':
      return (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-slate-100 dark:bg-slate-800/80">
          <span className="font-mono text-3xl font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
            +42
          </span>
          <div className="flex gap-1.5">
            <span className="h-2 w-6 rounded bg-slate-300 dark:bg-slate-600" />
            <span className="h-2 w-6 rounded bg-slate-300 dark:bg-slate-600" />
            <span className="h-2 w-6 rounded bg-blue-600" />
          </div>
        </div>
      );
    case 'reviews':
      return (
        <div className="flex h-full w-full items-center justify-center gap-3 bg-slate-100 px-5 dark:bg-slate-800/80">
          <img
            src={GENERATED_ASSETS.annaPortrait}
            alt=""
            referrerPolicy="no-referrer"
            className="h-14 w-14 rounded-full border-2 border-white object-cover shadow-xs dark:border-slate-700"
          />
          <div className="space-y-1.5 flex-1">
            <div className="h-2.5 w-24 rounded bg-slate-400/70 dark:bg-slate-500" />
            <div className="h-2 w-full rounded bg-slate-300 dark:bg-slate-600" />
            <div className="h-2 w-3/4 rounded bg-slate-300 dark:bg-slate-600" />
          </div>
        </div>
      );
    case 'navbar':
      return (
        <div className="flex h-full w-full flex-col justify-center bg-slate-100 px-4 dark:bg-slate-800/80">
          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 shadow-xs dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <span className="h-2.5 w-12 rounded bg-slate-800 dark:bg-slate-200" />
              <div className="flex gap-2">
                <span className="h-2 w-6 rounded bg-blue-500" />
                <span className="h-2 w-6 rounded bg-slate-300 dark:bg-slate-600" />
                <span className="h-2 w-6 rounded bg-slate-300 dark:bg-slate-600" />
              </div>
            </div>
          </div>
        </div>
      );
    case 'sidebar':
      return (
        <div className="relative flex h-full w-full overflow-hidden bg-slate-100 dark:bg-slate-800/80">
          <div className="w-2/5 space-y-2 border-r border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
            <div className="h-2.5 w-12 rounded bg-slate-800 dark:bg-slate-200" />
            <div className="h-2 w-full rounded bg-blue-100 dark:bg-blue-900/50" />
            <div className="h-2 w-4/5 rounded bg-slate-200 dark:bg-slate-700" />
            <div className="h-2 w-3/4 rounded bg-slate-200 dark:bg-slate-700" />
          </div>
          <div className="flex flex-1 items-center justify-center">
            <span className="h-5 w-5 rounded border border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900" />
          </div>
        </div>
      );
    case 'modal':
      return (
        <div className="relative flex h-full w-full items-center justify-center bg-slate-800">
          <img
            src={GENERATED_ASSETS.heroTech}
            alt=""
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover opacity-40"
          />
          <div className="relative z-10 w-3/5 space-y-2 rounded-lg bg-white p-3 shadow-md dark:bg-slate-900">
            <div className="h-2.5 w-1/2 rounded bg-slate-800 dark:bg-slate-200" />
            <div className="h-2 w-full rounded bg-slate-200 dark:bg-slate-700" />
            <div className="flex justify-end gap-1 pt-1">
              <span className="h-2.5 w-8 rounded bg-blue-600" />
            </div>
          </div>
        </div>
      );
    case 'questions':
      return (
        <div className="flex h-full w-full flex-col justify-center gap-2 bg-slate-100 px-5 dark:bg-slate-800/80">
          <div className="rounded-md border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <span className="h-2 w-24 rounded bg-slate-700 dark:bg-slate-300" />
              <span className="h-2 w-2 rounded-full bg-blue-600" />
            </div>
            <div className="mt-1.5 h-1.5 w-4/5 rounded bg-slate-200 dark:bg-slate-700" />
          </div>
          <div className="rounded-md border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <span className="h-2 w-20 rounded bg-slate-400 dark:bg-slate-500" />
              <span className="h-2 w-2 rounded-full bg-slate-300 dark:bg-slate-600" />
            </div>
          </div>
        </div>
      );
    case 'menu':
      return (
        <div className="grid h-full w-full grid-cols-3 gap-0.5 bg-slate-200 dark:bg-slate-700">
          <img src={GENERATED_ASSETS.pancakes} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
          <img src={GENERATED_ASSETS.burger} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
          <img src={GENERATED_ASSETS.milkshake} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
        </div>
      );
    case 'video':
      return (
        <div className="relative flex h-full w-full items-center justify-center bg-slate-950">
          <img
            src={GENERATED_ASSETS.heroTech}
            alt=""
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover opacity-55"
          />
          <div className="relative z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-sm">
            <span className="ml-0.5 border-y-[6px] border-l-[10px] border-y-transparent border-l-slate-900" />
          </div>
        </div>
      );
    case 'scroll':
      return (
        <div className="flex h-full w-full flex-col bg-slate-100 dark:bg-slate-800/80">
          <div className="flex items-center justify-between border-b border-slate-200 bg-white px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900">
            <span className="h-2 w-8 rounded bg-slate-800 dark:bg-slate-200" />
            <div className="flex gap-1.5">
              <span className="h-1.5 w-4 rounded bg-blue-500" />
              <span className="h-1.5 w-4 rounded bg-slate-300 dark:bg-slate-600" />
            </div>
          </div>
          <div className="flex-1 space-y-1.5 p-3">
            <div className="h-7 rounded bg-slate-300/80 dark:bg-slate-700" />
            <div className="h-5 rounded bg-white dark:bg-slate-900/70" />
          </div>
        </div>
      );
    case 'tabs':
      return (
        <div className="flex h-full w-full flex-col justify-center bg-slate-100 px-4 dark:bg-slate-800/80">
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
            <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-50 text-center text-[10px] font-medium dark:border-slate-700 dark:bg-slate-800">
              <span className="bg-white py-1 text-blue-600 dark:bg-slate-900 dark:text-blue-400">History</span>
              <span className="py-1 text-slate-400">Vision</span>
              <span className="py-1 text-slate-400">Goals</span>
            </div>
            <div className="space-y-1.5 p-2.5">
              <div className="h-2 w-2/3 rounded bg-slate-300 dark:bg-slate-600" />
              <div className="h-1.5 w-full rounded bg-slate-200 dark:bg-slate-700" />
            </div>
          </div>
        </div>
      );
    case 'countdown-timer':
      return (
        <div className="flex h-full w-full items-center justify-center gap-1.5 bg-slate-100 px-4 dark:bg-slate-800/80">
          {[
            ['10', 'D'],
            ['04', 'H'],
            ['22', 'M'],
            ['08', 'S'],
          ].map(([num, unit]) => (
            <div
              key={unit}
              className="flex flex-1 flex-col items-center rounded-md bg-slate-900 py-2 text-white dark:bg-slate-950"
            >
              <span className="font-mono text-sm font-semibold tabular-nums">{num}</span>
              <span className="text-[9px] text-slate-400">{unit}</span>
            </div>
          ))}
        </div>
      );
    case 'lorem-ipsum':
      return (
        <div className="flex h-full w-full flex-col justify-center gap-1.5 bg-slate-100 px-5 dark:bg-slate-800/80">
          <div className="h-2 w-3/4 rounded bg-slate-500/70 dark:bg-slate-400" />
          <div className="h-1.5 w-full rounded bg-slate-300 dark:bg-slate-600" />
          <div className="h-1.5 w-11/12 rounded bg-slate-300 dark:bg-slate-600" />
          <div className="mt-1 h-1.5 w-full rounded bg-slate-300 dark:bg-slate-600" />
          <div className="h-1.5 w-4/5 rounded bg-slate-300 dark:bg-slate-600" />
        </div>
      );
    case 'grocery-bud':
      return (
        <div className="flex h-full w-full flex-col justify-center gap-1.5 bg-slate-100 px-5 dark:bg-slate-800/80">
          {[true, false, false].map((done, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between rounded bg-white px-2.5 py-1.5 dark:bg-slate-900"
            >
              <div className="flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 rounded-sm ${
                    done ? 'bg-emerald-600' : 'border border-slate-300 dark:border-slate-600'
                  }`}
                />
                <span
                  className={`h-1.5 rounded ${
                    done
                      ? 'w-14 bg-slate-300 dark:bg-slate-600'
                      : 'w-20 bg-slate-600 dark:bg-slate-300'
                  }`}
                />
              </div>
              <span className="font-mono text-[9px] text-slate-400 tabular-nums">×{idx + 1}</span>
            </div>
          ))}
        </div>
      );
    case 'slider':
      return (
        <div className="relative flex h-full w-full items-center justify-center bg-slate-900">
          <img
            src={GENERATED_ASSETS.burger}
            alt=""
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover opacity-75"
          />
          <div className="absolute bottom-2 flex items-center gap-1.5">
            <span className="h-1.5 w-4 rounded-full bg-white" />
            <span className="h-1.5 w-1.5 rounded-full bg-white/50" />
            <span className="h-1.5 w-1.5 rounded-full bg-white/50" />
          </div>
        </div>
      );
    case 'weather-fx':
      return (
        <div className="flex h-full w-full items-center justify-between gap-3 bg-slate-100 px-5 dark:bg-slate-800/80">
          <div className="space-y-1">
            <span className="block font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-slate-100">
              14°C
            </span>
            <span className="block font-mono text-[10px] text-slate-500 dark:text-slate-400">
              Open-Meteo
            </span>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-right dark:border-slate-700 dark:bg-slate-900">
            <span className="block font-mono text-xs font-semibold text-blue-600 tabular-nums dark:text-blue-400">
              1 USD = 1.70 AZN
            </span>
            <span className="block font-mono text-[10px] text-slate-400">Live FX</span>
          </div>
        </div>
      );
  }
}

export function OverviewGrid({
  accentColor,
  radiusScale,
  completedIds,
  bookmarkedIds,
  onOpenProject,
  onToggleComplete,
  onToggleBookmark,
  onResetProgress,
}: OverviewGridProps) {
  const [categoryFilter, setCategoryFilter] = useState<'All' | ProjectCategory>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isZipping, setIsZipping] = useState(false);
  const [showLiveApi, setShowLiveApi] = useState(false);

  const handleDownloadKit = async () => {
    if (isZipping) return;
    setIsZipping(true);
    try {
      await downloadFullUiKitZip(accentColor, radiusScale);
    } finally {
      setIsZipping(false);
    }
  };

  const cardRadius = CARD_RADIUS_MAP[radiusScale];
  const completedCount = completedIds.size;
  const bookmarkedCount = bookmarkedIds.size;
  const progressPercent = Math.round((completedCount / PROJECTS.length) * 100);

  const visibleProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PROJECTS.filter((project) => {
      const matchesCat = categoryFilter === 'All' || project.category === categoryFilter;
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'completed' && completedIds.has(project.id)) ||
        (statusFilter === 'bookmarked' && bookmarkedIds.has(project.id)) ||
        (statusFilter === 'remaining' && !completedIds.has(project.id));
      const matchesQuery =
        !q ||
        project.title.toLowerCase().includes(q) ||
        project.summary.toLowerCase().includes(q) ||
        project.number.includes(q) ||
        project.hooksUsed.some((h) => h.toLowerCase().includes(q));
      return matchesCat && matchesStatus && matchesQuery;
    });
  }, [bookmarkedIds, categoryFilter, completedIds, searchQuery, statusFilter]);

  return (
    <div className="space-y-8">
      {/* Progress & intro header */}
      <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-8 md:flex-row md:items-end dark:border-slate-800">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Interactive learning hub <span aria-hidden="true">·</span> {PROJECTS.length} React & TypeScript conversions
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-100">
            JavaScript Basic Projects
          </h1>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
            Explore live demos, compare Vanilla JS and React code side-by-side, and track every project you complete or bookmark locally.
          </p>
          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              disabled={isZipping}
              onClick={handleDownloadKit}
              className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-60"
              style={{ backgroundColor: accentColor }}
            >
              {isZipping ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {isZipping ? 'Compressing ZIP...' : `Download all ${PROJECTS.length} components (.zip)`}
              </span>
            </button>

            <button
              type="button"
              aria-expanded={showLiveApi}
              onClick={() => setShowLiveApi((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{showLiveApi ? 'Hide live API demo' : 'Live Weather & FX API'}</span>
            </button>
          </div>
        </div>

        <div className="w-full max-w-xs space-y-2.5">
          <div className="flex items-baseline justify-between text-xs">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              Progress: <span className="font-mono tabular-nums">{completedCount}/{PROJECTS.length}</span> completed
            </span>
            <span
              className="font-mono font-semibold tabular-nums"
              style={{ color: accentColor }}
            >
              {progressPercent}%
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%`, backgroundColor: accentColor }}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono tabular-nums">{bookmarkedCount} bookmarked</span>
            {completedCount > 0 || bookmarkedCount > 0 ? (
              <button
                type="button"
                onClick={onResetProgress}
                className="inline-flex items-center gap-1 font-medium text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Reset tracker</span>
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {showLiveApi ? (
        <section aria-label="Live REST API showcase">
          <LiveApiShowcase
            accentColor={accentColor}
            radiusScale={radiusScale}
            defaultMode="weather"
          />
        </section>
      ) : null}

      {/* Filters toolbar */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div
            className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900"
            role="tablist"
            aria-label="Filter projects by category"
          >
            {PROJECT_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={categoryFilter === category}
                onClick={() => setCategoryFilter(category)}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  categoryFilter === category
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <div
            className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900"
            role="tablist"
            aria-label="Filter projects by progress"
          >
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'remaining', label: 'Remaining' },
                { id: 'completed', label: 'Done' },
                { id: 'bookmarked', label: 'Saved' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={statusFilter === opt.id}
                onClick={() => setStatusFilter(opt.id)}
                className={`whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  statusFilter === opt.id
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <label className="relative block w-full lg:w-64">
          <span className="sr-only">Search projects or hooks</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search title or hook..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </label>
      </div>

      {/* Card grid */}
      {visibleProjects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-slate-700 dark:bg-slate-900">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            No projects match your current filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategoryFilter('All');
              setStatusFilter('all');
              setSearchQuery('');
            }}
            className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visibleProjects.map((project) => {
            const isCompleted = completedIds.has(project.id);
            const isBookmarked = bookmarkedIds.has(project.id);

            return (
              <article
                key={project.id}
                className={`group flex flex-col overflow-hidden border border-slate-200 bg-white transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700 ${cardRadius}`}
              >
                <button
                  type="button"
                  onClick={() => onOpenProject(project.id)}
                  className="block h-36 w-full overflow-hidden border-b border-slate-100 text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-600 dark:border-slate-800"
                  aria-label={`Open ${project.title}`}
                >
                  <ProjectThumbnail project={project} />
                </button>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>
                        <span className="font-mono tabular-nums">{project.number}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{project.category}</span>
                      </span>
                      <span>{project.difficulty}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenProject(project.id)}
                      className="mt-2 block text-left font-display text-lg font-semibold text-slate-900 transition-colors group-hover:text-blue-600 dark:text-slate-100 dark:group-hover:text-blue-400"
                    >
                      {project.title}
                    </button>

                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {project.summary}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 dark:border-slate-800">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onToggleComplete(project.id)}
                        aria-pressed={isCompleted}
                        aria-label={isCompleted ? `Mark ${project.title} incomplete` : `Mark ${project.title} completed`}
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                          isCompleted
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                            : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isCompleted ? 'Done' : 'Mark'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleBookmark(project.id)}
                        aria-pressed={isBookmarked}
                        aria-label={isBookmarked ? `Remove bookmark for ${project.title}` : `Bookmark ${project.title}`}
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
                          isBookmarked
                            ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400'
                            : 'text-slate-400 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                        }`}
                      >
                        <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenProject(project.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold transition-opacity hover:opacity-80"
                      style={{ color: accentColor }}
                    >
                      <span>Open</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
