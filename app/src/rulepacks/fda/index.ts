// FDA rule pack: warning letters and Form 483 observations for human drug CGMP (21 CFR 210/211).
// Response structure follows FDA draft guidance "Responding to FDA Form 483 Observations at the Conclusion of a
// Drug CGMP Inspection" (6 Mar 2026). 15 business days: Federal Register 2009 (E9-19107), restated in the 2026 draft.

import { parseLongDate } from '../../core/businessDays';
import { firstSentence } from '../../core/text';
import type { EvidenceProfile, Observation, ParsedLetter, ResponseSection, RulePack } from '../../core/rulepack';
import { fdaSampleData } from './sampleData';

// US federal holidays (observed dates), 2025–2027.
const HOLIDAYS = [
  '2025-01-01', '2025-01-20', '2025-02-17', '2025-05-26', '2025-06-19', '2025-07-04', '2025-09-01', '2025-10-13',
  '2025-11-11', '2025-11-27', '2025-12-25',
  '2026-01-01', '2026-01-19', '2026-02-16', '2026-05-25', '2026-06-19', '2026-07-03', '2026-09-07', '2026-10-12',
  '2026-11-11', '2026-11-26', '2026-12-25',
  '2027-01-01', '2027-01-18', '2027-02-15', '2027-05-31', '2027-06-18', '2027-07-05', '2027-09-06', '2027-10-11',
  '2027-11-11', '2027-11-25', '2027-12-24',
];

const TYPE_LABELS: Record<string, string> = {
  investigation: 'Investigations (deviations, OOS, complaints)',
  'production-process': 'Production and process control',
  'equipment-cleaning': 'Equipment cleaning and maintenance',
  laboratory: 'Laboratory controls',
  materials: 'Components and materials',
  'records-data': 'Records and data integrity',
  training: 'Personnel training',
  'quality-unit': 'Quality unit responsibilities',
  other: 'Other',
};

// 21 CFR part 211 section -> finding type.
const CFR_TYPES: Array<[RegExp, string]> = [
  [/^211\.(192|198)$/, 'investigation'],
  [/^211\.(100|101|103|110|111|113|115)$/, 'production-process'],
  [/^211\.(42|46|56|58|63|65|67)$/, 'equipment-cleaning'],
  [/^211\.(160|165|166|167|170|173|176)$/, 'laboratory'],
  [/^211\.(80|82|84|86|87|89|94)$/, 'materials'],
  [/^211\.(68|180|182|184|186|188|194)$/, 'records-data'],
  [/^211\.(25|28)$/, 'training'],
  [/^211\.22$/, 'quality-unit'],
];

// Wording fallback (Form 483 observations usually carry no citation). Order matters.
const WORDING_TYPES: Array<[RegExp, string]> = [
  [/\btrain(ing|ed)\b/i, 'training'],
  [/out[- ]of[- ]specification|\bOOS\b|deviation|investigat|complaint|\bCAPA\b/i, 'investigation'],
  [/quality (control )?unit/i, 'quality-unit'],
  [/clean(ing|ed)|equipment|maintenance/i, 'equipment-cleaning'],
  [/laborator|test method|stability|specification/i, 'laboratory'],
  [/component|raw material|supplier|identity test/i, 'materials'],
  [/data integrity|audit trail|\brecords?\b|documentation/i, 'records-data'],
  [/process validation|production|manufactur/i, 'production-process'],
];

const CLOSING_HEADINGS = new Set([
  'Quality Systems',
  'Drug Production Suspended',
  'Drug Production Ceased',
  'CGMP Consultant Recommended',
  'Data Integrity Remediation',
  'Repeat Observations at Facility',
  'Responsibilities as a Contractor',
  'Conclusion',
]);

const MONTH = '(January|February|March|April|May|June|July|August|September|October|November|December)';

