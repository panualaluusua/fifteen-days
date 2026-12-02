import { describe, expect, it } from 'vitest';
import { approvePart, newCase, setDraft, type ResponseCase } from './case';
import { publishBlockers, responseStorage, responseTitle } from './publish';
import type { ParsedLetter } from './rulepack';
import type { ResponseDraft } from './draft';

const letter = {
  kind: 'warning-letter',
  reference: '320-27-18',
  letterDate: '2026-11-02',
  inspectionStart: '2026-05-11',
  inspectionEnd: '2026-05-18',
  establishmentId: null,
  observations: [
    { number: 1, title: 'Investigations <failed>', body: '', citations: ['21 CFR 211.192'], findingType: 'x', findingTypeLabel: 'Investigations', requestedActions: [] },
  ],
  warnings: [],
} as unknown as ParsedLetter;

const src = { id: 'page:1', label: 'Letter (v1)', url: 'https://s.atlassian.net/wiki/pages/viewpage.action?pageId=1' };
const sop = { id: 'SOP-042', label: 'SOP-042 v3.0', url: 'https://s.atlassian.net/wiki/x?pageVersion=4', confluenceVersion: 4 };

function draft(gap = false): ResponseDraft {
  return {
    responseDue: '2026-12-22',
    documentSections: [{ key: 'summary', title: 'Summary', guidance: '', text: 'We take this seriously.\n\nSecond para & more.', citations: [src] }],
    observations: [{ number: 1, title: 'Investigations <failed>', citations: ['21 CFR 211.192'], findingTypeLabel: 'Investigations',
      sections: [{ key: 'rc', title: 'Root cause', guidance: '', text: gap ? '[GAP: root cause]' : 'Analyst error.', citations: [sop] }] }],
    commitments: [{ id: '1.1', observationNumber: 1, text: 'Retrain analysts', source: 'requested-action', dueDate: '2027-01-15', status: 'created', jiraKey: 'KAN-15' }],
  };
}

function caseWith(gap = false): ResponseCase {
  const c = newCase('1', 'fda', src, letter, 'acc-1', '2026-12-01T08:00:00Z');
  c.siteUrl = 'https://s.atlassian.net';
  setDraft(c, draft(gap), 'acc-1', '2026-12-01T09:00:00Z');
  return c;
}

describe('publish', () => {
  it('lists every unapproved part and open gaps', () => {
    expect(publishBlockers({ ...caseWith(), draft: null })).toEqual(['Build and approve the draft first.']);
    const gap = caseWith(true);
    expect(publishBlockers(gap)).toEqual(['Approve the response document.', 'Replace the gap markers in observation 1: Root cause.']);
  });

  it('is ready only when the document and every observation are approved', () => {
    const c = caseWith();
    approvePart(c, 'doc', 'acc-1', '2026-12-01T10:00:00Z');
    expect(publishBlockers(c)).toEqual(['Approve observation 1.']);
    approvePart(c, '1', 'acc-2', '2026-12-01T10:05:00Z');
    expect(publishBlockers(c)).toEqual([]);
  });

  it('builds an escaped page with commitments, approvals and sources', () => {
    const c = caseWith();
    approvePart(c, 'doc', 'acc-1', '2026-12-01T10:00:00Z');
    approvePart(c, '1', 'acc-2', '2026-12-01T10:05:00Z');
    const s = responseStorage(c, '2026-12-02T12:00:00Z');
    expect(responseTitle(c)).toBe('Response to warning letter 320-27-18 (approved)');
    expect(s).toContain('<p>Second para &amp; more.</p>');
    expect(s).toContain('Investigations &lt;failed&gt;');
    expect(s).toContain('<a href="https://s.atlassian.net/browse/KAN-15">KAN-15</a>');
    expect(s).toContain('ri:account-id="acc-2"');
    expect(s).toContain('SOP-042 v3.0');
    expect(s).toContain('Response due:</strong> 2026-12-22');
  });

  it('refuses to build a page for an unapproved case', () => {
    expect(() => responseStorage(caseWith(), '2026-12-02T12:00:00Z')).toThrow(/Approve/);
  });
});
