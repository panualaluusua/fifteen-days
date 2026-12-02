// asUser Confluence reader for the Forge runtime (constitution rule 2: never asApp for customer content).
import api, { route } from '@forge/api';
import type { ConfluenceReader, HttpResult } from './sopSource';

async function toResult<T>(res: { status: number; json: () => Promise<unknown> }): Promise<HttpResult<T>> {
  if (res.status >= 400) return { status: res.status, body: null };
  return { status: res.status, body: (await res.json()) as T };
}

export const forgeReader: ConfluenceReader = {
  async searchPages(cql) {
    const res = await api.asUser().requestConfluence(route`/wiki/rest/api/search?cql=${cql}&limit=25`, {
      headers: { Accept: 'application/json' },
    });
    return toResult(res);
  },
  async listVersions(pageId, cursor) {
    const res = cursor
      ? await api
          .asUser()
          .requestConfluence(route`/wiki/api/v2/pages/${pageId}/versions?limit=50&cursor=${cursor}`, {
            headers: { Accept: 'application/json' },
          })
      : await api.asUser().requestConfluence(route`/wiki/api/v2/pages/${pageId}/versions?limit=50`, {
          headers: { Accept: 'application/json' },
        });
    return toResult(res);
  },
  async getPage(pageId, version) {
    const res =
      version === undefined
        ? await api.asUser().requestConfluence(route`/wiki/api/v2/pages/${pageId}?body-format=storage`, {
            headers: { Accept: 'application/json' },
          })
        : await api
            .asUser()
            .requestConfluence(route`/wiki/api/v2/pages/${pageId}?version=${String(version)}&body-format=storage`, {
              headers: { Accept: 'application/json' },
            });
    return toResult(res);
  },
  async spaceKey(spaceId) {
    const res = await api.asUser().requestConfluence(route`/wiki/api/v2/spaces/${spaceId}`, { headers: { Accept: 'application/json' } });
    const r = await toResult<{ key?: string }>(res);
    return r.body?.key ?? null;
  },
};
