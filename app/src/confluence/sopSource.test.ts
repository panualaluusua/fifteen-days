import { describe, expect, it, vi } from 'vitest';
import { answerSopVersionAt } from '../actions/answerSopVersionAt';
import { cqlForSop, loadSopPages, type ConfluenceReader, type PageAtVersion } from './sopSource';

const details = (sopId: string, version: string, eff: string) =>
  `<ac:structured-macro ac:name="details"><ac:rich-text-body><table><tbody>` +
  `<tr><th>SOP ID</th><td>${sopId}</td></tr><tr><th>Version</th><td>${version}</td></tr>` +
  `<tr><th>Effective Date</th><td>${eff}</td></tr><tr><th>Status</th><td>Effective</td></tr>` +
  `</tbody></table></ac:rich-text-body></ac:structured-macro>`;

const pageAt = (id: string, n: number, body: string): PageAtVersion => ({
  id,
  title: `SOP page ${id}`,
  version: { number: n, createdAt: `2025-0${n}-01T00:00:00Z` },
  body: { storage: { value: body } },
  _links: { base: 'https://x.atlassian.net/wiki' },
});

function fakeReader(over: Partial<ConfluenceReader> = {}): ConfluenceReader {
  const versions: Record<string, PageAtVersion[]> = {
    '1': [pageAt('1', 1, details('SOP-1', '1.0', '2025-01-15')), pageAt('1', 2, details('SOP-1', '2.0', '2025-03-01'))],
    '2': [pageAt('2', 1, '<p>Refers to SOP-1 in text only</p>')],
  };
  return {
    searchPages: async () => ({ status: 200, body: { results: [{ content: { id: '1', title: 'SOP-1 X', type: 'page' } }, { content: { id: '2', title: 'About SOP-1', type: 'page' } }] } }),
    listVersions: async (id, cursor) =>
      cursor
        ? { status: 200, body: { results: [{ number: 1, createdAt: '' }] } }
        : { status: 200, body: { results: [{ number: versions[id].length, createdAt: '' }], _links: versions[id].length > 1 ? { next: '/wiki/api/v2/pages/1/versions?limit=1&cursor=abc%3D' } : {} } },
    getPage: async (id, n) => {
      const all = versions[id];
      const p = n === undefined ? all[all.length - 1] : all.find((v) => v.version.number === n);
      return p ? { status: 200, body: p } : { status: 404, body: null };
    },
    ...over,
  };
}

const deps = (reader: ConfluenceReader) => ({
  reader,
  cache: { get: async () => undefined, set: async () => undefined },
  audit: vi.fn(async () => undefined),
  now: () => new Date('2026-12-01T10:00:00Z'),
});

describe('loadSopPages', () => {
  it('builds the CQL phrase query and strips quotes', () => {
    expect(cqlForSop('SOP-1"')).toBe('type=page AND title ~ "\\"SOP-1\\""');
  });

  it('follows version pagination and drops pages that only mention the id', async () => {
    const r = await loadSopPages(fakeReader(), 'SOP-1');
    expect(r.kind).toBe('ok');
    if (r.kind !== 'ok') return;
    expect(r.pages.map((p) => p.pageId)).toEqual(['1']);
    expect(r.pages[0].revisions.map((v) => v.confluenceVersion).sort()).toEqual([1, 2]);
    expect(r.baseUrl).toBe('https://x.atlassian.net/wiki');
  });

  it('uses the cache for old versions', async () => {
    const getPage = vi.fn(fakeReader().getPage);
    const cached = { confluenceVersion: 1, recordedAt: 'c', props: { sopId: 'SOP-1', version: '1.0', effectiveDate: '2025-01-15', status: 'Effective', retiredDate: null, owner: null } };
    await loadSopPages(fakeReader({ getPage }), 'SOP-1', { get: async () => cached, set: async () => undefined });
    expect(getPage).not.toHaveBeenCalledWith('1', 1);
  });

  it('403 on a page read becomes denied', async () => {
    const r = await loadSopPages(fakeReader({ getPage: async () => ({ status: 403, body: null }) }), 'SOP-1');
    expect(r).toEqual({ kind: 'denied', pageId: '1', status: 403 });
  });
});

