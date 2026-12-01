import { describe, expect, it } from 'vitest';
import type { ResponseCase } from '../core/case';
import { issueSearchJql, openCase, recordProjects, type Platform } from './caseService';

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
          body: { id: '7', title: 'Letter', version: { number: 1 }, body: { storage: { value: letterText } }, _links: { base: 'https://x.atlassian.net/wiki' } },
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
