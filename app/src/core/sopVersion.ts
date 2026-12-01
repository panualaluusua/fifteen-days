// Pure: which SOP version was in force on a given date. Rules: specs/01-sop-version-at/spec.md
// No Forge imports. Never guesses: anything it cannot decide is returned as a gap with a reason.

import type { SopProps } from './pageProperties';

export type { SopProps };

export interface Revision {
  confluenceVersion: number;
  recordedAt: string; // Confluence save time (record time), ISO
  /** Set when recordedAt is the date declared on a synthetic demo page instead of the save time. */
  recordedAtSource?: 'demo-declared';
  props: SopProps;
}

export interface SopPage {
  pageId: string;
  title: string;
  revisions: Revision[];
}

export type GapReason =
  | 'SOP_NOT_FOUND'
  | 'NO_PERMISSION'
  | 'BEFORE_FIRST_EFFECTIVE'
  | 'AFTER_RETIRED'
  | 'MISSING_EFFECTIVE_DATE'
  | 'AMBIGUOUS';

export type Warning = 'EFFECTIVE_BEFORE_RECORDED' | 'DUPLICATE_EFFECTIVE_DATE';

export interface Found {
  status: 'found';
  sopId: string;
  date: string;
  version: string;
  validFrom: string;
  validTo: string | null;
  recordedAt: string;
  /** 'confluence' = real save time; 'demo-declared' = date declared on a synthetic demo page. */
  recordedAtSource: 'confluence' | 'demo-declared';
  confluencePageId: string;
  confluenceVersion: number;
  sourceUrl: string;
  owner: string | null;
  warnings: Warning[];
}

export interface Gap {
  status: 'gap';
  sopId: string;
  date: string;
  reason: GapReason;
  detail?: string;
  sourceUrl?: string;
  candidatePageIds?: string[];
}

export interface InputError {
  status: 'error';
  sopId: string;
  date: string;
  reason: 'INVALID_DATE' | 'INVALID_SOP_ID';
  detail: string;
}

export type Result = Found | Gap | InputError;

export interface ResolveInput {
  sopId: string;
  date: string;
  pages: SopPage[];
  baseUrl: string; // e.g. https://site.atlassian.net/wiki
}

export function normalizeSopId(raw: string): string {
  return (raw ?? '').trim().toUpperCase();
}

export function isIsoDate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

export function pageVersionUrl(baseUrl: string, pageId: string, confluenceVersion: number): string {
  return `${baseUrl.replace(/\/$/, '')}/pages/viewpage.action?pageId=${pageId}&pageVersion=${confluenceVersion}`;
}

/** Latest revision decides which SOP a page currently claims to be. */
export function latestRevision(page: SopPage): Revision | undefined {
  return [...page.revisions].sort((a, b) => b.confluenceVersion - a.confluenceVersion)[0];
}

export function pageMatchesSop(page: SopPage, sopId: string): boolean {
  const latest = latestRevision(page);
  return !!latest && normalizeSopId(latest.props.sopId ?? '') === sopId;
}

interface SopVersion {
  version: string;
  effective: string | null;
  firstSave: Revision; // when this SOP version was first recorded
  lastSave: Revision; // latest save of this SOP version (typo fixes win)
}

function groupVersions(revisions: Revision[]): SopVersion[] {
  const byVersion = new Map<string, SopVersion>();
  const ordered = [...revisions].sort((a, b) => a.confluenceVersion - b.confluenceVersion);
  for (const rev of ordered) {
    const key = (rev.props.version ?? '').trim();
    const existing = byVersion.get(key);
    if (existing) {
      existing.lastSave = rev;
      existing.effective = rev.props.effectiveDate;
    } else {
      byVersion.set(key, { version: key, effective: rev.props.effectiveDate, firstSave: rev, lastSave: rev });
    }
  }
  return [...byVersion.values()];
}

