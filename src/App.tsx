import { useEffect, useMemo, useState, type ReactElement } from 'react';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Globe,
  LayoutGrid,
  Menu as MenuIcon,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import {
  PROJECT_CATEGORIES,
  PROJECTS,
  type ProjectCategory,
  type ProjectId,
} from './data/projects';
import { MixedWebsite } from './components/MixedWebsite';
import { OverviewGrid } from './components/OverviewGrid';
import { ProjectOverview } from './components/ProjectOverview';
import { ColorFlipper } from './projects/ColorFlipper';
import { Counter } from './projects/Counter';
import { Reviews } from './projects/Reviews';
import { NavbarDemo } from './projects/NavbarDemo';
import { SidebarDemo } from './projects/SidebarDemo';
import { ModalDemo } from './projects/ModalDemo';
import { Questions } from './projects/Questions';
import { Menu } from './projects/Menu';
import { VideoDemo } from './projects/VideoDemo';
import { ScrollDemo } from './projects/ScrollDemo';
import { TabsDemo } from './projects/TabsDemo';
import { CountdownTimer } from './projects/CountdownTimer';
import { LoremIpsum } from './projects/LoremIpsum';
import { GroceryBud } from './projects/GroceryBud';
import { Slider } from './projects/Slider';

type RouteState = 'site' | 'overview' | ProjectId;

const COMPLETED_KEY = 'js-basic-projects-completed-v1';
const BOOKMARKED_KEY = 'js-basic-projects-bookmarked-v1';
const THEME_KEY = 'js-projects-theme';

function parseRouteFromHash(): RouteState {
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  if (!hash || hash === 'site') return 'site';
  if (hash === 'overview') return 'overview';
  const match = PROJECTS.find((p) => p.folder === hash || p.id === hash);
  return match ? match.id : 'site';
}

function loadIdSet(storageKey: string): Set<ProjectId> {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    const validIds = new Set(PROJECTS.map((p) => p.id));
    return new Set(parsed.filter((id): id is ProjectId => typeof id === 'string' && validIds.has(id as ProjectId)));
  } catch {
    return new Set();
  }
}

function renderProjectDemo(id: ProjectId): ReactElement {
  switch (id) {
    case 'color-flipper':
      return <ColorFlipper />;
    case 'counter':
      return <Counter />;
    case 'reviews':
      return <Reviews />;
    case 'navbar':
      return <NavbarDemo />;
    case 'sidebar':
      return <SidebarDemo />;
    case 'modal':
      return <ModalDemo />;
    case 'questions':
      return <Questions />;
    case 'menu':
      return <Menu />;
    case 'video':
      return <VideoDemo />;
    case 'scroll':
      return <ScrollDemo />;
    case 'tabs':
      return <TabsDemo />;
    case 'countdown-timer':
      return <CountdownTimer />;
    case 'lorem-ipsum':
      return <LoremIpsum />;
    case 'grocery-bud':
      return <GroceryBud />;
    case 'slider':
      return <Slider />;
  }
}

