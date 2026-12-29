import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { GENERATED_ASSETS } from '../data/projects';
import { MediaFrame } from '../components/MediaFrame';

type DietaryTag = 'Vegetarian' | 'Gluten-Free';
type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'title';

interface MenuItem {
  id: number;
  title: string;
  category: 'Breakfast' | 'Lunch' | 'Shakes' | 'Dinner';
  price: number;
  calories: number;
  prepMins: number;
  dietary: DietaryTag[];
  image?: string;
  fallbackTone: string;
  desc: string;
}

const MENU_ITEMS: readonly MenuItem[] = [
  {
    id: 1,
    title: 'Buttermilk Pancakes',
    category: 'Breakfast',
    price: 15.99,
    calories: 640,
    prepMins: 14,
    dietary: ['Vegetarian'],
    image: GENERATED_ASSETS.pancakes,
    fallbackTone: 'from-amber-100 to-orange-100 dark:from-amber-950/60 dark:to-orange-950/40',
    desc: 'Tall stack of fluffy golden buttermilk pancakes topped with whipped cream, fresh blueberries, and warm maple syrup.',
  },
  {
    id: 2,
    title: 'Diner Double Burger',
    category: 'Lunch',
    price: 13.99,
    calories: 820,
    prepMins: 16,
    dietary: [],
    image: GENERATED_ASSETS.burger,
    fallbackTone: 'from-stone-200 to-amber-100 dark:from-stone-800 dark:to-amber-950/40',
    desc: 'Double seared beef patties with melted aged cheddar, crisp lettuce, ripe tomato, and shoestring herb fries.',
  },
  {
    id: 3,
    title: 'Strawberry Milkshake',
    category: 'Shakes',
    price: 6.99,
    calories: 420,
    prepMins: 5,
    dietary: ['Vegetarian', 'Gluten-Free'],
    image: GENERATED_ASSETS.milkshake,
    fallbackTone: 'from-rose-100 to-pink-100 dark:from-rose-950/50 dark:to-pink-950/30',
    desc: 'Hand-spun classic vanilla ice cream blended with peak-season strawberries and finished with whipped cream.',
  },
  {
    id: 4,
    title: 'Country Delight',
    category: 'Breakfast',
    price: 20.99,
    calories: 710,
    prepMins: 18,
    dietary: ['Vegetarian'],
    fallbackTone: 'from-amber-100 to-yellow-50 dark:from-amber-950/50 dark:to-slate-900',
    desc: 'Farm-fresh pasture eggs, toasted sourdough country loaf, crispy roasted potatoes, and house herb butter.',
  },
  {
    id: 5,
    title: 'Egg Attack Brioche',
    category: 'Lunch',
    price: 22.99,
    calories: 760,
    prepMins: 15,
    dietary: [],
    fallbackTone: 'from-slate-200 to-slate-100 dark:from-slate-800 dark:to-slate-900',
    desc: 'Soft-poached egg over seared griddle patty with caramelized onions and peppercorn aioli on toasted brioche.',
  },
  {
    id: 6,
    title: 'Oreo Dream Shake',
    category: 'Shakes',
    price: 8.99,
    calories: 590,
    prepMins: 6,
    dietary: ['Vegetarian'],
    fallbackTone: 'from-slate-200 to-zinc-100 dark:from-slate-800 dark:to-zinc-900',
    desc: 'Thick cookies-and-cream malt shake swirled with dark cocoa fudge and crisp wafer crumble.',
  },
  {
    id: 7,
    title: 'Bacon Overflow',
    category: 'Breakfast',
    price: 11.49,
    calories: 680,
    prepMins: 12,
    dietary: ['Gluten-Free'],
    fallbackTone: 'from-orange-100 to-amber-50 dark:from-orange-950/40 dark:to-slate-900',
    desc: 'Crisp applewood-smoked bacon, scrambled farm eggs, roasted tomatoes, and skillet breakfast potatoes.',
  },
  {
    id: 8,
    title: 'Harvest Grain Bowl',
    category: 'Lunch',
    price: 14.5,
    calories: 490,
    prepMins: 10,
    dietary: ['Vegetarian', 'Gluten-Free'],
    fallbackTone: 'from-emerald-100 to-teal-50 dark:from-emerald-950/40 dark:to-slate-900',
    desc: 'Warm quinoa, charred sweet potato, avocado, pickled shallots, toasted pepitas, and lemon tahini dressing.',
  },
  {
    id: 9,
    title: 'Salted Caramel Shake',
    category: 'Shakes',
    price: 7.49,
    calories: 480,
    prepMins: 5,
    dietary: ['Vegetarian', 'Gluten-Free'],
    fallbackTone: 'from-amber-100 to-stone-100 dark:from-amber-950/40 dark:to-stone-900',
    desc: 'House-made amber caramel ribboned through sweet cream gelato and finished with flaky sea salt.',
  },
  {
    id: 10,
    title: 'Steak Dinner Plate',
    category: 'Dinner',
    price: 39.99,
    calories: 880,
    prepMins: 24,
    dietary: ['Gluten-Free'],
    fallbackTone: 'from-stone-200 to-slate-200 dark:from-stone-900 dark:to-slate-800',
    desc: 'Char-grilled strip steak finished with rosemary garlic butter alongside charred broccolini and smashed potatoes.',
  },
  {
    id: 11,
    title: 'Roasted Tomato Pasta',
    category: 'Dinner',
    price: 16.99,
    calories: 610,
    prepMins: 17,
    dietary: ['Vegetarian'],
    fallbackTone: 'from-rose-100 to-amber-50 dark:from-rose-950/40 dark:to-slate-900',
    desc: 'Comforting skillet pasta tossed in slow-simmered roasted tomato sauce, fresh basil, and aged parmesan.',
  },
  {
    id: 12,
    title: 'Pan-Seared Salmon',
    category: 'Dinner',
    price: 28.5,
    calories: 560,
    prepMins: 20,
    dietary: ['Gluten-Free'],
    fallbackTone: 'from-sky-100 to-slate-100 dark:from-sky-950/40 dark:to-slate-900',
    desc: 'Crisp-skinned wild salmon served over herbed fennel slaw with lemon caper butter and charred asparagus.',
  },
];

