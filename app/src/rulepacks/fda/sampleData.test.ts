import { describe, expect, it } from 'vitest';
import { letterPageBody, planSampleSteps, sopPageBody } from '../../core/sampleData';
import { declaredDemoRecordDate, parsePageProperties } from '../../core/pageProperties';
import { resolveVersion } from '../../core/sopVersion';
import { storageToText } from '../../core/text';
import { fdaRulePack } from './index';
import { fdaSampleData } from './sampleData';

describe('FDA sample set', () => {
  it('is the rule pack sample set: 10 SOPs, 14 records, 1 letter (test case 1)', () => {
    expect(fdaRulePack.sampleData).toBe(fdaSampleData);
    const steps = planSampleSteps(fdaSampleData, [], []);
    expect(steps.filter((s) => s.kind === 'sop')).toHaveLength(10);
    expect(steps.filter((s) => s.kind === 'record')).toHaveLength(14);
    expect(steps.filter((s) => s.kind === 'letter')).toHaveLength(1);
  });

  it('has unique page titles and record summaries (idempotency keys)', () => {
    const titles = fdaSampleData.sops.map((s) => s.title);
    const summaries = fdaSampleData.records.map((r) => r.summary);
    expect(new Set(titles).size).toBe(titles.length);
    expect(new Set(summaries).size).toBe(summaries.length);
    expect(titles).not.toContain(fdaSampleData.letter.title);
  });

  it('keeps SOP-042 version 3.0 in force on 12 March 2026', () => {
    const sop = fdaSampleData.sops.find((s) => s.sopId === 'SOP-042')!;
    const rev = sop.revisions[3];
    expect(parsePageProperties(sopPageBody(sop, rev, 'a'))).toMatchObject({ version: '3.0', effectiveDate: '2026-02-01' });
  });

  it('letter page parses to warning letter 320-27-18 with 2 observations (test case 6)', () => {
    const letter = fdaRulePack.parseLetter(storageToText(letterPageBody(fdaSampleData.letter)));
    expect(letter.kind).toBe('warning-letter');
    expect(letter.reference).toBe('320-27-18');
    expect(letter.observations).toHaveLength(2);
    expect(letter.inspectionStart).toBe('2026-05-11');
  });
});

describe('FDA sample set: back-dating warning (decided 1 Dec 2026)', () => {
  // Pages are saved "now" (when the set is loaded); the declared demo record date decides back-dating.
  const savedNow = '2026-12-01T10:00:00Z';
  const resolveAll = () =>
    fdaSampleData.sops
      .filter((s) => s.title !== 'SOP-070 Equipment calibration (old copy)')
      .map((sop) => {
        const revisions = sop.revisions.map((rev, i) => {
          const body = sopPageBody(sop, rev, 'owner');
          const declared = declaredDemoRecordDate(body);
          return {
            confluenceVersion: i + 1,
            recordedAt: declared ? `${declared}T00:00:00Z` : savedNow,
            recordedAtSource: declared ? ('demo-declared' as const) : undefined,
            props: parsePageProperties(body),
          };
        });
        const last = sop.revisions[sop.revisions.length - 1];
        const date = last.effective || '2026-05-11';
        const r = resolveVersion({ sopId: sop.sopId, date, pages: [{ pageId: sop.sopId, title: sop.title, revisions }], baseUrl: 'https://x/wiki' });
        return { sopId: sop.sopId, r };
      });

  it('warns only for SOP-055, the intentionally back-dated case', () => {
    const warned = resolveAll().filter(({ r }) => r.status === 'found' && r.warnings.includes('EFFECTIVE_BEFORE_RECORDED'));
    expect(warned.map((w) => w.sopId)).toEqual(['SOP-055']);
  });

  it('says where the record date came from', () => {
    const sop042 = resolveAll().find((x) => x.sopId === 'SOP-042')!.r;
    expect(sop042).toMatchObject({ status: 'found', recordedAt: '2026-06-10T00:00:00Z', recordedAtSource: 'demo-declared' });
  });
});
