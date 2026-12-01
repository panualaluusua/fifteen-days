import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fdaRulePack as fda } from '../rulepacks/fda';
import { buildEvidenceMap, type IssueRecord, type SopEvidenceInput } from './evidence';
import { buildDraft, GAP_MARK, type Citation } from './draft';
import {
  approveCommitments, approvePart, CaseRuleError, commitmentIssueFields, commitmentsToCreate, editCommitment,
  editSection, newCase, recordCreated, setDraft, setEvidence, setReceivedOn,
} from './case';
import { responseDueDate } from './draft';

const letterText = readFileSync(
  new URL('../../../evals/letters/lgm-pharma-solutions-llc-736085-11022026.txt', import.meta.url), 'utf8');
const letter = fda.parseLetter(letterText);
const letterSource: Citation = { id: 'letter', label: 'Warning letter page v1', url: 'https://x/wiki/pages/viewpage.action?pageId=655382&pageVersion=1', confluenceVersion: 1 };

const found = (sopId: string, version: string, from: string, to: string | null, cv: number) => ({
  status: 'found' as const, sopId, date: '2026-05-11', version, validFrom: from, validTo: to, recordedAt: '2024-01-01T00:00:00Z', recordedAtSource: 'confluence' as const,
  confluencePageId: '1', confluenceVersion: cv, sourceUrl: `https://x/wiki/pages/viewpage.action?pageId=1&pageVersion=${cv}`, owner: null, warnings: [],
});
const sops: SopEvidenceInput[] = [
  { sopId: 'SOP-031', title: 'SOP-031 OOS investigation', atFinding: found('SOP-031', '1.0', '2024-09-01', '2026-07-01', 1), current: found('SOP-031', '2.0', '2026-07-01', null, 2) },
];
const rec = (key: string, summary: string, labels: string[], event: string, open = false): IssueRecord => ({
  key, summary, labels, statusName: open ? 'In Progress' : 'Done', statusCategory: open ? 'indeterminate' : 'done',
  text: `${summary} OOS investigation stability`, eventDate: event, url: `https://x/browse/${key}`,
});
const issues = [
  rec('QE-1', 'OOS assay at 6-month stability', ['oos', 'deviation'], '2026-01-14'),
  rec('QE-2', 'OOS assay at 9-month stability', ['oos', 'deviation'], '2026-04-09', true),
  rec('QE-8', 'CAPA-15: revise SOP-031 OOS investigations', ['capa'], '2026-05-20'),
];

function caseWithDraft() {
  const c = newCase('655382', 'fda', letterSource, letter, 'acc-1', '2026-12-01T09:00:00Z');
  const ev = buildEvidenceMap({ observation: letter.observations[0], profile: fda.evidenceProfile('investigation'), findingDate: '2026-05-11', sops, issues });
  setEvidence(c, ev, 'acc-1', '2026-12-01T09:01:00Z');
  setDraft(c, buildDraft(fda, letter, c.evidence, letterSource), 'acc-1', '2026-12-01T09:02:00Z');
  return c;
}

