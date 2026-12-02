import { describe, expect, it } from 'vitest';
import { evaluateCandidate, evaluateCandidates } from './eligibility';
import { candidates, originalShift } from './fixtures';
import type { RosteringCase, Scenario } from './types';
import { canAdvance, initialCase, workflowReducer } from './workflow';

const advance = (state: RosteringCase) => workflowReducer(state, { type: 'advance', from: state });

function runToDecision(scenario: Scenario = 'standard') {
  let state = workflowReducer(workflowReducer(initialCase(), { type: 'select', scenario }), { type: 'start' });
  for (let step = 0; step < 6 && canAdvance(state); step++) state = advance(state);
  return state;
}

describe('replacement eligibility', () => {
  it('deterministically ranks eligible staff and records each exclusion', () => {
    const results = evaluateCandidates([...candidates].reverse(), originalShift);
    expect(results.filter((result) => result.eligible).map(({ candidate }) => candidate.id)).toEqual(['emily', 'olivia']);
    expect(Object.fromEntries(results.filter((result) => !result.eligible).map(({ candidate, checks }) => [
      candidate.id, checks.filter(({ passed }) => !passed).map(({ label }) => label),
    ]))).toEqual({ david: ['Screening'], amelia: ['Roster conflicts'], michael: ['Rest period'] });
  });

  it('checks role, availability and time boundaries', () => {
    const result = evaluateCandidate({
      ...candidates[1],
      role: 'Volunteer',
      available: false,
      screeningValidUntil: originalShift.endAt,
      otherShifts: [{ startAt: originalShift.endAt, endAt: '2026-12-02T18:00:00+11:00' }],
    }, originalShift);
    expect(result.restHours).toBe(12);
    expect(result.checks.filter(({ passed }) => !passed).map(({ label }) => label)).toEqual(['Availability', 'Role']);
  });
});

describe('sick leave replacement workflow', () => {
  it('only contacts eligible staff and records pending, decline and acceptance', () => {
    const started = workflowReducer(initialCase(), { type: 'start' });
    const contacting = advance(advance(advance(started)));
    expect(contacting.invitations.map(({ candidateId, response }) => [candidateId, response.status]))
      .toEqual([['emily', 'pending'], ['olivia', 'pending']]);
    const partial = advance(contacting);
    expect(partial.invitations.map(({ response }) => response.status)).toEqual(['pending', 'declined']);
    const awaiting = advance(partial);
    expect(awaiting.status).toBe('AWAITING_APPROVAL');
    expect(awaiting.invitations.map(({ response }) => response.status)).toEqual(['accepted', 'declined']);
  });

  it('requires explicit approval and confirms exactly once even with two acceptances', () => {
    const state = runToDecision();
    const awaiting: RosteringCase = {
      ...state,
      invitations: state.invitations.map((invitation) => ({
        ...invitation, response: { status: 'accepted', respondedAt: invitation.sentAt },
      })),
    };
    expect(advance(awaiting)).toBe(awaiting);
    expect(awaiting.roster.assignedWorkerId).toBeNull();
    expect(awaiting.notifications).toEqual([]);
    const approved = workflowReducer(awaiting, { type: 'approve' });
    expect(approved.roster.assignedWorkerId).toBeNull();
    expect(workflowReducer(approved, { type: 'approve' })).toBe(approved);
    const closed = advance(approved);
    expect(closed.status).toBe('CLOSED');
    expect(closed.roster.assignedWorkerId).toBe('emily');
    expect(closed.notifications.map(({ recipient }) => recipient)).toEqual(['Emily W.', 'Harbour Aged Care']);
    expect(closed.events.filter(({ message }) => message.includes('assigned as the only replacement'))).toHaveLength(1);
    expect(advance(closed)).toBe(closed);
  });

  it('rejects approval of an ineligible candidate even if an acceptance exists', () => {
    const awaiting = runToDecision();
    const recommendation = awaiting.evaluations.find(({ candidate }) => candidate.id === 'michael')!;
    const invalid: RosteringCase = {
      ...awaiting,
      recommendation,
      invitations: [{ ...awaiting.invitations[0], candidateId: 'michael' }],
    };
    const escalated = workflowReducer(invalid, { type: 'approve' });
    expect(escalated.status).toBe('ESCALATED');
    expect(escalated.approval).toBeNull();
    expect(escalated.roster.assignedWorkerId).toBeNull();
  });

  it.each([
    ['no-eligible', 'No eligible staff are available.'],
    ['no-acceptance', 'No eligible staff accepted the invitation.'],
    ['roster-changed', 'Roster conflict:'],
    ['standard', 'Coordinator rejected'],
  ] as const)('leaves the vacancy open on the %s escalation path', (scenario, reason) => {
    let result = runToDecision(scenario);
    if (scenario === 'roster-changed') result = advance(workflowReducer(result, { type: 'approve' }));
    if (scenario === 'standard') result = workflowReducer(result, { type: 'reject' });
    expect(result.status).toBe('ESCALATED');
    expect(result.escalation?.reason).toContain(reason);
    expect(result.roster.assignedWorkerId).toBeNull();
    expect(result.notifications).toEqual([]);
    expect(workflowReducer(result, { type: 'approve' })).toBe(result);
  });

  it('resets the case and ignores duplicate starts and stale callbacks', () => {
    const started = workflowReducer(initialCase(), { type: 'start' });
    expect(workflowReducer(started, { type: 'start' })).toBe(started);
    const next = advance(started);
    expect(workflowReducer(next, { type: 'advance', from: started })).toBe(next);
    const reset = workflowReducer(runToDecision('no-acceptance'), { type: 'restart' });
    expect(reset).toEqual(initialCase());
    const restarted = workflowReducer(reset, { type: 'start' });
    expect(workflowReducer(restarted, { type: 'advance', from: started })).toBe(restarted);
  });
});
