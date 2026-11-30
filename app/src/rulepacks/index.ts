// The only place that names concrete rule packs. Core and actions ask for a pack by id.
import type { RulePack } from '../core/rulepack';
import { fdaRulePack } from './fda';

const PACKS: Record<string, RulePack> = { [fdaRulePack.id]: fdaRulePack };

export const DEFAULT_RULE_PACK = fdaRulePack.id;

export function getRulePack(id: string = DEFAULT_RULE_PACK): RulePack {
  const pack = PACKS[id];
  if (!pack) throw new Error(`Unknown rule pack: ${id}`);
  return pack;
}
