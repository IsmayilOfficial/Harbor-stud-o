export type ProjectId =
  | 'color-flipper'
  | 'counter'
  | 'reviews'
  | 'navbar'
  | 'sidebar'
  | 'modal'
  | 'questions'
  | 'menu'
  | 'video'
  | 'scroll'
  | 'tabs'
  | 'countdown-timer'
  | 'lorem-ipsum'
  | 'grocery-bud'
  | 'slider'
  | 'weather-fx';

export type ProjectCategory = 'State & Events' | 'UI Patterns' | 'Data & Forms' | 'Media & Motion';

export interface ProjectMeta {
  id: ProjectId;
  number: string;
  title: string;
  shortTitle: string;
  category: ProjectCategory;
  difficulty: 'Starter' | 'Core' | 'Applied';
  summary: string;
  folder: string;
  hooksUsed: string[];
  originalConcepts: string[];
  reactHighlights: string[];
  keyShift: string;
  vanillaSnippet: string;
  reactSnippet: string;
}

export const GENERATED_ASSETS = {
  annaPortrait: '/src/assets/images/review_portrait_anna_1798533797606.jpg',
  marcusPortrait: '/src/assets/images/review_portrait_marcus_1798533797022.jpg',
  pancakes: '/src/assets/images/menu_buttermilk_pancakes_1798533798613.jpg',
  burger: '/src/assets/images/menu_diner_burger_1798533798372.jpg',
  milkshake: '/src/assets/images/menu_berry_shake_1798533798685.jpg',
  heroTech: '/src/assets/images/hero_coastal_tech_1798533799188.jpg',
} as const;