function classify(citations: string[], text: string): { type: string; byWording: boolean } {
  for (const c of citations) {
    const section = c.replace(/^21 CFR\s+/, '').replace(/\(.*$/, '');
    const hit = CFR_TYPES.find(([re]) => re.test(section));
    if (hit) return { type: hit[1], byWording: false };
  }
  const hit = WORDING_TYPES.find(([re]) => re.test(text));
  return { type: hit ? hit[1] : 'other', byWording: true };
}

function citationsIn(s: string): string[] {
  return [...s.matchAll(/21 CFR\s+(\d+\.\d+(?:\([a-z0-9]+\))*)/gi)].map((m) => `21 CFR ${m[1]}`);
}


function isSectionHeading(line: string): boolean {
  return line.length > 0 && line.length < 70 && !/[.:;,]$/.test(line) && /^[A-Z]/.test(line) && !/^o\s/.test(line);
}

function metadata(text: string) {
  const reference = text.match(/Reference number:\s*([\w-]+)/i)?.[1] ?? null;
  const dateLine = text.match(new RegExp(`^\\s*${MONTH} (\\d{1,2}), (\\d{4})\\s*$`, 'm'));
  const letterDate = dateLine ? parseLongDate(dateLine[1], dateLine[2], dateLine[3]) : null;
  const establishmentId =
    text.match(/FEI\)?\s*(?:NUMBER\s*)?:?\s*(\d{5,})/i)?.[1] ?? null;
  const firm = text.match(/FIRM NAME\s*\n\s*(.+)/)?.[1]?.trim() ?? null;

  let inspectionStart: string | null = null;
  let inspectionEnd: string | null = null;
  const long = text.match(
    new RegExp(`from ${MONTH} (\\d{1,2})(?:, (\\d{4}))? (?:to|through|-) (?:${MONTH} )?(\\d{1,2}), (\\d{4})`),
  );
  if (long) {
    const [, m1, d1, y1, m2, d2, y2] = long;
    inspectionStart = parseLongDate(m1, d1, y1 ?? y2);
    inspectionEnd = parseLongDate(m2 ?? m1, d2, y2);
  } else {
    const num = text.match(/(\d{2})\/(\d{2})\/(\d{4})\s*-\s*(\d{2})\/(\d{2})\/(\d{4})/);
    if (num) {
      inspectionStart = `${num[3]}-${num[1]}-${num[2]}`;
      inspectionEnd = `${num[6]}-${num[4]}-${num[5]}`;
    }
  }
  return { reference, letterDate, establishmentId, firm, inspectionStart, inspectionEnd };
}

function finish(number: number, title: string, bodyLines: string[], actions: string[], warnings: string[]): Observation {
  const citations = citationsIn(title);
  const body = bodyLines.join('\n').trim();
  const { type, byWording } = classify(citations, `${title}\n${body}`);
  if (byWording && type === 'other') {
    warnings.push(`Observation ${number}: no regulation cited and wording did not match a finding type.`);
  }
  return {
    number,
    title,
    citations,
    findingType: type,
    findingTypeLabel: TYPE_LABELS[type],
    body,
    requestedActions: actions,
  };
}

function parseWarningLetter(lines: string[], warnings: string[]): Observation[] {
  const out: Observation[] = [];
  let cur: { number: number; title: string; body: string[]; actions: string[] } | null = null;
  let mode: 'body' | 'actions' = 'body';
  const flush = () => {
    if (cur) out.push(finish(cur.number, cur.title, cur.body, cur.actions, warnings));
    cur = null;
  };

  for (const raw of lines) {
    const line = raw.trim();
    const numbered = line.match(/^(\d+)\.\s+(.+)$/);
    if (numbered && /21 CFR|^Your |^You /.test(numbered[2])) {
      const n = Number(numbered[1]);
      const expected: number = out.length + (cur ? 2 : 1);
      if (n === expected) {
        flush();
        cur = { number: n, title: firstSentence(numbered[2]), body: [], actions: [] };
        const rest = numbered[2].slice(cur.title.length).trim();
        if (rest) cur.body.push(rest);
        mode = 'body';
        continue;
      }
      if (cur) warnings.push(`Numbering jumps to ${n} after observation ${expected - 1}; kept as text.`);
    }
    if (!cur) continue;
    if (CLOSING_HEADINGS.has(line)) break;
    if (/^In response to this letter,? provide/i.test(line)) {
      mode = 'actions';
      continue;
    }
    if (mode === 'actions') {
      if (!line) continue;
      if (/^o\s+/.test(line)) {
        const c = cur as { actions: string[] };
        if (c.actions.length) c.actions[c.actions.length - 1] += `\n- ${line.replace(/^o\s+/, '')}`;
        continue;
      }
      if (isSectionHeading(line)) {
        mode = 'body';
        (cur as { body: string[] }).body.push(line);
        continue;
      }
      (cur as { actions: string[] }).actions.push(line);
      continue;
    }
    (cur as { body: string[] }).body.push(line);
  }
  flush();
  return out;
}

