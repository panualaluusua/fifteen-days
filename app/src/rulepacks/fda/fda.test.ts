import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fdaRulePack as fda } from './index';
import { addBusinessDays } from '../../core/businessDays';

const evalsDir = new URL('../../../../evals/', import.meta.url);
const expected = JSON.parse(readFileSync(new URL('split-observations.expected.json', evalsDir), 'utf8'));

describe('evaluation set: public FDA warning letters', () => {
  for (const exp of expected.letters) {
    describe(exp.file, () => {
      const text = readFileSync(new URL(exp.file, evalsDir), 'utf8');
      const letter = fda.parseLetter(text);

      it('reads letter metadata', () => {
        expect(letter).toMatchObject({
          kind: exp.kind,
          reference: exp.reference,
          letterDate: exp.letterDate,
          establishmentId: exp.establishmentId,
          inspectionStart: exp.inspectionStart,
          inspectionEnd: exp.inspectionEnd,
        });
      });

      it('splits observations with citations, type and requested actions', () => {
        expect(
          letter.observations.map((o) => ({
            number: o.number,
            citations: o.citations,
            findingType: o.findingType,
            requestedActions: o.requestedActions.length,
          })),
        ).toEqual(exp.observations);
      });

      it('keeps the observation text and never includes closing sections', () => {
        for (const o of letter.observations) {
          expect(o.title).toMatch(/^Your firm failed/);
          expect(o.body.length).toBeGreaterThan(100);
          expect(o.body).not.toMatch(/CGMP Consultant Recommended|\nConclusion\n/);
          for (const a of o.requestedActions) expect(a).not.toMatch(/^o /);
        }
        expect(letter.warnings).toEqual([]);
      });
    });
  }
});

describe('Form 483 style input', () => {
  const text = readFileSync(new URL('../../../test/fixtures/form483-synthetic.txt', import.meta.url), 'utf8');
  const letter = fda.parseLetter(text);

  it('reads OBSERVATION n blocks and inspection dates', () => {
    expect(letter.kind).toBe('inspection-observations');
    expect(letter.inspectionStart).toBe('2026-03-09');
    expect(letter.inspectionEnd).toBe('2026-03-13');
    expect(letter.establishmentId).toBe('9990001');
    expect(letter.observations.map((o) => [o.number, o.findingType])).toEqual([
      [1, 'investigation'],
      [2, 'training'],
      [3, 'other'],
    ]);
  });

  it('classifies by wording when no citation is given and says so', () => {
    expect(letter.observations[1].citations).toEqual([]);
    expect(letter.warnings).toContain('Observation 3: no regulation cited and wording did not match a finding type.');
  });

  it('response clock starts at end of inspection for a 483', () => {
    expect(fda.deadlineStart(letter)).toBe('2026-03-13');
    expect(fda.findingDate(letter)).toBe('2026-03-09');
  });
});

describe('unknown input', () => {
  it('returns no observations and a warning instead of inventing them', () => {
    const l = fda.parseLetter('Dear team, lunch is at noon.');
    expect(l.kind).toBe('unknown');
    expect(l.observations).toEqual([]);
    expect(l.warnings[0]).toMatch(/No numbered observations/);
  });
});

describe('15 business days', () => {
  it('skips weekends and US federal holidays, not counting the start day', () => {
    // Letter 2 Nov 2026 (Mon): Veterans Day 11 Nov is skipped.
    expect(addBusinessDays('2026-11-02', fda.responseBusinessDays, fda.holidays)).toBe('2026-11-24');
    // 483 on Fri 13 Mar 2026: no holidays in range.
    expect(addBusinessDays('2026-03-13', 15, fda.holidays)).toBe('2026-04-03');
    // Over Christmas and New Year 2026/27.
    expect(addBusinessDays('2026-12-18', 15, fda.holidays)).toBe('2027-01-12');
  });

  it('warning letter clock starts at the letter date', () => {
    const l = fda.parseLetter(readFileSync(new URL('letters/lgm-pharma-solutions-llc-736085-11022026.txt', evalsDir), 'utf8'));
    expect(fda.deadlineStart(l)).toBe('2026-11-02');
    expect(fda.findingDate(l)).toBe('2026-05-11');
  });

  it('warning letter clock starts at the day of receipt when the team records it', () => {
    const l = fda.parseLetter(readFileSync(new URL('letters/lgm-pharma-solutions-llc-736085-11022026.txt', evalsDir), 'utf8'));
    expect(fda.deadlineStart(l, '2026-12-14')).toBe('2026-12-14');
  });

  it('Form 483 clock starts at the end of the inspection, whatever the receipt date', () => {
    const l = fda.parseLetter(readFileSync(new URL('../../../test/fixtures/form483-synthetic.txt', import.meta.url), 'utf8'));
    expect(fda.deadlineStart(l, '2026-12-14')).toBe(l.inspectionEnd);
  });
});

describe('evidence profiles and response structure', () => {
  it('every finding type has a profile with required evidence', () => {
    for (const t of ['investigation', 'production-process', 'equipment-cleaning', 'laboratory', 'materials', 'records-data', 'training', 'quality-unit', 'other']) {
      const p = fda.evidenceProfile(t);
      expect(p.sopKeywords.length).toBeGreaterThan(0);
      expect(p.required.length).toBeGreaterThan(0);
    }
  });

  it('follows the 2026 FDA draft guidance structure', () => {
    expect(fda.documentSections.map((s) => s.key)).toEqual(['cover', 'summary']);
    expect(fda.observationSections.map((s) => s.key)).toEqual([
      'investigation',
      'root-cause',
      'risk-assessment',
      'corrections',
      'capa-plan',
      'effectiveness',
    ]);
  });
});