describe('buildDraft', () => {
  const c = caseWithDraft();
  const d = c.draft!;

  it('computes the response due date from the rule pack', () => {
    expect(d.responseDue).toBe('2026-11-24');
  });

  it('follows the rule pack structure for every observation', () => {
    expect(d.observations.map((o) => o.number)).toEqual([1, 2]);
    expect(d.observations[0].sections.map((s) => s.key)).toEqual(fda.observationSections.map((s) => s.key));
  });

  it('only states cited facts: SOP version in force, prior records, and later corrections', () => {
    const o1 = d.observations[0];
    const inv = o1.sections.find((s) => s.key === 'investigation')!;
    expect(inv.text).toContain('SOP-031 version 1.0 was in force on the finding date (effective 2024-09-01, superseded 2026-07-01). [SOP-031 v1.0]');
    expect(inv.text).toContain('QE-1 (2026-01-14, closed): OOS assay at 6-month stability. [QE-1]');
    expect(inv.text).not.toContain('QE-8');
    expect(inv.citations.map((x) => x.label).sort()).toEqual(['QE-1', 'QE-2', 'SOP-031 v1.0']);
    const corr = o1.sections.find((s) => s.key === 'corrections')!;
    expect(corr.text).toContain('SOP-031 was revised to version 2.0, effective 2026-07-01. [SOP-031 v2.0]');
    expect(corr.text).toContain('QE-8 (2026-05-20, closed)');
  });

  it('marks what only a person can write as gaps, and missing evidence as gaps', () => {
    const o1 = d.observations[0];
    expect(o1.sections.find((s) => s.key === 'root-cause')!.text).toMatch(/^\[GAP: State the root cause/);
    const o2 = d.observations[1];
    expect(o2.sections.find((s) => s.key === 'investigation')!.text).toContain(`${GAP_MARK} No evidence found for this section.`);
  });

  it('proposes commitments from requested actions and open records', () => {
    const c1 = d.commitments.filter((k) => k.observationNumber === 1);
    expect(c1.map((k) => [k.id, k.source])).toEqual([
      ['1.1', 'requested-action'], ['1.2', 'requested-action'], ['1.3', 'requested-action'], ['1.4', 'open-record'],
    ]);
    expect(c1[3]).toMatchObject({ relatedIssue: 'QE-2', dueDate: '2026-12-24' });
    expect(c1[0].dueDate).toBe('2027-01-23');
    expect(d.observations[0].sections.find((s) => s.key === 'capa-plan')!.text).toContain('Commitment 1.1 (due 2027-01-23)');
  });

  it('cover cites the letter page version', () => {
    expect(d.documentSections[0].text).toMatch(/^Response to warning letter \(reference 320-27-18, dated 2026-11-02\), establishment 3017140477\./);
    expect(d.documentSections[0].citations).toEqual([letterSource]);
  });
});

describe('case rules', () => {
  it('cannot approve while gap markers remain; can after a person replaces them', () => {
    const c = caseWithDraft();
    expect(() => approvePart(c, '1', 'acc-2', 't')).toThrow(CaseRuleError);
    for (const s of c.draft!.observations[0].sections) {
      if (s.text.includes(GAP_MARK)) editSection(c, '1', s.key, s.text.replace(/\[GAP:[^\]]*\]/g, 'Written by QA lead.'), 'acc-2', 't1');
    }
    const a = approvePart(c, '1', 'acc-2', '2026-12-02T10:00:00Z');
    expect(a.who).toBe('acc-2');
    expect(a.sources.map((s) => s.label)).toContain('SOP-031 v1.0');
    expect(c.audit.at(-1)).toMatchObject({ event: 'part-approved', who: 'acc-2', detail: { part: '1' } });
  });

  it('editing an approved part withdraws its approval', () => {
    const c = caseWithDraft();
    for (const s of c.draft!.observations[0].sections) editSection(c, '1', s.key, 'ok', 'a', 't');
    approvePart(c, '1', 'a', 't');
    editSection(c, '1', 'root-cause', 'changed', 'a', 't2');
    expect(c.approvals['1']).toBeUndefined();
  });

  it('only approved commitments are written to Jira, once', () => {
    const c = caseWithDraft();
    expect(commitmentsToCreate(c)).toEqual([]);
    editCommitment(c, '1.1', { dueDate: '2027-01-15' }, 'a', 't');
    approveCommitments(c, ['1.1', '1.4'], 'acc-2', 't');
    expect(commitmentsToCreate(c).map((k) => k.id)).toEqual(['1.1', '1.4']);
    recordCreated(c, '1.1', 'QE-20', 'acc-2', 't');
    expect(commitmentsToCreate(c).map((k) => k.id)).toEqual(['1.4']);
    expect(() => recordCreated(c, '2.1', 'QE-21', 'a', 't')).toThrow(/not approved/);
    expect(() => editCommitment(c, '1.1', { text: 'x' }, 'a', 't')).toThrow(/already a Jira task/);
  });

  it('regenerating the draft keeps approved and created commitments', () => {
    const c = caseWithDraft();
    approveCommitments(c, ['1.1'], 'a', 't');
    recordCreated(c, '1.1', 'QE-20', 'a', 't');
    setDraft(c, buildDraft(fda, letter, c.evidence, letterSource), 'a', 't');
    expect(c.draft!.commitments.find((k) => k.id === '1.1')).toMatchObject({ status: 'created', jiraKey: 'QE-20' });
  });

  it('Jira fields carry due date, labels and the source letter link', () => {
    const c = caseWithDraft();
    const k = c.draft!.commitments[0];
    const f = commitmentIssueFields(c, k, 'QE', '10001') as any;
    expect(f).toMatchObject({ project: { key: 'QE' }, issuetype: { id: '10001' }, duedate: k.dueDate, labels: ['fifteen-days', 'commitment'] });
    expect(f.summary).toMatch(/^\[320-27-18\] 1\.1 /);
    expect(JSON.stringify(f.description)).toContain(letterSource.url);
  });

  it('audit trail records who, when and source versions', () => {
    const c = caseWithDraft();
    expect(c.audit.map((e) => e.event)).toEqual(['case-opened', 'evidence-gathered', 'draft-generated']);
    expect(c.audit[1].detail.items).toContain('SOP-031@1.0#1');
  });
});

