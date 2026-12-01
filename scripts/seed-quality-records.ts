// Seeds synthetic quality records (deviations, OOS, CAPA, validation, training) into Jira project QE and the
// public FDA warning letter 320-27-18 as a Confluence page in QMS. Idempotent: skips existing summaries/titles.
// Run from repo root: node --experimental-strip-types scripts/seed-quality-records.ts
// No patient or personal health data (constitution rule 4). Event dates live in the description because Jira
// creation dates cannot be back-dated.

import { readFileSync, existsSync } from 'node:fs';
import { letterPageBody, recordIssueFields, statusCategoryFor, type SampleRecord } from '../app/src/core/sampleData.ts';
import { fdaSampleData } from '../app/src/rulepacks/fda/sampleData.ts';

const SITE = process.env.ATLASSIAN_SITE ?? 'https://panu-codegeist.atlassian.net';
const PROJECT = 'QE';
const SPACE_KEY = process.env.SOP_SPACE_KEY ?? 'QMS';

function cred(name: string): string {
  if (process.env[name]) return process.env[name]!;
  for (const f of ['.env']) {
    if (!existsSync(f)) continue;
    const m = readFileSync(f, 'utf8').match(new RegExp(`^${name}=(.*)$`, 'm'));
    if (m) return m[1].trim();
  }
  throw new Error(`${name} missing`);
}
const AUTH = 'Basic ' + Buffer.from(`${cred('FORGE_EMAIL')}:${cred('FORGE_API_TOKEN')}`).toString('base64');

async function api(path: string, init: RequestInit = {}): Promise<any> {
  const res = await fetch(SITE + path, {
    ...init,
    headers: { Authorization: AUTH, Accept: 'application/json', 'Content-Type': 'application/json' },
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${init.method ?? 'GET'} ${path} -> ${res.status}: ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : null;
}

type Rec = SampleRecord;
const RECORDS = fdaSampleData.records;

async function seedJira() {
  const types = await api('/rest/api/3/issuetype/project?projectId=' + (await api(`/rest/api/3/project/${PROJECT}`)).id);
  const task = types.find((t: any) => t.untranslatedName === 'Task' || t.name === 'Task');
  // Compare summaries in code: JQL `summary ~` does not match reliably on punctuation (caused duplicates once).
  const all = await api('/rest/api/3/search/jql', {
    method: 'POST',
    body: JSON.stringify({ jql: `project = ${PROJECT} ORDER BY key ASC`, maxResults: 100, fields: ['summary', 'status'] }),
  });
  const bySummary = new Map<string, any[]>();
  for (const i of all.issues ?? []) bySummary.set(i.fields.summary, [...(bySummary.get(i.fields.summary) ?? []), i]);

  const ensureStatus = async (key: string, currentCat: string, r: Rec) => {
    const want = statusCategoryFor(r.state);
    if (!want || currentCat === want) return '';
    const { transitions } = await api(`/rest/api/3/issue/${key}/transitions`);
    const tr = transitions.find((t: any) => t.to?.statusCategory?.key === want);
    if (!tr) return ` [no transition to ${want}]`;
    await api(`/rest/api/3/issue/${key}/transitions`, { method: 'POST', body: JSON.stringify({ transition: { id: tr.id } }) });
    return ` [-> ${want}]`;
  };

  for (const r of RECORDS) {
    const existing = bySummary.get(r.summary) ?? [];
    if (existing.length) {
      for (const i of existing) {
        const moved = await ensureStatus(i.key, i.fields.status?.statusCategory?.key ?? '', r);
        console.log(`skip  ${i.key} ${r.summary}${moved}`);
      }
      continue;
    }
    const created = await api('/rest/api/3/issue', {
      method: 'POST',
      body: JSON.stringify({ fields: recordIssueFields(r, PROJECT, task.id) }),
    });
    const moved = await ensureStatus(created.key, 'new', r);
    console.log(`create ${created.key} ${r.summary}${moved}`);
  }
}

async function seedLetter() {
  const title = fdaSampleData.letter.title;
  const spaces = await api(`/wiki/api/v2/spaces?keys=${SPACE_KEY}`);
  const space = spaces.results[0];
  const existing = await api(`/wiki/api/v2/spaces/${space.id}/pages?title=${encodeURIComponent(title)}&body-format=storage`);
  const current = existing.results?.[0];
  if (current && (current.body?.storage?.value ?? '').includes('Your firm failed')) {
    console.log(`skip  page ${current.id} ${title}`);
    return;
  }
  const body = letterPageBody(fdaSampleData.letter);
  if (current) {
    const v = (await api(`/wiki/api/v2/pages/${current.id}`)).version.number;
    await api(`/wiki/api/v2/pages/${current.id}`, {
      method: 'PUT',
      body: JSON.stringify({ id: current.id, status: 'current', title, body: { representation: 'storage', value: body }, version: { number: v + 1, message: 'Letter text added' } }),
    });
    console.log(`update page ${current.id} ${title} -> v${v + 1}`);
    return;
  }
  const page = await api('/wiki/api/v2/pages', {
    method: 'POST',
    body: JSON.stringify({ spaceId: space.id, status: 'current', title, parentId: space.homepageId, body: { representation: 'storage', value: body } }),
  });
  console.log(`create page ${page.id} ${title}`);
}

await seedJira();
await seedLetter();
