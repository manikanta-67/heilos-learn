import { describe, expect, it } from 'vitest';
import {
  createEmptyPlannerData,
  formatStudyTime,
  getWeeklyStudySummary,
  loadPlannerData,
  parsePlannerBackup,
  serializePlannerData,
  validatePlannerData,
  type PlannerData
} from './model';

const exampleData: PlannerData = {
  schemaVersion: 1,
  weeklyGoalMinutes: 300,
  tasks: [
    {
      id: 'task-1',
      title: 'Practice array methods',
      topic: 'JavaScript',
      dueDate: '2026-12-20',
      createdAt: '2026-12-12',
      completedAt: null
    }
  ],
  sessions: [
    { id: 'session-1', date: '2026-12-12', minutes: 25 },
    { id: 'session-2', date: '2026-12-11', minutes: 50 },
    { id: 'session-3', date: '2026-12-10', minutes: 15 }
  ],
  notes: 'Review map and filter.'
};

describe('Study Planner data model', () => {
  it('creates a clean initial planner without tasks or notes', () => {
    expect(createEmptyPlannerData()).toEqual({
      schemaVersion: 1,
      weeklyGoalMinutes: 300,
      tasks: [],
      sessions: [],
      notes: ''
    });
  });

  it('round-trips valid planner data through JSON', () => {
    const restored = parsePlannerBackup(serializePlannerData(exampleData));
    expect(restored).toEqual(exampleData);
  });

  it(
    'returns a clean planner when browser storage contains invalid JSON',
    () => {
      const result = loadPlannerData('{not-json');
      expect(result.status).toBe('invalid');
      expect(result.data).toEqual(createEmptyPlannerData());
    }
  );

  it('identifies absent storage separately from malformed storage', () => {
    expect(loadPlannerData(null).status).toBe('empty');
    expect(loadPlannerData(JSON.stringify(exampleData)).status).toBe('loaded');
  });

  it('rejects a backup with an unsupported schema version', () => {
    expect(() =>
      validatePlannerData({ ...exampleData, schemaVersion: 99 })
    ).toThrow(/unsupported Study Planner format/i);
  });

  it(
    'rejects out-of-range goals, malformed dates, and duplicate identifiers',
    () => {
      expect(() =>
        validatePlannerData({ ...exampleData, weeklyGoalMinutes: 0 })
      ).toThrow(/weekly goal/i);

      expect(() =>
        validatePlannerData({
          ...exampleData,
          tasks: [{ ...exampleData.tasks[0], createdAt: '2026-02-31' }]
        })
      ).toThrow(/task list/i);

      expect(() =>
        validatePlannerData({
          ...exampleData,
          sessions: [{ ...exampleData.sessions[0], id: 'task-1' }]
        })
      ).toThrow(/duplicate record/i);
    }
  );

  it('rejects backups that exceed supported content limits', () => {
    expect(() =>
      validatePlannerData({ ...exampleData, notes: 'x'.repeat(10_001) })
    ).toThrow(/notes/i);
  });

  it('summarizes the trailing seven days and current streak', () => {
    const summary = getWeeklyStudySummary(exampleData.sessions, '2026-12-12');
    expect(summary.totalMinutes).toBe(90);
    expect(summary.activeDays).toBe(3);
    expect(summary.currentStreak).toBe(3);
    expect(summary.days).toHaveLength(7);
    expect(summary.days[6]).toEqual({ date: '2026-12-12', minutes: 25 });
  });

  it(
    'keeps a streak active through the previous day when today has no session',
    () => {
      const summary = getWeeklyStudySummary(
        [{ id: 'session-1', date: '2026-12-11', minutes: 25 }],
        '2026-12-12'
      );
      expect(summary.currentStreak).toBe(1);
    }
  );

  it('formats minute totals for dashboard summaries', () => {
    expect(formatStudyTime(0)).toBe('0 min');
    expect(formatStudyTime(45)).toBe('45 min');
    expect(formatStudyTime(60)).toBe('1 hr');
    expect(formatStudyTime(95)).toBe('1 hr 35 min');
  });
});
