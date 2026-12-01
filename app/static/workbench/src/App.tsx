import { useEffect, useMemo, useState } from 'react';
import { invoke, router } from '@forge/bridge';
import type { ResponseCase } from '../../../src/core/case';
import type { Commitment, DraftSection } from '../../../src/core/draft';
import type { EvidenceMap } from '../../../src/core/evidence';
import { businessDaysBetween } from '../../../src/core/businessDays';
import { responseDueDate } from '../../../src/core/draft';
import { getRulePack } from '../../../src/rulepacks';

type Res = { ok: true; case: ResponseCase; report?: CreateReport } | { ok: false; error: string };
type CreateReport = { created: { id: string; key: string }[]; failed: { id: string; error: string }[]; skipped: string[] };
type Listed = { id: string; title: string; createdAt: string; reference: string | null };

const GAP = '[GAP:';

// invoke() may wrap the body as { body, metadata }; unwrap either form.
async function call<T>(fn: string, payload?: Record<string, unknown>): Promise<T> {
  const r = (await invoke<T>(fn, payload)) as unknown;
  if (r && typeof r === 'object' && !Array.isArray(r) && 'body' in r && Object.keys(r).every((k) => k === 'body' || k === 'metadata')) {
    return (r as { body: T }).body;
  }
  return r as T;
}

function open(url: string) {
  router.open(url).catch(() => undefined);
}

function Link({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} onClick={(e) => (e.preventDefault(), open(href))}>
      {children}
    </a>
  );
}

