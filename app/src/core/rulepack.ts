// Rule pack contract. Core code depends only on this file; regulator-specific content (FDA etc.) lives in
// src/rulepacks/<id>/ and is selected through src/rulepacks/index.ts (constitution rule 7).

import type { SampleSet } from './sampleData';

export interface Observation {
  number: number;
  /** First sentence of the observation, e.g. "Your firm failed to ...". */
  title: string;
  /** Regulation citations found in the title, e.g. "21 CFR 211.192". */
  citations: string[];
  /** Pack-defined category, e.g. "investigation". Core treats it as an opaque string. */
  findingType: string;
  findingTypeLabel: string;
  /** Body text of the observation without the requested-actions list. */
  body: string;
  /** Items the regulator asked the firm to provide ("In response to this letter, provide: ..."). */
  requestedActions: string[];
}

export interface ParsedLetter {
  kind: 'warning-letter' | 'inspection-observations' | 'unknown';
  reference: string | null;
  letterDate: string | null;
  firm: string | null;
  establishmentId: string | null;
  inspectionStart: string | null;
  inspectionEnd: string | null;
  observations: Observation[];
  /** Parser doubts the user should see (never silently dropped). */
  warnings: string[];
}

export interface RequiredEvidence {
  key: string;
  label: string;
  /** Evidence kind that satisfies it. */
  kind: 'sop' | 'issue';
  /** For kind=issue: issue labels that count (any of). */
  issueLabels?: string[];
}

export interface EvidenceProfile {
  /** Words used to find related procedures (CQL text search). */
  sopKeywords: string[];
  /** Words used to find related quality records (JQL text search). */
  issueKeywords: string[];
  required: RequiredEvidence[];
}

export interface ResponseSection {
  key: string;
  title: string;
  /** What the section must show (from the regulator's guidance); shown to the drafter. */
  guidance: string;
  /** Issue labels whose records belong in this section. */
  evidenceLabels: string[];
  /** Which records by timing: before the finding (what happened), after (what was done), or any. */
  evidenceTiming?: 'before' | 'after' | 'any';
  /** Cite the procedure versions in force on the finding date. */
  citeProceduresInForce?: boolean;
  /** Cite procedure revisions made after the finding. */
  citeProcedureRevisions?: boolean;
  /** List proposed commitments in this section. */
  listCommitments?: boolean;
  /** A gap that only a person can close (e.g. root cause statement); shown until the drafter replaces it. */
  humanInput?: string;
}

export interface RulePack {
  id: string;
  name: string;
  /** Business days the regulator expects a response in. */
  responseBusinessDays: number;
  /** ISO dates that are not business days. */
  holidays: string[];
  parseLetter(text: string): ParsedLetter;
  /**
   * Day the response clock starts (the day itself is not counted). `receivedOn` is the day the team recorded
   * receiving the letter; a pack decides whether its clock runs from receipt.
   */
  deadlineStart(letter: ParsedLetter, receivedOn?: string | null): string | null;
  /** Date used to decide which procedure versions were in force for an observation. */
  findingDate(letter: ParsedLetter): string | null;
  evidenceProfile(findingType: string): EvidenceProfile;
  /** Per-observation response structure. */
  observationSections: ResponseSection[];
  /** Whole-document sections before the observations. */
  documentSections: ResponseSection[];
  /** Project key and issue type used for commitment tasks. */
  commitmentIssueType: string;
  /** Demo set the Workbench can load on an empty site (slice 6). */
  sampleData?: SampleSet;
}
