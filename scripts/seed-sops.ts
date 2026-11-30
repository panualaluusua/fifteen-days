// Seeds the synthetic demo SOPs from specs/01-sop-version-at/test-cases.md into the dev site.
// Run: node --experimental-strip-types scripts/seed-sops.ts
// Reads FORGE_EMAIL and FORGE_API_TOKEN from the environment or from .env / .env.txt (named lines only).
// Idempotent: a SOP page whose title already exists in the space is skipped.
// Note: Confluence save times are "now", not the record dates in test-cases.md. The intended record date is
// written into each version message ("recorded YYYY-MM-DD") so the demo can explain it.

import { readFileSync, existsSync } from 'node:fs';

const SITE = process.env.ATLASSIAN_SITE ?? 'https://panu-codegeist.atlassian.net';
const SPACE_KEY = process.env.SOP_SPACE_KEY ?? 'QMS';

function loadCreds(): { email: string; token: string } {
  let email = process.env.FORGE_EMAIL ?? '';
  let token = process.env.FORGE_API_TOKEN ?? '';
  for (const f of ['.env', '.env.txt']) {
    if ((email && token) || !existsSync(f)) continue;
    for (const line of readFileSync(f, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^(FORGE_EMAIL|FORGE_API_TOKEN)=(.*)$/);
      if (!m) continue;
      if (m[1] === 'FORGE_EMAIL' && !email) email = m[2].trim();
      if (m[1] === 'FORGE_API_TOKEN' && !token) token = m[2].trim();
    }
  }
  if (!email || !token) throw new Error('FORGE_EMAIL / FORGE_API_TOKEN missing');
  return { email, token };
}

const { email, token } = loadCreds();
const AUTH = 'Basic ' + Buffer.from(`${email}:${token}`).toString('base64');