export function App() {
  const [cases, setCases] = useState<Listed[]>([]);
  const [letters, setLetters] = useState<{ id: string; title: string }[]>([]);
  const [pageInput, setPageInput] = useState('');
  const [c, setCase] = useState<ResponseCase | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    call<Listed[]>('listCases').then(setCases).catch(() => undefined);
    call<{ id: string; title: string }[]>('findLetters').then(setLetters).catch(() => undefined);
  }, []);

  async function run(label: string, fn: string, payload: Record<string, unknown>) {
    setBusy(label);
    setError(null);
    setNotice(null);
    try {
      const r = await call<Res>(fn, payload);
      if (r.ok) {
        setCase(r.case);
        if (r.report) {
          const parts = [`${r.report.created.length} task(s) created`];
          if (r.report.failed.length) parts.push(`${r.report.failed.length} failed`);
          setNotice(parts.join(', ') + '.');
        }
      } else setError(r.error);
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(null);
    }
  }

  const openPage = (id: string, refresh = false) => {
    const m = id.match(/pageId=(\d+)|\/pages\/(\d+)/);
    const pageId = m ? (m[1] ?? m[2]) : id.trim();
    if (!/^\d+$/.test(pageId)) return setError('Give a Confluence page id or page URL.');
    run('Reading the letter', 'openCase', { pageId, refresh });
  };

  return (
    <div className="wb">
      <header className="wb-head">
        <div>
          <h1>483 Response Workbench</h1>
          <p className="muted">Split the findings, cite the evidence, draft the response, approve, create the tasks.</p>
        </div>
        {c && <Countdown c={c} />}
      </header>

      {!c && (
        <section className="card">
          <h2>Open a letter</h2>
          <p className="muted">A Confluence page that holds the warning letter or Form 483 text.</p>
          <div className="row">
            <input value={pageInput} onChange={(e) => setPageInput(e.target.value)} placeholder="Page id or URL" aria-label="Letter page id or URL" />
            <button className="primary" onClick={() => openPage(pageInput)} disabled={!!busy}>Open</button>
          </div>
          {letters.length > 0 && (
            <>
              <h3>Letters found</h3>
              <ul className="plain">
                {letters.map((l) => (
                  <li key={l.id}><button className="link" onClick={() => openPage(l.id)}>{l.title}</button></li>
                ))}
              </ul>
            </>
          )}
          {cases.length > 0 && (
            <>
              <h3>Open cases</h3>
              <ul className="plain">
                {cases.map((k) => (
                  <li key={k.id}><button className="link" onClick={() => openPage(k.id)}>{k.reference ?? k.title}</button> <span className="muted">opened {k.createdAt.slice(0, 10)}</span></li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}

      {busy && <div className="banner info" role="status">{busy}…</div>}
      {error && <div className="banner error" role="alert">{error}</div>}
      {notice && <div className="banner ok" role="status">{notice}</div>}

      {c && <CaseView c={c} busy={!!busy} run={run} onClose={() => setCase(null)} onRefresh={() => openPage(c.id, true)} />}
    </div>
  );
}

function Countdown({ c }: { c: ResponseCase }) {
  const pack = getRulePack(c.rulePack);
  const dueDate = c.draft?.responseDue ?? responseDueDate(pack, c.letter, c.receivedOn);
  if (!dueDate) return null;
  const today = new Date().toISOString().slice(0, 10);
  const left = businessDaysBetween(today, dueDate, pack.holidays);
  return (
    <div className={`countdown ${left < 0 ? 'late' : left <= 3 ? 'soon' : ''}`}>
      <strong>{left < 0 ? `${-left}` : left}</strong>
      <span>{left < 0 ? 'business days late' : 'business days left'}</span>
      <span className="muted">due {dueDate}</span>
    </div>
  );
}

function Steps({ c }: { c: ResponseCase }) {
  const n = c.letter.observations.length;
  const gathered = Object.keys(c.evidence).length;
  const approved = c.letter.observations.filter((o) => c.approvals[String(o.number)]).length;
  const created = c.draft?.commitments.filter((k) => k.status === 'created').length ?? 0;
  const steps = [
    ['Split', `${n} findings`, n > 0],
    ['Evidence', `${gathered}/${n}`, gathered === n && n > 0],
    ['Draft', c.draft ? 'ready' : '–', !!c.draft],
    ['Approve', `${approved}/${n}`, approved === n && n > 0],
    ['Tasks', `${created} created`, created > 0],
  ] as const;
  return (
    <ol className="steps">
      {steps.map(([t, s, done], i) => (
        <li key={t} className={done ? 'done' : ''}><span className="num">{i + 1}</span> {t} <span className="muted">{s}</span></li>
      ))}
    </ol>
  );
}

function CaseView({ c, busy, run, onClose, onRefresh }: {
  c: ResponseCase; busy: boolean; run: (l: string, f: string, p: Record<string, unknown>) => void; onClose: () => void; onRefresh: () => void;
}) {
  const l = c.letter;
  const [projectKey, setProjectKey] = useState('QE');
  const [received, setReceived] = useState(c.receivedOn ?? '');
  const [recordProjects, setRecordProjects] = useState((c.recordProjects ?? ['QE']).join(', '));
  const [confirming, setConfirming] = useState(false);
  const approvedCount = c.draft?.commitments.filter((k) => k.status === 'approved' && !k.jiraKey).length ?? 0;

  return (
    <>
      <section className="card">
        <div className="row spread">
          <div>
            <h2>{l.kind === 'warning-letter' ? 'Warning letter' : l.kind === 'inspection-observations' ? 'Form 483 observations' : 'Letter'} {l.reference ?? ''}</h2>
            <p className="muted">
              {l.letterDate && <>Dated {l.letterDate} · </>}
              {l.inspectionStart && <>Inspection {l.inspectionStart} – {l.inspectionEnd} · </>}
              {l.establishmentId && <>FEI {l.establishmentId} · </>}
              Source: <Link href={c.letterSource.url}>{c.letterSource.label}</Link>
            </p>
            {l.kind !== 'inspection-observations' && (
              <div className="row">
                <label>Received on{' '}
                  <input type="date" value={received} min={l.letterDate ?? undefined} onChange={(e) => setReceived(e.target.value)}
                    aria-label="Day the letter was received" />
                </label>
                <button disabled={busy || received === (c.receivedOn ?? '')}
                  onClick={() => run('Saving the receipt date', 'setReceived', { caseId: c.id, receivedOn: received })}>
                  Save
                </button>
                <span className="muted small">The 15 business days run from receipt{c.receivedOn ? '' : ' (until set: from the letter date)'}.</span>
              </div>
            )}
          </div>
          <div className="row">
            <button onClick={onRefresh} disabled={busy}>Re-read letter</button>
            <button onClick={onClose}>Close</button>
          </div>
        </div>
        <Steps c={c} />
        {l.warnings.length > 0 && <div className="banner warn">{l.warnings.map((w) => <div key={w}>{w}</div>)}</div>}
        <div className="row">
          <label>Quality records in Jira project(s){' '}
            <input className="short" value={recordProjects} onChange={(e) => setRecordProjects(e.target.value.toUpperCase())}
              aria-label="Jira projects that hold quality records, comma-separated" />
          </label>
          <button className="primary" disabled={busy} onClick={() => run('Gathering evidence from Confluence and Jira', 'gather', { caseId: c.id, recordProjects })}>
            {Object.keys(c.evidence).length ? 'Gather evidence again' : 'Gather evidence'}
          </button>
          <button disabled={busy || Object.keys(c.evidence).length < l.observations.length} onClick={() => run('Drafting', 'draft', { caseId: c.id })}>
            {c.draft ? 'Rebuild draft' : 'Build draft'}
          </button>
        </div>
        {c.draft && <p className="muted small">Rebuilding the draft discards text edits and approvals; approved and created commitments are kept.</p>}
      </section>

      {c.draft && (
        <section className="card">
          <h2>Response document</h2>
          {c.draft.documentSections.map((s) => (
            <SectionEditor key={s.key} c={c} part="doc" s={s} busy={busy} run={run} />
          ))}
          <ApproveBar c={c} part="doc" busy={busy} run={run} />
        </section>
      )}

      {l.observations.map((o) => {
        const ev: EvidenceMap | undefined = c.evidence[o.number];
        const od = c.draft?.observations.find((x) => x.number === o.number);
        return (
          <section className="card" key={o.number}>
            <h2>Observation {o.number} <span className="tag">{o.findingTypeLabel}</span> {o.citations.map((x) => <span className="tag cite" key={x}>{x}</span>)}</h2>
            <p>{o.title}</p>
            <details>
              <summary>Letter text and requested actions ({o.requestedActions.length})</summary>
              <p className="pre small">{o.body}</p>
              <ol className="small">{o.requestedActions.map((a) => <li key={a.slice(0, 40)} className="pre">{a}</li>)}</ol>
            </details>

            {ev && <EvidenceTable ev={ev} projects={c.recordProjects} />}

            {od && (
              <>
                <h3>Draft</h3>
                {od.sections.map((s) => (
                  <SectionEditor key={s.key} c={c} part={String(o.number)} s={s} busy={busy} run={run} />
                ))}
                <ApproveBar c={c} part={String(o.number)} busy={busy} run={run} />
              </>
            )}
          </section>
        );
      })}

      {c.draft && (
        <section className="card">
          <h2>Commitments</h2>
          <p className="muted">Proposed from the regulator's requested actions and from open records. Edit, approve, then create Jira tasks. Nothing is written to Jira before you approve.</p>
          <CommitmentTable c={c} busy={busy} run={run} />
          <div className="row">
            <label>Jira project <input className="short" value={projectKey} onChange={(e) => setProjectKey(e.target.value.toUpperCase())} /></label>
            <button className="primary" disabled={busy || approvedCount === 0} onClick={() => setConfirming(true)}>
              Create {approvedCount} Jira task{approvedCount === 1 ? '' : 's'}
            </button>
          </div>
          {confirming && (
            <div className="confirm" role="dialog" aria-label="Confirm task creation">
              <p>Create <strong>{approvedCount}</strong> task(s) in Jira project <strong>{projectKey}</strong> as you? Each task gets the commitment text, due date and a link to the letter.</p>
              <div className="row">
                <button className="primary" onClick={() => { setConfirming(false); run('Creating Jira tasks', 'createCommitments', { caseId: c.id, projectKey }); }}>Create tasks</button>
                <button onClick={() => setConfirming(false)}>Cancel</button>
              </div>
            </div>
          )}
        </section>
      )}

      <section className="card">
        <details>
          <summary>Audit trail ({c.audit.length})</summary>
          <table className="small">
            <thead><tr><th>When</th><th>Who</th><th>Event</th><th>Detail</th></tr></thead>
            <tbody>
              {[...c.audit].reverse().map((a, i) => (
                <tr key={i}><td>{a.at.replace('T', ' ').slice(0, 19)}</td><td>{a.who ?? '–'}</td><td>{a.event}</td><td className="mono">{JSON.stringify(a.detail)}</td></tr>
              ))}
            </tbody>
          </table>
        </details>
      </section>
    </>
  );
}

function EvidenceTable({ ev, projects }: { ev: EvidenceMap; projects?: string[] }) {
  return (
    <>
      <h3>Evidence <span className="muted small">procedures dated to {ev.findingDate}{projects?.length ? <> · records from {projects.join(', ')}</> : null}</span></h3>
      <table>
        <thead><tr><th>Source</th><th>What</th><th>When</th><th>Notes</th></tr></thead>
        <tbody>
          {ev.items.map((i) => (
            <tr key={`${i.kind}:${i.id}:${i.version ?? ''}`}>
              <td><Link href={i.url}>{i.id}{i.version ? ` v${i.version}` : ''}</Link></td>
              <td>{i.title}</td>
              <td>
                {i.kind === 'sop' ? `in force ${i.validFrom} → ${i.validTo ?? 'now'}` : i.date ?? '–'}
                {i.timing === 'after-finding' && <span className="tag after">after finding</span>}
              </td>
              <td className="small">{i.notes.join(' ')}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="required">
        {ev.required.map((r) => (
          <span key={r.key} className={`req ${r.coveredBy.length ? 'ok' : 'gap'}`}>{r.coveredBy.length ? '✓' : '✗'} {r.label}{r.coveredBy.length ? `: ${r.coveredBy.slice(0, 4).join(', ')}` : ''}</span>
        ))}
      </div>
      {ev.gaps.length > 0 && (
        <div className="banner error small">
          <strong>Gaps</strong>
          <ul>{ev.gaps.map((g) => <li key={g.key}>{g.label}: {g.detail}{g.url && <> (<Link href={g.url}>page</Link>)</>}</li>)}</ul>
        </div>
      )}
    </>
  );
}

function SectionEditor({ c, part, s, busy, run }: { c: ResponseCase; part: string; s: DraftSection; busy: boolean; run: (l: string, f: string, p: Record<string, unknown>) => void }) {
  const [text, setText] = useState(s.text);
  useEffect(() => setText(s.text), [s.text]);
  const dirty = text !== s.text;
  const hasGap = text.includes(GAP);
  return (
    <div className={`section ${hasGap ? 'has-gap' : ''}`}>
      <div className="row spread">
        <h4>{s.title}</h4>
        <span className="muted small">{s.guidance}</span>
      </div>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={Math.min(14, Math.max(3, text.split('\n').length + 1))} aria-label={s.title} />
      <div className="row spread">
        <span className="small">
          {s.citations.map((x) => <Link key={x.label} href={x.url}><span className="tag cite">{x.label}</span></Link>)}
        </span>
        <button disabled={!dirty || busy} onClick={() => run('Saving', 'editSection', { caseId: c.id, part, key: s.key, text })}>Save</button>
      </div>
    </div>
  );
}

function ApproveBar({ c, part, busy, run }: { c: ResponseCase; part: string; busy: boolean; run: (l: string, f: string, p: Record<string, unknown>) => void }) {
  const a = c.approvals[part];
  const sections = part === 'doc' ? c.draft?.documentSections ?? [] : c.draft?.observations.find((o) => String(o.number) === part)?.sections ?? [];
  const gaps = sections.filter((s) => s.text.includes(GAP)).length;
  return (
    <div className="approve row spread">
      {a ? (
        <span className="ok">✓ Approved by {a.who ?? 'unknown'} at {a.at.replace('T', ' ').slice(0, 16)} · {a.sources.length} source version(s) recorded</span>
      ) : (
        <span className={gaps ? 'warn' : 'muted'}>{gaps ? `${gaps} section(s) still contain [GAP] markers. Write that text yourself before approving.` : 'Ready for your approval.'}</span>
      )}
      <button className="primary" disabled={busy || !!a || gaps > 0} onClick={() => run('Approving', 'approve', { caseId: c.id, part })}>Approve</button>
    </div>
  );
}

function CommitmentTable({ c, busy, run }: { c: ResponseCase; busy: boolean; run: (l: string, f: string, p: Record<string, unknown>) => void }) {
  const ks = c.draft?.commitments ?? [];
  const [sel, setSel] = useState<Set<string>>(new Set());
  const proposed = useMemo(() => ks.filter((k) => k.status === 'proposed'), [ks]);
  const toggle = (id: string) => setSel((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  return (
    <>
      <table>
        <thead><tr><th></th><th>#</th><th>Commitment</th><th>Due</th><th>Status</th></tr></thead>
        <tbody>
          {ks.map((k) => <CommitmentRow key={k.id} c={c} k={k} checked={sel.has(k.id)} onToggle={() => toggle(k.id)} busy={busy} run={run} />)}
        </tbody>
      </table>
      <div className="row">
        <button disabled={busy || sel.size === 0} onClick={() => { run('Approving commitments', 'approveCommitments', { caseId: c.id, ids: [...sel] }); setSel(new Set()); }}>
          Approve selected ({sel.size})
        </button>
        <button className="link" disabled={proposed.length === 0} onClick={() => setSel(new Set(proposed.map((k) => k.id)))}>Select all proposed</button>
      </div>
    </>
  );
}

function CommitmentRow({ c, k, checked, onToggle, busy, run }: { c: ResponseCase; k: Commitment; checked: boolean; onToggle: () => void; busy: boolean; run: (l: string, f: string, p: Record<string, unknown>) => void }) {
  const [text, setText] = useState(k.text);
  const [due, setDue] = useState(k.dueDate);
  useEffect(() => { setText(k.text); setDue(k.dueDate); }, [k.text, k.dueDate]);
  const dirty = text !== k.text || due !== k.dueDate;
  const locked = k.status === 'created';
  const site = c.siteUrl ?? '';
  return (
    <tr className={k.status}>
      <td>{k.status === 'proposed' && <input type="checkbox" checked={checked} onChange={onToggle} aria-label={`Select ${k.id}`} />}</td>
      <td>{k.id}</td>
      <td>
        <textarea rows={2} value={text} disabled={locked} onChange={(e) => setText(e.target.value)} aria-label={`Commitment ${k.id}`} />
        {k.relatedIssue && <span className="small muted">Related: <Link href={`${site}/browse/${k.relatedIssue}`}>{k.relatedIssue}</Link></span>}
      </td>
      <td><input type="date" value={due} disabled={locked} onChange={(e) => setDue(e.target.value)} aria-label={`Due date ${k.id}`} /></td>
      <td>
        {k.jiraKey ? <Link href={`${site}/browse/${k.jiraKey}`}>{k.jiraKey}</Link> : <span className={`status ${k.status}`}>{k.status}</span>}
        {dirty && <button disabled={busy} onClick={() => run('Saving', 'editCommitment', { caseId: c.id, id: k.id, text, dueDate: due })}>Save</button>}
      </td>
    </tr>
  );
}
