// Forge function handlers.
import { answerSopVersionAt } from './actions/answerSopVersionAt';
import { appendAudit, kvsRevisionCache } from './audit/log';
import { forgeReader } from './confluence/forgeReader';

interface ActionContext {
  principal?: { accountId: string };
}

export async function sopVersionAt(payload: { sopId?: unknown; date?: unknown }, context: ActionContext) {
  const who = context?.principal?.accountId ?? null;
  const result = await answerSopVersionAt(payload, who, {
    reader: forgeReader,
    cache: kvsRevisionCache,
    audit: appendAudit,
    now: () => new Date(),
  });
  // Log decisions only, never page bodies (constitution rule 4).
  console.log(
    JSON.stringify({
      action: 'sop-version-at',
      sopId: result.sopId,
      status: result.status,
      reason: result.status === 'found' ? undefined : result.reason,
    }),
  );
  return result;
}
