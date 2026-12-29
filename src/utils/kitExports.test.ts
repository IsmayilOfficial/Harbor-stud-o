import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { PROJECTS } from '../data/projects';
import { buildFullUiKitEntries, escapeCsvCell } from './kitExports';
import { createZipBlob } from './zipBuilder';

async function readBlobAsArrayBuffer(blob: Blob): Promise<ArrayBuffer> {
  if (typeof blob.arrayBuffer === 'function') {
    return blob.arrayBuffer();
  }
  return new Promise<ArrayBuffer>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () => reject(reader.error ?? new Error('Failed to read blob'));
    reader.readAsArrayBuffer(blob);
  });
}

describe('kitExports & zipBuilder', () => {
  it('packages all 16 React project source files and 7 documentation/config files into the UI kit manifest', () => {
    const entries = buildFullUiKitEntries('#0d9488', 'soft');
    const names = entries.map((entry) => entry.name);

    expect(PROJECTS).toHaveLength(16);
    expect(entries).toHaveLength(PROJECTS.length + 7);
    expect(names).toContain('harbor-studio-kit/README.md');
    expect(names).toContain('harbor-studio-kit/LICENSE.md');
    expect(names).toContain('harbor-studio-kit/CHANGELOG.md');
    expect(names).toContain('harbor-studio-kit/LAUNCH_POSTS.md');
    expect(names).toContain('harbor-studio-kit/package.json');
    expect(names).toContain('harbor-studio-kit/src/harbor-theme.css');
    expect(names).toContain('harbor-studio-kit/src/projects-catalog.json');
    expect(names).toContain('harbor-studio-kit/src/projects/Counter.tsx');
    expect(names).toContain('harbor-studio-kit/src/projects/GroceryBud.tsx');
    expect(names).toContain('harbor-studio-kit/src/projects/WeatherFxDemo.tsx');

    const themeCss = entries.find((e) => e.name.endsWith('harbor-theme.css'))?.content ?? '';
    expect(themeCss).toContain('#0D9488');
    expect(themeCss).toContain('1.5rem');
  });

  it('generates a valid DEFLATE ZIP archive readable by JSZip and reports progress', async () => {
    const entries = buildFullUiKitEntries('#2563EB', 'balanced');
    const progressMarks: number[] = [];

    const blob = await createZipBlob(entries, (pct) => {
      progressMarks.push(pct);
    });

    expect(blob.size).toBeGreaterThan(1000);
    expect(progressMarks.length).toBeGreaterThan(0);

    const buffer = await readBlobAsArrayBuffer(blob);
    const parsedZip = await JSZip.loadAsync(buffer);
    const zipFilenames = Object.keys(parsedZip.files).filter((key) => !parsedZip.files[key].dir);

    expect(zipFilenames).toHaveLength(entries.length);

    const counterSource = await parsedZip
      .file('harbor-studio-kit/src/projects/Counter.tsx')
      ?.async('string');
    expect(counterSource).toContain('export function Counter()');
  });

  it('escapes CSV cells containing commas, double quotes, and newlines', () => {
    expect(escapeCsvCell('Ismayil')).toBe('Ismayil');
    expect(escapeCsvCell('Baku, Azerbaijan')).toBe('"Baku, Azerbaijan"');
    expect(escapeCsvCell('Pro "Lifetime" Plan')).toBe('"Pro ""Lifetime"" Plan"');
    expect(escapeCsvCell('Line 1\nLine 2')).toBe('"Line 1\nLine 2"');
  });
});
