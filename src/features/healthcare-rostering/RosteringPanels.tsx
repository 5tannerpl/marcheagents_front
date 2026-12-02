import { CalendarClock, Check, ClipboardCheck, History, Mail, UsersRound } from 'lucide-react';
import type { ReactNode, Ref } from 'react';
import { minimumRestHours, originalShift, sickLeaveEmail } from './fixtures';
import { workflowStages, type CandidateEvaluation, type RosteringCase, type Shift } from './types';
import { canAdvance, currentStage } from './workflow';

export const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-300';
export const primaryButton = `inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-400 ${focusRing}`;
export const secondaryButton = `inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800 disabled:cursor-not-allowed disabled:text-slate-500 ${focusRing}`;

const timeFormatter = new Intl.DateTimeFormat('en-AU', {
  timeZone: 'Australia/Sydney', hour: 'numeric', minute: '2-digit', hour12: true,
});
const dateFormatter = new Intl.DateTimeFormat('en-AU', {
  timeZone: 'Australia/Sydney', day: 'numeric', month: 'long', year: 'numeric',
});

function time(at: string) {
  return timeFormatter.format(new Date(at)).toUpperCase();
}

function shiftHours(shift: Shift) {
  return `${time(shift.startAt)} – ${time(shift.endAt)}`;
}

