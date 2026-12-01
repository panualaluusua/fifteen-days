import { describe, expect, it } from 'vitest';
import { letterPageBody, planSampleSteps, sopPageBody } from '../../core/sampleData';
import { parsePageProperties } from '../../core/pageProperties';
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
