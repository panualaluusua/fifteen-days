// Runs the slice-1 test cases against the live dev site with the same source + core code the Forge app uses.
// Transport is Basic auth (developer's API token), not asUser: this checks data and logic, not permissions.
// Run from app/: npx tsx scripts/live-check.ts
import { readFileSync, existsSync } from 'node:fs';
import { answerSopVersionAt } from '../src/actions/answerSopVersionAt';
import type { ConfluenceReader, HttpResult } from '../src/confluence/sopSource';

const SITE = process.env.ATLASSIAN_SITE ?? 'https://panu-codegeist.atlassian.net';

function cred(name: string): string {
  if (process.env[name]) return process.env[name]!;
  for (const f of ['../.env', '../.env.txt']) {
    if (!existsSync(f)) continue;
    const m = readFileSync(f, 'utf8').match(new RegExp(`^${name}=(.*)$`, 'm'));
    if (m) return m[1].trim();
  }
  throw new Error(`${name} missing`);
}
const AUTH = 'Basic ' + Buffer.from(`${cred('FORGE_EMAIL')}:${cred('FORGE_API_TOKEN')}`).toString('base64');

async function get<T>(path: string): Promise<HttpResult<T>> {
  const res = await fetch(SITE + path, { headers: { Authorization: AUTH, Accept: 'application/json' } });
  return { status: res.status, body: res.status < 400 ? ((await res.json()) as T) : null };
}

const reader: ConfluenceReader = {
  searchPages: (cql) => get(`/wiki/rest/api/search?cql=${encodeURIComponent(cql)}&limit=25`),
  listVersions: (id, cursor) =>
    get(`/wiki/api/v2/pages/${id}/versions?limit=50${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`),
  getPage: (id, n) => get(`/wiki/api/v2/pages/${id}?body-format=storage${n ? `&version=${n}` : ''}`),
};

const CASES: Array<[number, string, string, string]> = [
  [1, 'SOP-042', '2026-03-12', 'found 3.0'],
  [3, 'SOP-042', '2026-01-31', 'found 2.0'],
  [4, 'SOP-042', '2026-06-15', 'found 4.0'],
  [5, 'SOP-042', '2025-04-02', 'found 1.0'],
  [6, 'SOP-042', '2025-03-31', 'gap BEFORE_FIRST_EFFECTIVE'],
  [8, 'SOP-017', '2025-01-10', 'found 1.0'],
  [9, 'SOP-017', '2026-05-01', 'gap AFTER_RETIRED'],
  [10, 'SOP-055', '2025-11-05', 'found 1.0'],
  [11, 'SOP-060', '2025-07-01', 'gap MISSING_EFFECTIVE_DATE'],
  [12, 'SOP-070', '2026-01-01', 'gap AMBIGUOUS'],
  [13, 'SOP-999', '2026-01-01', 'gap SOP_NOT_FOUND'],
  [15, ' sop-042 ', '2026-03-12', 'found 3.0'],
];

let failed = 0;
for (const [n, sopId, date, expected] of CASES) {
  const t0 = Date.now();
  const r = await answerSopVersionAt({ sopId, date }, null, {
    reader,
    cache: { get: async () => undefined, set: async () => undefined },
    audit: async () => undefined,
    now: () => new Date(),
  });
  const got = r.status === 'found' ? `found ${r.version}` : `${r.status} ${r.reason}`;
  const ok = got === expected;
  if (!ok) failed += 1;
  const extra = r.status === 'found' ? ` v${r.confluenceVersion} [${r.validFrom} → ${r.validTo ?? 'open'}] warnings=${r.warnings.join(',') || '-'}` : '';
  console.log(`${ok ? 'PASS' : 'FAIL'} case ${n}: ${sopId.trim()} @ ${date} -> ${got}${extra} (${Date.now() - t0} ms)`);
}
process.exit(failed ? 1 : 0);
