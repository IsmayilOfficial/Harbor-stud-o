import { useCallback, useState } from 'react';
import { ChevronLeft, ChevronRight, Quote, Shuffle, Star } from 'lucide-react';
import { GENERATED_ASSETS } from '../data/projects';
import { MediaFrame } from '../components/MediaFrame';

interface ReviewItem {
  id: number;
  name: string;
  job: string;
  company: string;
  rating: number;
  date: string;
  focusArea: string;
  image?: string;
  initials: string;
  avatarBg: string;
  text: string;
}

const REVIEWS: readonly ReviewItem[] = [
  {
    id: 1,
    name: 'Anna Johnson',
    job: 'Senior Frontend Developer',
    company: 'Northwind Studio',
    rating: 5,
    date: 'November 2026',
    focusArea: 'State & Events',
    image: GENERATED_ASSETS.annaPortrait,
    initials: 'AJ',
    avatarBg: 'bg-slate-800',
    text: 'Converting DOM manipulation exercises into typed React components immediately highlights how much simpler UI state becomes when data drives the view instead of manual query selectors.',
  },
  {
    id: 2,
    name: 'Marcus Jones',
    job: 'Product Designer',
    company: 'Harbor Systems',
    rating: 5,
    date: 'October 2026',
    focusArea: 'UI Patterns',
    image: GENERATED_ASSETS.marcusPortrait,
    initials: 'MJ',
    avatarBg: 'bg-blue-700',
    text: 'The clean layout rhythm and keyboard-friendly controls make these small patterns genuinely reusable in real client projects. Tabs, accordions, and modals never feel dated when built accessibly.',
  },
  {
    id: 3,
    name: 'Susan Smith',
    job: 'Web Engineer',
    company: 'Cinder Labs',
    rating: 5,
    date: 'October 2026',
    focusArea: 'Data & Forms',
    initials: 'SS',
    avatarBg: 'bg-emerald-700',
    text: 'I still recommend building all fifteen classic mini-projects from scratch to every new engineer on our team. Pairing them with TypeScript catches subtle edge cases like empty lists and invalid numbers right away.',
  },
  {
    id: 4,
    name: 'Bill Anderson',
    job: 'Engineering Lead',
    company: 'Redwood Digital',
    rating: 4,
    date: 'September 2026',
    focusArea: 'Media & Motion',
    initials: 'BA',
    avatarBg: 'bg-indigo-700',
    text: 'Seeing Grocery Bud sync cleanly with localStorage and the Countdown Timer clear its interval on unmount gives developers practical muscle memory for React hooks in under an hour.',
  },
  {
    id: 5,
    name: 'Elena Morales',
    job: 'Accessibility Specialist',
    company: 'Civic Web Group',
    rating: 5,
    date: 'September 2026',
    focusArea: 'Color & Contrast',
    initials: 'EM',
    avatarBg: 'bg-teal-700',
    text: 'Adding live WCAG contrast readouts to Color Flipper and full ARIA tab semantics to Tabs transforms beginner tutorials into genuinely thoughtful production patterns.',
  },
  {
    id: 6,
    name: 'Devon Patel',
    job: 'Staff UI Engineer',
    company: 'Kestrel Cloud',
    rating: 5,
    date: 'August 2026',
    focusArea: 'Code Comparisons',
    initials: 'DP',
    avatarBg: 'bg-amber-700',
    text: 'Comparing the vanilla app.js event listener side-by-side against the declarative React hook snippet makes the mental model click immediately for engineers transitioning from plain JavaScript.',
  },
];

export function Reviews() {
  const [index, setIndex] = useState(0);
  const current = REVIEWS[index];

  const handleNext = useCallback(() => {
    setIndex((prev) => (prev + 1) % REVIEWS.length);
  }, []);

  const handlePrev = useCallback(() => {
    setIndex((prev) => (prev - 1 + REVIEWS.length) % REVIEWS.length);
  }, []);

  const handleRandom = useCallback(() => {
    if (REVIEWS.length <= 1) return;
    let next = Math.floor(Math.random() * REVIEWS.length);
    if (next === index) {
      next = (index + 1) % REVIEWS.length;
    }
    setIndex(next);
  }, [index]);

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center dark:border-slate-800 dark:bg-slate-900 sm:px-10">
        <div className="relative mx-auto mb-5 h-28 w-28">
          {current.image ? (
            <MediaFrame
              src={current.image}
              alt={current.name}
              className="h-28 w-28 rounded-full border-2 border-slate-200 dark:border-slate-700"
              fallbackLabel={current.initials}
            />
          ) : (
            <div
              className={`flex h-28 w-28 items-center justify-center rounded-full border-2 border-slate-200 text-2xl font-semibold text-white dark:border-slate-700 ${current.avatarBg}`}
              aria-label={current.name}
            >
              {current.initials}
            </div>
          )}
          <div
            className="absolute right-0 top-0 flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-white shadow-sm"
            aria-hidden="true"
          >
            <Quote className="h-4 w-4 fill-current" />
          </div>
        </div>

        <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100">{current.name}</h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {current.job} <span aria-hidden="true">·</span> {current.company}
        </p>

        <div className="mt-3 flex items-center justify-center gap-1" aria-label={`Rated ${current.rating} out of 5 stars`}>
          {Array.from({ length: 5 }, (_, starIdx) => (
            <Star
              key={starIdx}
              className={`h-4 w-4 ${
                starIdx < current.rating
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-slate-200 dark:text-slate-700'
              }`}
              aria-hidden="true"
            />
          ))}
          <span className="ml-2 text-xs text-slate-400 dark:text-slate-500">
            {current.focusArea} <span aria-hidden="true">·</span> {current.date}
          </span>
        </div>

        <blockquote className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-slate-700 dark:text-slate-300">
          {current.text}
        </blockquote>

        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous review"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <span className="min-w-[48px] font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {index + 1} / {REVIEWS.length}
          </span>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next review"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={handleRandom}
          className="mt-5 inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-slate-900 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
        >
          <Shuffle className="h-4 w-4" aria-hidden="true" />
          <span>Surprise me</span>
        </button>
      </div>

      {/* Reviewer dot selector */}
      <div className="flex items-center justify-center gap-2" role="tablist" aria-label="Choose review">
        {REVIEWS.map((review, idx) => (
          <button
            key={review.id}
            type="button"
            role="tab"
            aria-selected={index === idx}
            aria-label={`View review by ${review.name}`}
            onClick={() => setIndex(idx)}
            className={`h-2.5 rounded-full transition-all ${
              index === idx
                ? 'w-7 bg-blue-600 dark:bg-blue-400'
                : 'w-2.5 bg-slate-300 hover:bg-slate-400 dark:bg-slate-700 dark:hover:bg-slate-600'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
