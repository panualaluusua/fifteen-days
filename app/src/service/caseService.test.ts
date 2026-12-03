import { describe, expect, it } from 'vitest';
import type { ResponseCase } from '../core/case';
import { createCommitmentTasks, gatherEvidence, issueSearchJql, openCase, publishResponse, recordProjects, resetCase, sopSearchCql, type Platform } from './caseService';

describe('issueSearchJql', () => {
  it('limits the search to the quality record projects', () => {
    expect(issueSearchJql(['OOS'], ['deviation'], ['QE', 'CAPA'])).toBe(
      'project in ("QE", "CAPA") AND (text ~ "\\"OOS\\"" OR labels in ("deviation")) ORDER BY updated DESC',
    );
  });

  it('searches every project the user can see when no project is set', () => {
    expect(issueSearchJql(['OOS'], [], [])).toBe('(text ~ "\\"OOS\\"") ORDER BY updated DESC');
  });
});

describe('recordProjects', () => {
  it('prefers the request, then the case, then the default; normalises keys', () => {
    expect(recordProjects(' qe, capa ,', ['OLD'], ['QE'])).toEqual(['QE', 'CAPA']);
    expect(recordProjects(undefined, ['OLD'], ['QE'])).toEqual(['OLD']);
    expect(recordProjects('', undefined, ['QE'])).toEqual(['QE']);
  });

  it('drops values that are not Jira project keys (no JQL injection)', () => {
    // An invalid request never widens the scope: it falls back to the case or default projects.
    expect(recordProjects('QE) OR project = HR', undefined, ['QE'])).toEqual(['QE']);
    expect(recordProjects(['qe', 'x"y'], undefined, [])).toEqual(['QE']);
  });
});

describe('openCase with record projects (slice 6: sample data project)', () => {
  const letterText =
    '<p>WARNING LETTER</p><p>Reference number: 320-27-18</p><p>November 2, 2026</p><p>1. Your firm failed to investigate (21 CFR 211.192).</p>';
  const platform = () => {
    const mem = new Map<string, ResponseCase>();
    const p: Platform = {
      confluence: {
        searchPages: async () => ({ status: 200, body: { results: [] } }),
        listVersions: async () => ({ status: 200, body: { results: [] } }),
        getPage: async () => ({
          status: 200,
          body: { id: '7', title: 'Letter', version: { number: 1 }, spaceId: '99', body: { storage: { value: letterText } }, _links: { base: 'https://x.atlassian.net/wiki' } },
        }),
      } as unknown as Platform['confluence'],
      jira: {} as Platform['jira'],
      store: { get: async (id) => mem.get(id), put: async (c) => void mem.set(c.id, c), list: async () => [] },
      cache: { get: async () => undefined, set: async () => undefined },
      now: () => new Date('2026-12-01T10:00:00Z'),
    };
    return { p, mem };
  };

  it('stores the picked project on a new case and on an already open one', async () => {
    const { p, mem } = platform();
    const first = await openCase(p, '7', 'a', { recordProjects: 'qx' });
    expect(first.ok && first.value.recordProjects).toEqual(['QX']);
    const again = await openCase(p, '7', 'a', { recordProjects: 'QY' });
    expect(again.ok && again.value.recordProjects).toEqual(['QY']);
    expect(mem.get('7')?.recordProjects).toEqual(['QY']);
  });

  it('leaves the case alone when no project is given', async () => {
    const { p } = platform();
    const r = await openCase(p, '7', 'a');
    expect(r.ok && r.value.recordProjects).toBeUndefined();
  });
});

describe('sopSearchCql', () => {
  it('can keep the search inside the letter space', () => {
    expect(sopSearchCql(['OOS'], 'QMS')).toBe('type=page AND title ~ "SOP" AND space = "QMS" AND (text ~ "\\"OOS\\"")');
    expect(sopSearchCql(['OOS'])).toBe('type=page AND title ~ "SOP" AND (text ~ "\\"OOS\\"")');
  });
});

