import { evaluateCandidate, evaluateCandidates } from './eligibility';
import { candidates, originalShift, sickLeaveEmail } from './fixtures';
import type { RosteringCase, Scenario, WorkflowStage, WorkflowStatus } from './types';

type WorkflowAction =
  | { type: 'select'; scenario: Scenario }
  | { type: 'start' | 'restart' | 'approve' | 'reject' }
  | { type: 'advance'; from: RosteringCase };

export function initialCase(): RosteringCase {
  return {
    scenario: 'standard',
    status: 'READY',
    request: null,
    vacancy: null,
    roster: { ...originalShift },
    evaluations: [],
    invitations: [],
    recommendation: null,
    approval: null,
    escalation: null,
    notifications: [],
    events: [],
  };
}

const stagesByStatus: Record<Exclude<WorkflowStatus, 'ESCALATED'>, WorkflowStage> = {
  READY: 'Understand',
  RECEIVED: 'Understand',
  VALIDATED: 'Investigate',
  MATCHING: 'Match',
  CONTACTING: 'Coordinate',
  AWAITING_APPROVAL: 'Approve',
  APPROVED: 'Confirm',
  CLOSED: 'Confirm',
};

export function currentStage(workflow: RosteringCase): WorkflowStage {
  return workflow.status === 'ESCALATED'
    ? workflow.escalation!.stage
    : stagesByStatus[workflow.status];
}

function eventTime(length: number) {
  return new Date(Date.parse(sickLeaveEmail.receivedAt) + length * 60_000).toISOString();
}

function record(workflow: RosteringCase, stage: WorkflowStage, ...messages: string[]): RosteringCase {
  return {
    ...workflow,
    events: [
      ...workflow.events,
      ...messages.map((message, index) => {
        const sequence = workflow.events.length + index;
        return { id: sequence + 1, at: eventTime(sequence), stage, message };
      }),
    ],
  };
}

function escalate(workflow: RosteringCase, stage: WorkflowStage, reason: string): RosteringCase {
  return record(
    { ...workflow, status: 'ESCALATED', escalation: { stage, reason } },
    stage,
    `Escalated to the Rostering Coordinator: ${reason}`,
  );
}

export function canAdvance(workflow: RosteringCase) {
  return ['RECEIVED', 'VALIDATED', 'MATCHING', 'CONTACTING', 'APPROVED'].includes(workflow.status);
}

