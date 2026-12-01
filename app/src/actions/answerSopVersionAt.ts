// Orchestration for the sop-version-at action, without Forge imports (testable).

import { isIsoDate, normalizeSopId, resolveVersion, type Result } from '../core/sopVersion';
import { loadSopPages, type ConfluenceReader, type RevisionCache } from '../confluence/sopSource';

export interface AuditRecord {
  action: 'sop-version-at';
  at: string;
  who: string | null;
  sopId: string;
  date: string;
  status: Result['status'];
  reason?: string;
  version?: string;
  confluencePageId?: string;
  confluenceVersion?: number;
}

export interface Deps {
  reader: ConfluenceReader;
  cache: RevisionCache;
  audit: (rec: AuditRecord) => Promise<void>;
  now: () => Date;
}

/** What the agent sees: recordedAtSource only travels with a back-dating warning, where it matters. */
export type ActionResult = Result | Omit<Extract<Result, { status: 'found' }>, 'recordedAtSource'>;

function forAgent(result: Result): ActionResult {
  if (result.status !== 'found' || result.warnings.includes('EFFECTIVE_BEFORE_RECORDED')) return result;
  const { recordedAtSource: _omit, ...rest } = result;
  return rest;
}

export async function answerSopVersionAt(
  input: { sopId?: unknown; date?: unknown },
  who: string | null,
  deps: Deps,
): Promise<ActionResult> {
  const sopId = normalizeSopId(typeof input.sopId === 'string' ? input.sopId : '');
  const date = typeof input.date === 'string' ? input.date.trim() : '';

  let result: Result;
  if (!sopId || !isIsoDate(date)) {
    result = resolveVersion({ sopId, date, pages: [], baseUrl: '' });
  } else {
    const loaded = await loadSopPages(deps.reader, sopId, deps.cache);
    result =
      loaded.kind === 'denied'
        ? {
            status: 'gap',
            sopId,
            date,
            reason: 'NO_PERMISSION',
            detail: 'You do not have permission to read this SOP in Confluence.',
          }
        : resolveVersion({ sopId, date, pages: loaded.pages, baseUrl: loaded.baseUrl });
  }

  // SOP_NOT_FOUND also covers pages the user cannot see: search as the user hides them (constitution rule 2).
  if (result.status === 'gap' && result.reason === 'SOP_NOT_FOUND') {
    result.detail = 'No Confluence page that you can view has this SOP ID.';
  }

  await deps.audit({
    action: 'sop-version-at',
    at: deps.now().toISOString(),
    who,
    sopId: result.sopId,
    date: result.date,
    status: result.status,
    ...(result.status !== 'found' ? { reason: result.reason } : {}),
    ...(result.status === 'found'
      ? { version: result.version, confluencePageId: result.confluencePageId, confluenceVersion: result.confluenceVersion }
      : {}),
  });
  return forAgent(result);
}
