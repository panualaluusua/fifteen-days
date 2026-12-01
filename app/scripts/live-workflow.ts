// End-to-end check of slices 2–4 against the live dev site (Basic auth, in-memory case store, no Jira writes).
// Run from app/: npx tsx scripts/live-workflow.ts [letterPageId]
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import type { ResponseCase } from '../src/core/case';
import type { ConfluenceReader, HttpResult } from '../src/confluence/sopSource';
import { draftResponse, gatherEvidence, openCase, type JiraClient, type Platform } from '../src/service/caseService';

const SITE = process.env.ATLASSIAN_SITE ?? 'https://panu-codegeist.atlassian.net';
function cred(name: string): string {
  if (process.env[name]) return process.env[name]!;
  for (const f of ['../.env']) {
    if (!existsSync(f)) continue;
    const m = readFileSync(f, 'utf8').match(new RegExp(`^${name}=(.*)$`, 'm'));
    if (m) return m[1].trim();
  }
  throw new Error(`${name} missing`);
}
const AUTH = 'Basic ' + Buffer.from(`${cred('FORGE_EMAIL')}:${cred('FORGE_API_TOKEN')}`).toString('base64');
async function call<T>(path: string, init: RequestInit = {}): Promise<HttpResult<T>> {
  const res = await fetch(SITE + path, { ...init, headers: { Authorization: AUTH, Accept: 'application/json', 'Content-Type': 'application/json' } });
  return { status: res.status, body: res.status < 400 ? ((await res.json()) as T) : null };
}

const confluence: ConfluenceReader = {
  searchPages: (cql) => call(`/wiki/rest/api/search?cql=${encodeURIComponent(cql)}&limit=25`),
  listVersions: (id, cursor) => call(`/wiki/api/v2/pages/${id}/versions?limit=50${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`),
  getPage: (id, n) => call(`/wiki/api/v2/pages/${id}?body-format=storage${n ? `&version=${n}` : ''}`),
};
const jira: JiraClient = {
  search: (jql, fields, maxResults) => call('/rest/api/3/search/jql', { method: 'POST', body: JSON.stringify({ jql, fields, maxResults }) }),
  issueTypes: async (key) => {
    const p = await call<{ id: string }>(`/rest/api/3/project/${key}`);
    return p.body ? call(`/rest/api/3/issuetype/project?projectId=${p.body.id}`) : { status: p.status, body: null };
  },
  createIssue: async () => ({ status: 599, body: null }), // never writes in this check
};
const mem = new Map<string, ResponseCase>();
const p: Platform = {
  confluence, jira,
  store: { get: async (id) => mem.get(id), put: async (c) => void mem.set(c.id, c), list: async () => [] },
  cache: { get: async () => undefined, set: async () => undefined },
  now: () => new Date(),
  recordProjects: ['QE'],
};

const pageId = process.argv[2] ?? '655382';
const t0 = Date.now();
const opened = await openCase(p, pageId, null);
if (!opened.ok) throw new Error(opened.error);
const l = opened.value.letter;
console.log(`letter: ${l.kind} ${l.reference} ${l.letterDate}, inspection ${l.inspectionStart}..${l.inspectionEnd}, ${l.observations.length} observations, warnings ${JSON.stringify(l.warnings)}`);
const g = await gatherEvidence(p, pageId, null);
if (!g.ok) throw new Error(g.error);
for (const [n, ev] of Object.entries(g.value.evidence)) {
  console.log(`obs ${n} (${ev.findingType}): ${ev.items.map((i) => (i.version ? `${i.id}@${i.version}${i.kind === 'sop-revision' ? '(rev)' : ''}` : i.id)).join(', ')}`);
  console.log(`   gaps: ${ev.gaps.map((x) => x.label).join(' | ') || '-'}`);
}
const d = await draftResponse(p, pageId, null);
if (!d.ok) throw new Error(d.error);
console.log(`due ${d.value.draft!.responseDue}; commitments ${d.value.draft!.commitments.length}; ${Date.now() - t0} ms`);
writeFileSync('../evals/out-live-draft.json', JSON.stringify(d.value.draft, null, 2));
writeFileSync('static/workbench/dev/case.json', JSON.stringify(d.value, null, 2));
console.log(d.value.draft!.observations[0].sections.map((s) => `--- ${s.title}\n${s.text}`).join('\n'));