function advance(workflow: RosteringCase): RosteringCase {
  const { roster, request, vacancy, scenario, invitations, evaluations, recommendation, approval } = workflow;
  switch (workflow.status) {
    case 'RECEIVED': {
      if (!request || roster.assignedWorkerId !== request.employee.id
        || roster.facility !== request.facility || roster.startAt !== request.shiftStartAt) {
        return escalate(workflow, 'Investigate', 'Could not verify the affected roster entry.');
      }
      const openShift = { ...roster, assignedWorkerId: null, version: roster.version + 1 };
      return record(
        { ...workflow, status: 'VALIDATED', roster: openShift, vacancy: openShift },
        'Investigate', 'Found the roster entry, recorded the absence and opened the vacancy.',
      );
    }
    case 'VALIDATED': {
      const staff = scenario === 'no-eligible' ? candidates.map((candidate) => ({ ...candidate, available: false })) : candidates;
      const results = evaluateCandidates(staff, roster);
      const eligibleCount = results.filter((result) => result.eligible).length;
      const matched = record(
        { ...workflow, status: 'MATCHING', evaluations: results },
        'Match', `Checked ${results.length} staff: ${eligibleCount} eligible, ${results.length - eligibleCount} excluded.`,
      );
      return eligibleCount > 0 ? matched : escalate(matched, 'Match', 'No eligible staff are available.');
    }
    case 'MATCHING': {
      const eligible = evaluations.filter((result) => result.eligible);
      return record({
        ...workflow,
        status: 'CONTACTING',
        invitations: eligible.map(({ candidate }) => ({
          candidateId: candidate.id,
          sentAt: eventTime(workflow.events.length),
          response: { status: 'pending' },
        })),
      }, 'Coordinate', `Prepared replacement invitations for ${eligible.map(({ candidate }) => candidate.name).join(' and ')}.`);
    }
    case 'CONTACTING': {
      // Lower-ranked staff respond first in this scenario; rank, not arrival order, selects the recommendation.
      const pending = invitations.findLast((invitation) => invitation.response.status === 'pending');
      if (!pending) return escalate(workflow, 'Coordinate', 'No eligible staff accepted the invitation.');
      const respondent = evaluations.find(({ candidate }) => candidate.id === pending.candidateId)!.candidate;
      const response = {
        status: scenario === 'no-acceptance' || respondent.id === 'olivia' ? 'declined' as const : 'accepted' as const,
        respondedAt: eventTime(workflow.events.length),
      };
      const responses = invitations.map((invitation) => invitation === pending ? { ...invitation, response } : invitation);
      const updated = record({ ...workflow, invitations: responses }, 'Coordinate', `${respondent.name} ${response.status} the invitation.`);
      if (responses.some((invitation) => invitation.response.status === 'pending')) return updated;
      const recommended = evaluations.find(({ candidate, eligible }) => eligible && responses.some(
        (invitation) => invitation.candidateId === candidate.id && invitation.response.status === 'accepted',
      ));
      if (!recommended) return escalate(updated, 'Coordinate', 'No eligible staff accepted the invitation.');
      return record(
        { ...updated, status: 'AWAITING_APPROVAL', recommendation: recommended },
        'Approve', `Recommended ${recommended.candidate.name} for coordinator review.`,
      );
    }
    case 'APPROVED': {
      if (scenario === 'roster-changed') {
        const changed = { ...roster, version: roster.version + 1 };
        return confirm({ ...workflow, roster: changed });
      }
      return confirm(workflow);
    }
    default:
      return workflow;
  }

  function confirm(current: RosteringCase): RosteringCase {
    if (!vacancy || current.roster.id !== vacancy.id || current.roster.version !== vacancy.version
      || current.roster.assignedWorkerId !== null) {
      return escalate(current, 'Confirm', 'Roster conflict: the shift changed before confirmation. Review the current roster before assigning coverage.');
    }
    if (!request || !approval || approval.decision !== 'approved' || approval.shiftVersion !== vacancy.version
      || !recommendation || approval.candidateId !== recommendation.candidate.id
      || !invitations.some(({ candidateId, response }) => candidateId === approval.candidateId && response.status === 'accepted')
      || !evaluateCandidate(recommendation.candidate, current.roster).eligible) {
      return escalate(current, 'Confirm', 'Could not verify approval, acceptance and current eligibility for the replacement.');
    }
    const { candidate } = recommendation;
    return record({
      ...current,
      status: 'CLOSED',
      roster: { ...current.roster, assignedWorkerId: candidate.id, version: current.roster.version + 1 },
      notifications: [
        { recipient: candidate.name, message: `Your replacement shift at ${current.roster.facility} is confirmed.` },
        { recipient: current.roster.facility, message: `${candidate.name} is confirmed to cover ${request.employee.name}’s shift.` },
      ],
    }, 'Confirm', `${candidate.name} assigned as the only replacement. Shift covered.`,
    'Generated employee and facility notifications. Case closed.');
  }
}

export function workflowReducer(workflow: RosteringCase, action: WorkflowAction): RosteringCase {
  switch (action.type) {
    case 'select':
      return workflow.status === 'READY' ? { ...workflow, scenario: action.scenario } : workflow;
    case 'restart':
      return initialCase();
    case 'start':
      return workflow.status === 'READY'
        ? record(
          { ...workflow, status: 'RECEIVED', request: sickLeaveEmail },
          'Understand', `Identified ${sickLeaveEmail.type.toLowerCase()} for ${sickLeaveEmail.employee.name} at ${sickLeaveEmail.facility}.`,
        )
        : workflow;
    case 'advance':
      return workflow === action.from ? advance(workflow) : workflow;
    case 'approve':
    case 'reject': {
      if (workflow.status !== 'AWAITING_APPROVAL') return workflow;
      const { recommendation, vacancy, roster, invitations } = workflow;
      if (!recommendation || !vacancy || !recommendation.eligible
        || !evaluateCandidate(recommendation.candidate, roster).eligible
        || !invitations.some(({ candidateId, response }) =>
          candidateId === recommendation.candidate.id && response.status === 'accepted',
        )) {
        return escalate(workflow, 'Approve', 'No eligible replacement with a recorded acceptance is available for approval.');
      }
      const decision = action.type === 'approve' ? 'approved' : 'rejected';
      const reviewed = record({
        ...workflow,
        approval: {
          candidateId: recommendation.candidate.id, shiftVersion: vacancy.version,
          decision, decidedAt: eventTime(workflow.events.length),
        },
      }, 'Approve', `Coordinator ${decision} ${recommendation.candidate.name} as the replacement.`);
      return action.type === 'approve'
        ? { ...reviewed, status: 'APPROVED' }
        : escalate(reviewed, 'Approve', 'Coordinator rejected the recommended replacement. The vacancy still needs coverage.');
    }
  }
}
