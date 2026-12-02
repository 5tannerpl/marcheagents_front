import { minimumRestHours } from './fixtures';
import type { CandidateEvaluation, ReplacementCandidate, Shift } from './types';

export function evaluateCandidate(candidate: ReplacementCandidate, shift: Shift): CandidateEvaluation {
  const start = Date.parse(shift.startAt);
  const end = Date.parse(shift.endAt);
  const screeningValid = Date.parse(candidate.screeningValidUntil) >= end;
  const hasConflict = candidate.otherShifts.some(
    (other) => Date.parse(other.startAt) < end && Date.parse(other.endAt) > start,
  );
  const restHours = (start - Date.parse(candidate.previousShiftEndedAt)) / 3_600_000;
  const matchingRole = candidate.role === shift.requiredRole;
  const checks = [
    { label: 'Availability', passed: candidate.available, reason: candidate.available ? 'Available for the full shift.' : 'Not available for the full shift.' },
    { label: 'Role', passed: matchingRole, reason: matchingRole ? 'Matches the required role.' : `Requires a ${shift.requiredRole}.` },
    { label: 'Screening', passed: screeningValid, reason: screeningValid ? 'Required screening is current through shift end.' : 'Required screening expires before shift end or has already expired.' },
    { label: 'Roster conflicts', passed: !hasConflict, reason: hasConflict ? 'Already rostered for an overlapping shift.' : 'No overlapping shifts on the roster.' },
    { label: 'Rest period', passed: restHours >= minimumRestHours, reason: `${restHours} hours since the previous shift ended; ${minimumRestHours} hours required.` },
  ];

  return { candidate, checks, eligible: checks.every((check) => check.passed), restHours };
}

export function evaluateCandidates(candidates: ReplacementCandidate[], shift: Shift) {
  return candidates.map((candidate) => evaluateCandidate(candidate, shift)).sort((a, b) =>
    Number(b.eligible) - Number(a.eligible)
    || b.restHours - a.restHours
    || a.candidate.id.localeCompare(b.candidate.id, 'en-AU'),
  );
}
