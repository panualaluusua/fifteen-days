// Pure: assemble the evidence map for one observation from SOP version answers and quality records.
// Every item carries a source URL (and version for procedures). Missing evidence is reported as a gap.

import type { EvidenceProfile, Observation } from './rulepack';
import type { Result } from './sopVersion';

export interface SopEvidenceInput {
  sopId: string;
  title: string;
  /** sopVersionAt on the finding date. */
  atFinding: Result;
  /** sopVersionAt today (to show revisions made after the finding); null if not looked up. */
  current: Result | null;
}

export interface IssueRecord {
  key: string;
  summary: string;
  labels: string[];
  statusName: string;
  statusCategory: string; // new | indeterminate | done
  text: string; // plain text of the description
  eventDate: string | null;
  url: string;
}

export type Timing = 'in-force-at-finding' | 'before-finding' | 'after-finding' | 'unknown';

export interface EvidenceItem {
  kind: 'sop' | 'sop-revision' | 'issue';
  id: string;
  title: string;
  url: string;
  version?: string;
  confluenceVersion?: number;
  validFrom?: string;
  validTo?: string | null;
  labels: string[];
  date: string | null;
  timing: Timing;
  score: number;
  matched: string[];
  notes: string[];
}

export interface RequiredStatus {
  key: string;
  label: string;
  coveredBy: string[];
}

export interface EvidenceGap {
  key: string;
  label: string;
  detail: string;
  url?: string;
}

export interface EvidenceMap {
  observationNumber: number;
  findingType: string;
  findingDate: string;
  items: EvidenceItem[];
  required: RequiredStatus[];
  gaps: EvidenceGap[];
}

const STOP = new Set(
  'your firm failed that with from this have were which their them these those such into when where whether also only been being does other than then there they will would could should about after before during under over upon each every very more most into must shall batch batches drug products product results result'.split(
    ' ',
  ),
);

export function tokens(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, ' ')
      .split(' ')
      .filter((w) => w.length >= 4 && !STOP.has(w)),
  );
}

export function eventDateFrom(text: string, created: string | null): string | null {
  const m = text.match(/Event date:\s*(\d{4}-\d{2}-\d{2})/i);
  if (m) return m[1];
  return created ? created.slice(0, 10) : null;
}

function issueScore(obsTokens: Set<string>, keywords: string[], labelsWanted: Set<string>, rec: IssueRecord) {
  const hay = `${rec.summary}\n${rec.text}`.toLowerCase();
  const matched: string[] = [];
  let score = 0;
  for (const k of keywords) {
    if (hay.includes(k.toLowerCase())) {
      matched.push(k);
      score += 3;
    }
  }
  const recTokens = tokens(`${rec.summary} ${rec.text}`);
  for (const t of obsTokens) {
    if (recTokens.has(t)) {
      matched.push(t);
      score += 1;
    }
  }
  for (const l of rec.labels) {
    if (labelsWanted.has(l.toLowerCase())) {
      matched.push(`label:${l}`);
      score += 2;
    }
  }
  return { score, matched: [...new Set(matched)] };
}

export interface BuildInput {
  observation: Observation;
  profile: EvidenceProfile;
  findingDate: string;
  sops: SopEvidenceInput[];
  issues: IssueRecord[];
}

export function buildEvidenceMap(input: BuildInput): EvidenceMap {
  const { observation, profile, findingDate } = input;
  const items: EvidenceItem[] = [];
  const gaps: EvidenceGap[] = [];

  for (const s of input.sops) {
    const a = s.atFinding;
    if (a.status !== 'found') {
      if (a.status === 'gap' && a.reason === 'SOP_NOT_FOUND') continue;
      gaps.push({
        key: `sop:${s.sopId}`,
        label: s.title,
        detail: `Version in force on ${findingDate} cannot be determined: ${a.reason}.`,
        ...(a.status === 'gap' && a.sourceUrl ? { url: a.sourceUrl } : {}),
      });
      continue;
    }
    const notes: string[] = [];
    if (a.warnings.includes('EFFECTIVE_BEFORE_RECORDED')) notes.push('Recorded in Confluence after its effective date.');
    const c = s.current;
    if (c && c.status === 'found' && c.version !== a.version) {
      notes.push(`Revised after the finding: version ${c.version} effective ${c.validFrom} (Confluence v${c.confluenceVersion}).`);
      items.push({
        kind: 'sop-revision', id: s.sopId, title: s.title, url: c.sourceUrl, version: c.version,
        confluenceVersion: c.confluenceVersion, validFrom: c.validFrom, validTo: c.validTo, labels: ['sop'],
        date: c.validFrom, timing: 'after-finding', score: 0, matched: [], notes: [],
      });
    }
    items.push({
      kind: 'sop', id: s.sopId, title: s.title, url: a.sourceUrl, version: a.version, confluenceVersion: a.confluenceVersion,
      validFrom: a.validFrom, validTo: a.validTo, labels: ['sop'], date: a.validFrom, timing: 'in-force-at-finding',
      score: 100, matched: [], notes,
    });
  }

  const obsTokens = tokens(`${observation.title} ${observation.body}`);
  const wantedLabels = new Set(profile.required.flatMap((r) => r.issueLabels ?? []).map((l) => l.toLowerCase()));
  const scored = input.issues
    .map((rec) => ({ rec, ...issueScore(obsTokens, profile.issueKeywords, wantedLabels, rec) }))
    .filter((x) => x.score >= 3)
    .sort((a, b) => b.score - a.score || (b.rec.eventDate ?? '').localeCompare(a.rec.eventDate ?? ''));

  for (const { rec, score, matched } of scored) {
    const timing: Timing = !rec.eventDate ? 'unknown' : rec.eventDate < findingDate ? 'before-finding' : 'after-finding';
    const notes: string[] = [];
    if (rec.statusCategory !== 'done') notes.push(`Still open (${rec.statusName}).`);
    if (timing === 'after-finding') notes.push('Created after the finding date (counts as a correction, not as prior evidence).');
    items.push({
      kind: 'issue', id: rec.key, title: rec.summary, url: rec.url, labels: rec.labels, date: rec.eventDate, timing,
      score, matched, notes,
    });
  }

  const required: RequiredStatus[] = profile.required.map((r) => {
    const coveredBy =
      r.kind === 'sop'
        ? items.filter((i) => i.kind === 'sop').map((i) => i.id)
        : items
            .filter((i) => i.kind === 'issue' && i.labels.some((l) => (r.issueLabels ?? []).includes(l.toLowerCase())))
            .map((i) => i.id);
    return { key: r.key, label: r.label, coveredBy };
  });
  for (const r of required) {
    if (r.coveredBy.length === 0) gaps.push({ key: r.key, label: r.label, detail: 'No matching record found that you can view.' });
  }
  gaps.sort((a, b) => (a.key.startsWith('sop:') ? 1 : 0) - (b.key.startsWith('sop:') ? 1 : 0));

  return { observationNumber: observation.number, findingType: observation.findingType, findingDate, items, required, gaps };
}
