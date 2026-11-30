// Test cases 1–13, 15, 16 from specs/01-sop-version-at/test-cases.md (case 14 is a live-site check).
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolveVersion, type SopPage } from './sopVersion';

const fixture = (name: string): SopPage[] =>
  JSON.parse(readFileSync(new URL(`../../test/fixtures/${name}.json`, import.meta.url), 'utf8'));

const ALL: SopPage[] = ['sop-042', 'sop-017', 'sop-055', 'sop-060', 'sop-070'].flatMap(fixture);
const BASE = 'https://example.atlassian.net/wiki';

const ask = (sopId: string, date: string) => resolveVersion({ sopId, date, pages: ALL, baseUrl: BASE });

describe('resolveVersion – SOP-042 main demo', () => {
  it('case 1: finding date returns 3.0 with its validity window and Confluence v4', () => {
    const r = ask('SOP-042', '2026-03-12');
    expect(r).toMatchObject({
      status: 'found',
      sopId: 'SOP-042',
      date: '2026-03-12',
      version: '3.0',
      validFrom: '2026-02-01',
      validTo: '2026-06-15',
      recordedAt: '2026-01-28T09:00:00Z',
      confluencePageId: '1042',
      confluenceVersion: 4,
      sourceUrl: `${BASE}/pages/viewpage.action?pageId=1042&pageVersion=4`,
      owner: '712020:demo-owner',
      warnings: [],
    });
  });

  it('case 2: start date is inclusive', () => {
    expect(ask('SOP-042', '2026-02-01')).toMatchObject({ status: 'found', version: '3.0' });
  });

  it('case 3: day before start belongs to previous version', () => {
    expect(ask('SOP-042', '2026-01-31')).toMatchObject({ status: 'found', version: '2.0' });
  });

  it('case 4: end date is exclusive', () => {
    expect(ask('SOP-042', '2026-06-15')).toMatchObject({ status: 'found', version: '4.0', validTo: null });
  });

  it('case 5: typo fix (same version, later save) wins', () => {
    expect(ask('SOP-042', '2025-04-02')).toMatchObject({ status: 'found', version: '1.0', confluenceVersion: 2 });
  });

  it('case 6: before first release is a gap', () => {
    expect(ask('SOP-042', '2025-03-31')).toMatchObject({ status: 'gap', reason: 'BEFORE_FIRST_EFFECTIVE' });
  });

  it('case 7: save date never decides validity', () => {
    expect(ask('SOP-042', '2026-06-12')).toMatchObject({ status: 'found', version: '3.0' });
  });
});

describe('resolveVersion – special SOPs', () => {
  it('case 8: retired SOP while valid', () => {
    expect(ask('SOP-017', '2025-01-10')).toMatchObject({
      status: 'found',
      version: '1.0',
      validFrom: '2024-05-15',
      validTo: '2026-04-01',
    });
  });

  it('case 9: after retirement is a gap', () => {
    expect(ask('SOP-017', '2026-05-01')).toMatchObject({ status: 'gap', reason: 'AFTER_RETIRED' });
  });

  it('case 10: back-dated version is returned with a warning', () => {
    const r = ask('SOP-055', '2025-11-05');
    expect(r).toMatchObject({ status: 'found', version: '1.0' });
    expect(r.status === 'found' && r.warnings).toEqual(['EFFECTIVE_BEFORE_RECORDED']);
  });

  it('case 11: missing effective date is a gap, not a guess', () => {
    expect(ask('SOP-060', '2025-07-01')).toMatchObject({ status: 'gap', reason: 'MISSING_EFFECTIVE_DATE' });
  });

  it('case 12: two pages with the same SOP id are ambiguous', () => {
    expect(ask('SOP-070', '2026-01-01')).toMatchObject({ status: 'gap', reason: 'AMBIGUOUS' });
  });

  it('case 13: unknown SOP', () => {
    expect(ask('SOP-999', '2026-01-01')).toMatchObject({ status: 'gap', reason: 'SOP_NOT_FOUND' });
  });
});

describe('resolveVersion – input handling', () => {
  it.each(['sop-042', ' SOP-042 '])('case 15: id %j is trimmed and case-insensitive', (id) => {
    expect(ask(id, '2026-03-12')).toMatchObject({ status: 'found', sopId: 'SOP-042', version: '3.0' });
  });

  it.each(['12.3.2026', 'March 12, 2026', '2026-02-30', '2026-3-12', ''])(
    'case 16: non-ISO or impossible date %j is rejected',
    (date) => {
      expect(ask('SOP-042', date)).toMatchObject({ status: 'error', reason: 'INVALID_DATE' });
    },
  );
});

describe('resolveVersion – edge rules', () => {
  const page = (revs: Array<[number, string, string, string]>): SopPage[] => [
    {
      pageId: '9',
      title: 'SOP-900 Test',
      revisions: revs.map(([n, rec, version, eff]) => ({
        confluenceVersion: n,
        recordedAt: rec,
        props: { sopId: 'SOP-900', version, effectiveDate: eff, status: 'Effective', retiredDate: null, owner: null },
      })),
    },
  ];

  it('duplicate effective date: later save wins and is flagged', () => {
    const pages = page([
      [1, '2025-01-01T00:00:00Z', '1.0', '2025-02-01'],
      [2, '2025-01-05T00:00:00Z', '2.0', '2025-02-01'],
    ]);
    const r = resolveVersion({ sopId: 'SOP-900', date: '2025-03-01', pages, baseUrl: BASE });
    expect(r).toMatchObject({ status: 'found', version: '2.0', warnings: ['DUPLICATE_EFFECTIVE_DATE'] });
  });

  it('back-dating is judged from the first save of the version, not a later typo fix', () => {
    const pages = page([
      [1, '2025-01-01T00:00:00Z', '1.0', '2025-02-01'],
      [2, '2025-03-01T00:00:00Z', '1.0', '2025-02-01'],
    ]);
    const r = resolveVersion({ sopId: 'SOP-900', date: '2025-03-05', pages, baseUrl: BASE });
    expect(r).toMatchObject({ status: 'found', confluenceVersion: 2, warnings: [] });
  });

  it('pages whose properties say another SOP id are ignored', () => {
    const pages: SopPage[] = [
      ...page([[1, '2025-01-01T00:00:00Z', '1.0', '2025-02-01']]),
      {
        pageId: '10',
        title: 'Mentions SOP-900',
        revisions: [
          {
            confluenceVersion: 1,
            recordedAt: '2025-01-01T00:00:00Z',
            props: { sopId: 'SOP-901', version: '1.0', effectiveDate: '2025-01-01', status: 'Effective', retiredDate: null, owner: null },
          },
        ],
      },
    ];
    expect(resolveVersion({ sopId: 'SOP-900', date: '2025-03-01', pages, baseUrl: BASE })).toMatchObject({
      status: 'found',
      confluencePageId: '9',
    });
  });
});
