// Pure: build the response draft from the parsed letter and evidence maps, using the rule pack's structure.
// The draft only states facts that come from evidence items (each cited). Everything else is an explicit gap
// marker "[GAP: ...]" that a person must replace before the observation can be approved.

import { addBusinessDays, addCalendarDays } from './businessDays';
import type { EvidenceItem, EvidenceMap } from './evidence';
import type { Observation, ParsedLetter, ResponseSection, RulePack } from './rulepack';

export const GAP_MARK = '[GAP:';

export interface Citation {
  id: string;
  label: string;
  url: string;
  version?: string;
  confluenceVersion?: number;
}

export interface DraftSection {
  key: string;
  title: string;
  guidance: string;
  text: string;
  citations: Citation[];
}

export interface Commitment {
  id: string;
  observationNumber: number;
  text: string;
  source: 'requested-action' | 'open-record';
  relatedIssue?: string;
  dueDate: string;
  status: 'proposed' | 'approved' | 'created';
  jiraKey?: string;
}

export interface ObservationDraft {
  number: number;
  title: string;
  citations: string[];
  findingTypeLabel: string;
  sections: DraftSection[];
}

export interface ResponseDraft {
  responseDue: string | null;
  documentSections: DraftSection[];
  observations: ObservationDraft[];
  commitments: Commitment[];
}

function cite(i: EvidenceItem): Citation {
  return {
    id: i.id,
    label: i.version ? `${i.id} v${i.version}` : i.id,
    url: i.url,
    ...(i.version ? { version: i.version } : {}),
    ...(i.confluenceVersion ? { confluenceVersion: i.confluenceVersion } : {}),
  };
}

function itemLine(i: EvidenceItem): string {
  if (i.kind === 'sop') {
    return `${i.id} version ${i.version} was in force on the finding date (effective ${i.validFrom}${i.validTo ? `, superseded ${i.validTo}` : ''}). [${i.id} v${i.version}]`;
  }
  if (i.kind === 'sop-revision') {
    return `${i.id} was revised to version ${i.version}, effective ${i.validFrom}. [${i.id} v${i.version}]`;
  }
  const status = i.notes.find((n) => n.startsWith('Still open')) ? 'open' : 'closed';
  return `${i.id}${i.date ? ` (${i.date}, ${status})` : ` (${status})`}: ${i.title}. [${i.id}]`;
}

function firstSentence(s: string, max = 220): string {
  const one = s.replace(/\s+/g, ' ').trim().match(/^(.+?[.!?])(\s|$)/)?.[1] ?? s.trim();
  return one.length > max ? `${one.slice(0, max - 1)}…` : one;
}

function sectionDraft(
  sec: ResponseSection,
  ev: EvidenceMap | undefined,
  commitments: Commitment[],
): DraftSection {
  const lines: string[] = [];
  const used: EvidenceItem[] = [];
  const items = ev?.items ?? [];

  if (sec.citeProceduresInForce) for (const i of items.filter((x) => x.kind === 'sop')) (lines.push(itemLine(i)), used.push(i));
  if (sec.citeProcedureRevisions) for (const i of items.filter((x) => x.kind === 'sop-revision')) (lines.push(itemLine(i)), used.push(i));
  if (sec.evidenceLabels.length) {
    const wanted = new Set(sec.evidenceLabels);
    const timing = sec.evidenceTiming ?? 'any';
    for (const i of items) {
      if (i.kind !== 'issue' || !i.labels.some((l) => wanted.has(l))) continue;
      if (timing === 'before' && i.timing !== 'before-finding') continue;
      if (timing === 'after' && i.timing !== 'after-finding') continue;
      lines.push(itemLine(i));
      used.push(i);
    }
  }
  if (sec.listCommitments) {
    for (const c of commitments) lines.push(`Commitment ${c.id} (due ${c.dueDate}): ${c.text}`);
  }
  if (sec.humanInput) lines.push(`${GAP_MARK} ${sec.humanInput}]`);
  if (lines.length === 0) lines.push(`${GAP_MARK} No evidence found for this section. ${sec.guidance}]`);
  if (ev && (sec.citeProceduresInForce || sec.evidenceTiming === 'before')) {
    for (const g of ev.gaps) lines.push(`${GAP_MARK} Missing evidence – ${g.label}: ${g.detail}]`);
  }

  const seen = new Set<string>();
  const citations = used.map(cite).filter((c) => (seen.has(c.label) ? false : (seen.add(c.label), true)));
  return { key: sec.key, title: sec.title, guidance: sec.guidance, text: lines.join('\n'), citations };
}

