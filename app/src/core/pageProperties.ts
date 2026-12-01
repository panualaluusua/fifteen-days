// Pure: parse the Page Properties (`details`) macro from Confluence storage-format XHTML.
// No Forge imports, no DOM: runs in vitest and in the Forge runtime.

import { SYNTHETIC_PAGE_NOTE } from './sampleData';

export interface SopProps {
  sopId: string | null;
  version: string | null;
  effectiveDate: string | null;
  status: string | null;
  retiredDate: string | null;
  owner: string | null; // Atlassian accountId of the mentioned user
}

const LABELS: Record<string, keyof SopProps> = {
  'sop id': 'sopId',
  version: 'version',
  'effective date': 'effectiveDate',
  status: 'status',
  'retired date': 'retiredDate',
  owner: 'owner',
};

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

function decode(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === '#') {
      const code = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : m;
    }
    return ENTITIES[e.toLowerCase()] ?? m;
  });
}

function text(cellXhtml: string): string {
  return decode(cellXhtml.replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function cellValue(field: keyof SopProps, cellXhtml: string): string | null {
  if (field === 'owner') {
    const m = cellXhtml.match(/ri:account-id="([^"]+)"/);
    if (m) return m[1];
  }
  if (field === 'effectiveDate' || field === 'retiredDate') {
    const m = cellXhtml.match(/<time[^>]*datetime="([^"]+)"/);
    if (m) return m[1];
  }
  const t = text(cellXhtml);
  return t === '' ? null : t;
}

export function parsePageProperties(storage: string): SopProps {
  const props: SopProps = {
    sopId: null,
    version: null,
    effectiveDate: null,
    status: null,
    retiredDate: null,
    owner: null,
  };
  const macro = storage.match(
    /<ac:structured-macro\b[^>]*ac:name="details"[^>]*>([\s\S]*?)<\/ac:structured-macro>/,
  );
  if (!macro) return props;

  for (const row of macro[1].matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)) {
    const th = row[1].match(/<th\b[^>]*>([\s\S]*?)<\/th>/);
    const td = row[1].match(/<td\b[^>]*>([\s\S]*?)<\/td>/);
    if (!th || !td) continue;
    const field = LABELS[text(th[1]).toLowerCase()];
    if (field && props[field] === null) props[field] = cellValue(field, td[1]);
  }
  return props;
}

const DEMO_RECORD_DATE = /Demo record date:\s*(\d{4}-\d{2}-\d{2})/;

/**
 * Record date declared on a synthetic demo page (decided 1 Dec 2026). Demo pages are saved when the sample set is
 * loaded, so their Confluence save time is not the date the story needs. Only pages that carry the synthetic-content
 * marker may declare it; every other page is judged on its real Confluence save time.
 */
export function declaredDemoRecordDate(storage: string): string | null {
  if (!storage.includes(SYNTHETIC_PAGE_NOTE)) return null;
  const m = storage.match(DEMO_RECORD_DATE);
  if (!m) return null;
  const d = new Date(`${m[1]}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === m[1] ? m[1] : null;
}