describe('answerSopVersionAt', () => {
  it('answers and writes one audit record with ids and versions only', async () => {
    const d = deps(fakeReader());
    const r = await answerSopVersionAt({ sopId: ' sop-1 ', date: '2025-02-10' }, 'acc-1', d);
    expect(r).toMatchObject({ status: 'found', version: '1.0', confluenceVersion: 1 });
    expect(d.audit).toHaveBeenCalledWith({
      action: 'sop-version-at',
      at: '2026-12-01T10:00:00.000Z',
      who: 'acc-1',
      sopId: 'SOP-1',
      date: '2025-02-10',
      status: 'found',
      version: '1.0',
      confluencePageId: '1',
      confluenceVersion: 1,
    });
  });

  it('denied read returns NO_PERMISSION, not data', async () => {
    const d = deps(fakeReader({ getPage: async () => ({ status: 403, body: null }) }));
    expect(await answerSopVersionAt({ sopId: 'SOP-1', date: '2025-02-10' }, 'acc-2', d)).toMatchObject({
      status: 'gap',
      reason: 'NO_PERMISSION',
    });
  });

  it('invalid date never calls Confluence and is still audited', async () => {
    const searchPages = vi.fn();
    const d = deps(fakeReader({ searchPages }));
    expect(await answerSopVersionAt({ sopId: 'SOP-1', date: '12.3.2026' }, 'acc-1', d)).toMatchObject({
      status: 'error',
      reason: 'INVALID_DATE',
    });
    expect(searchPages).not.toHaveBeenCalled();
    expect(d.audit).toHaveBeenCalledTimes(1);
  });

  it('not found explains that hidden pages look the same', async () => {
    const d = deps(fakeReader({ searchPages: async () => ({ status: 200, body: { results: [] } }) }));
    expect(await answerSopVersionAt({ sopId: 'SOP-9', date: '2025-02-10' }, null, d)).toMatchObject({
      status: 'gap',
      reason: 'SOP_NOT_FOUND',
      detail: 'No Confluence page that you can view has this SOP ID.',
    });
  });
});

describe('loadSopPages: declared demo record date', () => {
  it('uses the declared date only on synthetic demo pages and marks the source', async () => {
    const note = '<p><em>Synthetic demo content for Fifteen Days (Codegeist 2026). Not a real procedure. Demo record date: 2024-12-20.</em></p>';
    const reader = fakeReader({
      searchPages: async () => ({ status: 200, body: { results: [{ content: { id: '9', title: 'SOP-9', type: 'page' } }] } }),
      listVersions: async () => ({ status: 200, body: { results: [{ number: 1, createdAt: '' }] } }),
      getPage: async () => ({ status: 200, body: pageAt('9', 1, details('SOP-9', '1.0', '2025-01-15') + note) }),
    });
    const r = await loadSopPages(reader, 'SOP-9');
    expect(r.kind === 'ok' && r.pages[0].revisions[0]).toMatchObject({ recordedAt: '2024-12-20T00:00:00Z', recordedAtSource: 'demo-declared' });
  });

  // Eval 1 Dec 2026: the agent mentioned "demo content" on every answer while the field was there.
  const demoReader = (declared: string) =>
    fakeReader({
      searchPages: async () => ({ status: 200, body: { results: [{ content: { id: '9', title: 'SOP-9', type: 'page' } }] } }),
      listVersions: async () => ({ status: 200, body: { results: [{ number: 1, createdAt: '' }] } }),
      getPage: async () => ({
        status: 200,
        body: pageAt('9', 1, details('SOP-9', '1.0', '2025-01-15') + `<p>Synthetic demo content for Fifteen Days (Codegeist 2026). Not a real procedure. Demo record date: ${declared}.</p>`),
      }),
    });

  it('the action leaves recordedAtSource out when there is no back-dating warning', async () => {
    const r = await answerSopVersionAt({ sopId: 'SOP-9', date: '2025-02-10' }, null, deps(demoReader('2024-12-20')));
    expect(r.status).toBe('found');
    expect(r).not.toHaveProperty('recordedAtSource');
  });

  it('the action keeps recordedAtSource next to an EFFECTIVE_BEFORE_RECORDED warning', async () => {
    const r = await answerSopVersionAt({ sopId: 'SOP-9', date: '2025-02-10' }, null, deps(demoReader('2025-01-20')));
    expect(r).toMatchObject({ warnings: ['EFFECTIVE_BEFORE_RECORDED'], recordedAtSource: 'demo-declared' });
  });
});