function parseForm483(lines: string[], warnings: string[]): Observation[] {
  const out: Observation[] = [];
  let cur: { number: number; lines: string[] } | null = null;
  const flush = () => {
    if (!cur) return;
    const text = cur.lines.join('\n').trim();
    const title = firstSentence(text.replace(/\n/g, ' '));
    out.push(finish(cur.number, title, [text.slice(title.length).trim() || text], [], warnings));
    cur = null;
  };
  for (const raw of lines) {
    const line = raw.trim();
    const m = line.match(/^OBSERVATION\s+(\d+)$/i);
    if (m) {
      flush();
      cur = { number: Number(m[1]), lines: [] };
      continue;
    }
    if (/^\*?DATES OF INSPECTION/i.test(line) || /^EMPLOYEE\(S\) SIGNATURE/i.test(line)) {
      flush();
      continue;
    }
    if (cur && line) cur.lines.push(line);
  }
  flush();
  return out;
}

export function parseLetter(text: string): ParsedLetter {
  const warnings: string[] = [];
  const normalized = text.replace(/\r\n/g, '\n').replace(/ /g, ' ');
  const lines = normalized.split('\n');
  const is483 = /^\s*OBSERVATION\s+1\s*$/im.test(normalized);
  const isWarning = /WARNING LETTER/.test(normalized);

  const observations = is483 ? parseForm483(lines, warnings) : parseWarningLetter(lines, warnings);
  const kind: ParsedLetter['kind'] =
    observations.length === 0 ? 'unknown' : is483 ? 'inspection-observations' : isWarning ? 'warning-letter' : 'unknown';
  if (observations.length === 0) {
    warnings.push('No numbered observations found. Paste the full letter or Form 483 text.');
  }
  return { kind, ...metadata(normalized), observations, warnings };
}

const sop = (label: string) => ({ key: 'procedure', label, kind: 'sop' as const });
const issue = (key: string, label: string, issueLabels: string[]) => ({ key, label, kind: 'issue' as const, issueLabels });

const PROFILES: Record<string, EvidenceProfile> = {
  investigation: {
    sopKeywords: ['deviation', 'investigation', 'out-of-specification', 'OOS', 'CAPA'],
    issueKeywords: ['OOS', 'out-of-specification', 'deviation', 'investigation', 'complaint'],
    required: [
      sop('Procedure in force for deviations / OOS investigations'),
      issue('records', 'Deviation, OOS or complaint records', ['deviation', 'oos', 'complaint']),
      issue('capa', 'CAPA linked to the investigations', ['capa']),
    ],
  },
  'production-process': {
    sopKeywords: ['process validation', 'production', 'batch', 'process control'],
    issueKeywords: ['process validation', 'PPQ', 'batch', 'process'],
    required: [
      sop('Procedure in force for process validation / production control'),
      issue('validation', 'Process validation records', ['validation']),
      issue('capa', 'CAPA for process control gaps', ['capa']),
    ],
  },
  'equipment-cleaning': {
    sopKeywords: ['cleaning', 'equipment', 'maintenance', 'line clearance'],
    issueKeywords: ['cleaning', 'equipment', 'maintenance', 'rust'],
    required: [
      sop('Procedure in force for equipment cleaning and maintenance'),
      issue('records', 'Equipment deviation or maintenance records', ['deviation', 'maintenance']),
      issue('capa', 'CAPA for equipment findings', ['capa']),
    ],
  },
  laboratory: {
    sopKeywords: ['laboratory', 'test method', 'specification', 'stability'],
    issueKeywords: ['method', 'laboratory', 'specification', 'stability'],
    required: [
      sop('Procedure in force for laboratory controls'),
      issue('validation', 'Method validation records', ['validation']),
      issue('capa', 'CAPA for laboratory findings', ['capa']),
    ],
  },
  materials: {
    sopKeywords: ['component', 'raw material', 'supplier', 'identity'],
    issueKeywords: ['supplier', 'component', 'identity', 'raw material'],
    required: [
      sop('Procedure in force for component testing and supplier qualification'),
      issue('records', 'Supplier or component records', ['supplier', 'deviation']),
      issue('capa', 'CAPA for materials findings', ['capa']),
    ],
  },
  'records-data': {
    sopKeywords: ['records', 'data integrity', 'documentation', 'audit trail'],
    issueKeywords: ['data integrity', 'audit trail', 'records', 'chromatography'],
    required: [
      sop('Procedure in force for records and data integrity'),
      issue('records', 'Data integrity deviations', ['deviation', 'data-integrity']),
      issue('capa', 'CAPA for records findings', ['capa']),
    ],
  },
  training: {
    sopKeywords: ['training'],
    issueKeywords: ['training'],
    required: [sop('Training procedure in force'), issue('training', 'Training records', ['training'])],
  },
  'quality-unit': {
    sopKeywords: ['quality unit', 'quality assurance', 'responsibilities'],
    issueKeywords: ['quality unit', 'QA oversight'],
    required: [sop('Procedure defining quality unit responsibilities'), issue('capa', 'CAPA for quality oversight', ['capa'])],
  },
  other: {
    sopKeywords: ['procedure'],
    issueKeywords: [],
    required: [sop('Related procedure in force')],
  },
};

