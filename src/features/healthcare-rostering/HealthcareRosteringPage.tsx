import { useEffect, useLayoutEffect, useReducer, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CalendarClock, RotateCcw } from 'lucide-react';
import {
  ActivityHistory, CandidateMatches, Communications, CoordinatorReview, IncomingRequest, RosterSummary,
  WorkflowTimeline, focusRing, primaryButton, secondaryButton,
} from './RosteringPanels';
import { canAdvance, initialCase, workflowReducer } from './workflow';
import type { Scenario, WorkflowStatus } from './types';

const scenarios: { id: Scenario; label: string }[] = [
  { id: 'standard', label: 'Standard replacement' },
  { id: 'no-eligible', label: 'No eligible staff' },
  { id: 'no-acceptance', label: 'No acceptance' },
  { id: 'roster-changed', label: 'Roster changed' },
];

const statusSummary: Record<WorkflowStatus, string> = {
  READY: 'Ready to explore',
  RECEIVED: 'Sick leave identified',
  VALIDATED: 'Vacancy verified',
  MATCHING: 'Candidates ranked',
  CONTACTING: 'Tracking candidate responses',
  AWAITING_APPROVAL: 'Awaiting coordinator approval',
  APPROVED: 'Approved; verifying the vacancy',
  CLOSED: 'Shift covered; case closed',
  ESCALATED: 'Escalated; replacement still needed',
};

export function HealthcareRosteringPage() {
  const [workflow, dispatch] = useReducer(workflowReducer, undefined, initialCase);
  const startButton = useRef<HTMLButtonElement>(null);
  const reviewHeading = useRef<HTMLHeadingElement>(null);
  const restoringFocus = useRef(false);
  const ready = workflow.status === 'READY';

  useLayoutEffect(() => {
    if (ready && restoringFocus.current) {
      restoringFocus.current = false;
      startButton.current?.focus();
    }
  }, [ready, workflow.scenario]);

  useEffect(() => {
    if (!canAdvance(workflow)) return;
    const timer = window.setTimeout(
      () => dispatch({ type: 'advance', from: workflow }),
      workflow.status === 'APPROVED' ? 700 : 1300,
    );
    return () => window.clearTimeout(timer);
  }, [workflow]);

  const covered = workflow.status === 'CLOSED';
  const coverage = covered ? 'Covered' : workflow.request ? 'Replacement required' : 'At risk';
  const responseCount = workflow.invitations.filter(({ response }) => response.status !== 'pending').length;
  const metrics = [
    { label: 'Shift at risk', value: covered ? 0 : 1 },
    { label: 'Eligible staff', value: workflow.evaluations.length ? workflow.evaluations.filter(({ eligible }) => eligible).length : 'Not checked' },
    { label: 'Responses received', value: responseCount },
    { label: 'Coverage', value: coverage },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <Link to="/features" className={`inline-flex items-center gap-2 rounded-sm text-sm font-medium text-slate-300 hover:text-brand-200 ${focusRing}`}>
        <ArrowLeft className="size-4" aria-hidden /> Back to Agent Catalog
      </Link>
      <header className="mt-5 rounded-2xl border border-brand-700/40 bg-linear-to-br from-brand-900/30 via-slate-900 to-slate-950 p-5 sm:p-8">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-300">
          <CalendarClock className="size-5 shrink-0" aria-hidden /> Healthcare / Workforce Coordination
        </div>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">Healthcare Rostering Agent</h1>
        <p className="mt-3 text-lg leading-snug text-slate-100">Resolve last-minute staff absences with coordinated replacement workflows.</p>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">From sick leave notification to eligible staff matching, response tracking and coordinator approval.</p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button ref={startButton} type="button" className={primaryButton} disabled={!ready} onClick={() => dispatch({ type: 'start' })}>
            Explore workflow <ArrowRight className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            className={secondaryButton}
            disabled={ready && workflow.scenario === 'standard'}
            onClick={() => {
              restoringFocus.current = true;
              dispatch({ type: 'restart' });
            }}
          >
            <RotateCcw className="size-4" aria-hidden /> Restart workflow
          </button>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-slate-400">
          This interactive workflow uses fictional workforce data and does not connect to a live rostering system.
        </p>
      </header>

      <div className="mt-7 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-white">Last-Minute Sick Leave Replacement</h2>
          <p className="mt-1 text-sm text-brand-300" role="status">
            {statusSummary[workflow.status]}
            {workflow.status === 'CONTACTING' && ` · ${responseCount} of ${workflow.invitations.length} responses`}
          </p>
        </div>
        <div className="grid gap-1 text-xs font-medium text-slate-300">
          <label htmlFor="rostering-scenario">Scenario</label>
          <select
            id="rostering-scenario"
            className={`min-h-11 rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-slate-200 disabled:text-slate-400 ${focusRing}`}
            value={workflow.scenario}
            disabled={!ready}
            onChange={(event) => {
              const scenario = scenarios.find(({ id }) => id === event.target.value);
              if (scenario) dispatch({ type: 'select', scenario: scenario.id });
            }}
          >
            {scenarios.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
          </select>
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
        {metrics.map(({ label, value }) => (
          <div key={label} className="min-w-0 rounded-xl border border-slate-800 bg-slate-900/60 p-3 sm:p-4">
            <dt className="text-xs font-medium text-slate-400">{label}</dt>
            <dd className={`mt-1 text-sm font-semibold sm:text-base ${label === 'Coverage' ? covered ? 'text-emerald-300' : 'text-amber-200' : 'text-white'}`}>{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-5 grid items-start gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.55fr)] lg:grid-cols-[minmax(0,26fr)_minmax(0,46fr)_minmax(0,28fr)]">
        <IncomingRequest request={workflow.request} />
        <div className="grid min-w-0 gap-4">
          <WorkflowTimeline
            workflow={workflow}
            onAdvance={() => dispatch({ type: 'advance', from: workflow })}
            onReview={() => reviewHeading.current?.focus()}
          />
          {workflow.evaluations.length > 0 && <CandidateMatches evaluations={workflow.evaluations} />}
          {workflow.invitations.length > 0 && <Communications workflow={workflow} />}
        </div>
        <div className="grid min-w-0 gap-4 md:col-span-2 md:grid-cols-2 lg:col-span-1 lg:grid-cols-1">
          <RosterSummary workflow={workflow} coverage={coverage} />
          <CoordinatorReview workflow={workflow} headingRef={reviewHeading} onDecision={(decision) => dispatch({ type: decision })} />
          <ActivityHistory events={workflow.events} />
        </div>
      </div>

      <section className="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-4 sm:p-5">
        <div className="max-w-3xl">
          <h2 className="text-sm font-semibold text-white">Faster coordination, clear accountability</h2>
          <p className="mt-1 text-sm text-slate-300">See why each candidate qualifies, who responded and who approved coverage.</p>
          <p className="mt-2 text-xs text-slate-400">The example rules do not represent award, employment agreement or care staffing requirements.</p>
        </div>
        <Link to="/contact" className={secondaryButton}>Contact us <ArrowRight className="size-4" aria-hidden /></Link>
      </section>
    </div>
  );
}
