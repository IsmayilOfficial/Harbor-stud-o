import { PROJECT_SOURCES } from '../data/projectSources';
import { PROJECTS, type ProjectId } from '../data/projects';
import { SELLER_DOCS } from '../data/sellerDocs';
import { createZipBlob, triggerBlobDownload, type ZipEntryInput } from './zipBuilder';
import type { RadiusScale } from '../components/ThemeCustomizer';

const RADIUS_PX: Record<RadiusScale, string> = {
  sharp: '0.375rem',
  balanced: '1rem',
  soft: '1.5rem',
};

export interface ZipExportResult {
  filename: string;
  fileCount: number;
  sizeKb: number;
}

function buildThemeCss(accentColor: string, radiusScale: RadiusScale): string {
  const hex = accentColor.toUpperCase();
  const radius = RADIUS_PX[radiusScale];
  return `@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));

@theme {
  --color-brand: ${hex};
  --radius-card: ${radius};
  --font-display: "Plus Jakarta Sans", system-ui, sans-serif;
  --font-sans: "DM Sans", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;
}

:root {
  --accent-color: ${hex};
  --site-radius: ${radius};
}
`;
}

function buildStarterPackageJson(): string {
  return JSON.stringify(
    {
      name: 'harbor-studio-react-ui-kit',
      version: '1.4.0',
      private: true,
      author: 'Ismayil Tahmazov <https://github.com/IsmayilOfficial>',
      type: 'module',
      scripts: {
        dev: 'vite',
        build: 'tsc && vite build',
        preview: 'vite preview',
      },
      dependencies: {
        'lucide-react': '^0.511.0',
        react: '^19.0.0',
        'react-dom': '^19.0.0',
      },
      devDependencies: {
        '@tailwindcss/vite': '^4.1.0',
        '@types/react': '^19.0.0',
        '@types/react-dom': '^19.0.0',
        tailwindcss: '^4.1.0',
        typescript: '^5.8.0',
        vite: '^6.2.0',
      },
    },
    null,
    2
  );
}

export function buildFullUiKitEntries(
  accentColor = '#2563EB',
  radiusScale: RadiusScale = 'balanced'
): ZipEntryInput[] {
  const projectEntries: ZipEntryInput[] = PROJECTS.map((project) => {
    const source = PROJECT_SOURCES[project.id];
    return {
      name: `harbor-studio-kit/src/projects/${source.filename}`,
      content: source.code,
    };
  });

  const catalogJson = JSON.stringify(
    PROJECTS.map((p) => ({
      number: p.number,
      id: p.id,
      title: p.title,
      category: p.category,
      difficulty: p.difficulty,
      hooksUsed: p.hooksUsed,
      sourceFile: `src/projects/${PROJECT_SOURCES[p.id].filename}`,
    })),
    null,
    2
  );

  return [
    ...SELLER_DOCS.map((doc) => ({
      name: `harbor-studio-kit/${doc.filename}`,
      content: doc.content,
    })),
    {
      name: 'harbor-studio-kit/package.json',
      content: buildStarterPackageJson(),
    },
    {
      name: 'harbor-studio-kit/src/harbor-theme.css',
      content: buildThemeCss(accentColor, radiusScale),
    },
    {
      name: 'harbor-studio-kit/src/projects-catalog.json',
      content: catalogJson,
    },
    ...projectEntries,
  ];
}

export async function downloadSellerLaunchKitZip(
  accentColor = '#2563EB',
  radiusScale: RadiusScale = 'balanced',
  onProgress?: (percent: number) => void
): Promise<ZipExportResult> {
  const entries: ZipEntryInput[] = [
    ...SELLER_DOCS.map((doc) => ({
      name: `harbor-launch-kit/${doc.filename}`,
      content: doc.content,
    })),
    {
      name: 'harbor-launch-kit/harbor-theme.css',
      content: buildThemeCss(accentColor, radiusScale),
    },
  ];
  const blob = await createZipBlob(entries, onProgress);
  const filename = 'harbor-seller-launch-kit.zip';
  triggerBlobDownload(filename, blob);
  return {
    filename,
    fileCount: entries.length,
    sizeKb: Math.max(1, Math.round(blob.size / 1024)),
  };
}

export async function downloadFullUiKitZip(
  accentColor = '#2563EB',
  radiusScale: RadiusScale = 'balanced',
  onProgress?: (percent: number) => void
): Promise<ZipExportResult> {
  const entries = buildFullUiKitEntries(accentColor, radiusScale);
  const blob = await createZipBlob(entries, onProgress);
  const filename = 'harbor-studio-ui-kit.zip';
  triggerBlobDownload(filename, blob);
  return {
    filename,
    fileCount: entries.length,
    sizeKb: Math.max(1, Math.round(blob.size / 1024)),
  };
}

const FREE_SAMPLE_IDS: readonly ProjectId[] = ['color-flipper', 'counter', 'reviews'];

export async function downloadFreeSamplePackZip(): Promise<ZipExportResult> {
  const sampleReadme = `# Harbor Studio — Free 3-Component Sample Pack

Included components (React 19 + TypeScript + Tailwind CSS v4):
1. ColorFlipper.tsx — Live WCAG contrast calculator + saved palette JSON/CSS export
2. Counter.tsx — Accessible step counter with Arrow/R keyboard shortcuts
3. Reviews.tsx — Editorial social proof carousel with star ratings & Surprise Me

Created by Ismayil Tahmazov · https://github.com/IsmayilOfficial
Upgrade to the full 15-component Pro or Agency kit anytime inside Harbor Studio.
`;

  const entries: ZipEntryInput[] = [
    { name: 'harbor-starter-sample/README.md', content: sampleReadme },
    ...FREE_SAMPLE_IDS.map((id) => {
      const source = PROJECT_SOURCES[id];
      return {
        name: `harbor-starter-sample/src/projects/${source.filename}`,
        content: source.code,
      };
    }),
  ];

  const blob = await createZipBlob(entries);
  const filename = 'harbor-starter-sample.zip';
  triggerBlobDownload(filename, blob);
  return {
    filename,
    fileCount: entries.length,
    sizeKb: Math.max(1, Math.round(blob.size / 1024)),
  };
}

export function escapeCsvCell(value: unknown): string {
  const text = String(value ?? '');
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function downloadCsvFile(
  filename: string,
  headers: readonly string[],
  rows: ReadonlyArray<ReadonlyArray<unknown>>
): void {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  triggerBlobDownload(filename, blob);
}