const DOCUMENT_SECTIONS: ResponseSection[] = [
  {
    key: 'cover',
    title: 'Cover letter and table of contents',
    guidance: 'One comprehensive response. Identify the establishment (FEI) and reference number; list contents.',
    evidenceLabels: [],
  },
  {
    key: 'summary',
    title: 'Executive summary',
    guidance: 'Summarise each observation, the overall approach, and commitments with dates. Signed by senior management.',
    evidenceLabels: [],
  },
];

const OBSERVATION_SECTIONS: ResponseSection[] = [
  {
    key: 'investigation',
    title: 'Investigation and scope',
    guidance: 'What was investigated, how far it was extended (other batches, products, sites, time period).',
    evidenceLabels: ['deviation', 'oos', 'complaint', 'validation', 'maintenance'],
    evidenceTiming: 'before',
    citeProceduresInForce: true,
  },
  {
    key: 'root-cause',
    title: 'Root cause',
    guidance: 'Root cause supported by data. If not yet known, say so and give the date it will be.',
    evidenceLabels: [],
    humanInput: 'State the root cause and the data that supports it, or the date by which it will be known.',
  },
  {
    key: 'risk-assessment',
    title: 'Risk assessment',
    guidance: 'Impact on product quality and patients for distributed and in-date product; market actions if any.',
    evidenceLabels: [],
    humanInput: 'Assess the impact on distributed, in-date product and say whether a market action is needed.',
  },
  {
    key: 'corrections',
    title: 'Corrections completed',
    guidance: 'Immediate actions already taken, with evidence (procedure versions, records).',
    evidenceLabels: ['capa', 'change-control', 'training'],
    evidenceTiming: 'after',
    citeProcedureRevisions: true,
  },
  {
    key: 'capa-plan',
    title: 'CAPA plan',
    guidance: 'Corrective and preventive actions with owner and completion date for each.',
    evidenceLabels: ['capa'],
    evidenceTiming: 'any',
    listCommitments: true,
  },
  {
    key: 'effectiveness',
    title: 'Effectiveness check',
    guidance: 'How and when the effectiveness of the CAPA will be verified, with measurable criteria.',
    evidenceLabels: [],
    humanInput: 'Define how and when effectiveness will be verified, with measurable criteria.',
  },
];

export const fdaRulePack: RulePack = {
  id: 'fda',
  name: 'US FDA – drug CGMP (Form 483 / warning letter)',
  responseBusinessDays: 15,
  holidays: HOLIDAYS,
  parseLetter,
  // Form 483: 15 business days from the end of the inspection. Warning letter: "within fifteen (15) business days
  // of receipt of this letter", so the receipt date when the team recorded it, else the letter date.
  deadlineStart: (l, receivedOn) =>
    l.kind === 'inspection-observations' ? l.inspectionEnd : (receivedOn ?? l.letterDate),
  findingDate: (l) => l.inspectionStart ?? l.letterDate,
  evidenceProfile: (t) => PROFILES[t] ?? PROFILES.other,
  observationSections: OBSERVATION_SECTIONS,
  documentSections: DOCUMENT_SECTIONS,
  commitmentIssueType: 'Task',
  sampleData: fdaSampleData,
};
