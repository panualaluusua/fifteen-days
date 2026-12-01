import { describe, expect, it } from 'vitest';
import { issueSearchJql, recordProjects } from './caseService';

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
