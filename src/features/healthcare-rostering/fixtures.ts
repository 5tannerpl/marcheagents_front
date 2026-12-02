import type { AbsenceRequest, ReplacementCandidate, Shift } from './types';

const pca = 'Personal Care Assistant';
const facility = 'Harbour Aged Care';
const at = (time: string, day = '02') => `2026-12-${day}T${time}:00+11:00`;

export const originalShift: Shift = {
  id: 'HAC-PCA-0715',
  facility,
  startAt: at('07:00'),
  endAt: at('15:00'),
  requiredRole: pca,
  assignedWorkerId: 'sarah',
  version: 1,
};

export const sickLeaveEmail: AbsenceRequest = {
  employee: { id: 'sarah', name: 'Sarah M.', role: pca },
  facility,
  shiftStartAt: at('07:00'),
  receivedAt: at('05:40'),
  subject: 'Unable to attend today’s morning shift',
  body: 'Hi Team,\n\nI am unwell and unable to attend my 7 AM shift today. Sorry for the short notice.\n\nThanks,\nSarah',
  type: 'Sick leave',
};

export const minimumRestHours = 10;

const standardCandidate = {
  role: pca,
  available: true,
  screeningValidUntil: at('23:59', '31'),
  previousShiftEndedAt: at('17:00', '01'),
  otherShifts: [],
};

export const candidates: ReplacementCandidate[] = [
  { ...standardCandidate, id: 'emily', name: 'Emily W.' },
  { ...standardCandidate, id: 'olivia', name: 'Olivia B.', previousShiftEndedAt: at('19:00', '01') },
  { ...standardCandidate, id: 'michael', name: 'Michael L.', previousShiftEndedAt: at('23:00', '01') },
  { ...standardCandidate, id: 'david', name: 'David K.', screeningValidUntil: at('23:59', '01') },
  { ...standardCandidate, id: 'amelia', name: 'Amelia S.', otherShifts: [{ startAt: at('08:00'), endAt: at('16:00') }] },
];
