import { useState } from 'react';
import { Menu, Monitor, Smartphone, X, Github, Globe, Mail } from 'lucide-react';

const NAV_LINKS = ['Home', 'About', 'Projects', 'Contact'] as const;

export function NavbarDemo() {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [mobileOpen, setMobileOpen] = useState(true);
  const [activeLink, setActiveLink] = useState<string>('Home');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Switch the frame width to test the responsive toggle menu.
        </p>
        <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setViewport('desktop')}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              viewport === 'desktop'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Desktop</span>
          </button>
          <button
            type="button"
            onClick={() => setViewport('mobile')}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              viewport === 'mobile'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Mobile</span>
          </button>
        </div>
      </div>

      <div className="flex justify-center rounded-2xl border border-slate-200 bg-slate-100/80 p-6 dark:border-slate-800 dark:bg-slate-900/60">
        <div
          className={`w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-200 dark:border-slate-700 dark:bg-slate-900 ${
            viewport === 'mobile' ? 'max-w-[380px]' : 'max-w-full'
          }`}
        >
          <nav className="border-b border-slate-100 dark:border-slate-800" aria-label="Demo navigation">
            <div className="flex items-center justify-between px-5 py-4">
              <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap dark:text-slate-100">
                Coding Studio
              </span>

              {viewport === 'desktop' ? (
                <>
                  <ul className="hidden items-center gap-6 sm:flex">
                    {NAV_LINKS.map((link) => (
                      <li key={link}>
                        <button
                          type="button"
                          onClick={() => setActiveLink(link)}
                          className={`whitespace-nowrap text-sm font-medium transition-colors ${
                            activeLink === link
                              ? 'text-blue-600 underline decoration-blue-600/60 underline-offset-8 dark:text-blue-400'
                              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                          }`}
                        >
                          {link}
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="hidden items-center gap-3 text-slate-400 sm:flex">
                    <button
                      type="button"
                      onClick={() => setActiveLink('GitHub')}
                      aria-label="GitHub profile"
                      className="rounded p-1 hover:text-slate-900 dark:hover:text-slate-100"
                    >
                      <Github className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveLink('Website')}
                      aria-label="Website"
                      className="rounded p-1 hover:text-slate-900 dark:hover:text-slate-100"
                    >
                      <Globe className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveLink('Email')}
                      aria-label="Email"
                      className="rounded p-1 hover:text-slate-900 dark:hover:text-slate-100"
                    >
                      <Mail className="h-4 w-4" />
                    </button>
                  </div>
                </>
              ) : null}

              <button
                type="button"
                aria-expanded={mobileOpen}
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                onClick={() => setMobileOpen((prev) => !prev)}
                className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 ${
                  viewport === 'desktop' ? 'sm:hidden' : ''
                }`}
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>

            <div
              className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                viewport === 'desktop' ? 'sm:hidden' : ''
              } ${mobileOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
            >
              <ul className="overflow-hidden border-t border-slate-100 dark:border-slate-800">
                {NAV_LINKS.map((link) => (
                  <li key={link}>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveLink(link);
                        setMobileOpen(false);
                      }}
                      className={`block w-full px-5 py-3 text-left text-sm font-medium transition-colors ${
                        activeLink === link
                          ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {link}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </nav>

          <div className="px-6 py-14 text-center">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Active route</p>
            <h3 className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-100">
              {activeLink}
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
              {viewport === 'mobile'
                ? 'Tap the menu button in the header to toggle the collapsible drawer.'
                : 'Select any link in the navbar or switch to Mobile view to test the menu button.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
