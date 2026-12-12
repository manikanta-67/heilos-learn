import React from 'react';
import {
  act,
  fireEvent,
  render,
  screen,
  within,
  waitFor
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import StudyPlanner from './study-planner';
import { PLANNER_STORAGE_KEY } from './model';

describe('Learning Sprint Studio', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it('renders the focus, weekly goal, task, and notes tools', () => {
    render(<StudyPlanner />);

    expect(
      screen.getByRole('heading', { name: 'Learning Sprint Studio' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Focus timer' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Weekly study goal' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Study task list' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Learning notes' })
    ).toBeInTheDocument();
  });

  it('adds, completes, filters, and removes study tasks', async () => {
    render(<StudyPlanner />);

    fireEvent.change(screen.getByLabelText('What do you want to learn?'), {
      target: { value: 'Practice JavaScript closures' }
    });
    fireEvent.change(screen.getByLabelText('Topic (optional)'), {
      target: { value: 'JavaScript' }
    });
    fireEvent.click(screen.getByRole('button', { name: 'Add study task' }));

    expect(
      screen.getByText('Practice JavaScript closures')
    ).toBeInTheDocument();
    expect(screen.getByText('JavaScript')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('checkbox', { name: /Practice JavaScript closures/ })
    );
    fireEvent.click(screen.getByRole('button', { name: 'Completed' }));
    expect(
      screen.getByText('Practice JavaScript closures')
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Delete task: Practice JavaScript closures'
      })
    );
    expect(
      screen.queryByText('Practice JavaScript closures')
    ).not.toBeInTheDocument();

    await waitFor(() => {
      const stored = JSON.parse(
        window.localStorage.getItem(PLANNER_STORAGE_KEY) ?? '{}'
      ) as { tasks?: unknown[] };
      expect(stored.tasks).toEqual([]);
    });
  });

  it('persists personal notes in the namespaced browser storage record', async () => {
    render(<StudyPlanner />);
    fireEvent.change(screen.getByLabelText('Personal learning notes'), {
      target: { value: 'Revisit recursion and call stacks.' }
    });

    await waitFor(() => {
      const stored = JSON.parse(
        window.localStorage.getItem(PLANNER_STORAGE_KEY) ?? '{}'
      ) as { notes?: string };
      expect(stored.notes).toBe('Revisit recursion and call stacks.');
    });
  });

  it('records a focus session only after the countdown completes', () => {
    vi.useFakeTimers();
    try {
      render(<StudyPlanner />);
      fireEvent.click(screen.getByRole('button', { name: '15 min' }));
      fireEvent.click(screen.getByRole('button', { name: 'Start focus' }));

      act(() => {
        vi.advanceTimersByTime(15 * 60 * 1000);
      });

      expect(
        screen.getByText(
          'Focus session complete. 15 minutes added to your study history.'
        )
      ).toBeInTheDocument();
      const stored = JSON.parse(
        window.localStorage.getItem(PLANNER_STORAGE_KEY) ?? '{}'
      ) as { sessions?: Array<{ minutes: number }> };
      expect(stored.sessions?.[0]?.minutes).toBe(15);
    } finally {
      vi.useRealTimers();
    }
  });

  it('loads previously saved tasks from browser storage', async () => {
    window.localStorage.setItem(
      PLANNER_STORAGE_KEY,
      JSON.stringify({
        schemaVersion: 1,
        weeklyGoalMinutes: 300,
        tasks: [
          {
            id: 'saved-task',
            title: 'Review SQL joins',
            topic: 'Databases',
            dueDate: null,
            createdAt: '2026-12-12',
            completedAt: null
          }
        ],
        sessions: [],
        notes: ''
      })
    );

    render(<StudyPlanner />);
    expect(await screen.findByText('Review SQL joins')).toBeInTheDocument();
  });

  it('shows the most recent completed study sessions', () => {
    window.localStorage.setItem(
      PLANNER_STORAGE_KEY,
      JSON.stringify({
        schemaVersion: 1,
        weeklyGoalMinutes: 300,
        tasks: [],
        sessions: [
          { id: 'session-yesterday', date: '2026-12-11', minutes: 50 },
          { id: 'session-today', date: '2026-12-12', minutes: 25 }
        ],
        notes: ''
      })
    );

    render(<StudyPlanner />);

    expect(
      screen.getByRole('heading', { name: 'Recent study sessions' })
    ).toBeInTheDocument();
    expect(screen.getByText('2 sessions')).toBeInTheDocument();
    const history = screen.getByRole('region', {
      name: 'Recent study sessions'
    });
    expect(
      within(history)
        .getAllByText(/25 min|50 min/)
        .map(session => session.textContent)
    ).toEqual(['25 min', '50 min']);
  });

  it('explains that planner changes are not persisted when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage access blocked');
    });

    render(<StudyPlanner />);

    expect(screen.getByText('Not saved after closing')).toBeInTheDocument();
    expect(
      screen.getByText(/Browser storage is unavailable/)
    ).toBeInTheDocument();
  });
});