export function proposeCommitments(
  obs: Observation,
  ev: EvidenceMap | undefined,
  responseDue: string,
): Commitment[] {
  const out: Commitment[] = obs.requestedActions.map((a, i) => ({
    id: `${obs.number}.${i + 1}`,
    observationNumber: obs.number,
    text: firstSentence(a),
    source: 'requested-action' as const,
    dueDate: addCalendarDays(responseDue, 60),
    status: 'proposed' as const,
  }));
  const open = (ev?.items ?? []).filter(
    (i) => i.kind === 'issue' && i.strength === 'strong' && i.notes.some((n) => n.startsWith('Still open')),
  );
  open.forEach((i, k) =>
    out.push({
      id: `${obs.number}.${obs.requestedActions.length + k + 1}`,
      observationNumber: obs.number,
      text: `Close ${i.id}: ${i.title}`,
      source: 'open-record',
      relatedIssue: i.id,
      dueDate: addCalendarDays(responseDue, 30),
      status: 'proposed',
    }),
  );
  return out;
}

export function responseDueDate(pack: RulePack, letter: ParsedLetter): string | null {
  const start = pack.deadlineStart(letter);
  return start ? addBusinessDays(start, pack.responseBusinessDays, pack.holidays) : null;
}

export function buildDraft(
  pack: RulePack,
  letter: ParsedLetter,
  evidence: Record<number, EvidenceMap>,
  letterSource: Citation,
): ResponseDraft {
  const responseDue = responseDueDate(pack, letter);
  const commitments = letter.observations.flatMap((o) =>
    proposeCommitments(o, evidence[o.number], responseDue ?? letter.letterDate ?? '1970-01-01'),
  );

  const observations: ObservationDraft[] = letter.observations.map((o) => ({
    number: o.number,
    title: o.title,
    citations: o.citations,
    findingTypeLabel: o.findingTypeLabel,
    sections: pack.observationSections.map((sec) =>
      sectionDraft(sec, evidence[o.number], commitments.filter((c) => c.observationNumber === o.number)),
    ),
  }));

  const ref = [letter.reference && `reference ${letter.reference}`, letter.letterDate && `dated ${letter.letterDate}`]
    .filter(Boolean)
    .join(', ');
  const documentSections: DraftSection[] = pack.documentSections.map((sec, idx) => {
    const text =
      idx === 0
        ? [
            `Response to ${letter.kind === 'warning-letter' ? 'warning letter' : 'inspection observations'}${ref ? ` (${ref})` : ''}${letter.establishmentId ? `, establishment ${letter.establishmentId}` : ''}. [${letterSource.label}]`,
            'Contents:',
            ...[pack.documentSections[1]?.title, ...letter.observations.map((o) => `Observation ${o.number}: ${o.findingTypeLabel}`)]
              .filter(Boolean)
              .map((t) => `- ${t}`),
          ].join('\n')
        : [
            `This response addresses ${letter.observations.length} observation(s) and makes ${commitments.length} commitment(s), the last due ${
              commitments.map((c) => c.dueDate).sort().at(-1) ?? 'n/a'
            }.`,
            `${GAP_MARK} Summary of the overall approach, signed by senior management.]`,
          ].join('\n');
    return { key: sec.key, title: sec.title, guidance: sec.guidance, text, citations: idx === 0 ? [letterSource] : [] };
  });

  return { responseDue, documentSections, observations, commitments };
}
