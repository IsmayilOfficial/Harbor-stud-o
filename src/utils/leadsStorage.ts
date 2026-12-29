export interface CapturedLead {
  id: string;
  name: string;
  email: string;
  source: string;
  sampleDownloaded: boolean;
  capturedAt: string;
}

export const LEADS_STORAGE_KEY = 'harbor-studio-leads-v1';

export function loadCapturedLeads(): CapturedLead[] {
  try {
    const raw = window.localStorage.getItem(LEADS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCapturedLead(input: {
  name: string;
  email: string;
  source?: string;
}): { leads: CapturedLead[]; saved: CapturedLead } {
  const existing = loadCapturedLeads();
  const normalizedEmail = input.email.trim().toLowerCase();
  const cleanName = input.name.trim() || 'Developer';

  const record: CapturedLead = {
    id: `LD-${Math.floor(100000 + Math.random() * 900000)}`,
    name: cleanName,
    email: normalizedEmail,
    source: input.source ?? 'home-sample-pack',
    sampleDownloaded: true,
    capturedAt: new Date().toISOString(),
  };

  const deduped = existing.filter((item) => item.email.toLowerCase() !== normalizedEmail);
  const next = [record, ...deduped];
  try {
    window.localStorage.setItem(LEADS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage limits.
  }
  return { leads: next, saved: record };
}

export function clearCapturedLeads(): void {
  try {
    window.localStorage.setItem(LEADS_STORAGE_KEY, JSON.stringify([]));
  } catch {
    // Ignore storage limits.
  }
}
