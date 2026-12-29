import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { GENERATED_ASSETS } from '../data/projects';

interface SlideItem {
  id: number;
  title: string;
  subtitle: string;
  image?: string;
  gradient?: string;
}

const SLIDES: readonly SlideItem[] = [
  {
    id: 1,
    title: 'Hardware Craft',
    subtitle: 'Minimalist studio photography paired with smooth GPU-composited slide transitions.',
    image: GENERATED_ASSETS.heroTech,
  },
  {
    id: 2,
    title: 'Morning Pancakes',
    subtitle: 'Slide two demonstrates image framing and consistent aspect containment.',
    image: GENERATED_ASSETS.pancakes,
  },
  {
    id: 3,
    title: 'Double Smash Burger',
    subtitle: 'Previous and next buttons wrap smoothly back to the first or final frame.',
    image: GENERATED_ASSETS.burger,
  },
  {
    id: 4,
    title: 'Clean Typography',
    subtitle: 'Slides work seamlessly with both high-resolution photography and clean typographic layouts.',
    gradient: 'from-slate-900 via-blue-950 to-slate-900',
  },
];

export function Slider() {
  const [index, setIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);

  useEffect(() => {
    if (!autoPlay) return;
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, 3500);
    return () => window.clearInterval(id);
  }, [autoPlay]);

  const goNext = () => {
    setIndex((prev) => (prev + 1) % SLIDES.length);
  };

  const goPrev = () => {
    setIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  };

  return (
    <div className="space-y-4">
      <div
        className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 dark:border-slate-800"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') goNext();
          if (event.key === 'ArrowLeft') goPrev();
        }}
        aria-roledescription="carousel"
        aria-label="Image slider"
      >
        <div
          className="flex h-[380px] transition-transform duration-300 ease-out sm:h-[420px]"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {SLIDES.map((slide) => (
            <div key={slide.id} className="relative h-full w-full shrink-0">
              {slide.image ? (
                <img
                  src={slide.image}
                  alt={slide.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className={`h-full w-full bg-gradient-to-br ${slide.gradient}`} />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />
              <div className="absolute bottom-8 left-8 right-8 text-white">
                <p className="font-mono text-xs text-slate-300 tabular-nums">
                  Slide 0{slide.id} / 0{SLIDES.length}
                </p>
                <h3 className="mt-1 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                  {slide.title}
                </h3>
                <p className="mt-2 max-w-lg text-sm text-slate-200">{slide.subtitle}</p>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous slide"
          className="absolute left-4 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-md transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={goNext}
          aria-label="Next slide"
          className="absolute right-4 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-md transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2" role="tablist" aria-label="Select slide">
          {SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={index === idx}
              aria-label={`Go to slide ${slide.id}`}
              onClick={() => setIndex(idx)}
              className={`h-2.5 rounded-full transition-all ${
                index === idx
                  ? 'w-7 bg-blue-600 dark:bg-blue-400'
                  : 'w-2.5 bg-slate-300 hover:bg-slate-400 dark:bg-slate-700 dark:hover:bg-slate-600'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => setAutoPlay((prev) => !prev)}
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-4 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {autoPlay ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          <span>{autoPlay ? 'Pause auto-play' : 'Auto-play'}</span>
        </button>
      </div>
    </div>
  );
}