export function resolveVersion(input: ResolveInput): Result {
  const sopId = normalizeSopId(input.sopId);
  const date = (input.date ?? '').trim();

  if (!sopId) {
    return { status: 'error', sopId, date, reason: 'INVALID_SOP_ID', detail: 'SOP id is empty.' };
  }
  if (!isIsoDate(date)) {
    return {
      status: 'error',
      sopId,
      date,
      reason: 'INVALID_DATE',
      detail: 'Date must be an ISO calendar date YYYY-MM-DD.',
    };
  }

  const matches = input.pages.filter((p) => pageMatchesSop(p, sopId));
  if (matches.length === 0) return { status: 'gap', sopId, date, reason: 'SOP_NOT_FOUND' };
  if (matches.length > 1) {
    return {
      status: 'gap',
      sopId,
      date,
      reason: 'AMBIGUOUS',
      detail: `${matches.length} pages have SOP ID ${sopId}.`,
      candidatePageIds: matches.map((p) => p.pageId),
    };
  }

  const page = matches[0];
  const latest = latestRevision(page)!;
  const latestUrl = pageVersionUrl(input.baseUrl, page.pageId, latest.confluenceVersion);
  const gap = (reason: GapReason, detail?: string): Gap => ({
    status: 'gap',
    sopId,
    date,
    reason,
    ...(detail ? { detail } : {}),
    sourceUrl: latestUrl,
  });

  const versions = groupVersions(page.revisions);
  const missing = versions.filter((v) => !v.effective || !isIsoDate(v.effective));
  if (missing.length > 0) {
    return gap('MISSING_EFFECTIVE_DATE', `Version(s) ${missing.map((v) => v.version || '?').join(', ')} lack a valid Effective Date.`);
  }

  // Sort by effective date; on a tie the later save wins and the result is flagged.
  versions.sort(
    (a, b) => a.effective!.localeCompare(b.effective!) || a.lastSave.confluenceVersion - b.lastSave.confluenceVersion,
  );
  const timeline: Array<SopVersion & { duplicate: boolean }> = [];
  for (const v of versions) {
    const prev = timeline[timeline.length - 1];
    if (prev && prev.effective === v.effective) {
      timeline[timeline.length - 1] = { ...v, duplicate: true };
    } else {
      timeline.push({ ...v, duplicate: false });
    }
  }

  const retired = latest.props.status?.trim().toLowerCase() === 'retired';
  const retiredDate = retired ? latest.props.retiredDate : null;
  if (retired && (!retiredDate || !isIsoDate(retiredDate))) {
    return gap('MISSING_EFFECTIVE_DATE', 'SOP is retired but Retired Date is missing or invalid.');
  }

  if (date < timeline[0].effective!) return gap('BEFORE_FIRST_EFFECTIVE');
  if (retiredDate && date >= retiredDate) return gap('AFTER_RETIRED', `Retired on ${retiredDate}.`);

  let i = timeline.length - 1;
  while (i > 0 && date < timeline[i].effective!) i -= 1;
  const hit = timeline[i];
  const validTo = i + 1 < timeline.length ? timeline[i + 1].effective! : retiredDate;

  const warnings: Warning[] = [];
  if (hit.effective! < hit.firstSave.recordedAt.slice(0, 10)) warnings.push('EFFECTIVE_BEFORE_RECORDED');
  if (hit.duplicate) warnings.push('DUPLICATE_EFFECTIVE_DATE');

  return {
    status: 'found',
    sopId,
    date,
    version: hit.version,
    validFrom: hit.effective!,
    validTo: validTo ?? null,
    recordedAt: hit.lastSave.recordedAt,
    recordedAtSource: hit.lastSave.recordedAtSource ?? 'confluence',
    confluencePageId: page.pageId,
    confluenceVersion: hit.lastSave.confluenceVersion,
    sourceUrl: pageVersionUrl(input.baseUrl, page.pageId, hit.lastSave.confluenceVersion),
    owner: hit.lastSave.props.owner,
    warnings,
  };
}
