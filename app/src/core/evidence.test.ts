import { describe, expect, it } from 'vitest';
import { buildEvidenceMap, eventDateFrom, type IssueRecord, type SopEvidenceInput } from './evidence';
import type { EvidenceProfile, Observation } from './rulepack';

const profile: EvidenceProfile = {
  sopKeywords: ['OOS', 'investigation'],
  issueKeywords: ['OOS', 'investigation'],
  required: [
    { key: 'procedure', label: 'Procedure for OOS investigations', kind: 'sop' },
    { key: 'records', label: 'OOS or deviation records', kind: 'issue', issueLabels: ['oos', 'deviation'] },
    { key: 'capa', label: 'CAPA', kind: 'issue', issueLabels: ['capa'] },
  ],
};

const obs: Observation = {
  number: 1,
  title: 'Your firm failed to thoroughly investigate any unexplained discrepancy (21 CFR 211.192).',
  citations: ['21 CFR 211.192'],
  findingType: 'investigation',
  findingTypeLabel: 'Investigations',
  body: 'Your firm failed to adequately investigate out-of-specification (OOS) assay results at stability timepoints.',
  requestedActions: [],
};

const sop031: SopEvidenceInput = {
  sopId: 'SOP-031',
  title: 'SOP-031 Out-of-specification (OOS) investigation',
  atFinding: {
    status: 'found', sopId: 'SOP-031', date: '2026-05-11', version: '1.0', validFrom: '2024-09-01', validTo: '2026-07-01',
    recordedAt: '2024-08-20T00:00:00Z', recordedAtSource: 'confluence', confluencePageId: '688130', confluenceVersion: 1,
    sourceUrl: 'https://x/wiki/pages/viewpage.action?pageId=688130&pageVersion=1', owner: 'acc', warnings: [],
  },
  current: {
    status: 'found', sopId: 'SOP-031', date: '2026-12-01', version: '2.0', validFrom: '2026-07-01', validTo: null,
    recordedAt: '2026-06-24T00:00:00Z', recordedAtSource: 'confluence', confluencePageId: '688130', confluenceVersion: 2,
    sourceUrl: 'https://x/wiki/pages/viewpage.action?pageId=688130&pageVersion=2', owner: 'acc', warnings: [],
  },
};

const issue = (key: string, summary: string, labels: string[], event: string | null, done = true): IssueRecord => ({
  key, summary, labels, statusName: done ? 'Done' : 'In Progress', statusCategory: done ? 'done' : 'indeterminate',
  text: `OOS investigation text for ${key}`, eventDate: event, url: `https://x/browse/${key}`,
});

describe('buildEvidenceMap', () => {
  it('cites the SOP version in force on the finding date and notes a later revision', () => {
    const m = buildEvidenceMap({ observation: obs, profile, findingDate: '2026-05-11', sops: [sop031], issues: [] });
    const s = m.items.find((i) => i.kind === 'sop')!;
    expect(s).toMatchObject({
      id: 'SOP-031',
      version: '1.0',
      url: sop031.atFinding.status === 'found' ? sop031.atFinding.sourceUrl : '',
      timing: 'in-force-at-finding',
    });
    expect(s.notes).toContain('Revised after the finding: version 2.0 effective 2026-07-01 (Confluence v2).');
    expect(m.items.find((i) => i.kind === 'sop-revision')).toMatchObject({ id: 'SOP-031', version: '2.0', timing: 'after-finding' });
  });

  it('ranks issues by keyword and label match and tags timing', () => {
    const m = buildEvidenceMap({
      observation: obs, profile, findingDate: '2026-05-11', sops: [sop031],
      issues: [
        issue('QE-5', 'Granulation time exceeded', ['deviation', 'process'], '2026-02-18'),
        issue('QE-2', 'OOS assay at 9-month stability', ['oos', 'deviation'], '2026-04-09', false),
        issue('QE-8', 'CAPA-15: revise SOP-031 OOS investigations', ['capa'], '2026-05-20'),
      ],
    });
    const issues = m.items.filter((i) => i.kind === 'issue');
    expect(issues[0].id).toBe('QE-2');
    expect(issues.find((i) => i.id === 'QE-8')!.timing).toBe('after-finding');
    expect(issues.find((i) => i.id === 'QE-2')!.timing).toBe('before-finding');
    expect(issues.find((i) => i.id === 'QE-2')!.notes).toContain('Still open (In Progress).');
  });

  it('reports every required evidence as covered or as a gap', () => {
    const m = buildEvidenceMap({
      observation: obs, profile, findingDate: '2026-05-11', sops: [sop031],
      issues: [issue('QE-1', 'OOS assay at 6-month stability', ['oos'], '2026-01-14')],
    });
    expect(m.required).toEqual([
      { key: 'procedure', label: 'Procedure for OOS investigations', coveredBy: ['SOP-031'] },
      { key: 'records', label: 'OOS or deviation records', coveredBy: ['QE-1'] },
      { key: 'capa', label: 'CAPA', coveredBy: [] },
    ]);
    expect(m.gaps).toEqual([{ key: 'capa', label: 'CAPA', detail: 'No matching record found that you can view.' }]);
  });

  it('a CAPA opened only after the finding still counts but is marked', () => {
    const m = buildEvidenceMap({
      observation: obs, profile, findingDate: '2026-05-11', sops: [],
      issues: [issue('QE-8', 'CAPA-15: revise SOP-031 OOS investigations', ['capa'], '2026-05-20')],
    });
    expect(m.required.find((r) => r.key === 'capa')!.coveredBy).toEqual(['QE-8']);
    expect(m.gaps.find((g) => g.key === 'procedure')).toBeTruthy();
  });

  it('turns SOP lookup gaps into evidence gaps, never into items', () => {
    const broken: SopEvidenceInput = {
      sopId: 'SOP-060', title: 'SOP-060 Training matrix',
      atFinding: { status: 'gap', sopId: 'SOP-060', date: '2026-05-11', reason: 'MISSING_EFFECTIVE_DATE', sourceUrl: 'https://x/p' },
      current: null,
    };
    const m = buildEvidenceMap({ observation: obs, profile, findingDate: '2026-05-11', sops: [broken], issues: [] });
    expect(m.items.filter((i) => i.kind === 'sop')).toEqual([]);
    expect(m.gaps).toContainEqual({
      key: 'sop:SOP-060',
      label: 'SOP-060 Training matrix',
      detail: 'Version in force on 2026-05-11 cannot be determined: MISSING_EFFECTIVE_DATE.',
      url: 'https://x/p',
    });
  });

  it('drops issues with no keyword or label relevance', () => {
    const m = buildEvidenceMap({
      observation: obs, profile, findingDate: '2026-05-11', sops: [],
      issues: [{ ...issue('QE-99', 'Canteen menu', ['facilities'], null), text: 'Lunch' }],
    });
    expect(m.items).toEqual([]);
  });
});

describe('eventDateFrom', () => {
  it('reads "Event date:" from text, falls back to created date', () => {
    expect(eventDateFrom('Event date: 2026-01-14\nfoo', '2026-11-30T10:00:00.000+0200')).toBe('2026-01-14');
    expect(eventDateFrom('no date here', '2026-11-30T10:00:00.000+0200')).toBe('2026-11-30');
    expect(eventDateFrom('', null)).toBeNull();
  });
});
