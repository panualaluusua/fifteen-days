// Pure state of one response case and the rules for changing it. Every change appends an audit entry with who,
// when and which source versions were involved (constitution rule 5). Writes to Jira happen only for commitments
// that a person approved (rule 3).

import { GAP_MARK, type Citation, type Commitment, type ResponseDraft } from './draft';
import type { EvidenceMap } from './evidence';
import type { ParsedLetter } from './rulepack';

export interface AuditEntry {
  at: string;
  who: string | null;
  event: string;
  detail: Record<string, unknown>;
}

export interface Approval {
  who: string | null;
  at: string;
  sources: Citation[];
}

export interface ResponseCase {
  id: string; // = letter page id
  rulePack: string;
  letterSource: Citation;
  /** Page title of the letter and site base URL (for Jira browse links). */
  title?: string;
  siteUrl?: string;
  /** Jira projects searched for quality records (shown in the Workbench, kept for the audit trail). */
  recordProjects?: string[];
  letter: ParsedLetter;
  createdAt: string;
  evidence: Record<number, EvidenceMap>;
  draft: ResponseDraft | null;
  approvals: Record<string, Approval>; // key: "doc" | observation number
  audit: AuditEntry[];
}

export class CaseRuleError extends Error {}

const log = (c: ResponseCase, who: string | null, at: string, event: string, detail: Record<string, unknown>) =>
  c.audit.push({ at, who, event, detail });

export function newCase(
  id: string,
  rulePack: string,
  letterSource: Citation,
  letter: ParsedLetter,
  who: string | null,
  at: string,
): ResponseCase {
  const c: ResponseCase = { id, rulePack, letterSource, letter, createdAt: at, evidence: {}, draft: null, approvals: {}, audit: [] };
  log(c, who, at, 'case-opened', {
    letterPage: letterSource.id,
    letterVersion: letterSource.confluenceVersion,
    observations: letter.observations.length,
    warnings: letter.warnings,
  });
  return c;
}

export function setEvidence(c: ResponseCase, map: EvidenceMap, who: string | null, at: string): void {
  c.evidence[map.observationNumber] = map;
  log(c, who, at, 'evidence-gathered', {
    observation: map.observationNumber,
    items: map.items.map((i) => (i.version ? `${i.id}@${i.version}#${i.confluenceVersion}` : i.id)),
    gaps: map.gaps.map((g) => g.key),
  });
}

export function setDraft(c: ResponseCase, draft: ResponseDraft, who: string | null, at: string): void {
  // Keep commitments that were already approved or created.
  const keep = new Map((c.draft?.commitments ?? []).filter((k) => k.status !== 'proposed').map((k) => [k.id, k]));
  draft.commitments = draft.commitments.map((k) => keep.get(k.id) ?? k);
  c.draft = draft;
  c.approvals = {};
  log(c, who, at, 'draft-generated', { responseDue: draft.responseDue, commitments: draft.commitments.length });
}

function sectionsOf(c: ResponseCase, part: string) {
  if (!c.draft) throw new CaseRuleError('No draft yet.');
  if (part === 'doc') return c.draft.documentSections;
  const o = c.draft.observations.find((x) => String(x.number) === part);
  if (!o) throw new CaseRuleError(`Unknown observation ${part}.`);
  return o.sections;
}

export function editSection(c: ResponseCase, part: string, key: string, text: string, who: string | null, at: string): void {
  const s = sectionsOf(c, part).find((x) => x.key === key);
  if (!s) throw new CaseRuleError(`Unknown section ${key}.`);
  s.text = text;
  delete c.approvals[part];
  log(c, who, at, 'section-edited', { part, section: key, length: text.length });
}

export function openGaps(c: ResponseCase, part: string): string[] {
  return sectionsOf(c, part)
    .filter((s) => s.text.includes(GAP_MARK))
    .map((s) => s.title);
}

export function approvePart(c: ResponseCase, part: string, who: string | null, at: string): Approval {
  const gaps = openGaps(c, part);
  if (gaps.length) throw new CaseRuleError(`Replace the gap markers first in: ${gaps.join(', ')}.`);
  const sources = sectionsOf(c, part).flatMap((s) => s.citations);
  const approval = { who, at, sources };
  c.approvals[part] = approval;
  log(c, who, at, 'part-approved', {
    part,
    sources: sources.map((s) => (s.confluenceVersion ? `${s.id}#${s.confluenceVersion}` : s.id)),
  });
  return approval;
}

export function editCommitment(
  c: ResponseCase,
  id: string,
  patch: { text?: string; dueDate?: string },
  who: string | null,
  at: string,
): Commitment {
  const k = c.draft?.commitments.find((x) => x.id === id);
  if (!k) throw new CaseRuleError(`Unknown commitment ${id}.`);
  if (k.status === 'created') throw new CaseRuleError(`Commitment ${id} is already a Jira task (${k.jiraKey}).`);
  if (patch.dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(patch.dueDate)) throw new CaseRuleError('Due date must be YYYY-MM-DD.');
  if (patch.text !== undefined) k.text = patch.text;
  if (patch.dueDate) k.dueDate = patch.dueDate;
  k.status = 'proposed';
  log(c, who, at, 'commitment-edited', { id, dueDate: k.dueDate });
  return k;
}

export function approveCommitments(c: ResponseCase, ids: string[], who: string | null, at: string): Commitment[] {
  const out: Commitment[] = [];
  for (const id of ids) {
    const k = c.draft?.commitments.find((x) => x.id === id);
    if (!k) throw new CaseRuleError(`Unknown commitment ${id}.`);
    if (k.status === 'proposed') k.status = 'approved';
    out.push(k);
  }
  log(c, who, at, 'commitments-approved', { ids });
  return out;
}

/** Approved commitments that still need a Jira task. Only these may be written. */
export function commitmentsToCreate(c: ResponseCase): Commitment[] {
  return (c.draft?.commitments ?? []).filter((k) => k.status === 'approved' && !k.jiraKey);
}

export function recordCreated(c: ResponseCase, id: string, jiraKey: string, who: string | null, at: string): void {
  const k = c.draft?.commitments.find((x) => x.id === id);
  if (!k || k.status !== 'approved') throw new CaseRuleError(`Commitment ${id} is not approved.`);
  k.status = 'created';
  k.jiraKey = jiraKey;
  log(c, who, at, 'commitment-created', { id, jiraKey });
}

export function commitmentIssueFields(
  c: ResponseCase,
  k: Commitment,
  projectKey: string,
  issueTypeId: string,
): Record<string, unknown> {
  const obs = c.letter.observations.find((o) => o.number === k.observationNumber);
  const lines = [
    `Commitment ${k.id} in the response to ${c.letter.reference ?? 'the inspection'} (observation ${k.observationNumber}${
      obs?.citations.length ? `, ${obs.citations.join(', ')}` : ''
    }).`,
    k.text,
    `Source letter: ${c.letterSource.url}`,
    k.relatedIssue ? `Related record: ${k.relatedIssue}` : '',
    'Created by Fifteen Days after approval in the 483 Response Workbench.',
  ].filter(Boolean);
  return {
    project: { key: projectKey },
    issuetype: { id: issueTypeId },
    summary: `[${c.letter.reference ?? 'Inspection'}] ${k.id} ${k.text}`.slice(0, 250),
    duedate: k.dueDate,
    labels: ['fifteen-days', 'commitment'],
    description: {
      type: 'doc',
      version: 1,
      content: lines.map((t) => ({ type: 'paragraph', content: [{ type: 'text', text: t }] })),
    },
  };
}
