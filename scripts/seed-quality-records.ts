// Seeds synthetic quality records (deviations, OOS, CAPA, validation, training) into Jira project QE and the
// public FDA warning letter 320-27-18 as a Confluence page in QMS. Idempotent: skips existing summaries/titles.
// Run from repo root: node --experimental-strip-types scripts/seed-quality-records.ts
// No patient or personal health data (constitution rule 4). Event dates live in the description because Jira
// creation dates cannot be back-dated.

import { readFileSync, existsSync } from 'node:fs';

const SITE = process.env.ATLASSIAN_SITE ?? 'https://panu-codegeist.atlassian.net';
const PROJECT = 'QE';
const SPACE_KEY = 'QMS';

function cred(name: string): string {
  if (process.env[name]) return process.env[name]!;
  for (const f of ['.env', '.env.txt']) {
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

type Rec = { summary: string; labels: string[]; event: string; done?: boolean; inProgress?: boolean; text: string };

const RECORDS: Rec[] = [
  { summary: 'OOS assay at 6-month stability, Tablet A 10 mg batch AT-2511', labels: ['oos', 'deviation', 'stability'], event: '2026-01-14', done: true,
    text: 'Stability assay 93.1 % (spec 95.0–105.0 %). Phase I laboratory investigation attributed the result to analytical method variability. No manufacturing investigation. Related SOP: SOP-031. Investigation closed by QC.' },
  { summary: 'OOS assay at 9-month stability, Tablet A 10 mg batch AT-2511', labels: ['oos', 'deviation', 'stability'], event: '2026-04-09', inProgress: true,
    text: 'Stability assay 92.4 %. Same root cause proposed as for the 6-month result (method variability and raw material). Retest confirmed OOS. Market action not yet assessed. Related SOP: SOP-031.' },
  { summary: 'OOS dissolution on PPQ batch PV-03, Tablet A 10 mg', labels: ['oos', 'validation', 'deviation'], event: '2025-10-22', done: true,
    text: 'Dissolution stage 2 failure on the third PPQ batch. Result invalidated as analyst error; no supporting data recorded. Related SOP: SOP-031, SOP-050.' },
  { summary: 'Invalidated OOS without documented laboratory root cause, impurity test batch AT-2603', labels: ['oos', 'deviation'], event: '2026-03-02', done: true,
    text: 'OOS invalidated on suspicion of sample preparation error. Retest passed and batch released. No evidence of the assignable cause retained. Related SOP: SOP-031.' },
  { summary: 'Deviation: granulation time exceeded validated range, batch AT-2602', labels: ['deviation', 'process'], event: '2026-02-18', done: true,
    text: 'Granulation time 14 min vs validated 8–12 min. Impact assessment concluded no effect on quality. Related SOP: SOP-042, SOP-050.' },
  { summary: 'Complaint: broken tablets in blister, Tablet A 10 mg lot AT-2509', labels: ['complaint', 'deviation'], event: '2026-03-20', done: true,
    text: 'Customer complaint about broken tablets. Retained samples inspected; within specification. Closed without trend review. Related SOP: SOP-042.' },
  { summary: 'CAPA-12: retrain QC analysts on OOS phase I investigation', labels: ['capa', 'training'], event: '2026-01-30', done: true,
    text: 'Action from AT-2511 6-month OOS. Training completed 2026-02-20. Effectiveness check: no repeat analyst-error OOS in 3 months (not yet evaluated). Related SOP: SOP-031, SOP-045.' },
  { summary: 'CAPA-15: revise SOP-031 to extend OOS investigations to manufacturing', labels: ['capa'], event: '2026-05-20', done: true,
    text: 'Opened after the FDA inspection (11–18 May 2026). SOP-031 v2.0 effective 2026-07-01. Effectiveness check due 2026-12-31. Related SOP: SOP-031, SOP-045.' },
  { summary: 'CAPA-16: escalate critical deviations to QA head within 24 hours', labels: ['capa'], event: '2026-05-25', done: true,
    text: 'Opened after the FDA inspection. SOP-042 v4.0 effective 2026-06-15. Related SOP: SOP-042, SOP-045.' },
  { summary: 'PPQ report Tablet A 10 mg approved with one OOS PPQ batch', labels: ['validation'], event: '2025-11-05', done: true,
    text: 'PPQ report approved by QA although batch PV-03 had an invalidated dissolution OOS. Critical quality attributes for in-process hardness were not assessed. Related SOP: SOP-050 v1.0.' },
  { summary: 'Annual process capability review Tablet A 10 mg 2025', labels: ['validation', 'process'], event: '2026-02-27', inProgress: true,
    text: 'Cpk for assay 0.92 (target ≥ 1.33). Review not yet approved. Related SOP: SOP-050.' },
  { summary: 'Training: SOP-042 v3.0 rollout to QC and production', labels: ['training'], event: '2026-01-26', done: true,
    text: 'Training on SOP-042 v3.0 completed by 41 of 44 staff before the effective date 2026-02-01. Related SOP: SOP-022, SOP-042.' },
  { summary: 'Change control CC-088: new excipient supplier for Tablet A 10 mg', labels: ['change-control', 'supplier'], event: '2025-08-12', done: true,
    text: 'Supplier change approved without comparative dissolution data. Related SOP: SOP-050.' },
  { summary: 'Maintenance: rust-like discoloration on blender B-2 after cleaning', labels: ['maintenance', 'deviation'], event: '2026-04-28', inProgress: true,
    text: 'Discoloration observed after cleaning. Part removed; no assessment of impact on batches made since last maintenance. Related SOP: SOP-055.' },
];

const adf = (text: string) => ({
  type: 'doc',
  version: 1,
  content: text.split('\n').map((p) => ({ type: 'paragraph', content: p ? [{ type: 'text', text: p }] : [] })),
});

async function seedJira() {
  const types = await api('/rest/api/3/issuetype/project?projectId=' + (await api(`/rest/api/3/project/${PROJECT}`)).id);
  const task = types.find((t: any) => t.untranslatedName === 'Task' || t.name === 'Task');
  for (const r of RECORDS) {
    const jql = `project = ${PROJECT} AND summary ~ "\\"${r.summary.slice(0, 40).replace(/["\\]/g, '')}\\""`;
    const found = await api('/rest/api/3/search/jql', { method: 'POST', body: JSON.stringify({ jql, maxResults: 1, fields: ['summary'] }) });
    if (found.issues?.length) {
      console.log(`skip  ${found.issues[0].key} ${r.summary}`);
      continue;
    }
    const created = await api('/rest/api/3/issue', {
      method: 'POST',
      body: JSON.stringify({
        fields: {
          project: { key: PROJECT },
          issuetype: { id: task.id },
          summary: r.summary,
          labels: r.labels,
          description: adf(`Event date: ${r.event}\n${r.text}\nSynthetic demo record (Fifteen Days, Codegeist 2026).`),
        },
      }),
    });
    const target = r.done ? 'Done' : r.inProgress ? 'In Progress' : null;
    if (target) {
      const { transitions } = await api(`/rest/api/3/issue/${created.key}/transitions`);
      const tr = transitions.find((t: any) => t.to?.untranslatedName === target || t.to?.name === target || t.name === target);
      if (tr) await api(`/rest/api/3/issue/${created.key}/transitions`, { method: 'POST', body: JSON.stringify({ transition: { id: tr.id } }) });
    }
    console.log(`create ${created.key} ${r.summary}${target ? ` [${target}]` : ''}`);
  }
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

async function seedLetter() {
  const title = 'Inspection May 2026: FDA warning letter 320-27-18 (public example)';
  const spaces = await api(`/wiki/api/v2/spaces?keys=${SPACE_KEY}`);
  const space = spaces.results[0];
  const existing = await api(`/wiki/api/v2/spaces/${space.id}/pages?title=${encodeURIComponent(title)}`);
  if (existing.results?.length) {
    console.log(`skip  page ${existing.results[0].id} ${title}`);
    return;
  }
  const raw = readFileSync('evals/letters/lgm-pharma-solutions-llc-736085-11022026.txt', 'utf8');
  const start = raw.indexOf('November 2, 2026\nWARNING LETTER');
  const end = raw.indexOf('\nSincerely,');
  const letter = raw.slice(start, end > start ? end : undefined).trim();
  const body =
    `<ac:structured-macro ac:name="info"><ac:rich-text-body><p>Public FDA warning letter copied from fda.gov ` +
    `(US government work) to demonstrate Fifteen Days. Everything else on this site is synthetic demo data.</p>` +
    `</ac:rich-text-body></ac:structured-macro>` +
    letter.split('\n').filter((l) => l.trim()).map((l) => `<p>${esc(l.trim())}</p>`).join('');
  const page = await api('/wiki/api/v2/pages', {
    method: 'POST',
    body: JSON.stringify({ spaceId: space.id, status: 'current', title, parentId: space.homepageId, body: { representation: 'storage', value: body } }),
  });
  console.log(`create page ${page.id} ${title}`);
}

await seedJira();
await seedLetter();
