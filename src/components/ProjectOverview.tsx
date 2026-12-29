import { useState } from 'react';
import { Check, CheckCircle2, Code2, Columns2, Copy, Layers, Rows2 } from 'lucide-react';
import type { ProjectMeta } from '../data/projects';

interface ProjectOverviewProps {
  project: ProjectMeta;
}

export function ProjectOverview({ project }: ProjectOverviewProps) {
  const [layout, setLayout] = useState<'split' | 'stacked'>('split');
  const [copiedTarget, setCopiedTarget] = useState<'vanilla' | 'react' | null>(null);

  const copySnippet = async (target: 'vanilla' | 'react', code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedTarget(target);
      window.setTimeout(() => {
        setCopiedTarget((prev) => (prev === target ? null : prev));
      }, 1800);
    } catch {
      setCopiedTarget(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Side-by-side Vanilla JS vs React diff */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            <Code2 className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <span>Vanilla JS vs. React comparison</span>
          </div>

          <div className="hidden items-center rounded-lg border border-slate-200 bg-slate-100 p-1 md:inline-flex dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setLayout('split')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                layout === 'split'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              <Columns2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Side-by-side</span>
            </button>
            <button
              type="button"
              onClick={() => setLayout('stacked')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                layout === 'stacked'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              <Rows2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Stacked</span>
            </button>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          <span className="font-semibold text-slate-900 dark:text-slate-100">Key shift: </span>
          {project.keyShift}
        </p>

        <div className={`grid gap-4 ${layout === 'split' ? 'lg:grid-cols-2' : 'grid-cols-1'}`}>
          {/* Vanilla JS panel */}
          <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-slate-950 dark:border-slate-800">
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                <span>Vanilla JavaScript</span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="font-mono text-slate-500">app.js</span>
              </div>
              <button
                type="button"
                onClick={() => copySnippet('vanilla', project.vanillaSnippet)}
                className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
              >
                {copiedTarget === 'vanilla' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <pre className="flex-1 overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
              <code>{project.vanillaSnippet}</code>
            </pre>
          </div>

          {/* React TypeScript panel */}
          <div className="flex flex-col overflow-hidden rounded-xl border border-blue-900/40 bg-slate-950 dark:border-blue-500/30">
            <div className="flex items-center justify-between border-b border-slate-800 bg-blue-950/30 px-4 py-2.5">
              <div className="flex items-center gap-2 text-xs font-medium text-blue-200">
                <span>React + TypeScript</span>
                <span aria-hidden="true" className="text-blue-700">·</span>
                <span className="font-mono text-blue-400">{project.title.replace(/\s+/g, '')}.tsx</span>
              </div>
              <button
                type="button"
                onClick={() => copySnippet('react', project.reactSnippet)}
                className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-blue-200 transition-colors hover:bg-blue-900/40 hover:text-white"
              >
                {copiedTarget === 'react' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <pre className="flex-1 overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-100">
              <code>{project.reactSnippet}</code>
            </pre>
          </div>
        </div>
      </div>

      {/* Concepts & highlights */}
      <div className="grid gap-8 border-t border-slate-200 pt-8 md:grid-cols-2 dark:border-slate-800">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            <Layers className="h-4 w-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
            <span>Original concepts</span>
          </div>
          <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
            {project.originalConcepts.map((concept) => (
              <li key={concept} className="flex items-start gap-2.5">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-slate-400 dark:bg-slate-500" aria-hidden="true" />
                <span>{concept}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            <CheckCircle2 className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <span>React & TypeScript conversion</span>
          </div>
          <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
            {project.reactHighlights.map((highlight) => (
              <li key={highlight} className="flex items-start gap-2.5">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-blue-600 dark:bg-blue-400" aria-hidden="true" />
                <span>{highlight}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex flex-wrap items-baseline justify-between gap-4 border-t border-slate-200 pt-5 text-sm dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-slate-600 dark:text-slate-400">
          <span className="font-medium text-slate-900 dark:text-slate-100">Hooks used:</span>
          <span>{project.hooksUsed.join(' · ')}</span>
        </div>
        <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
          Folder: {project.folder} · Level: {project.difficulty}
        </div>
      </div>
    </div>
  );
}
