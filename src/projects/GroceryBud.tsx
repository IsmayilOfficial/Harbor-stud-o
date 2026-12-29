import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Check, Copy, Download, Minus, Pencil, Plus, Trash2 } from 'lucide-react';

const GROCERY_CATEGORIES = [
  'Produce',
  'Bakery',
  'Dairy & Eggs',
  'Pantry',
  'Beverages',
  'Other',
] as const;

type GroceryCategory = (typeof GROCERY_CATEGORIES)[number];

interface GroceryItem {
  id: string;
  title: string;
  quantity: number;
  category: GroceryCategory;
  purchased: boolean;
}

interface AlertState {
  message: string;
  tone: 'success' | 'danger';
}

const STORAGE_KEY = 'js-basic-projects-grocery-bud-v2';

const DEFAULT_ITEMS: GroceryItem[] = [
  { id: 'seed-1', title: 'Sourdough loaf', quantity: 1, category: 'Bakery', purchased: false },
  { id: 'seed-2', title: 'Organic eggs', quantity: 12, category: 'Dairy & Eggs', purchased: false },
  { id: 'seed-3', title: 'Fresh blueberries', quantity: 2, category: 'Produce', purchased: true },
  { id: 'seed-4', title: 'Olive oil', quantity: 1, category: 'Pantry', purchased: false },
];

function isValidCategory(value: unknown): value is GroceryCategory {
  return typeof value === 'string' && (GROCERY_CATEGORIES as readonly string[]).includes(value);
}

function loadInitialItems(): GroceryItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_ITEMS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed
        .filter(
          (item): item is Record<string, unknown> =>
            typeof item === 'object' &&
            item !== null &&
            typeof item.id === 'string' &&
            typeof item.title === 'string'
        )
        .map((item) => ({
          id: String(item.id),
          title: String(item.title),
          quantity: typeof item.quantity === 'number' && item.quantity >= 1 ? item.quantity : 1,
          category: isValidCategory(item.category) ? item.category : 'Other',
          purchased: Boolean(item.purchased),
        }));
    }
    return DEFAULT_ITEMS;
  } catch {
    return DEFAULT_ITEMS;
  }
}

