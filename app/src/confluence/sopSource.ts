// Loads every Confluence version of the page(s) that claim a given SOP id, as SopPage objects for core/sopVersion.
// Transport-agnostic: the Forge app passes an asUser reader (confluence/forgeReader.ts); scripts can pass a
// Basic-auth reader to test against the dev site. No Forge imports here.

import { declaredDemoRecordDate, parsePageProperties, type SopProps } from '../core/pageProperties';
import type { Revision, SopPage } from '../core/sopVersion';

export interface HttpResult<T> {
  status: number;
  body: T | null;
}

export interface SearchHit {
  content?: { id: string; title: string; type: string };
}
export interface VersionItem {
  number: number;
  createdAt: string;
}
export interface PageAtVersion {
  id: string;
  title: string;
  version: { number: number; createdAt: string };
  /** Confluence v2 pages carry the id of their space. */
  spaceId?: string;
  body?: { storage?: { value: string } };
  _links?: { base?: string };
}

export interface ConfluenceReader {
  /** CQL search for pages whose title contains the SOP id. */
  searchPages(cql: string): Promise<HttpResult<{ results: SearchHit[] }>>;
  /** One page of versions; pass the `cursor` from the previous `_links.next`. */
  listVersions(pageId: string, cursor?: string): Promise<HttpResult<{ results: VersionItem[]; _links?: { next?: string } }>>;
  /** Page body in storage format. version undefined = current. */
  getPage(pageId: string, version?: number): Promise<HttpResult<PageAtVersion>>;
  /** Space key for a space id (used to keep SOP search inside the letter's space). Optional for script readers. */
  spaceKey?(spaceId: string): Promise<string | null>;
}

/** Parsed properties of one immutable historical version. Never holds the page body. */
export interface RevisionCache {
  get(pageId: string, version: number): Promise<Revision | undefined>;
  set(pageId: string, version: number, rev: Revision): Promise<void>;
}

export const noCache: RevisionCache = { get: async () => undefined, set: async () => undefined };

export type LoadResult =
  | { kind: 'ok'; pages: SopPage[]; baseUrl: string }
  | { kind: 'denied'; pageId?: string; status: number };

const DENIED = new Set([401, 403, 404]);
const MAX_CANDIDATES = 10;
const MAX_VERSIONS = 200;

export function cqlForSop(sopId: string, spaceKey?: string | null): string {
  const safe = sopId.replace(/["\\]/g, '');
  const space = spaceKey ? ` AND space = "${spaceKey.replace(/["\\]/g, '')}"` : '';
  return `type=page AND title ~ "\\"${safe}\\""${space}`;
}

function cursorFrom(next?: string): string | undefined {
  if (!next) return undefined;
  const m = next.match(/[?&]cursor=([^&]+)/);
  return m ? decodeURIComponent(m[1]) : undefined;
}

function toRevision(page: PageAtVersion): Revision {
  const storage = page.body?.storage?.value ?? '';
  const props: SopProps = parsePageProperties(storage);
  const declared = declaredDemoRecordDate(storage);
  return declared
    ? { confluenceVersion: page.version.number, recordedAt: `${declared}T00:00:00Z`, recordedAtSource: 'demo-declared', props }
    : { confluenceVersion: page.version.number, recordedAt: page.version.createdAt, props };
}

export async function loadSopPages(
  reader: ConfluenceReader,
  sopId: string,
  cache: RevisionCache = noCache,
  spaceKey?: string | null,
): Promise<LoadResult> {
  const search = await reader.searchPages(cqlForSop(sopId, spaceKey));
  if (DENIED.has(search.status)) return { kind: 'denied', status: search.status };
  if (search.status >= 400 || !search.body) throw new Error(`Confluence search failed: ${search.status}`);

  const ids = [...new Set(search.body.results.map((h) => h.content?.id).filter((id): id is string => !!id))].slice(
    0,
    MAX_CANDIDATES,
  );

  let baseUrl = '';
  const pages: SopPage[] = [];
  for (const pageId of ids) {
    const current = await reader.getPage(pageId);
    if (DENIED.has(current.status)) return { kind: 'denied', pageId, status: current.status };
    if (current.status >= 400 || !current.body) throw new Error(`Confluence page read failed: ${current.status}`);
    baseUrl ||= current.body._links?.base ?? '';

    const latest = toRevision(current.body);
    if ((latest.props.sopId ?? '').trim().toUpperCase() !== sopId) continue; // title mention only

    const numbers: number[] = [];
    let cursor: string | undefined;
    do {
      const res = await reader.listVersions(pageId, cursor);
      if (DENIED.has(res.status)) return { kind: 'denied', pageId, status: res.status };
      if (res.status >= 400 || !res.body) throw new Error(`Confluence versions read failed: ${res.status}`);
      numbers.push(...res.body.results.map((v) => v.number));
      cursor = cursorFrom(res.body._links?.next);
    } while (cursor && numbers.length < MAX_VERSIONS);

    const revisions: Revision[] = [latest];
    await cache.set(pageId, latest.confluenceVersion, latest);
    for (const n of numbers) {
      if (n === latest.confluenceVersion) continue;
      let rev = await cache.get(pageId, n);
      if (!rev) {
        const old = await reader.getPage(pageId, n);
        if (DENIED.has(old.status)) return { kind: 'denied', pageId, status: old.status };
        if (old.status >= 400 || !old.body) throw new Error(`Confluence version read failed: ${old.status}`);
        rev = toRevision(old.body);
        await cache.set(pageId, n, rev);
      }
      revisions.push(rev);
    }
    pages.push({ pageId, title: current.body.title, revisions });
  }
  return { kind: 'ok', pages, baseUrl };
}
