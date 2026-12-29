import { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Code2,
  Columns2,
  Copy,
  Download,
  FileCode2,
  Hash,
  Layers,
  Rows2,
} from 'lucide-react';
import type { ProjectMeta } from '../data/projects';
import { PROJECT_SOURCES } from '../data/projectSources';

interface ProjectOverviewProps {
  project: ProjectMeta;
}

export function ProjectOverview({ project }: ProjectOverviewProps) {
  const [codeTab, setCodeTab] = useState<'diff' | 'full'>('diff');
  const [layout, setLayout] = useState<'split' | 'stacked'>('split');
  const [showLineNumbers, setShowLineNumbers] = useState(true);
  const [copiedTarget, setCopiedTarget] = useState<'vanilla' | 'react' | 'full' | 'import' | null>(
    null
  );

  const fullSource = PROJECT_SOURCES[project.id];
  const codeLines = useMemo(() => fullSource.code.split('\n'), [fullSource.code]);
  const lineCount = codeLines.length;

  const importStatement = useMemo(() => {
    const match = fullSource.code.match(/export\s+function\s+([A-Za-z0-9_]+)/);
    const exportName = match?.[1] ?? fullSource.filename.replace(/\.tsx$/, '');
    const modulePath = fullSource.filename.replace(/\.tsx$/, '');
    return `import { ${exportName} } from './projects/${modulePath}';`;
  }, [fullSource.code, fullSource.filename]);

  const copySnippet = async (
    target: 'vanilla' | 'react' | 'full' | 'import',
    code: string
  ) => {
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

  const downloadFullTsx = () => {
    const blob = new Blob([fullSource.code], { type: 'text/typescript' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fullSource.filename;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Code mode switcher */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900"
            role="tablist"
            aria-label="Code view mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={codeTab === 'diff'}
              onClick={() => setCodeTab('diff')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
                codeTab === 'diff'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Vanilla vs. React diff</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={codeTab === 'full'}
              onClick={() => setCodeTab('full')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
                codeTab === 'full'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Full Component (.tsx)</span>
            </button>
          </div>

          {codeTab === 'diff' ? (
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
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowLineNumbers((prev) => !prev)}
                aria-pressed={showLineNumbers}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  showLineNumbers
                    ? 'border-slate-300 bg-slate-100 text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Hash className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Line numbers</span>
              </button>
              <button
                type="button"
                onClick={() => copySnippet('import', importStatement)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {copiedTarget === 'import' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    <span>Import copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy import</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => copySnippet('full', fullSource.code)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {copiedTarget === 'full' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy full file</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={downloadFullTsx}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download {fullSource.filename}</span>
              </button>
            </div>
          )}
        </div>

        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          <span className="font-semibold text-slate-900 dark:text-slate-100">Key shift: </span>
          {project.keyShift}
        </p>

        {codeTab === 'diff' ? (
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
                  <span className="font-mono text-blue-400">{fullSource.filename}</span>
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
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-950 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-2.5 text-xs">
              <span className="font-mono font-medium text-slate-200">
                src/projects/{fullSource.filename}
              </span>
              <span className="font-mono text-slate-400 tabular-nums">{lineCount} lines</span>
            </div>
            <div className="flex items-center justify-between gap-3 border-b border-slate-800/80 bg-slate-900/70 px-4 py-2 text-[11px] font-mono text-slate-400">
              <span className="truncate">{importStatement}</span>
              <span className="shrink-0 text-slate-500">TSX</span>
            </div>
            <div className="max-h-[480px] overflow-auto p-4 font-mono text-xs leading-relaxed text-slate-100">
              {showLineNumbers ? (
                <table className="w-full border-collapse">
                  <tbody>
                    {codeLines.map((line, index) => (
                      <tr key={index} className="hover:bg-slate-900/60">
                        <td
                          className="w-10 select-none pr-4 text-right font-mono text-[11px] text-slate-600 tabular-nums"
                          aria-hidden="true"
                        >
                          {index + 1}
                        </td>
                        <td className="whitespace-pre text-slate-100">{line || ' '}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <pre>
                  <code>{fullSource.code}</code>
                </pre>
              )}
            </div>
          </div>
        )}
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
