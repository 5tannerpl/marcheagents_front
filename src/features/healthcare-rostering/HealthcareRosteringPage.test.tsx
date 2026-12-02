import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HealthcareRosteringPage } from './HealthcareRosteringPage';

function renderPage() {
  return render(<MemoryRouter><HealthcareRosteringPage /></MemoryRouter>);
}

function next() {
  fireEvent.click(screen.getByRole('button', { name: 'Next step' }));
}

describe('HealthcareRosteringPage', () => {
  afterEach(() => vi.useRealTimers());

  it('exposes business evidence, approval, outcome and activity with no prohibited labels', () => {
    vi.useFakeTimers();
    const { container } = renderPage();
    expect(screen.getByRole('link', { name: 'Back to Agent Catalog' })).toHaveAttribute('href', '/features');
    expect(screen.getByText('This interactive workflow uses fictional workforce data and does not connect to a live rostering system.')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Explore workflow' }));
    expect(screen.getByText('Identified absence')).toBeVisible();
    next();
    next();
    expect(screen.getByText('2 eligible / 3 excluded')).toBeVisible();
    next();
    const communications = within(screen.getByRole('region', { name: 'Candidate communications' }));
    expect(communications.getAllByText('Pending')).toHaveLength(2);
    next();
    expect(communications.getByText('Declined')).toBeVisible();
    next();
    expect(communications.getByText('Accepted')).toBeVisible();
    expect(screen.queryByText('Generated notifications')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Approve replacement' }));
    next();
    expect(screen.getByText('Emily W. · Assigned replacement')).toBeVisible();
    expect(screen.getByText('Sarah M. · Scheduled')).toBeVisible();
    expect(screen.getByText('Generated notifications')).toBeVisible();
    expect(within(screen.getByRole('region', { name: 'Activity history' })).getByText(/case closed/i)).toBeVisible();
    expect(container.textContent).not.toMatch(/\bdemo\b|simulation mode|mock agent/i);
  });

  it('clears scheduled work on restart and unmount', () => {
    vi.useFakeTimers();
    const { unmount } = renderPage();
    fireEvent.change(screen.getByLabelText('Scenario'), { target: { value: 'no-eligible' } });
    fireEvent.click(screen.getByRole('button', { name: 'Explore workflow' }));
    fireEvent.click(screen.getByRole('button', { name: 'Restart workflow' }));
    act(() => vi.advanceTimersByTime(10_000));
    expect(screen.getByRole('status')).toHaveTextContent('Ready to explore');
    expect(screen.getByLabelText('Scenario')).toHaveValue('standard');
    expect(screen.queryByText('Identified absence')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Explore workflow' }));
    act(() => vi.advanceTimersByTime(1300));
    expect(screen.getByRole('status')).toHaveTextContent('Vacancy verified');
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