export function GroceryBud() {
  const [items, setItems] = useState<GroceryItem[]>(loadInitialItems);
  const [title, setTitle] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [category, setCategory] = useState<GroceryCategory>('Produce');
  const [activeFilter, setActiveFilter] = useState<'All' | GroceryCategory>('All');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [alert, setAlert] = useState<AlertState | null>(null);
  const [copiedExport, setCopiedExport] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage restrictions.
    }
  }, [items]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const showAlert = (message: string, tone: AlertState['tone']) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setAlert({ message, tone });
    timerRef.current = window.setTimeout(() => {
      setAlert(null);
      timerRef.current = null;
    }, 2200);
  };

  const resetForm = () => {
    setTitle('');
    setQuantity(1);
    setEditingId(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = title.trim();

    if (!trimmed) {
      showAlert('Please enter an item name.', 'danger');
      return;
    }

    const safeQty = Math.max(1, Math.min(99, quantity));

    if (editingId) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? { ...item, title: trimmed, quantity: safeQty, category }
            : item
        )
      );
      resetForm();
      showAlert('Item updated.', 'success');
      return;
    }

    const nextItem: GroceryItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: trimmed,
      quantity: safeQty,
      category,
      purchased: false,
    };
    setItems((prev) => [nextItem, ...prev]);
    setTitle('');
    setQuantity(1);
    showAlert('Item added to list.', 'success');
  };

  const startEdit = (item: GroceryItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setQuantity(item.quantity);
    setCategory(item.category);
    inputRef.current?.focus();
  };

  const updateItemQty = (id: string, delta: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(1, Math.min(99, item.quantity + delta)) }
          : item
      )
    );
  };

  const deleteItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    if (editingId === id) {
      resetForm();
    }
    showAlert('Item removed.', 'danger');
  };

  const togglePurchased = (id: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, purchased: !item.purchased } : item))
    );
  };

  const clearPurchased = () => {
    setItems((prev) => prev.filter((item) => !item.purchased));
    showAlert('Purchased items cleared.', 'danger');
  };

  const clearAll = () => {
    setItems([]);
    resetForm();
    showAlert('List cleared.', 'danger');
  };

  const visibleItems = useMemo(() => {
    if (activeFilter === 'All') return items;
    return items.filter((item) => item.category === activeFilter);
  }, [activeFilter, items]);

  const remainingCount = items.filter((item) => !item.purchased).length;
  const purchasedCount = items.length - remainingCount;
  const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleCopyMarkdown = async () => {
    if (items.length === 0) return;
    const lines = items.map(
      (item) => `- [${item.purchased ? 'x' : ' '}] ${item.title} (x${item.quantity}) — ${item.category}`
    );
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedExport(true);
      showAlert('Copied Markdown checklist.', 'success');
      window.setTimeout(() => setCopiedExport(false), 1800);
    } catch {
      showAlert('Could not copy checklist.', 'danger');
    }
  };

  const handleDownloadJson = () => {
    if (items.length === 0) return;
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'grocery-list.json';
    anchor.click();
    URL.revokeObjectURL(url);
    showAlert('Downloaded grocery-list.json.', 'success');
  };

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8">
      <div className="mb-3 min-h-[32px]">
        {alert ? (
          <p
            role="status"
            aria-live="polite"
            className={`rounded-lg px-3.5 py-1.5 text-center text-xs font-medium ${
              alert.tone === 'success'
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
            }`}
          >
            {alert.message}
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Grocery bud
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Quantities, categories, localStorage sync, and instant export.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyMarkdown}
            disabled={items.length === 0}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {copiedExport ? (
              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>{copiedExport ? 'Copied' : 'Copy list'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadJson}
            disabled={items.length === 0}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            <span>JSON</span>
          </button>
        </div>
      </div>

      {/* Add / Edit Form */}
      <form onSubmit={handleSubmit} className="mt-6 grid gap-2.5 sm:grid-cols-12">
        <label className="sm:col-span-5">
          <span className="sr-only">Grocery item name</span>
          <input
            ref={inputRef}
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Honeycrisp apples"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </label>

        <label className="sm:col-span-2">
          <span className="sr-only">Quantity</span>
          <input
            type="number"
            min={1}
            max={99}
            value={quantity}
            onChange={(event) => setQuantity(Math.max(1, Number.parseInt(event.target.value, 10) || 1))}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </label>

        <label className="sm:col-span-3">
          <span className="sr-only">Category</span>
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value as GroceryCategory)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            {GROCERY_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </label>

        <button
          type="submit"
          className="whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 sm:col-span-2"
        >
          {editingId ? 'Save' : 'Add'}
        </button>
      </form>

      {editingId ? (
        <div className="mt-2 flex justify-end">
          <button
            type="button"
            onClick={resetForm}
            className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
          >
            Cancel editing
          </button>
        </div>
      ) : null}

      {/* Category filter row */}
      <div className="mt-5 flex flex-wrap items-center gap-1 border-b border-slate-100 pb-3 dark:border-slate-800">
        {(['All', ...GROCERY_CATEGORIES] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveFilter(cat)}
            className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              activeFilter === cat
                ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {visibleItems.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center dark:border-slate-700">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {items.length === 0
              ? 'Your grocery list is empty. Add your first item above.'
              : `No items in ${activeFilter}.`}
          </p>
        </div>
      ) : (
        <ul className="mt-2 divide-y divide-slate-100 dark:divide-slate-800">
          {visibleItems.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3 sm:flex-nowrap"
            >
              <button
                type="button"
                onClick={() => togglePurchased(item.id)}
                className="flex min-w-0 flex-1 items-center gap-3 text-left"
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                    item.purchased
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800'
                  }`}
                  aria-hidden="true"
                >
                  {item.purchased ? <Check className="h-3.5 w-3.5 stroke-[2.5]" /> : null}
                </span>
                <div className="min-w-0">
                  <p
                    className={`truncate text-sm font-medium ${
                      item.purchased
                        ? 'text-slate-400 line-through dark:text-slate-500'
                        : 'text-slate-800 dark:text-slate-100'
                    }`}
                  >
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">{item.category}</p>
                </div>
              </button>

              <div className="flex shrink-0 items-center gap-2">
                <div className="inline-flex items-center rounded-md border border-slate-200 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => updateItemQty(item.id, -1)}
                    aria-label={`Decrease quantity for ${item.title}`}
                    className="inline-flex h-7 w-7 items-center justify-center text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="min-w-[26px] text-center font-mono text-xs font-medium text-slate-800 tabular-nums dark:text-slate-200">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateItemQty(item.id, 1)}
                    aria-label={`Increase quantity for ${item.title}`}
                    className="inline-flex h-7 w-7 items-center justify-center text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => startEdit(item)}
                  aria-label={`Edit ${item.title}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-blue-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-blue-400"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteItem(item.id)}
                  aria-label={`Delete ${item.title}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {items.length > 0 ? (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs dark:border-slate-800">
          <span className="font-mono text-slate-500 tabular-nums dark:text-slate-400">
            {remainingCount} remaining · {totalUnits} total units
          </span>
          <div className="flex items-center gap-4">
            {purchasedCount > 0 ? (
              <button
                type="button"
                onClick={clearPurchased}
                className="font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
              >
                Clear checked
              </button>
            ) : null}
            <button
              type="button"
              onClick={clearAll}
              className="font-medium text-rose-600 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300"
            >
              Clear all
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
