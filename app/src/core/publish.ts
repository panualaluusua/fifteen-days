// The approved response as one Confluence page (storage format). Pure: no Forge imports. Only fully approved cases
// can be published (constitution rule 3); the page lists its sources and who approved what, when (rule 5).

import { openGaps, type ResponseCase } from './case';
import type { Citation, DraftSection } from './draft';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const paragraphs = (text: string) =>
  text
    .split(/\n{2,}|\r\n\r\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${esc(p).replace(/\n/g, '<br/>')}</p>`)
    .join('');

const link = (c: Citation) => `<a href="${esc(c.url)}">${esc(c.label)}</a>`;
const user = (accountId: string | null) =>
  accountId ? `<ac:link><ri:user ri:account-id="${esc(accountId)}"/></ac:link>` : 'unknown user';

/** Parts that must be approved: the response document and every observation. */
export function requiredParts(c: ResponseCase): string[] {
  return ['doc', ...c.letter.observations.map((o) => String(o.number))];
}

/** Why the case cannot be published yet (empty = ready). */
export function publishBlockers(c: ResponseCase): string[] {
  if (!c.draft) return ['Build and approve the draft first.'];
  const out: string[] = [];
  for (const part of requiredParts(c)) {
    const name = part === 'doc' ? 'the response document' : `observation ${part}`;
    const gaps = openGaps(c, part);
    if (gaps.length) out.push(`Replace the gap markers in ${name}: ${gaps.join(', ')}.`);
    else if (!c.approvals[part]) out.push(`Approve ${name}.`);
  }
  return out;
}

export function responseTitle(c: ResponseCase): string {
  return `Response to ${c.letter.reference ? `warning letter ${c.letter.reference}` : c.title ?? 'inspection'} (approved)`;
}

function sections(list: DraftSection[], level: 'h2' | 'h3') {
  return list.map((s) => `<${level}>${esc(s.title)}</${level}>${paragraphs(s.text)}`).join('');
}

/** Storage-format body of the approved response. Throws if the case is not fully approved. */
export function responseStorage(c: ResponseCase, publishedAt: string): string {
  const blockers = publishBlockers(c);
  if (blockers.length) throw new Error(blockers.join(' '));
  const d = c.draft!;
  const sources = new Map<string, Citation>();
  for (const part of requiredParts(c)) for (const s of c.approvals[part].sources) sources.set(s.url, s);

  const intro =
    `<ac:structured-macro ac:name="info"><ac:rich-text-body><p>Approved response to ${link(c.letterSource)}, ` +
    `published ${esc(publishedAt.slice(0, 10))} from the 483 Response Workbench. Every statement was approved by a person; ` +
    `sources and approvals are listed at the end.</p></ac:rich-text-body></ac:structured-macro>`;

  const due = d.responseDue ? `<p><strong>Response due:</strong> ${esc(d.responseDue)}${c.receivedOn ? ` (letter received ${esc(c.receivedOn)})` : ''}</p>` : '';

  const observations = d.observations
    .map((o) => `<h2>Observation ${o.number}: ${esc(o.findingTypeLabel)}${o.citations.length ? ` (${esc(o.citations.join(', '))})` : ''}</h2>` +
      `<p><em>${esc(o.title)}</em></p>${sections(o.sections, 'h3')}`)
    .join('');

  const commitments = d.commitments.length
    ? '<h2>Commitments</h2><table><tbody><tr><th>#</th><th>Commitment</th><th>Due</th><th>Status</th></tr>' +
      d.commitments
        .map((k) => `<tr><td>${esc(k.id)}</td><td>${esc(k.text)}</td><td>${esc(k.dueDate)}</td><td>${
          k.jiraKey && c.siteUrl ? `<a href="${esc(`${c.siteUrl}/browse/${k.jiraKey}`)}">${esc(k.jiraKey)}</a>` : esc(k.jiraKey ?? k.status)
        }</td></tr>`)
        .join('') +
      '</tbody></table>'
    : '';

  const approvals =
    '<h2>Approvals</h2><table><tbody><tr><th>Part</th><th>Approved by</th><th>When</th></tr>' +
    requiredParts(c)
      .map((part) => {
        const a = c.approvals[part];
        return `<tr><td>${part === 'doc' ? 'Response document' : `Observation ${esc(part)}`}</td><td>${user(a.who)}</td><td>${esc(a.at)}</td></tr>`;
      })
      .join('') +
    '</tbody></table>';

  const sourceList = sources.size
    ? `<h2>Sources</h2><ul>${[...sources.values()].map((s) => `<li>${link(s)}</li>`).join('')}</ul>`
    : '';

  return intro + due + sections(d.documentSections, 'h2') + observations + commitments + approvals + sourceList;
}
