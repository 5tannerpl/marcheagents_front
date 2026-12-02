export interface Employee {
  id: string;
  name: string;
  role: string;
}

interface TimeWindow {
  startAt: string;
  endAt: string;
}

export interface Shift extends TimeWindow {
  id: string;
  facility: string;
  requiredRole: string;
  assignedWorkerId: string | null;
  version: number;
}

export interface AbsenceRequest {
  employee: Employee;
  facility: string;
  shiftStartAt: string;
  receivedAt: string;
  subject: string;
  body: string;
  type: 'Sick leave';
}

export interface ReplacementCandidate extends Employee {
  available: boolean;
  screeningValidUntil: string;
  previousShiftEndedAt: string;
  otherShifts: TimeWindow[];
}

export interface EligibilityCheck {
  label: string;
  passed: boolean;
  reason: string;
}

export interface CandidateEvaluation {
  candidate: ReplacementCandidate;
  checks: EligibilityCheck[];
  eligible: boolean;
  restHours: number;
}

export interface ReplacementInvitation {
  candidateId: string;
  sentAt: string;
  response:
    | { status: 'pending' }
    | { status: 'accepted' | 'declined'; respondedAt: string };
}

export interface CoordinatorApproval {
  candidateId: string;
  shiftVersion: number;
  decidedAt: string;
  decision: 'approved' | 'rejected';
}

export const workflowStages = ['Understand', 'Investigate', 'Match', 'Coordinate', 'Approve', 'Confirm'] as const;
export type WorkflowStage = (typeof workflowStages)[number];

export interface WorkflowEvent {
  id: number;
  stage: WorkflowStage;
  at: string;
  message: string;
}

export type Scenario = 'standard' | 'no-eligible' | 'no-acceptance' | 'roster-changed';
export type WorkflowStatus =
  | 'READY' | 'RECEIVED' | 'VALIDATED' | 'MATCHING' | 'CONTACTING'
  | 'AWAITING_APPROVAL' | 'APPROVED' | 'CLOSED' | 'ESCALATED';

export interface RosteringCase {
  scenario: Scenario;
  status: WorkflowStatus;
  request: AbsenceRequest | null;
  vacancy: Shift | null;
  roster: Shift;
  evaluations: CandidateEvaluation[];
  invitations: ReplacementInvitation[];
  recommendation: CandidateEvaluation | null;
  approval: CoordinatorApproval | null;
  escalation: { stage: WorkflowStage; reason: string } | null;
  notifications: { recipient: string; message: string }[];
  events: WorkflowEvent[];
}