export default function App() {
  const [route, setRoute] = useState<RouteState>(parseRouteFromHash);
  const [viewMode, setViewMode] = useState<'preview' | 'code'>('preview');
  const [categoryFilter, setCategoryFilter] = useState<'All' | ProjectCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [completedIds, setCompletedIds] = useState<Set<ProjectId>>(() => loadIdSet(COMPLETED_KEY));
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<ProjectId>>(() => loadIdSet(BOOKMARKED_KEY));

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseRouteFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      window.localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage restrictions.
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(COMPLETED_KEY, JSON.stringify(Array.from(completedIds)));
    } catch {
      // Ignore storage restrictions.
    }
  }, [completedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(BOOKMARKED_KEY, JSON.stringify(Array.from(bookmarkedIds)));
    } catch {
      // Ignore storage restrictions.
    }
  }, [bookmarkedIds]);

  const navigateTo = (nextRoute: RouteState) => {
    setRoute(nextRoute);
    setViewMode('preview');
    setDrawerOpen(false);
    const hashValue =
      nextRoute === 'site'
        ? '#site'
        : nextRoute === 'overview'
        ? '#overview'
        : `#${PROJECTS.find((p) => p.id === nextRoute)?.folder ?? nextRoute}`;
    if (window.location.hash !== hashValue) {
      window.history.pushState(null, '', hashValue);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleComplete = (id: ProjectId) => {
    setCompletedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleBookmark = (id: ProjectId) => {
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const resetProgress = () => {
    setCompletedIds(new Set());
    setBookmarkedIds(new Set());
  };

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PROJECTS.filter((project) => {
      const matchesCat = categoryFilter === 'All' || project.category === categoryFilter;
      const matchesQuery =
        !q ||
        project.title.toLowerCase().includes(q) ||
        project.number.includes(q) ||
        project.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [categoryFilter, searchQuery]);

  const activeIndex =
    route === 'overview' || route === 'site' ? -1 : PROJECTS.findIndex((p) => p.id === route);
  const activeProject = activeIndex >= 0 ? PROJECTS[activeIndex] : null;
  const progressPercent = Math.round((completedIds.size / PROJECTS.length) * 100);

  const handlePrevProject = () => {
    if (activeIndex < 0) return;
    const prevIdx = (activeIndex - 1 + PROJECTS.length) % PROJECTS.length;
    navigateTo(PROJECTS[prevIdx].id);
  };

  const handleNextProject = () => {
    if (activeIndex < 0) {
      navigateTo(PROJECTS[0].id);
      return;
    }
    const nextIdx = (activeIndex + 1) % PROJECTS.length;
    navigateTo(PROJECTS[nextIdx].id);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <button
          type="button"
          onClick={() => navigateTo('overview')}
          className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap hover:text-blue-600 dark:text-slate-100 dark:hover:text-blue-400"
        >
          JS Basic Projects
        </button>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="Close project menu"
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Combined site + Overview links + mini progress */}
      <div className="space-y-2 border-b border-slate-200 p-4 dark:border-slate-800">
        <button
          type="button"
          onClick={() => navigateTo('site')}
          className="flex w-full items-center justify-between rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
        >
          <span className="flex items-center gap-2.5">
            <Globe className="h-4 w-4" aria-hidden="true" />
            <span>All-in-one website</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => navigateTo('overview')}
          className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
            route === 'overview'
              ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
              : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <span className="flex items-center gap-2.5">
            <LayoutGrid className="h-4 w-4" aria-hidden="true" />
            <span>Overview grid</span>
          </span>
          <span className="font-mono text-xs text-slate-400 tabular-nums dark:text-slate-500">
            15
          </span>
        </button>

        <div className="space-y-1.5 px-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Completed</span>
            <span className="font-mono font-medium tabular-nums">
              {completedIds.size}/{PROJECTS.length} ({progressPercent}%)
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all duration-300 dark:bg-emerald-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <label className="relative block">
          <span className="sr-only">Search projects</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Find a project..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:focus:bg-slate-900"
          />
        </label>

        <div className="flex flex-wrap gap-1" role="tablist" aria-label="Filter by category">
          {PROJECT_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={categoryFilter === category}
              onClick={() => setCategoryFilter(category)}
              className={`whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                categoryFilter === category
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
              }`}
            >
              {category === 'All' ? 'All' : category.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3" aria-label="All 15 projects">
        {filteredProjects.length === 0 ? (
          <div className="px-3 py-8 text-center">
            <p className="text-xs text-slate-500 dark:text-slate-400">No matching projects.</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCategoryFilter('All');
              }}
              className="mt-2 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              Reset filter
            </button>
          </div>
        ) : (
          <ul className="space-y-0.5">
            {filteredProjects.map((project) => {
              const isSelected = route === project.id;
              const isDone = completedIds.has(project.id);
              const isSaved = bookmarkedIds.has(project.id);

              return (
                <li key={project.id}>
                  <button
                    type="button"
                    onClick={() => navigateTo(project.id)}
                    aria-current={isSelected ? 'page' : undefined}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left transition-colors ${
                      isSelected
                        ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-slate-100'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          isSelected
                            ? 'text-blue-600 dark:text-blue-400'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {project.number}
                      </span>
                      <span className="truncate text-sm font-medium">{project.shortTitle}</span>
                    </span>

                    <span className="flex shrink-0 items-center gap-1">
                      {isSaved ? (
                        <Bookmark
                          className="h-3 w-3 fill-amber-500 text-amber-500"
                          aria-label="Bookmarked"
                        />
                      ) : null}
                      {isDone ? (
                        <Check
                          className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
                          aria-label="Completed"
                        />
                      ) : null}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </nav>

      <div className="border-t border-slate-200 px-5 py-3.5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        React · TypeScript · Tailwind CSS
      </div>
    </div>
  );

  if (route === 'site') {
    return (
      <MixedWebsite
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        onOpenHub={() => navigateTo('overview')}
        onOpenProject={(id) => navigateTo(id)}
      />
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Desktop sidebar */}
      <aside className="hidden w-[268px] shrink-0 border-r border-slate-200 bg-white lg:sticky lg:top-0 lg:block lg:h-screen dark:border-slate-800 dark:bg-slate-900">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {drawerOpen ? (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Project list"
        >
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[280px] max-w-[85vw] border-r border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      {/* Main workspace column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-sm sm:px-8 dark:border-slate-800 dark:bg-slate-900/95">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open project menu"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <MenuIcon className="h-5 w-5" />
            </button>

            <div className="flex min-w-0 items-center gap-2 text-sm">
              <button
                type="button"
                onClick={() => navigateTo('overview')}
                className={`whitespace-nowrap transition-colors ${
                  activeProject
                    ? 'hidden text-slate-500 hover:text-slate-900 sm:inline dark:text-slate-400 dark:hover:text-slate-100'
                    : 'font-medium text-slate-900 dark:text-slate-100'
                }`}
              >
                Overview
              </button>
              {activeProject ? (
                <>
                  <span
                    className="hidden text-slate-300 sm:inline dark:text-slate-600"
                    aria-hidden="true"
                  >
                    /
                  </span>
                  <span className="truncate font-medium text-slate-900 dark:text-slate-100">
                    <span className="mr-1.5 font-mono text-xs text-slate-400 tabular-nums dark:text-slate-500">
                      {activeProject.number}.
                    </span>
                    {activeProject.title}
                  </span>
                </>
              ) : null}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {activeProject ? (
              <>
                <button
                  type="button"
                  onClick={() => toggleComplete(activeProject.id)}
                  aria-pressed={completedIds.has(activeProject.id)}
                  className={`hidden h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-medium transition-colors md:inline-flex ${
                    completedIds.has(activeProject.id)
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{completedIds.has(activeProject.id) ? 'Completed' : 'Mark done'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleBookmark(activeProject.id)}
                  aria-pressed={bookmarkedIds.has(activeProject.id)}
                  aria-label={bookmarkedIds.has(activeProject.id) ? 'Remove bookmark' : 'Bookmark project'}
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                    bookmarkedIds.has(activeProject.id)
                      ? 'border-amber-300 bg-amber-50 text-amber-600 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-400'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <Bookmark
                    className={`h-4 w-4 ${bookmarkedIds.has(activeProject.id) ? 'fill-current' : ''}`}
                  />
                </button>

                <button
                  type="button"
                  onClick={handlePrevProject}
                  aria-label="Previous project"
                  className="inline-flex h-9 items-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 sm:px-3 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Prev</span>
                </button>
              </>
            ) : null}

            <button
              type="button"
              onClick={handleNextProject}
              className="inline-flex h-9 items-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <span>{activeProject ? 'Next' : 'Start 01'}</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-8 sm:py-10">
          {activeProject ? (
            <>
              <div className="mb-8 flex flex-col justify-between gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-end dark:border-slate-800">
                <div className="max-w-2xl space-y-2">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {activeProject.category} <span aria-hidden="true">·</span> {activeProject.difficulty}{' '}
                    <span aria-hidden="true">·</span> Project{' '}
                    <span className="font-mono tabular-nums">{activeProject.number}</span> of 15
                  </p>
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
                    {activeProject.title}
                  </h1>
                  <p className="text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
                    {activeProject.summary}
                  </p>
                </div>

                <div
                  className="inline-flex shrink-0 items-center self-start rounded-lg border border-slate-200 bg-slate-100 p-1 sm:self-end dark:border-slate-800 dark:bg-slate-900"
                  role="tablist"
                  aria-label="Project view mode"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === 'preview'}
                    onClick={() => setViewMode('preview')}
                    className={`whitespace-nowrap rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
                      viewMode === 'preview'
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                    }`}
                  >
                    Live preview
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === 'code'}
                    onClick={() => setViewMode('code')}
                    className={`whitespace-nowrap rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
                      viewMode === 'code'
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                    }`}
                  >
                    Code & notes
                  </button>
                </div>
              </div>

              <section aria-label={`${activeProject.title} ${viewMode}`}>
                {viewMode === 'preview' ? (
                  renderProjectDemo(activeProject.id)
                ) : (
                  <ProjectOverview project={activeProject} />
                )}
              </section>
            </>
          ) : (
            <OverviewGrid
              completedIds={completedIds}
              bookmarkedIds={bookmarkedIds}
              onOpenProject={(id) => navigateTo(id)}
              onToggleComplete={toggleComplete}
              onToggleBookmark={toggleBookmark}
              onResetProgress={resetProgress}
            />
          )}
        </main>
      </div>
    </div>
  );
}
