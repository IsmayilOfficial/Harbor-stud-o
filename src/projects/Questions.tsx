import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'faq-1',
    question: 'Do you accept all major credit cards?',
    answer:
      'Yes. Visa, Mastercard, American Express, and major digital wallets are supported at checkout with automatic receipt emails after payment settles.',
  },
  {
    id: 'faq-2',
    question: 'Do you support local farmers and independent makers?',
    answer:
      'Over 80% of our seasonal ingredients and pantry goods are sourced directly from family-owned farms and small workshops within 120 miles.',
  },
  {
    id: 'faq-3',
    question: 'Do you use organic ingredients?',
    answer:
      'Yes, all core produce, dairy, and whole grains are certified organic whenever seasonal supply permits. Supplier origins are listed on every item card.',
  },
  {
    id: 'faq-4',
    question: 'How does single-open accordion mode work in React?',
    answer:
      'Instead of querying sibling DOM nodes to remove classes, the parent component stores an array of open question IDs. When single-open mode is enabled, opening a new question replaces the array with just that ID.',
  },
];

export function Questions() {
  const [singleOpen, setSingleOpen] = useState(true);
  const [openIds, setOpenIds] = useState<string[]>(['faq-1']);

  const toggleItem = (id: string) => {
    setOpenIds((prev) => {
      const isCurrentlyOpen = prev.includes(id);
      if (singleOpen) {
        return isCurrentlyOpen ? [] : [id];
      }
      return isCurrentlyOpen ? prev.filter((item) => item !== id) : [...prev, id];
    });
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
          General questions
        </h3>

        <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => {
              setSingleOpen(true);
              setOpenIds((prev) => (prev.length > 1 ? [prev[0]] : prev));
            }}
            className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              singleOpen
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            Single open
          </button>
          <button
            type="button"
            onClick={() => setSingleOpen(false)}
            className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              !singleOpen
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            Multi open
          </button>
        </div>
      </div>

      <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
        {FAQ_ITEMS.map((item) => {
          const isOpen = openIds.includes(item.id);
          return (
            <article key={item.id}>
              <button
                type="button"
                onClick={() => toggleItem(item.id)}
                aria-expanded={isOpen}
                aria-controls={`${item.id}-panel`}
                className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-slate-50/80 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-600 dark:hover:bg-slate-800/50"
              >
                <span className="text-base font-medium text-slate-900 dark:text-slate-100">
                  {item.question}
                </span>
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border transition-colors ${
                    isOpen
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                  }`}
                  aria-hidden="true"
                >
                  {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                </span>
              </button>

              <div
                id={`${item.id}-panel`}
                role="region"
                className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                  isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <p className="px-6 pb-5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.answer}
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
