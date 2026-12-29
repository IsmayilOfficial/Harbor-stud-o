import { useEffect, useRef, useState } from 'react';
import { ArrowUp, Menu, X } from 'lucide-react';
import { GENERATED_ASSETS } from '../data/projects';

const SECTIONS = [
  { id: 'scroll-home', label: 'Home' },
  { id: 'scroll-about', label: 'About' },
  { id: 'scroll-services', label: 'Services' },
  { id: 'scroll-tours', label: 'Tours' },
] as const;

export function ScrollDemo() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('scroll-home');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleScroll = () => {
      const top = el.scrollTop;
      setScrolled(top > 48);
      setShowTop(top > 240);

      let current: string = SECTIONS[0].id;
      for (const section of SECTIONS) {
        const node = el.querySelector<HTMLElement>(`#${section.id}`);
        if (node && node.offsetTop - 96 <= top) {
          current = section.id;
        }
      }
      setActiveSection(current);
    };

    el.addEventListener('scroll', handleScroll, { passive: true });
    return () => el.removeEventListener('scroll', handleScroll);
  }, []);

  const jumpTo = (id: string) => {
    const container = containerRef.current;
    const target = container?.querySelector<HTMLElement>(`#${id}`);
    if (container && target) {
      container.scrollTo({ top: target.offsetTop - 64, behavior: 'smooth' });
    }
    setMenuOpen(false);
  };

  const scrollToTop = () => {
    containerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentYear = new Date().getFullYear();

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div
        ref={containerRef}
        className="relative h-[460px] overflow-y-auto scroll-smooth"
        aria-label="Scrollable website demo"
      >
        {/* Sticky demo navbar */}
        <header
          className={`sticky top-0 z-20 transition-colors duration-200 ${
            scrolled
              ? 'border-b border-slate-200 bg-white/95 text-slate-900 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/95 dark:text-slate-100'
              : 'bg-slate-900/40 text-white backdrop-blur-xs'
          }`}
        >
          <div className="flex items-center justify-between px-6 py-4">
            <span className="font-display text-base font-bold tracking-tight">Scroll Demo</span>

            <nav className="hidden items-center gap-6 sm:flex" aria-label="Scroll demo sections">
              {SECTIONS.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => jumpTo(section.id)}
                  className={`whitespace-nowrap text-sm font-medium transition-colors ${
                    activeSection === section.id
                      ? scrolled
                        ? 'text-blue-600 dark:text-blue-400'
                        : 'text-white underline underline-offset-4'
                      : scrolled
                      ? 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                      : 'text-white/80 hover:text-white'
                  }`}
                >
                  {section.label}
                </button>
              ))}
            </nav>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle section menu"
              aria-expanded={menuOpen}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md sm:hidden"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          {menuOpen ? (
            <div className="border-t border-slate-200/30 bg-white px-4 py-2 text-slate-900 sm:hidden dark:bg-slate-900 dark:text-slate-100">
              {SECTIONS.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => jumpTo(section.id)}
                  className="block w-full rounded px-3 py-2 text-left text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {section.label}
                </button>
              ))}
            </div>
          ) : null}
        </header>

        {/* Home hero */}
        <section
          id="scroll-home"
          className="relative -mt-14 flex h-[380px] flex-col items-center justify-center bg-slate-900 px-6 text-center text-white"
        >
          <img
            src={GENERATED_ASSETS.heroTech}
            alt="Scroll demo banner"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-slate-950/35" />
          <div className="relative z-10 max-w-md space-y-4">
            <h3 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Smooth scroll project
            </h3>
            <p className="text-sm leading-relaxed text-slate-200">
              Scroll inside this frame to watch the sticky header shift surface contrast and track the active section.
            </p>
            <button
              type="button"
              onClick={() => jumpTo('scroll-tours')}
              className="inline-flex whitespace-nowrap rounded-lg bg-white px-5 py-2 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100"
            >
              Explore tours
            </button>
          </div>
        </section>

        {/* About */}
        <section
          id="scroll-about"
          className="flex min-h-[260px] flex-col items-center justify-center bg-white px-8 py-14 text-center dark:bg-slate-900"
        >
          <h4 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
            About <span className="text-blue-600 dark:text-blue-400">us</span>
          </h4>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Scrolling adjusts the header background once past the hero offset so navigation links stay crisp and legible above light or dark sections alike.
          </p>
        </section>

        {/* Services */}
        <section
          id="scroll-services"
          className="flex min-h-[260px] flex-col items-center justify-center bg-slate-50 px-8 py-14 text-center dark:bg-slate-950"
        >
          <h4 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
            Our <span className="text-blue-600 dark:text-blue-400">services</span>
          </h4>
          <div className="mt-6 grid w-full max-w-lg gap-4 sm:grid-cols-3">
            {['Planning', 'Guides', 'Logistics'].map((item) => (
              <div
                key={item}
                className="rounded-xl border border-slate-200 bg-white px-4 py-5 text-sm font-medium text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              >
                {item}
              </div>
            ))}
          </div>
        </section>

        {/* Tours */}
        <section
          id="scroll-tours"
          className="flex min-h-[260px] flex-col items-center justify-center bg-white px-8 py-14 text-center dark:bg-slate-900"
        >
          <h4 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
            Featured <span className="text-blue-600 dark:text-blue-400">tours</span>
          </h4>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Clicking any navigation link uses smooth programmatic scrolling adjusted for the sticky header height so headings never land tucked beneath the bar.
          </p>
        </section>

        <footer className="border-t border-slate-200 bg-slate-900 px-6 py-8 text-center text-xs text-slate-300 dark:border-slate-800">
          Copyright {currentYear} Travel Demo Co. All rights reserved.
        </footer>
      </div>

      {/* Back to top */}
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Scroll back to top"
        className={`absolute bottom-4 right-4 z-30 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white shadow-lg transition-all duration-200 hover:bg-blue-700 ${
          showTop ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
        }`}
      >
        <ArrowUp className="h-4 w-4" />
      </button>
    </div>
  );
}