describe('review fixes (2 Dec 2026)', () => {
  const letterText =
    '<p>WARNING LETTER</p><p>Reference number: 320-27-18</p><p>November 2, 2026</p><p>during our inspection of your facility from May 11 to 18, 2026</p><p>1. Your firm failed to thoroughly investigate any unexplained discrepancy (21 CFR 211.192).</p>';
  const issue = (key: string, labels: string[]) => ({
    key, fields: { summary: `OOS ${key}`, labels, status: { name: 'Done', statusCategory: { key: 'done' } }, description: null, created: '2026-03-01T00:00:00Z' },
  });
  const make = () => {
    const mem = new Map<string, ResponseCase>();
    const cql: string[] = [];
    const created: Array<Record<string, unknown>> = [];
    const pages: Array<{ spaceId: string; parentId: string | null; title: string }> = [];
    const p: Platform = {
      confluence: {
        searchPages: async (q: string) => (cql.push(q), { status: 200, body: { results: [] } }),
        listVersions: async () => ({ status: 200, body: { results: [] } }),
        getPage: async () => ({
          status: 200,
          body: { id: '7', title: 'Letter', version: { number: 1 }, spaceId: '99', body: { storage: { value: letterText } }, _links: { base: 'https://x.atlassian.net/wiki' } },
        }),
        spaceKey: async () => 'QMS',
      } as unknown as Platform['confluence'],
      jira: {
        search: async () => ({ status: 200, body: { issues: [issue('KAN-1', ['oos']), issue('KAN-15', ['fifteen-days', 'commitment'])] } }),
        issueTypes: async () => ({ status: 200, body: [{ id: '10', name: 'Task', hierarchyLevel: 0 }] }),
        createIssue: async (f: Record<string, unknown>) => (created.push(f), { status: 201, body: { key: 'KAN-20' } }),
      } as unknown as Platform['jira'],
      publisher: {
        createPage: async (spaceId: string, parentId: string | null, title: string) => (pages.push({ spaceId, parentId, title }), { status: 200, body: { id: '500' } }),
        updatePage: async () => ({ status: 200, body: { id: '500' } }),
      },
      store: { get: async (id) => mem.get(id), put: async (c) => void mem.set(c.id, c), list: async () => [] },
      cache: { get: async () => undefined, set: async () => undefined },
      now: () => new Date('2026-12-02T10:00:00Z'),
      recordProjects: ['QE'],
    };
    return { p, mem, cql, created, pages };
  };

  it('searches procedures in the letter space first, then site-wide when that space has none', async () => {
    const { p, cql } = make();
    await openCase(p, '7', 'a', { recordProjects: 'KAN' });
    await gatherEvidence(p, '7', 'a');
    expect(cql[0]).toContain('space = "QMS"');
    expect(cql[1]).not.toContain('space =');
  });

  it("drops the case's own commitment tasks from the evidence", async () => {
    const { p } = make();
    await openCase(p, '7', 'a', { recordProjects: 'KAN' });
    const r = await gatherEvidence(p, '7', 'a');
    const ids = r.ok ? Object.values(r.value.evidence).flatMap((m) => m.items.map((i) => i.id)) : [];
    expect(ids).toContain('KAN-1');
    expect(ids).not.toContain('KAN-15');
  });

  it('creates tasks in the case record project when no project is given', async () => {
    const { p, mem, created } = make();
    await openCase(p, '7', 'a', { recordProjects: 'KAN' });
    const c = mem.get('7')!;
    c.draft = { responseDue: null, documentSections: [], observations: [],
      commitments: [{ id: '1.1', observationNumber: 1, text: 'x', source: 'requested-action', dueDate: '2027-01-01', status: 'approved' }] };
    const r = await createCommitmentTasks(p, '7', null, 'a');
    expect(r.ok && r.value.report.projectKey).toBe('KAN');
    expect((created[0].project as { key: string }).key).toBe('KAN');
    expect((await createCommitmentTasks(p, '7', 'bad key', 'a')).ok).toBe(false);
  });

  it('publishes only an approved case, under the letter, and records it', async () => {
    const { p, mem, pages } = make();
    await openCase(p, '7', 'a');
    expect((await publishResponse(p, '7', 'a')).ok).toBe(false);
    const c = mem.get('7')!;
    c.draft = { responseDue: '2026-12-22', documentSections: [{ key: 's', title: 'Summary', guidance: '', text: 'Done.', citations: [] }],
      observations: c.letter.observations.map((o) => ({ number: o.number, title: o.title, citations: o.citations, findingTypeLabel: 'x',
        sections: [{ key: 'r', title: 'Root cause', guidance: '', text: 'Known.', citations: [] }] })), commitments: [] };
    for (const part of ['doc', ...c.letter.observations.map((o) => String(o.number))]) c.approvals[part] = { who: 'a', at: 't', sources: [] };
    const r = await publishResponse(p, '7', 'a');
    expect(r.ok && r.value.published).toMatchObject({ pageId: '500', version: 1, url: 'https://x.atlassian.net/wiki/pages/viewpage.action?pageId=500' });
    expect(pages[0]).toMatchObject({ spaceId: '99', parentId: '7' });
    expect(mem.get('7')!.audit.at(-1)?.event).toBe('response-published');
    const again = await publishResponse(p, '7', 'a');
    expect(again.ok && again.value.published?.version).toBe(2);
    expect(pages).toHaveLength(1);
  });
});
describe('resetCase (development re-takes)', () => {
  it('starts the case over and keeps receipt date and record projects', async () => {
    const mem = new Map<string, ResponseCase>();
    const letterText = '<p>WARNING LETTER</p><p>Reference number: 320-27-18</p><p>November 2, 2026</p><p>1. Your firm failed to investigate (21 CFR 211.192).</p>';
    const p: Platform = {
      confluence: {
        searchPages: async () => ({ status: 200, body: { results: [] } }),
        listVersions: async () => ({ status: 200, body: { results: [] } }),
        getPage: async () => ({ status: 200, body: { id: '7', title: 'Letter', version: { number: 1 }, body: { storage: { value: letterText } }, _links: { base: 'https://x.atlassian.net/wiki' } } }),
      } as unknown as Platform['confluence'],
      jira: {} as Platform['jira'],
      store: { get: async (id) => mem.get(id), put: async (c) => void mem.set(c.id, c), list: async () => [], remove: async (id) => void mem.delete(id) },
      cache: { get: async () => undefined, set: async () => undefined },
      now: () => new Date('2026-12-03T10:00:00Z'),
    };
    await openCase(p, '7', 'a', { recordProjects: 'QE' });
    const c = mem.get('7')!;
    c.receivedOn = '2026-12-01';
    c.draft = { responseDue: null, documentSections: [], observations: [], commitments: [{ id: '1.1', observationNumber: 1, text: 'x', source: 'requested-action', dueDate: '2027-01-01', status: 'created', jiraKey: 'QE-15' }] };
    const r = await resetCase(p, '7', 'a');
    expect(r.ok && r.value.draft).toBeNull();
    expect(r.ok && r.value.recordProjects).toEqual(['QE']);
    expect(r.ok && r.value.receivedOn).toBe('2026-12-01');
  });
});
