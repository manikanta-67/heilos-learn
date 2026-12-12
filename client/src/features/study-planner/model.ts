/**
 * Data model and pure helpers for HEILOS.TECH's local-first Study Planner.
 * This module deliberately has no API, database, or browser dependencies.
 */

export const PLANNER_STORAGE_KEY = 'heilos-tech:study-planner:v1';
export const PLANNER_SCHEMA_VERSION = 1 as const;
export const DEFAULT_WEEKLY_GOAL_MINUTES = 300;
export const MAX_TASKS = 250;
export const MAX_SESSIONS = 10_000;
export const MAX_NOTES_LENGTH = 10_000;

export interface PlannerTask {
  id: string;
  title: string;
  topic: string;
  dueDate: string | null;
  createdAt: string;
  completedAt: string | null;
}

export interface StudySession {
  id: string;
  date: string;
  minutes: number;
}

export interface PlannerData {
  schemaVersion: typeof PLANNER_SCHEMA_VERSION;
  weeklyGoalMinutes: number;
  tasks: PlannerTask[];
  sessions: StudySession[];
  notes: string;
}

export interface DailyStudySummary {
  date: string;
  minutes: number;
}

export interface WeeklyStudySummary {
  days: DailyStudySummary[];
  totalMinutes: number;
  activeDays: number;
  currentStreak: number;
}

export type PlannerLoadStatus = 'empty' | 'loaded' | 'invalid';

export interface PlannerLoadResult {
  data: PlannerData;
  status: PlannerLoadStatus;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isDateStamp(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

function isNonEmptyString(value: unknown, maxLength: number): value is string {
  return (
    typeof value === 'string' &&
    value.trim().length > 0 &&
    value.length <= maxLength
  );
}

function validateTask(value: unknown): value is PlannerTask {
  if (!isRecord(value)) return false;

  return (
    isNonEmptyString(value.id, 100) &&
    isNonEmptyString(value.title, 180) &&
    typeof value.topic === 'string' &&
    value.topic.length <= 60 &&
    (value.dueDate === null || isDateStamp(value.dueDate)) &&
    isDateStamp(value.createdAt) &&
    (value.completedAt === null || isDateStamp(value.completedAt))
  );
}

function validateSession(value: unknown): value is StudySession {
  if (!isRecord(value)) return false;

  return (
    isNonEmptyString(value.id, 100) &&
    isDateStamp(value.date) &&
    Number.isInteger(value.minutes) &&
    typeof value.minutes === 'number' &&
    value.minutes >= 1 &&
    value.minutes <= 240
  );
}

/**
 * Validate imported or stored data. Invalid data is rejected as a whole.
 */
export function validatePlannerData(value: unknown): PlannerData {
  if (!isRecord(value) || value.schemaVersion !== PLANNER_SCHEMA_VERSION) {
    throw new Error('This backup uses an unsupported Study Planner format.');
  }

  if (
    !Number.isInteger(value.weeklyGoalMinutes) ||
    typeof value.weeklyGoalMinutes !== 'number' ||
    value.weeklyGoalMinutes < 30 ||
    value.weeklyGoalMinutes > 2_400
  ) {
    throw new Error('The weekly goal in this backup is invalid.');
  }

  if (
    !Array.isArray(value.tasks) ||
    value.tasks.length > MAX_TASKS ||
    !value.tasks.every(validateTask)
  ) {
    throw new Error('The task list in this backup is invalid or too large.');
  }

  if (
    !Array.isArray(value.sessions) ||
    value.sessions.length > MAX_SESSIONS ||
    !value.sessions.every(validateSession)
  ) {
    throw new Error(
      'The study-session history in this backup is invalid or too large.'
    );
  }

  if (
    typeof value.notes !== 'string' ||
    value.notes.length > MAX_NOTES_LENGTH
  ) {
    throw new Error('The notes in this backup are invalid or too long.');
  }

  const ids = new Set<string>();
  for (const item of [...value.tasks, ...value.sessions]) {
    if (ids.has(item.id)) {
      throw new Error('This backup contains duplicate record identifiers.');
    }
    ids.add(item.id);
  }

  return {
    schemaVersion: PLANNER_SCHEMA_VERSION,
    weeklyGoalMinutes: value.weeklyGoalMinutes,
    tasks: value.tasks.map(task => ({ ...task })),
    sessions: value.sessions.map(session => ({ ...session })),
    notes: value.notes
  };
}

export function createEmptyPlannerData(): PlannerData {
  return {
    schemaVersion: PLANNER_SCHEMA_VERSION,
    weeklyGoalMinutes: DEFAULT_WEEKLY_GOAL_MINUTES,
    tasks: [],
    sessions: [],
    notes: ''
  };
}

/**
 * Load local storage data without allowing malformed JSON to break the page.
 */
export function loadPlannerData(serialized: string | null): PlannerLoadResult {
  if (serialized === null) {
    return { data: createEmptyPlannerData(), status: 'empty' };
  }

  try {
    return {
      data: validatePlannerData(JSON.parse(serialized) as unknown),
      status: 'loaded'
    };
  } catch {
    return { data: createEmptyPlannerData(), status: 'invalid' };
  }
}

/** Strictly parse an imported backup; callers can show the validation error. */
export function parsePlannerBackup(serialized: string): PlannerData {
  let parsed: unknown;

  try {
    parsed = JSON.parse(serialized) as unknown;
  } catch {
    throw new Error('The selected file is not valid JSON.');
  }

  return validatePlannerData(parsed);
}

export function serializePlannerData(data: PlannerData): string {
  return JSON.stringify(validatePlannerData(data), null, 2);
}

export function getDateStamp(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getWeeklyStudySummary(
  sessions: StudySession[],
  today: string
): WeeklyStudySummary {
  if (!isDateStamp(today)) {
    throw new Error('A valid date is required to calculate study progress.');
  }

  const minutesByDate = new Map<string, number>();
  for (const session of sessions) {
    minutesByDate.set(
      session.date,
      (minutesByDate.get(session.date) ?? 0) + session.minutes
    );
  }

  const referenceDate = new Date(`${today}T12:00:00`);
  const days: DailyStudySummary[] = [];

  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date(referenceDate);
    date.setDate(referenceDate.getDate() - offset);
    const stamp = getDateStamp(date);
    days.push({ date: stamp, minutes: minutesByDate.get(stamp) ?? 0 });
  }

  const totalMinutes = days.reduce((total, day) => total + day.minutes, 0);
  const activeDays = days.filter(day => day.minutes > 0).length;
  let streakCursor = new Date(referenceDate);

  // A day without a session today does not break a streak until tomorrow.
  if ((minutesByDate.get(today) ?? 0) === 0) {
    streakCursor.setDate(streakCursor.getDate() - 1);
  }

  let currentStreak = 0;
  for (let index = 0; index < 366; index += 1) {
    const stamp = getDateStamp(streakCursor);
    if ((minutesByDate.get(stamp) ?? 0) <= 0) break;
    currentStreak += 1;
    streakCursor.setDate(streakCursor.getDate() - 1);
  }

  return { days, totalMinutes, activeDays, currentStreak };
}

export function formatStudyTime(minutes: number): string {
  const safeMinutes = Math.max(0, Math.floor(minutes));
  const hours = Math.floor(safeMinutes / 60);
  const remainingMinutes = safeMinutes % 60;

  if (hours === 0) return `${remainingMinutes} min`;
  if (remainingMinutes === 0) return `${hours} hr`;
  return `${hours} hr ${remainingMinutes} min`;
}