function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'positive' | 'warning' }) {
  const colors = {
    neutral: 'border-slate-700 bg-slate-800 text-slate-300',
    positive: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
    warning: 'border-amber-500/30 bg-amber-500/10 text-amber-200',
  };
  return <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${colors[tone]}`}>{children}</span>;
}

function Panel({ id, title, icon: Icon, headingRef, children }: {
  id: string;
  title: string;
  icon: typeof Mail;
  headingRef?: Ref<HTMLHeadingElement>;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="min-w-0 rounded-xl border border-slate-800 bg-slate-900/60 p-4 xl:p-5">
      <h2 id={id} ref={headingRef} tabIndex={headingRef ? -1 : undefined} className={`flex scroll-mt-20 items-center gap-2 rounded-sm text-base font-semibold text-white ${focusRing}`}>
        <Icon className="size-5 shrink-0 text-brand-300" aria-hidden /> {title}
      </h2>
      {children}
    </section>
  );
}

export function IncomingRequest({ request }: { request: RosteringCase['request'] }) {
  return (
    <Panel title="Incoming request" id="incoming-request" icon={Mail}>
      <article className="mt-4 rounded-lg border border-slate-800 bg-slate-950/60 p-3">
        <p className="text-xs font-medium text-slate-400">
          From {sickLeaveEmail.employee.name} <span aria-hidden>·</span> <time dateTime={sickLeaveEmail.receivedAt}>{time(sickLeaveEmail.receivedAt)}</time>
        </p>
        <h3 className="mt-2 text-sm font-semibold text-white">{sickLeaveEmail.subject}</h3>
        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-300">{sickLeaveEmail.body}</p>
      </article>
      {request && (
        <div className="mt-4 border-t border-slate-800 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-white">Identified absence</h3>
            <Badge tone="warning">Short notice</Badge>
          </div>
          <dl className="mt-2 space-y-2 text-sm">
            <div><dt className="text-xs text-slate-400">Employee</dt><dd>{request.employee.name} · {request.employee.role}</dd></div>
            <div><dt className="text-xs text-slate-400">Facility</dt><dd>{request.facility}</dd></div>
            <div><dt className="text-xs text-slate-400">Affected shift</dt><dd>{shiftHours(originalShift)} Sydney time</dd></div>
            <div><dt className="text-xs text-slate-400">Absence type</dt><dd>{request.type}</dd></div>
          </dl>
          <p className="mt-3 text-xs font-medium text-amber-200">Staffing need: 1 replacement</p>
        </div>
      )}
    </Panel>
  );
}

const stageDescriptions = [
  'Identify the sick leave request and staffing need.',
  'Verify the shift and its role requirements.',
  'Check and rank replacement candidates.',
  'Track invitations and staff responses.',
  'Pause for the Rostering Coordinator’s decision.',
  'Verify coverage, update the roster and record notifications.',
];

export function WorkflowTimeline({ workflow, onAdvance, onReview }: {
  workflow: RosteringCase;
  onAdvance: () => void;
  onReview: () => void;
}) {
  const activeStage = currentStage(workflow);
  const activeIndex = workflowStages.indexOf(activeStage);
  return (
    <Panel title="Coordination workflow" id="coordination-workflow" icon={ClipboardCheck}>
      <ol aria-label="Workflow progress" className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {workflowStages.map((stage, index) => {
          const done = workflow.status === 'CLOSED' || (workflow.status !== 'READY' && index < activeIndex);
          const current = workflow.status !== 'READY' && workflow.status !== 'CLOSED' && index === activeIndex;
          return (
            <li
              key={stage}
              aria-current={current ? 'step' : undefined}
              className={`flex items-center gap-2 rounded-lg border px-2 py-2 text-xs font-medium ${
                current ? 'border-brand-500/40 bg-brand-500/10 text-brand-100'
                  : 'border-slate-800 bg-slate-950/60 text-slate-300'
              }`}
            >
              <span className={`grid size-5 shrink-0 place-items-center rounded-full ${done ? 'bg-emerald-500/15 text-emerald-300' : 'bg-slate-800'}`} aria-hidden>
                {done ? <Check className="size-3" /> : index + 1}
              </span>
              <span>{stage}<span className="sr-only">: {done ? 'Complete' : current ? workflow.status === 'ESCALATED' ? 'Escalated' : 'In progress' : 'Not started'}</span></span>
            </li>
          );
        })}
      </ol>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="flex-1 text-sm text-slate-300">{stageDescriptions[activeIndex]}</p>
        {canAdvance(workflow) && <button className={secondaryButton} type="button" onClick={onAdvance}>Next step</button>}
        {workflow.status === 'AWAITING_APPROVAL' && (
          <button type="button" className={secondaryButton} onClick={onReview}>Review recommendation</button>
        )}
      </div>
    </Panel>
  );
}

function RuleChecks({ evaluation }: { evaluation: CandidateEvaluation }) {
  return (
    <ul className="mt-2 space-y-2 text-xs leading-relaxed text-slate-300">
      {evaluation.checks.map(({ label, passed, reason }) => (
        <li key={label}>
          <span className={`font-semibold ${passed ? 'text-emerald-300' : 'text-amber-200'}`}>
            {label}: {passed ? 'Pass' : 'Not met'}.
          </span>{' '}{reason}
        </li>
      ))}
    </ul>
  );
}

export function CandidateMatches({ evaluations }: { evaluations: RosteringCase['evaluations'] }) {
  const eligibleCount = evaluations.filter(({ eligible }) => eligible).length;
  return (
    <Panel title="Replacement candidates" id="replacement-candidates" icon={UsersRound}>
      <p className="mt-2 text-sm text-slate-300">{eligibleCount} eligible / {evaluations.length - eligibleCount} excluded</p>
      <p className="mt-1 text-xs leading-relaxed text-slate-400">Eligible staff are ranked by longest rest period first, then by staff ID if tied.</p>
      <ul className="mt-3 space-y-2">
        {evaluations.map((evaluation, index) => (
          <li key={evaluation.candidate.id} className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-white">{evaluation.candidate.name} <span className="font-normal text-slate-400">· PCA</span></h3>
              <Badge tone={evaluation.eligible ? 'positive' : 'warning'}>{evaluation.eligible ? `Eligible · Rank ${index + 1}` : 'Excluded'}</Badge>
            </div>
            {!evaluation.eligible && (
              <ul className="mt-2 space-y-1 text-xs leading-relaxed text-amber-200">
                {evaluation.checks.filter(({ passed }) => !passed).map(({ label, reason }) => <li key={label}>{label}: {reason}</li>)}
              </ul>
            )}
            <details className="mt-2">
              <summary className={`w-fit cursor-pointer rounded-sm text-xs font-medium text-brand-300 ${focusRing}`}>Eligibility checks<span className="sr-only"> for {evaluation.candidate.name}</span></summary>
              <RuleChecks evaluation={evaluation} />
            </details>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

const responseLabels = { pending: 'Pending', declined: 'Declined', accepted: 'Accepted' } as const;

export function Communications({ workflow }: { workflow: RosteringCase }) {
  return (
    <Panel title="Candidate communications" id="candidate-communications" icon={Mail}>
      <ul className="mt-3 space-y-2">
        {workflow.invitations.map(({ candidateId, sentAt, response }) => (
          <li key={candidateId} className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
            <div className="flex flex-wrap justify-between gap-2">
              <span className="text-sm font-semibold text-white">{workflow.evaluations.find(({ candidate }) => candidate.id === candidateId)?.candidate.name}</span>
              <Badge tone={response.status === 'accepted' ? 'positive' : 'neutral'}>{responseLabels[response.status]}</Badge>
            </div>
            <ol className="mt-2 space-y-1 border-l border-slate-700 pl-2 text-xs text-slate-300">
              <li><time dateTime={sentAt}>{time(sentAt)}</time> · Invitation recorded</li>
              {response.status !== 'pending' && <li><time dateTime={response.respondedAt}>{time(response.respondedAt)}</time> · Reply recorded</li>}
            </ol>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-slate-400">No messages are actually sent.</p>
    </Panel>
  );
}

export function RosterSummary({ workflow, coverage }: { workflow: RosteringCase; coverage: string }) {
  const { roster, vacancy, recommendation, request } = workflow;
  const confirmed = workflow.status === 'CLOSED';
  return (
    <Panel title="Roster coverage" id="roster-coverage" icon={CalendarClock}>
      <div className="mt-3 space-y-1 text-sm text-slate-300">
        <p className="font-semibold text-white">{roster.facility}</p>
        <p>{dateFormatter.format(new Date(roster.startAt))} · Sydney</p>
        <p>{shiftHours(roster)} Sydney time</p>
      </div>
      {vacancy && (
        <dl className="mt-3 space-y-2 border-t border-slate-800 pt-3 text-xs leading-relaxed text-slate-300">
          <div><dt className="font-semibold">Required role</dt><dd>{vacancy.requiredRole}</dd></div>
          <div><dt className="font-semibold">Required checks</dt><dd>Full-shift availability, current screening, no roster conflict and at least {minimumRestHours} hours of rest.</dd></div>
        </dl>
      )}
      <dl className="mt-4 grid gap-2 text-sm">
        <div className="rounded-lg bg-slate-950/60 p-3">
          <dt className="text-xs font-medium text-slate-400">Original roster</dt>
          <dd className="mt-1">{sickLeaveEmail.employee.name} · Scheduled</dd>
        </div>
        <div className="rounded-lg bg-slate-950/60 p-3">
          <dt className="text-xs font-medium text-slate-400">Current roster</dt>
          <dd className="mt-1">
            {confirmed ? `${recommendation?.candidate.name} · Assigned replacement` : request ? `${request.employee.name} · ${vacancy ? 'Absent' : 'Absence reported'}` : `${sickLeaveEmail.employee.name} · Scheduled`}
          </dd>
          <dd className="mt-2"><Badge tone={confirmed ? 'positive' : request ? 'warning' : 'neutral'}>{coverage}</Badge></dd>
        </div>
      </dl>
    </Panel>
  );
}

export function CoordinatorReview({ workflow, headingRef, onDecision }: {
  workflow: RosteringCase;
  headingRef: Ref<HTMLHeadingElement>;
  onDecision: (decision: 'approve' | 'reject') => void;
}) {
  const { recommendation, escalation } = workflow;
  return (
    <Panel title="Coordinator review" id="coordinator-review" icon={ClipboardCheck} headingRef={headingRef}>
      {escalation ? (
        <div className="mt-3 space-y-2 text-sm text-slate-300">
          <Badge tone="warning">Escalated</Badge>
          <p>{escalation.reason}</p>
          <p>Coverage is still needed. The Rostering Coordinator must review the vacancy manually.</p>
        </div>
      ) : recommendation ? (
        <div className="mt-3">
          <Badge tone={workflow.status === 'AWAITING_APPROVAL' ? 'warning' : 'positive'}>
            {workflow.status === 'CLOSED' ? 'Replacement confirmed' : workflow.status === 'APPROVED' ? 'Approved · Verifying roster' : 'Awaiting approval'}
          </Badge>
          <p className="mt-2 text-sm font-semibold text-white">{recommendation.candidate.name} · {recommendation.candidate.role}</p>
          <p className="mt-1 text-xs text-slate-300">Accepted the invitation and is the highest-ranked eligible staff member who accepted.</p>
          <RuleChecks evaluation={recommendation} />
          {workflow.status === 'AWAITING_APPROVAL' && (
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className={primaryButton} onClick={() => onDecision('approve')}>Approve replacement</button>
              <button type="button" className={secondaryButton} onClick={() => onDecision('reject')}>Reject replacement</button>
            </div>
          )}
        </div>
      ) : (
        <p className="mt-3 text-sm text-slate-400">A replacement can only be assigned after an eligible staff member accepts and the coordinator approves.</p>
      )}
      {workflow.notifications.length > 0 && (
        <div className="mt-4 border-t border-slate-800 pt-3">
          <h3 className="text-sm font-semibold text-white">Generated notifications</h3>
          <ul className="mt-2 space-y-3 text-xs leading-relaxed text-slate-300">
            {workflow.notifications.map(({ recipient, message }) => (
              <li key={recipient}><span className="block font-semibold text-white">{recipient}</span>{message}</li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-slate-400">Recorded here only; not delivered.</p>
        </div>
      )}
    </Panel>
  );
}

export function ActivityHistory({ events }: { events: RosteringCase['events'] }) {
  return (
    <Panel title="Activity history" id="activity-history" icon={History}>
      {events.length === 0 ? <p className="mt-3 text-sm text-slate-400">Case activity will appear here as the workflow progresses.</p> : (
        <ol className="mt-3 space-y-3 border-l border-slate-700 pl-3 text-xs leading-relaxed text-slate-300">
          {events.map(({ id, at, message, stage }) => (
            <li key={id}>
              <p className="font-semibold text-brand-300"><time dateTime={at}>{time(at)}</time> · {stage}</p>
              <p>{message}</p>
            </li>
          ))}
        </ol>
      )}
    </Panel>
  );
}