export function Menu() {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [dietaryFilter, setDietaryFilter] = useState<'All' | DietaryTag>('All');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [query, setQuery] = useState('');

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    counts.set('All', MENU_ITEMS.length);
    for (const item of MENU_ITEMS) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    }
    return Array.from(counts.entries());
  }, []);

  const filteredItems = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const list = MENU_ITEMS.filter((item) => {
      const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
      const matchesDietary =
        dietaryFilter === 'All' || item.dietary.includes(dietaryFilter);
      const matchesSearch =
        !normalized ||
        item.title.toLowerCase().includes(normalized) ||
        item.desc.toLowerCase().includes(normalized);
      return matchesCategory && matchesDietary && matchesSearch;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'title') return [...list].sort((a, b) => a.title.localeCompare(b.title));
    return list;
  }, [activeCategory, dietaryFilter, query, sortBy]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900"
          role="tablist"
          aria-label="Filter menu by category"
        >
          {categoryCounts.map(([category, count]) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={activeCategory === category}
              onClick={() => setActiveCategory(category)}
              className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                activeCategory === category
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              {category}{' '}
              <span className="font-mono text-[11px] opacity-60 tabular-nums">{count}</span>
            </button>
          ))}
        </div>

        <label className="relative block w-full lg:w-60">
          <span className="sr-only">Search menu items</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter dishes..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </label>
      </div>

      {/* Secondary dietary & sort row */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 text-xs dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-slate-500 dark:text-slate-400">Dietary:</span>
          {(['All', 'Vegetarian', 'Gluten-Free'] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setDietaryFilter(option)}
              className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                dietaryFilter === option
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              {option}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="menu-sort" className="text-slate-500 dark:text-slate-400">
            Sort by:
          </label>
          <select
            id="menu-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to high</option>
            <option value="price-desc">Price: High to low</option>
            <option value="title">Alphabetical</option>
          </select>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            No menu items match your filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('All');
              setDietaryFilter('All');
              setQuery('');
            }}
            className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:flex-row"
            >
              {item.image ? (
                <MediaFrame
                  src={item.image}
                  alt={item.title}
                  className="h-40 w-full shrink-0 rounded-xl sm:h-32 sm:w-36"
                  fallbackLabel={item.title}
                />
              ) : (
                <div
                  className={`flex h-40 w-full shrink-0 flex-col items-center justify-center rounded-xl bg-gradient-to-br p-3 text-center sm:h-32 sm:w-36 ${item.fallbackTone}`}
                >
                  <span className="font-display text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {item.category}
                  </span>
                  <span className="mt-1 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                    No. {String(item.id).padStart(2, '0')}
                  </span>
                </div>
              )}

              <div className="flex flex-1 flex-col justify-between gap-2">
                <div>
                  <div className="flex items-baseline justify-between gap-2 border-b border-slate-100 pb-2 dark:border-slate-800">
                    <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                      {item.title}
                    </h3>
                    <span className="font-mono text-sm font-semibold text-blue-600 tabular-nums dark:text-blue-400">
                      ${item.price.toFixed(2)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.desc}
                  </p>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono tabular-nums">{item.calories} kcal</span>
                  <span aria-hidden="true"> · </span>
                  <span className="font-mono tabular-nums">{item.prepMins} min</span>
                  {item.dietary.length > 0 ? (
                    <>
                      <span aria-hidden="true"> · </span>
                      <span>{item.dietary.join(', ')}</span>
                    </>
                  ) : null}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