async function api(path: string, init: RequestInit = {}): Promise<any> {
  const res = await fetch(SITE + path, {
    ...init,
    headers: { Authorization: AUTH, Accept: 'application/json', 'Content-Type': 'application/json', ...(init.headers ?? {}) },
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${init.method ?? 'GET'} ${path} -> ${res.status}: ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : null;
}

type Props = {
  version: string;
  effective: string; // '' = missing
  status: 'Effective' | 'Retired';
  retired?: string;
};
type Rev = Props & { recorded: string; note?: string };
type Sop = { sopId: string; title: string; purpose: string; revs: Rev[] };

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function body(sop: Sop, p: Rev, ownerId: string): string {
  const row = (k: string, v: string) => `<tr><th><p>${k}</p></th><td><p>${v}</p></td></tr>`;
  const rows = [
    row('SOP ID', esc(sop.sopId)),
    row('Version', esc(p.version)),
    row('Effective Date', esc(p.effective)),
    row('Status', p.status),
    ...(p.retired ? [row('Retired Date', p.retired)] : []),
    row('Owner', `<ac:link><ri:user ri:account-id="${ownerId}" /></ac:link>`),
  ].join('');
  return (
    `<ac:structured-macro ac:name="details" ac:schema-version="1"><ac:rich-text-body>` +
    `<table><tbody>${rows}</tbody></table></ac:rich-text-body></ac:structured-macro>` +
    `<p><em>Synthetic demo content for Fifteen Days (Codegeist 2026). Not a real procedure.</em></p>` +
    `<h2>1. Purpose</h2><p>${esc(sop.purpose)}</p>` +
    `<h2>2. Procedure (version ${esc(p.version)})</h2><p>${esc(p.note ?? 'Steps as approved for this version.')}</p>`
  );
}

const SOPS: Sop[] = [
  {
    sopId: 'SOP-042', title: 'SOP-042 Deviation handling',
    purpose: 'Describes how deviations are recorded, assessed and escalated.',
    revs: [
      { recorded: '2025-03-10', version: '1.0', effective: '2025-04-01', status: 'Effective', note: 'First release. Deviations are recorded within 5 business days.' },
      { recorded: '2025-03-12', version: '1.0', effective: '2025-04-01', status: 'Effective', note: 'First release. Deviations are recorded within 5 business days. (Typo fix.)' },
      { recorded: '2025-09-20', version: '2.0', effective: '2025-10-01', status: 'Effective', note: 'Deviations are recorded within 3 business days; QA assesses impact.' },
      { recorded: '2026-01-28', version: '3.0', effective: '2026-02-01', status: 'Effective', note: 'Deviations are recorded within 3 business days; QA assesses impact and root cause.' },
      { recorded: '2026-06-10', version: '4.0', effective: '2026-06-15', status: 'Effective', note: 'Critical deviations are escalated to QA head within 24 hours.' },
    ],
  },
  {
    sopId: 'SOP-017', title: 'SOP-017 Line clearance',
    purpose: 'Describes line clearance between packaging batches.',
    revs: [
      { recorded: '2024-05-02', version: '1.0', effective: '2024-05-15', status: 'Effective' },
      { recorded: '2026-04-01', version: '1.0', effective: '2024-05-15', status: 'Retired', retired: '2026-04-01' },
    ],
  },
  {
    sopId: 'SOP-055', title: 'SOP-055 Cleaning validation',
    purpose: 'Describes cleaning validation for shared equipment.',
    revs: [{ recorded: '2025-11-20', version: '1.0', effective: '2025-11-01', status: 'Effective', note: 'Back-dated: effective before it was recorded.' }],
  },
  {
    sopId: 'SOP-060', title: 'SOP-060 Training matrix',
    purpose: 'Describes the training matrix for GMP roles.',
    revs: [{ recorded: '2025-06-01', version: '1.0', effective: '', status: 'Effective', note: 'Effective Date intentionally missing (broken metadata case).' }],
  },
  {
    sopId: 'SOP-070', title: 'SOP-070 Equipment calibration',
    purpose: 'Describes calibration of measuring equipment.',
    revs: [{ recorded: '2025-08-01', version: '1.0', effective: '2025-08-15', status: 'Effective' }],
  },
  {
    sopId: 'SOP-070', title: 'SOP-070 Equipment calibration (old copy)',
    purpose: 'Duplicate page with the same SOP ID (ambiguous case).',
    revs: [{ recorded: '2025-08-02', version: '1.0', effective: '2025-08-15', status: 'Effective' }],
  },
];

async function main() {
  const me = await api('/rest/api/3/myself');
  const spaces = await api(`/wiki/api/v2/spaces?keys=${SPACE_KEY}`);
  const space = spaces.results?.[0];
  if (!space) throw new Error(`Space ${SPACE_KEY} not found`);

  for (const sop of SOPS) {
    const existing = await api(`/wiki/api/v2/spaces/${space.id}/pages?title=${encodeURIComponent(sop.title)}`);
    if (existing.results?.length) {
      console.log(`skip  ${sop.title} (page ${existing.results[0].id} exists)`);
      continue;
    }
    const [first, ...rest] = sop.revs;
    const page = await api('/wiki/api/v2/pages', {
      method: 'POST',
      body: JSON.stringify({
        spaceId: space.id, status: 'current', title: sop.title, parentId: space.homepageId,
        body: { representation: 'storage', value: body(sop, first, me.accountId) },
      }),
    });
    // v2 create does not take a version message; record intended dates in the log line.
    console.log(`create ${sop.title} -> page ${page.id} v1 (SOP ${first.version}, recorded ${first.recorded})`);
    let n = 1;
    for (const rev of rest) {
      n += 1;
      await api(`/wiki/api/v2/pages/${page.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          id: page.id, status: 'current', title: sop.title,
          body: { representation: 'storage', value: body(sop, rev, me.accountId) },
          version: { number: n, message: `SOP ${rev.version}, recorded ${rev.recorded}` },
        }),
      });
      console.log(`update ${sop.title} -> v${n} (SOP ${rev.version}, recorded ${rev.recorded})`);
    }
  }
}

main().catch((e) => { console.error(String(e)); process.exit(1); });
