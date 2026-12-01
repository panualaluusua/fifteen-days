// Seeds the synthetic demo SOPs (app/src/rulepacks/fda/sampleData.ts, same set as the Workbench "Load sample data")
// into a site. Data from specs/01-sop-version-at/test-cases.md.
// Run: node --experimental-strip-types scripts/seed-sops.ts
// Reads FORGE_EMAIL and FORGE_API_TOKEN from the environment or from .env.
// Idempotent: a SOP page whose title already exists in the space is skipped.
// Note: Confluence save times are "now", not the record dates in test-cases.md. The intended record date is
// written into each version message ("recorded YYYY-MM-DD") so the demo can explain it.

import { readFileSync, existsSync } from 'node:fs';
import { revisionMessage, sopPageBody } from '../app/src/core/sampleData.ts';
import { fdaSampleData } from '../app/src/rulepacks/fda/sampleData.ts';

const SITE = process.env.ATLASSIAN_SITE ?? 'https://panu-codegeist.atlassian.net';
const SPACE_KEY = process.env.SOP_SPACE_KEY ?? 'QMS';

function loadCreds(): { email: string; token: string } {
  let email = process.env.FORGE_EMAIL ?? '';
  let token = process.env.FORGE_API_TOKEN ?? '';
  for (const f of ['.env']) {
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

const SOPS = fdaSampleData.sops;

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
    const [first, ...rest] = sop.revisions;
    const page = await api('/wiki/api/v2/pages', {
      method: 'POST',
      body: JSON.stringify({
        spaceId: space.id, status: 'current', title: sop.title, parentId: space.homepageId,
        body: { representation: 'storage', value: sopPageBody(sop, first, me.accountId) },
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
          body: { representation: 'storage', value: sopPageBody(sop, rev, me.accountId) },
          version: { number: n, message: revisionMessage(rev) },
        }),
      });
      console.log(`update ${sop.title} -> v${n} (SOP ${rev.version}, recorded ${rev.recorded})`);
    }
  }
}

main().catch((e) => { console.error(String(e)); process.exit(1); });