export const PROJECTS: ProjectMeta[] = [
  {
    id: 'color-flipper',
    number: '01',
    title: 'Color Flipper',
    shortTitle: 'Color Flipper',
    category: 'State & Events',
    difficulty: 'Starter',
    folder: '01-color-flipper',
    summary: 'Switch between curated CSS colors or random hex codes with WCAG contrast ratios, copyable values, and exportable saved palettes.',
    hooksUsed: ['useState', 'useCallback', 'useEffect', 'useMemo'],
    originalConcepts: ['Math.floor & Math.random', 'Array indexing', 'DOM background updates', 'Click event listeners'],
    reactHighlights: [
      'Typed mode union ("simple" | "hex") replaces separate simple.html and hex.html pages.',
      'Real-time WCAG 2.1 luminance ratio compares every swatch against white and dark text.',
      'Saved palette persists in localStorage with one-click CSS variable and JSON export.',
    ],
    keyShift: 'Direct document.body.style mutation becomes reactive color state that automatically drives preview, history, and contrast math.',
    vanillaSnippet: `const btn = document.getElementById('btn');
const color = document.querySelector('.color');

btn.addEventListener('click', function () {
  let hexColor = '#';
  for (let i = 0; i < 6; i++) {
    hexColor += hex[getRandomNumber()];
  }
  color.textContent = hexColor;
  document.body.style.backgroundColor = hexColor;
});`,
    reactSnippet: `const [mode, setMode] = useState<'simple' | 'hex'>('hex');
const [color, setColor] = useState('#2563EB');

const flipColor = useCallback(() => {
  const next = mode === 'simple'
    ? pickDifferent(SIMPLE_COLORS, color)
    : generateHexColor();
  setColor(next);
  setHistory((prev) => [next, ...prev.filter((c) => c !== next)].slice(0, 8));
}, [color, mode]);`,
  },
  {
    id: 'counter',
    number: '02',
    title: 'Counter',
    shortTitle: 'Counter',
    category: 'State & Events',
    difficulty: 'Starter',
    folder: '02-counter',
    summary: 'Increment, decrement, or reset a numeric counter with customizable step size, keyboard shortcuts, and semantic sign styling.',
    hooksUsed: ['useState', 'useEffect'],
    originalConcepts: ['Event delegation / currentTarget', 'Conditional class styling', 'Updating textContent'],
    reactHighlights: [
      'Functional state updates (prev => prev + step) guarantee safe rapid clicks.',
      'Keyboard listener binds ArrowUp, ArrowDown, and R keys with proper cleanup.',
      'Derived state computes label ("Positive" / "Negative" / "Zero") alongside color.',
    ],
    keyShift: 'Reading classList on each click is replaced by explicit action handlers and derived sign styling.',
    vanillaSnippet: `btns.forEach(function (btn) {
  btn.addEventListener('click', function (e) {
    const styles = e.currentTarget.classList;
    if (styles.contains('decrease')) count--;
    else if (styles.contains('increase')) count++;
    else count = 0;

    value.style.color = count > 0 ? 'green' : count < 0 ? 'red' : '#222';
    value.textContent = count;
  });
});`,
    reactSnippet: `const [count, setCount] = useState(0);
const [step, setStep] = useState(1);

const signLabel = count > 0 ? 'Positive' : count < 0 ? 'Negative' : 'Zero';

<button onClick={() => setCount((prev) => prev - step)}>Decrease</button>
<button onClick={() => setCount(0)}>Reset</button>
<button onClick={() => setCount((prev) => prev + step)}>Increase</button>`,
  },
  {
    id: 'reviews',
    number: '03',
    title: 'Reviews',
    shortTitle: 'Reviews',
    category: 'Data & Forms',
    difficulty: 'Starter',
    folder: '03-reviews',
    summary: 'Browse team testimonials with star ratings, project context, previous/next wrapping, indicator dots, and random jumps.',
    hooksUsed: ['useState', 'useCallback'],
    originalConcepts: ['Array of objects', 'Bounds wrapping', 'Random non-repeating index'],
    reactHighlights: [
      'Expanded typed Review[] dataset with ratings, dates, and project tags.',
      'Safe modulo wrapping replaces manual if/else bounds checks.',
      'Surprise Me guarantees a distinct review whenever multiple entries exist.',
    ],
    keyShift: 'Imperative showPerson() field assignment becomes a single currentIndex driving the entire JSX tree.',
    vanillaSnippet: `function showPerson(person) {
  const item = reviews[person];
  img.src = item.img;
  author.textContent = item.name;
  job.textContent = item.job;
  info.textContent = item.text;
}

nextBtn.addEventListener('click', () => {
  currentItem = (currentItem + 1) % reviews.length;
  showPerson(currentItem);
});`,
    reactSnippet: `const [index, setIndex] = useState(0);
const current = REVIEWS[index];

const handleNext = () => setIndex((i) => (i + 1) % REVIEWS.length);
const handlePrev = () => setIndex((i) => (i - 1 + REVIEWS.length) % REVIEWS.length);
const handleRandom = () => {
  let next = Math.floor(Math.random() * REVIEWS.length);
  if (next === index) next = (index + 1) % REVIEWS.length;
  setIndex(next);
};`,
  },
  {
    id: 'navbar',
    number: '04',
    title: 'Navbar',
    shortTitle: 'Navbar',
    category: 'UI Patterns',
    difficulty: 'Starter',
    folder: '04-navbar',
    summary: 'Responsive navigation header with an animated mobile drawer toggle and live desktop/mobile viewport preview.',
    hooksUsed: ['useState'],
    originalConcepts: ['classList.toggle', 'Responsive CSS breakpoints', 'aria-expanded'],
    reactHighlights: [
      'Boolean React state drives both icon swap and smooth CSS grid-row collapse.',
      'Interactive Desktop / Mobile stage toggle demonstrates responsive behavior immediately.',
      'Proper aria-expanded and aria-controls attributes on the menu button.',
    ],
    keyShift: 'Imperative class toggling becomes declarative class names tied to menuOpen state and ARIA attributes.',
    vanillaSnippet: `const navToggle = document.querySelector('.nav-toggle');
const links = document.querySelector('.links');

navToggle.addEventListener('click', function () {
  links.classList.toggle('show-links');
});`,
    reactSnippet: `const [mobileOpen, setMobileOpen] = useState(true);

<button
  aria-expanded={mobileOpen}
  onClick={() => setMobileOpen((prev) => !prev)}
>
  {mobileOpen ? <X /> : <Menu />}
</button>
<div className={mobileOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}>
  {/* Collapsible links */}
</div>`,
  },
  {
    id: 'sidebar',
    number: '05',
    title: 'Sidebar',
    shortTitle: 'Sidebar',
    category: 'UI Patterns',
    difficulty: 'Core',
    folder: '05-sidebar',
    summary: 'Slide-over drawer panel with toggle trigger, backdrop dismissal, Escape key handling, and active navigation highlighting.',
    hooksUsed: ['useState', 'useEffect'],
    originalConcepts: ['classList.add / remove', 'CSS translateX drawer', 'Close affordance'],
    reactHighlights: [
      'Scoped inside the preview container so the workspace shell remains unobstructed.',
      'Escape key listener and backdrop click both close the drawer cleanly.',
      'Active route state highlights the selected destination.',
    ],
    keyShift: 'Coordinated open/close DOM listeners collapse into one boolean state with Escape cleanup.',
    vanillaSnippet: `toggleBtn.addEventListener('click', function () {
  sidebar.classList.toggle('show-sidebar');
});

closeBtn.addEventListener('click', function () {
  sidebar.classList.remove('show-sidebar');
});`,
    reactSnippet: `const [isOpen, setIsOpen] = useState(true);

useEffect(() => {
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') setIsOpen(false);
  };
  window.addEventListener('keydown', onKeyDown);
  return () => window.removeEventListener('keydown', onKeyDown);
}, []);`,
  },
  {
    id: 'modal',
    number: '06',
    title: 'Modal',
    shortTitle: 'Modal',
    category: 'UI Patterns',
    difficulty: 'Core',
    folder: '06-modal',
    summary: 'Centered dialog overlay featuring smooth scale/opacity transitions, Escape dismissal, and interactive confirmation flow.',
    hooksUsed: ['useState', 'useEffect'],
    originalConcepts: ['Overlay visibility toggle', 'Backdrop click handling', 'Close button'],
    reactHighlights: [
      'Declarative conditional mounting with accessible role="dialog" and aria-modal.',
      'Clicking the backdrop closes the dialog while inner clicks stop propagation.',
      'Clean keyboard handling closes on Escape without leaving stray listeners.',
    ],
    keyShift: 'Hidden permanent DOM overlays become conditionally mounted dialogs with confirmation state.',
    vanillaSnippet: `modalBtn.addEventListener('click', function () {
  modal.classList.add('open-modal');
});

closeBtn.addEventListener('click', function () {
  modal.classList.remove('open-modal');
});`,
    reactSnippet: `{isOpen && (
  <div className="backdrop" onClick={() => setIsOpen(false)}>
    <div
      role="dialog"
      aria-modal="true"
      onClick={(e) => e.stopPropagation()}
    >
      <button onClick={() => setIsOpen(false)}>Close</button>
    </div>
  </div>
)}`,
  },
  {
    id: 'questions',
    number: '07',
    title: 'Questions',
    shortTitle: 'Questions',
    category: 'UI Patterns',
    difficulty: 'Core',
    folder: '07-questions',
    summary: 'FAQ accordion that smoothly expands answers with an option to allow either a single open item or multiple open items.',
    hooksUsed: ['useState'],
    originalConcepts: ['DOM traversal', 'Closing sibling items', 'Toggle state per card'],
    reactHighlights: [
      'Replaces imperative parentElement DOM walking with a typed array of open IDs.',
      'Mode switch lets users compare single-open vs multi-open accordion UX.',
      'Smooth CSS grid-row transition animates expansion without hardcoded heights.',
    ],
    keyShift: 'Manual sibling loops over querySelectorAll(".question") become one pure state reducer.',
    vanillaSnippet: `questions.forEach(function (question) {
  const btn = question.querySelector('.question-btn');
  btn.addEventListener('click', function () {
    questions.forEach(function (item) {
      if (item !== question) item.classList.remove('show-text');
    });
    question.classList.toggle('show-text');
  });
});`,
    reactSnippet: `const [openIds, setOpenIds] = useState<string[]>(['faq-1']);

const toggleItem = (id: string) => {
  setOpenIds((prev) => {
    const isOpen = prev.includes(id);
    if (singleOpen) return isOpen ? [] : [id];
    return isOpen ? prev.filter((item) => item !== id) : [...prev, id];
  });
};`,
  },
  {
    id: 'menu',
    number: '08',
    title: 'Menu',
    shortTitle: 'Menu',
    category: 'Data & Forms',
    difficulty: 'Core',
    folder: '08-menu',
    summary: 'Filterable restaurant menu with 12 dishes, dynamic category tabs, dietary filters, sorting, search, and tabular pricing.',
    hooksUsed: ['useState', 'useMemo'],
    originalConcepts: ['Array.prototype.reduce / Set', 'Array.prototype.filter', 'Dynamic rendering'],
    reactHighlights: [
      'Categories and per-category counts derive automatically via useMemo.',
      'Combines category tabs, dietary filter (Vegetarian / Gluten-Free), keyword search, and sorting.',
      'Tabular numerals keep prices, calories, and prep times aligned vertically.',
    ],
    keyShift: 'String-concatenated innerHTML rendering becomes memoized JSX mapped from typed menu items.',
    vanillaSnippet: `function displayMenuItems(items) {
  const html = items.map((item) => \`
    <article class="menu-item">
      <img src="\${item.img}" alt="\${item.title}" />
      <h4>\${item.title}</h4>
      <span>$\${item.price}</span>
    </article>\`
  ).join('');
  sectionCenter.innerHTML = html;
}`,
    reactSnippet: `const filtered = useMemo(() =>
  MENU_ITEMS
    .filter((item) => category === 'All' || item.category === category)
    .filter((item) => dietary === 'All' || item.dietary.includes(dietary))
    .filter((item) => matchesSearch(item, query))
    .sort(sortComparators[sortBy]),
  [category, dietary, query, sortBy]
);`,
  },
  {
    id: 'video',
    number: '09',
    title: 'Video',
    shortTitle: 'Video',
    category: 'Media & Motion',
    difficulty: 'Core',
    folder: '09-video',
    summary: 'Ambient hero showcase featuring a tactile Play/Pause switch and a replayable preloader veil using GPU-composited motion.',
    hooksUsed: ['useState', 'useEffect'],
    originalConcepts: ['Preloader fade-out', 'Play / Pause switch control', 'Window load timing'],
    reactHighlights: [
      'Uses CSS compositor-only Ken Burns motion over local photography for reliable playback.',
      'Replay Preloader button demonstrates the initial loading transition on demand.',
      'Sliding switch control communicates Play and Pause state with explicit text and icon.',
    ],
    keyShift: 'Imperative video.play()/pause() calls become declarative animation state and timed preloader cleanup.',
    vanillaSnippet: `btn.addEventListener('click', function () {
  if (!btn.classList.contains('slide')) {
    btn.classList.add('slide');
    video.pause();
  } else {
    btn.classList.remove('slide');
    video.play();
  }
});`,
    reactSnippet: `const [isPlaying, setIsPlaying] = useState(true);
const [isLoading, setIsLoading] = useState(false);

useEffect(() => {
  if (!isLoading) return;
  const timer = window.setTimeout(() => setIsLoading(false), 1200);
  return () => window.clearTimeout(timer);
}, [isLoading]);`,
  },
  {
    id: 'scroll',
    number: '10',
    title: 'Scroll',
    shortTitle: 'Scroll',
    category: 'Media & Motion',
    difficulty: 'Applied',
    folder: '10-scroll',
    summary: 'Multi-section landing preview demonstrating sticky navbar transition on scroll, active section spy, smooth anchor scrolling, and back-to-top.',
    hooksUsed: ['useState', 'useRef', 'useEffect'],
    originalConcepts: ['getBoundingClientRect / scrollTop', 'Fixed navbar trigger', 'Smooth anchor scrolling', 'Dynamic footer year'],
    reactHighlights: [
      'Scoped inside a scrollable container ref so scrolling updates only the demo navbar.',
      'Passive scroll listener updates both the sticky surface style and active section link.',
      'Back-to-top button appears cleanly after scrolling past the hero threshold.',
    ],
    keyShift: 'Global window scroll offsets become a ref-scoped passive listener syncing navbar contrast and active spy state.',
    vanillaSnippet: `window.addEventListener('scroll', function () {
  const scrollHeight = window.pageYOffset;
  const navHeight = navbar.getBoundingClientRect().height;
  navbar.classList.toggle('fixed-nav', scrollHeight > navHeight);
  topLink.classList.toggle('show-link', scrollHeight > 500);
});`,
    reactSnippet: `useEffect(() => {
  const el = containerRef.current;
  if (!el) return;
  const onScroll = () => {
    setScrolled(el.scrollTop > 48);
    setShowTop(el.scrollTop > 240);
  };
  el.addEventListener('scroll', onScroll, { passive: true });
  return () => el.removeEventListener('scroll', onScroll);
}, []);`,
  },
  {
    id: 'tabs',
    number: '11',
    title: 'Tabs',
    shortTitle: 'Tabs',
    category: 'UI Patterns',
    difficulty: 'Core',
    folder: '11-tabs',
    summary: 'Content switcher pairing editorial photography with History, Vision, and Goals panels and full ARIA tab semantics.',
    hooksUsed: ['useState'],
    originalConcepts: ['data-id attributes', 'Active class swapping', 'Panel visibility'],
    reactHighlights: [
      'Typed TabId union replaces untyped HTML data-id attribute lookups.',
      'Includes keyboard Left/Right arrow navigation between tab triggers.',
      'Semantic role="tablist", role="tab", and role="tabpanel" wiring.',
    ],
    keyShift: 'Event delegation over data-id attributes turns into strongly typed activeId state with keyboard arrow support.',
    vanillaSnippet: `about.addEventListener('click', function (e) {
  const id = e.target.dataset.id;
  if (id) {
    btns.forEach((btn) => btn.classList.remove('active'));
    e.target.classList.add('active');
    articles.forEach((a) => a.classList.remove('active'));
    document.getElementById(id).classList.add('active');
  }
});`,
    reactSnippet: `const [activeId, setActiveId] = useState<TabId>('history');
const activeTab = ABOUT_TABS.find((t) => t.id === activeId)!;

{ABOUT_TABS.map((tab) => (
  <button
    role="tab"
    aria-selected={tab.id === activeId}
    onClick={() => setActiveId(tab.id)}
  >
    {tab.label}
  </button>
))}`,
  },
  {
    id: 'countdown-timer',
    number: '12',
    title: 'Countdown Timer',
    shortTitle: 'Countdown',
    category: 'Media & Motion',
    difficulty: 'Applied',
    folder: '12-countdown-timer',
    summary: 'Real-time giveaway countdown with custom date/time picker, editable event title, quick test presets, and zero-padded tabular digits.',
    hooksUsed: ['useState', 'useEffect', 'useMemo'],
    originalConcepts: ['Date timestamps', 'setInterval cleanup', 'Modulo time math', 'Zero padding'],
    reactHighlights: [
      'Automatic clearInterval cleanup inside useEffect prevents memory leaks.',
      'Custom datetime-local input and editable event name let you test any real deadline.',
      'Tabular monospace numerals keep every second rock-steady without layout jitter.',
    ],
    keyShift: 'Manual DOM updates inside setInterval become a reactive nowMs tick from which days/hours/mins/secs are derived.',
    vanillaSnippet: `function getRemainingTime() {
  const t = futureTime - new Date().getTime();
  const days = Math.floor(t / oneDay);
  const hours = Math.floor((t % oneDay) / oneHour);
  items.forEach((item, i) => {
    item.innerHTML = format(values[i]);
  });
}
let countdown = setInterval(getRemainingTime, 1000);`,
    reactSnippet: `useEffect(() => {
  const id = window.setInterval(() => setNowMs(Date.now()), 1000);
  return () => window.clearInterval(id);
}, []);

const remaining = Math.max(0, targetMs - nowMs);
const days = Math.floor(remaining / MS_DAY);
const hours = Math.floor((remaining % MS_DAY) / MS_HOUR);`,
  },
  {
    id: 'lorem-ipsum',
    number: '13',
    title: 'Lorem Ipsum',
    shortTitle: 'Lorem Ipsum',
    category: 'Data & Forms',
    difficulty: 'Core',
    folder: '13-lorem-ipsum',
    summary: 'Controlled form generator producing 1 to 9 themed placeholder paragraphs with validation notice and one-click clipboard copy.',
    hooksUsed: ['useState'],
    originalConcepts: ['Form submit preventDefault', 'parseInt validation', 'Array.slice'],
    reactHighlights: [
      'Handles empty, negative, or out-of-range inputs with a clear inline helper message.',
      'Adds theme switcher (Classics, Design, Engineering) alongside classic behavior.',
      'One-click copy joins generated paragraphs with double line breaks.',
    ],
    keyShift: 'Reading input.value on submit becomes a controlled form with typed copy styles and clipboard feedback.',
    vanillaSnippet: `form.addEventListener('submit', function (e) {
  e.preventDefault();
  const value = parseInt(amount.value);
  if (isNaN(value) || value < 0 || value > 9) {
    result.innerHTML = \`<p>\${text[random]}</p>\`;
  } else {
    result.innerHTML = text.slice(0, value).map((p) => \`<p>\${p}</p>\`).join('');
  }
});`,
    reactSnippet: `const handleSubmit = (event: FormEvent) => {
  event.preventDefault();
  const parsed = Number.parseInt(amountInput, 10);
  if (Number.isNaN(parsed) || parsed < 1 || parsed > 9) {
    setParagraphs([pool[Math.floor(Math.random() * pool.length)]]);
    setNotice('Enter a number between 1 and 9.');
    return;
  }
  setParagraphs(pool.slice(0, parsed));
};`,
  },
  {
    id: 'grocery-bud',
    number: '14',
    title: 'Grocery Bud',
    shortTitle: 'Grocery Bud',
    category: 'Data & Forms',
    difficulty: 'Applied',
    folder: '14-grocery-bud',
    summary: 'Full CRUD shopping list with quantities, categories, inline editing, localStorage persistence, and Markdown/JSON export.',
    hooksUsed: ['useState', 'useEffect', 'useRef', 'useMemo'],
    originalConcepts: ['CRUD list operations', 'localStorage JSON sync', 'Timed alert banners', 'Edit mode state'],
    reactHighlights: [
      'Supports item quantities, aisle categories, category filtering, and purchased check-off.',
      'Lazy state initializer loads localStorage safely once on mount without flicker.',
      'Export toolbar copies clean Markdown checklists or downloads JSON/TXT files.',
    ],
    keyShift: 'Separate DOM creation and manual localStorage helper calls unify around a single persisted items array.',
    vanillaSnippet: `function addItem(e) {
  e.preventDefault();
  const value = grocery.value;
  const id = new Date().getTime().toString();
  if (value && !editFlag) {
    createListItem(id, value);
    addToLocalStorage(id, value);
  }
}`,
    reactSnippet: `const [items, setItems] = useState<GroceryItem[]>(loadInitialItems);

useEffect(() => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}, [items]);

const updateQty = (id: string, delta: number) =>
  setItems((prev) =>
    prev.map((it) => it.id === id ? { ...it, quantity: Math.max(1, it.quantity + delta) } : it)
  );`,
  },
  {
    id: 'slider',
    number: '15',
    title: 'Slider',
    shortTitle: 'Slider',
    category: 'Media & Motion',
    difficulty: 'Core',
    folder: '15-slider',
    summary: 'Horizontal slide carousel featuring GPU-accelerated translateX transitions, wrap-around arrows, pagination dots, and auto-play toggle.',
    hooksUsed: ['useState', 'useEffect'],
    originalConcepts: ['CSS transform translateX', 'Carousel bounds logic', 'Dynamic controls'],
    reactHighlights: [
      'Single CSS transform track moves all slides smoothly on the GPU.',
      'Pagination dots and optional auto-advance pause cleanly on user interaction.',
      'Keyboard Left/Right navigation support inside the focused stage.',
    ],
    keyShift: 'Mutating slide.style.transform inside a loop reduces to one translateX expression on the flex track.',
    vanillaSnippet: `slides.forEach((slide, index) => {
  slide.style.left = \`\${index * 100}%\`;
});

function carousel() {
  slides.forEach((slide) => {
    slide.style.transform = \`translateX(-\${counter * 100}%)\`;
  });
}`,
    reactSnippet: `const [index, setIndex] = useState(0);

<div
  className="flex transition-transform duration-300"
  style={{ transform: \`translateX(-\${index * 100}%)\` }}
>
  {SLIDES.map((slide) => <Slide key={slide.id} {...slide} />)}
</div>`,
  },
  {
    id: 'weather-fx',
    number: '16',
    title: 'Weather & FX API',
    shortTitle: 'Weather & FX',
    category: 'Data & Forms',
    difficulty: 'Applied',
    folder: '16-weather-fx',
    summary: 'Live REST API client fetching Open-Meteo city forecasts and Open Exchange Rates FX conversions with AbortController cleanup and retry.',
    hooksUsed: ['useState', 'useEffect', 'useCallback'],
    originalConcepts: ['fetch() & async/await', 'AbortController cancellation', 'Loading & error states', 'JSON normalization'],
    reactHighlights: [
      'AbortController inside useEffect cleanup prevents stale responses when switching cities or currencies rapidly.',
      'Dual-mode segmented interface combines live FX conversions (USD, EUR, GBP, AZN) with 3-day Open-Meteo forecasts.',
      'Explicit loading, empty, and retryable error states give reliable feedback on flaky networks.',
    ],
    keyShift: 'Manual request-sequence tracking in imperative fetch callbacks becomes declarative effect cleanup with AbortController.',
    vanillaSnippet: `let controller = null;

async function loadWeather(lat, lon) {
  if (controller) controller.abort();
  controller = new AbortController();
  statusEl.textContent = 'Loading...';
  const res = await fetch(\`https://api.open-meteo.com/v1/forecast?latitude=\${lat}&longitude=\${lon}&current=temperature_2m\`, {
    signal: controller.signal,
  });
  const data = await res.json();
  tempEl.textContent = \`\${Math.round(data.current.temperature_2m)}°C\`;
}`,
    reactSnippet: `useEffect(() => {
  const controller = new AbortController();
  setLoading(true);
  fetchLiveWeather(city, controller.signal)
    .then(setWeather)
    .catch((err) => {
      if (err.name !== 'AbortError') setError(err.message);
    })
    .finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
  return () => controller.abort();
}, [city]);`,
  },
];

export const PROJECT_CATEGORIES: Array<'All' | ProjectCategory> = [
  'All',
  'State & Events',
  'UI Patterns',
  'Data & Forms',
  'Media & Motion',
];
