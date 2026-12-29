import { useState, type FormEvent } from 'react';
import { Check, Copy } from 'lucide-react';

type CopyStyle = 'pastry' | 'design' | 'engineering';

const PARAGRAPH_POOLS: Record<CopyStyle, readonly string[]> = {
  pastry: [
    'Jelly sweet roll jelly beans biscuit pie macaroon chocolate donut. Carrot cake caramels pie sweet apple pie tiramisu carrot cake. Marzipan marshmallow croissant tootsie roll lollipop. Cupcake lemon drops bear claw gummies.',
    'Next level tbh everyday carry, blog copper mug forage kitsch roof party pickled hammock kale chips tofu. Etsy shoreditch 8-bit microdosing, XOXO viral butcher banh mi humblebrag listicle.',
    'Zombie ipsum reversus ab viral inferno, nam rick grimes malum cerebro. De carne lumbering animata corpora quaeritis. Summus brains sit, morbo vel maleficia.',
    'Cupcake ipsum dolor sit amet. Biscuit fruitcake jelly-o croissant cake soufflé wafer candy. Liquorice jelly beans sweet roll ice cream tart chocolate bar brownie.',
    'Artisan sourdough starter folded gently into high-hydration dough, rested overnight in cool linen bannetons until deeply blistered and caramelized on the hearth stone.',
    'Brioche toast brushed with cultured butter, topped with roasted figs, wildflower honey, and crushed toasted pistachios for a slow Sunday morning plate.',
    'Brown butter chocolate chunk cookies edged with flaky sea salt, chilled for twenty-four hours to deepen toffee notes and keep the centers softly chewy.',
    'Warm cardamom buns twisted by hand and dusted with pearl sugar beside a bright pour-over coffee brewed from washed Ethiopian heirloom beans.',
    'Tart Meyer lemon curd layered beneath toasted meringue peaks inside a crisp almond pâte sucrée shell chilled just long enough to slice cleanly.',
  ],
  design: [
    'Thoughtful spacing guides the eye before a single word is read. Generous margins and disciplined alignment allow dense tools to remain calm and approachable under pressure.',
    'Every interface control should reward curiosity with immediate, predictable feedback. Hover highlights, focus outlines, and gentle settling curves reassure users where their next action leads.',
    'Strong typographic contrast creates hierarchy without cluttering the screen with extra borders or shadows. Two well-paired families often outlast a dozen decorative styles.',
    'Accessibility begins during layout sketching, not after launch. High-contrast labels, keyboard navigation, and clear error states help every person work faster.',
    'Design systems succeed when components stay small and composable. Predictable props and semantic tokens let teams ship new features without reinventing spacing math.',
    'Consistent visual rhythm balances information-heavy panels with moments of quiet whitespace, preventing decision fatigue across long workflows.',
    'Color works best as a quiet signal reserved for primary actions and real status changes. Neutral surfaces give photographs, charts, and content room to breathe.',
    'Mobile and desktop layouts share the same information priority while adapting density gracefully so primary actions stay comfortably within reach.',
    'Empty states are an opportunity to teach rather than disappoint. Explain clearly what will appear and offer one direct button to create the first entry.',
  ],
  engineering: [
    'Replacing imperative DOM queries with typed state eliminates an entire class of subtle bugs. Components declare what the UI should look like for every state, and React handles the transitions.',
    'Clean side effects always return a cleanup function. Canceling intervals, aborting requests, and removing listeners keeps long-running applications responsive and leak-free.',
    'Narrow union types turn invalid states into compile-time errors before code ever reaches a browser. Modeling explicit modes simplifies conditional rendering across the entire tree.',
    'Derived values computed with useMemo stay synchronized automatically without duplicating source data into redundant state variables that drift out of sync.',
    'Small pure helper functions make formatting, filtering, and date math straightforward to reason about and test independently from visual components.',
    'Persisting local preferences through lazy state initializers reads storage exactly once on mount while avoiding unnecessary layout flashes during initial hydration.',
    'Keyboard shortcuts and ARIA attributes cost very little effort when built directly beside the click handlers they mirror, dramatically improving daily usability.',
    'Compositor-only transforms and opacity transitions stay silky even on modest laptops because they avoid triggering expensive layout recalculations every frame.',
    'Readable error messages paired with safe fallback values keep interactive demos resilient when users test boundary numbers or clear required form fields.',
  ],
};

export function LoremIpsum() {
  const [style, setStyle] = useState<CopyStyle>('pastry');
  const [amountInput, setAmountInput] = useState('3');
  const [notice, setNotice] = useState<string | null>(null);
  const [paragraphs, setParagraphs] = useState<string[]>(() => PARAGRAPH_POOLS.pastry.slice(0, 3));
  const [copied, setCopied] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const pool = PARAGRAPH_POOLS[style];
    const parsed = Number.parseInt(amountInput, 10);

    if (Number.isNaN(parsed) || parsed < 1 || parsed > 9) {
      const randomOne = pool[Math.floor(Math.random() * pool.length)];
      setParagraphs([randomOne]);
      setNotice('Enter a number between 1 and 9. Showing 1 random paragraph instead.');
    } else {
      setParagraphs(pool.slice(0, parsed));
      setNotice(null);
    }
    setCopied(false);
  };

  const handleCopyAll = async () => {
    try {
      await navigator.clipboard.writeText(paragraphs.join('\n\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-4">
          <label className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Paragraphs (1–9)
            </span>
            <input
              type="number"
              inputMode="numeric"
              value={amountInput}
              onChange={(event) => setAmountInput(event.target.value)}
              placeholder="3"
              className="w-28 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </label>

          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Text style
            </span>
            <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-950">
              {(
                [
                  { id: 'pastry', label: 'Classics' },
                  { id: 'design', label: 'Design' },
                  { id: 'engineering', label: 'Engineering' },
                ] as const
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setStyle(option.id)}
                  className={`whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    style === option.id
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="whitespace-nowrap rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            Generate
          </button>

          <button
            type="button"
            onClick={handleCopyAll}
            className="ml-auto inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? 'Copied' : 'Copy all'}</span>
          </button>
        </form>

        {notice ? (
          <p className="mt-4 rounded-lg bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
            {notice}
          </p>
        ) : null}
      </div>

      <article className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 sm:p-8 sm:text-base">
        {paragraphs.map((text, idx) => (
          <p key={`${idx}-${text.slice(0, 12)}`}>{text}</p>
        ))}
      </article>
    </div>
  );
}