describe('received-on date', () => {
  it('moves the response due date and the proposed commitment dates, and is audited', () => {
    const c = caseWithDraft();
    expect(c.draft!.responseDue).toBe('2026-11-24');
    const before = c.draft!.commitments.map((k) => k.dueDate);
    setReceivedOn(c, fda, '2026-12-14', 'acc-2', '2026-12-14T08:00:00Z');
    expect(c.receivedOn).toBe('2026-12-14');
    expect(c.draft!.responseDue).toBe(responseDueDate(fda, letter, '2026-12-14'));
    expect(c.draft!.responseDue).toBe('2027-01-06');
    // 2026-11-24 -> 2027-01-06 is 43 calendar days; proposed commitments shift by the same amount.
    c.draft!.commitments.forEach((k, i) => {
      const shift = (Date.parse(k.dueDate) - Date.parse(before[i])) / 86_400_000;
      expect(shift).toBe(43);
    });
    expect(c.audit.at(-1)).toMatchObject({ event: 'received-date-set', who: 'acc-2', detail: { receivedOn: '2026-12-14', responseDue: '2027-01-06' } });
  });

  it('does not move commitments a person already approved or created', () => {
    const c = caseWithDraft();
    const k = c.draft!.commitments[0];
    approveCommitments(c, [k.id], 'acc-1', '2026-12-01T10:00:00Z');
    const kept = k.dueDate;
    setReceivedOn(c, fda, '2026-12-14', 'acc-1', '2026-12-14T08:00:00Z');
    expect(c.draft!.commitments[0].dueDate).toBe(kept);
  });

  it('rejects a receipt date that is not an ISO date or is before the letter date', () => {
    const c = caseWithDraft();
    expect(() => setReceivedOn(c, fda, '14.12.2026', 'acc-1', '2026-12-14T08:00:00Z')).toThrow(CaseRuleError);
    expect(() => setReceivedOn(c, fda, '2026-10-01', 'acc-1', '2026-12-14T08:00:00Z')).toThrow(CaseRuleError);
  });

  it('can be cleared, which returns the clock to the letter date', () => {
    const c = caseWithDraft();
    setReceivedOn(c, fda, '2026-12-14', 'acc-1', '2026-12-14T08:00:00Z');
    setReceivedOn(c, fda, null, 'acc-1', '2026-12-14T08:01:00Z');
    expect(c.receivedOn).toBeUndefined();
    expect(c.draft!.responseDue).toBe('2026-11-24');
  });
});

import { rereadLetter } from './case';

describe('re-reading the letter', () => {
  it('keeps the audit trail, receipt date and record projects, and resets evidence and draft', () => {
    const c = caseWithDraft();
    setReceivedOn(c, fda, '2026-12-14', 'acc-1', '2026-12-14T08:00:00Z');
    c.recordProjects = ['QE'];
    const auditBefore = c.audit.length;
    const fresh = newCase('655382', 'fda', { ...letterSource, confluenceVersion: 2 }, letter, 'acc-2', '2026-12-15T08:00:00Z');
    const next = rereadLetter(c, fresh, 'acc-2', '2026-12-15T08:00:00Z');
    expect(next.audit.slice(0, auditBefore)).toEqual(c.audit.slice(0, auditBefore));
    expect(next.audit.at(-1)).toMatchObject({ event: 'letter-re-read', who: 'acc-2', detail: { letterVersion: 2 } });
    expect(next.receivedOn).toBe('2026-12-14');
    expect(next.recordProjects).toEqual(['QE']);
    expect(next.evidence).toEqual({});
    expect(next.draft).toBeNull();
  });

  it('is refused once Jira tasks were created, so they cannot be created twice', () => {
    const c = caseWithDraft();
    const k = c.draft!.commitments[0];
    approveCommitments(c, [k.id], 'acc-1', '2026-12-01T10:00:00Z');
    recordCreated(c, k.id, 'QE-99', 'acc-1', '2026-12-01T10:01:00Z');
    const fresh = newCase('655382', 'fda', letterSource, letter, 'acc-1', '2026-12-15T08:00:00Z');
    expect(() => rereadLetter(c, fresh, 'acc-1', '2026-12-15T08:00:00Z')).toThrow(CaseRuleError);
  });
});
