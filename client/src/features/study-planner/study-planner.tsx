import React, { useEffect, useMemo, useRef, useState } from 'react';
import Helmet from 'react-helmet';

import {
  DEFAULT_WEEKLY_GOAL_MINUTES,
  MAX_NOTES_LENGTH,
  MAX_TASKS,
  PLANNER_STORAGE_KEY,
  createEmptyPlannerData,
  formatStudyTime,
  getDateStamp,
  getWeeklyStudySummary,
  loadPlannerData,
  parsePlannerBackup,
  serializePlannerData,
  type PlannerData,
  type PlannerTask
} from './model';

import './study-planner.css';

type TaskFilter = 'all' | 'open' | 'completed';

const FOCUS_PRESETS = [15, 25, 50, 90];
const MAX_BACKUP_BYTES = 4_000_000;

function createRecordId(): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }

  return `local-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function formatTimer(seconds: number): string {
  const minutesPart = Math.floor(seconds / 60);
  const secondsPart = seconds % 60;
  return (
    `${String(minutesPart).padStart(2, '0')}:` +
    String(secondsPart).padStart(2, '0')
  );
}

function todayLabel(): string {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  }).format(new Date());
}

function StudyPlanner(): JSX.Element {
  const [data, setData] = useState<PlannerData>(createEmptyPlannerData);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [storageWarning, setStorageWarning] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskTopic, setTaskTopic] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [taskFilter, setTaskFilter] = useState<TaskFilter>('all');
  const [weeklyGoalDraft, setWeeklyGoalDraft] = useState(
    String(DEFAULT_WEEKLY_GOAL_MINUTES)
  );
  const [timerMinutes, setTimerMinutes] = useState(25);
  const [secondsRemaining, setSecondsRemaining] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerEndsAt, setTimerEndsAt] = useState<number | null>(null);
  const [dateLabel, setDateLabel] = useState('');
  const [notes, setNotes] = useState('');
  const importInputRef = useRef<HTMLInputElement>(null);
  const completionHandled = useRef(false);

  useEffect(() => {
    try {
      const result = loadPlannerData(
        window.localStorage.getItem(PLANNER_STORAGE_KEY)
      );
      setData(result.data);
      setWeeklyGoalDraft(String(result.data.weeklyGoalMinutes));
      setNotes(result.data.notes);
      setDateLabel(todayLabel());
      if (result.status === 'invalid') {
        setStorageWarning(
          'Saved planner data could not be read. A fresh planner is open; ' +
            'import a backup if you have one.'
        );
      }
    } catch {
      setStorageAvailable(false);
      setStorageWarning(
        'Browser storage is unavailable. Your changes will remain only ' +
          'until this page is closed.'
      );
    }
    setHasLoaded(true);
  }, []);

  useEffect(() => {
    if (!hasLoaded || !storageAvailable) return;

    try {
      window.localStorage.setItem(
        PLANNER_STORAGE_KEY,
        serializePlannerData(data)
      );
      setStorageWarning(current =>
        current.startsWith('Could not save') ? '' : current
      );
    } catch {
      setStorageWarning(
        'Could not save to browser storage. Export a backup before ' +
          'leaving this page.'
      );
    }
  }, [data, hasLoaded, storageAvailable]);

  useEffect(() => {
    if (!timerRunning || timerEndsAt === null) return;

    const updateCountdown = () => {
      const remaining = Math.max(
        0,
        Math.ceil((timerEndsAt - Date.now()) / 1000)
      );
      setSecondsRemaining(remaining);
    };

    updateCountdown();
    const intervalId = window.setInterval(updateCountdown, 1000);
    return () => window.clearInterval(intervalId);
  }, [timerEndsAt, timerRunning]);

  const today = getDateStamp(new Date());
  const weeklySummary = useMemo(
    () => getWeeklyStudySummary(data.sessions, today),
    [data.sessions, today]
  );
  const completedTasks = data.tasks.filter(
    task => task.completedAt !== null
  ).length;
  const openTasks = data.tasks.length - completedTasks;
  const goalProgress = Math.min(
    100,
    Math.round((weeklySummary.totalMinutes / data.weeklyGoalMinutes) * 100)
  );
  const visibleTasks = useMemo(() => {
    return data.tasks.filter(task => {
      if (taskFilter === 'open') return task.completedAt === null;
      if (taskFilter === 'completed') return task.completedAt !== null;
      return true;
    });
  }, [data.tasks, taskFilter]);
  const recentSessions = useMemo(
    () =>
      [...data.sessions]
        .sort((first, second) => second.date.localeCompare(first.date))
        .slice(0, 8),
    [data.sessions]
  );

  useEffect(() => {
    if (!timerRunning || secondsRemaining !== 0 || completionHandled.current) {
      return;
    }

    completionHandled.current = true;
    setTimerRunning(false);
    setTimerEndsAt(null);
    setData(current => ({
      ...current,
      sessions: [
        {
          id: createRecordId(),
          date: today,
          minutes: timerMinutes
        },
        ...current.sessions
      ].slice(0, 10_000)
    }));
    setNotice(
      `Focus session complete. ${timerMinutes} minutes added to your ` +
        'study history.'
    );
    setError('');
  }, [secondsRemaining, timerMinutes, timerRunning, today]);

  const handleAddTask = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const title = taskTitle.trim();
    const topic = taskTopic.trim();

    if (!title) {
      setError('Enter a task title before adding it.');
      return;
    }
    if (title.length > 180 || topic.length > 60) {
      setError(
        'Task titles must be 180 characters or fewer; topics must be ' +
          '60 or fewer.'
      );
      return;
    }
    if (data.tasks.length >= MAX_TASKS) {
      setError(
        `The planner supports up to ${MAX_TASKS} tasks. ` +
          'Complete or remove an existing task first.'
      );
      return;
    }

    const task: PlannerTask = {
      id: createRecordId(),
      title,
      topic,
      dueDate: taskDueDate || null,
      createdAt: today,
      completedAt: null
    };

    setData(current => ({ ...current, tasks: [task, ...current.tasks] }));
    setTaskTitle('');
    setTaskTopic('');
    setTaskDueDate('');
    setNotice('Study task added.');
    setError('');
  };

  const handleToggleTask = (taskId: string) => {
    setData(current => ({
      ...current,
      tasks: current.tasks.map(task =>
        task.id === taskId
          ? { ...task, completedAt: task.completedAt ? null : today }
          : task
      )
    }));
    setNotice('Task progress updated.');
  };

  const handleDeleteTask = (taskId: string) => {
    setData(current => ({
      ...current,
      tasks: current.tasks.filter(task => task.id !== taskId)
    }));
    setNotice('Task removed.');
  };

  const handleSaveGoal = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const minutes = Number(weeklyGoalDraft);
    if (!Number.isInteger(minutes) || minutes < 30 || minutes > 2_400) {
      setError('Choose a weekly goal between 30 and 2,400 minutes.');
      return;
    }
    setData(current => ({ ...current, weeklyGoalMinutes: minutes }));
    setNotice('Weekly study goal updated.');
    setError('');
  };

  const handleSelectDuration = (minutes: number) => {
    setTimerRunning(false);
    setTimerEndsAt(null);
    completionHandled.current = false;
    setTimerMinutes(minutes);
    setSecondsRemaining(minutes * 60);
  };

  const handleStartPause = () => {
    if (timerRunning) {
      setTimerRunning(false);
      setTimerEndsAt(null);
      return;
    }

    const nextSeconds =
      secondsRemaining === 0 ? timerMinutes * 60 : secondsRemaining;
    setSecondsRemaining(nextSeconds);
    completionHandled.current = false;
    setTimerEndsAt(Date.now() + nextSeconds * 1000);
    setTimerRunning(true);
  };

  const handleResetTimer = () => {
    setTimerRunning(false);
    setTimerEndsAt(null);
    completionHandled.current = false;
    setSecondsRemaining(timerMinutes * 60);
  };

  const handleExport = () => {
    try {
      const blob = new Blob([serializePlannerData(data)], {
        type: 'application/json'
      });
      const objectUrl = URL.createObjectURL(blob);
      const downloadLink = document.createElement('a');
      downloadLink.href = objectUrl;
      downloadLink.download = `heilos-study-plan-${today}.json`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      downloadLink.remove();
      URL.revokeObjectURL(objectUrl);
      setNotice('Planner backup exported. Keep the file somewhere safe.');
      setError('');
    } catch {
      setError('The backup could not be exported in this browser.');
    }
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;

    if (file.size > MAX_BACKUP_BYTES) {
      setError('Backup files must be 4 MB or smaller.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = parsePlannerBackup(String(reader.result ?? ''));
        const shouldReplace = window.confirm(
          'Importing this backup will replace the planner currently stored ' +
            'in this browser. Continue?'
        );
        if (!shouldReplace) return;
        setData(imported);
        setNotes(imported.notes);
        setWeeklyGoalDraft(String(imported.weeklyGoalMinutes));
        setTimerRunning(false);
        setTimerEndsAt(null);
        setTimerMinutes(25);
        setSecondsRemaining(25 * 60);
        setNotice('Planner backup imported successfully.');
        if (storageAvailable) setStorageWarning('');
        setError('');
      } catch (importError) {
        setError(
          importError instanceof Error
            ? importError.message
            : 'The selected backup could not be imported.'
        );
      }
    };
    reader.onerror = () =>
      setError('The selected backup file could not be read.');
    reader.readAsText(file);
  };

  const handleNotesChange = (value: string) => {
    const nextNotes = value.slice(0, MAX_NOTES_LENGTH);
    setNotes(nextNotes);
    setData(current => ({ ...current, notes: nextNotes }));
  };

  const timerProgress = Math.round(
    ((timerMinutes * 60 - secondsRemaining) / (timerMinutes * 60)) * 100
  );

  return (
    <main className='heilos-study-planner'>
      <Helmet>
        <title>Learning Sprint Studio | HEILOS Learn</title>
        <meta
          name='description'
          content={
            'Plan study tasks, run focus sessions, and track learning ' +
            'with HEILOS Learn, a HEILOS.TECH learning platform.'
          }
        />
      </Helmet>

      <header className='study-planner-hero'>
        <div className='study-planner-hero-inner'>
          <p className='study-planner-eyebrow'>HEILOS LEARN · BY HEILOS.TECH</p>
          <h1>Learning Sprint Studio</h1>
          <p>
            Turn your learning goals into focused sessions, track your progress,
            and keep a practical plan for what to learn next.
          </p>
          <p className='study-planner-date'>{dateLabel}</p>
        </div>
      </header>

      <div className='study-planner-content'>
        <section
          className='study-planner-intro'
          aria-labelledby='planner-overview-title'
        >
          <div>
            <h2 id='planner-overview-title'>Your learning, made actionable</h2>
            <p>
              A private, browser-local companion to the existing freeCodeCamp
              curriculum. It does not change your account progress or send
              planner notes to a server.
            </p>
          </div>
          <a className='study-planner-curriculum-link' href='/learn'>
            Return to curriculum <span aria-hidden='true'>↗</span>
          </a>
        </section>

        {(storageWarning || notice || error) && (
          <div className='study-planner-messages' aria-live='polite'>
            {storageWarning && (
              <p className='planner-message planner-message-warning'>
                {storageWarning}
              </p>
            )}
            {notice && (
              <p
                className='planner-message planner-message-success'
                role='status'
              >
                {notice}
              </p>
            )}
            {error && (
              <p className='planner-message planner-message-error' role='alert'>
                {error}
              </p>
            )}
          </div>
        )}

        <section className='study-planner-stats' aria-label='Learning summary'>
          <article className='planner-stat-card'>
            <span className='planner-stat-label'>Study time · last 7 days</span>
            <strong>{formatStudyTime(weeklySummary.totalMinutes)}</strong>
            <span>{weeklySummary.activeDays} active days</span>
          </article>
          <article className='planner-stat-card'>
            <span className='planner-stat-label'>Current study streak</span>
            <strong>
              {weeklySummary.currentStreak}{' '}
              {weeklySummary.currentStreak === 1 ? 'day' : 'days'}
            </strong>
            <span>Based on recorded focus sessions</span>
          </article>
          <article className='planner-stat-card'>
            <span className='planner-stat-label'>Tasks in progress</span>
            <strong>{openTasks}</strong>
            <span>{completedTasks} completed</span>
          </article>
        </section>

        <section
          className='planner-panel planner-history-panel'
          aria-labelledby='session-history-title'
        >
          <div className='planner-panel-heading'>
            <div>
              <p className='planner-kicker'>YOUR PRACTICE</p>
              <h2 id='session-history-title'>Recent study sessions</h2>
            </div>
            <span className='planner-count-pill'>
              {data.sessions.length}{' '}
              {data.sessions.length === 1 ? 'session' : 'sessions'}
            </span>
          </div>
          {recentSessions.length === 0 ? (
            <div className='planner-empty-state'>
              <strong>No sessions recorded yet</strong>
              <p>
                Complete a focus timer to start building your study history.
              </p>
            </div>
          ) : (
            <>
              <ul className='planner-session-list'>
                {recentSessions.map(session => (
                  <li className='planner-session' key={session.id}>
                    <time
                      dateTime={session.date}
                      className='planner-session-date'
                    >
                      {new Intl.DateTimeFormat(undefined, {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      }).format(new Date(`${session.date}T12:00:00`))}
                    </time>
                    <strong>{formatStudyTime(session.minutes)}</strong>
                  </li>
                ))}
              </ul>
              {data.sessions.length > recentSessions.length && (
                <p className='planner-footnote'>
                  Showing the 8 most recent sessions. Your full history stays
                  available in exported backups.
                </p>
              )}
            </>
          )}
        </section>

        <div className='study-planner-grid'>
          <section
            className='planner-panel planner-focus-panel'
            aria-labelledby='focus-title'
          >
            <div className='planner-panel-heading'>
              <div>
                <p className='planner-kicker'>DEEP WORK</p>
                <h2 id='focus-title'>Focus timer</h2>
              </div>
              <span className='planner-panel-icon' aria-hidden='true'>
                ◷
              </span>
            </div>
            <p className='planner-muted'>
              Choose a session length and give one learning task your full
              attention.
            </p>
            <div className='planner-timer' aria-live='off'>
              <output
                className='planner-timer-value'
                aria-label={`Time remaining ${formatTimer(secondsRemaining)}`}
              >
                {formatTimer(secondsRemaining)}
              </output>
              <span>
                {timerRunning
                  ? 'Session in progress'
                  : secondsRemaining === 0
                    ? 'Session complete'
                    : 'Ready when you are'}
              </span>
            </div>
            <progress
              className='planner-timer-progress'
              max={100}
              value={Math.max(0, Math.min(100, timerProgress))}
              aria-label='Focus session progress'
            />
            <div className='planner-presets' aria-label='Focus session length'>
              {FOCUS_PRESETS.map(minutes => (
                <button
                  key={minutes}
                  type='button'
                  className={`planner-preset${
                    timerMinutes === minutes ? ' is-selected' : ''
                  }`}
                  aria-pressed={timerMinutes === minutes}
                  disabled={timerRunning}
                  onClick={() => handleSelectDuration(minutes)}
                >
                  {minutes} min
                </button>
              ))}
            </div>
            <div className='planner-timer-actions'>
              <button
                className='planner-button planner-button-primary'
                type='button'
                onClick={handleStartPause}
              >
                {timerRunning
                  ? 'Pause session'
                  : secondsRemaining === 0
                    ? 'Start again'
                    : 'Start focus'}
              </button>
              <button
                className='planner-button planner-button-secondary'
                type='button'
                onClick={handleResetTimer}
              >
                Reset
              </button>
            </div>
            <p className='planner-footnote'>
              Completed focus sessions are recorded automatically. Paused or
              reset sessions are not counted.
            </p>
          </section>

          <section className='planner-panel' aria-labelledby='goal-title'>
            <div className='planner-panel-heading'>
              <div>
                <p className='planner-kicker'>CONSISTENCY</p>
                <h2 id='goal-title'>Weekly study goal</h2>
              </div>
              <span className='planner-panel-icon' aria-hidden='true'>
                ◎
              </span>
            </div>
            <div className='planner-goal-total'>
              <strong>{formatStudyTime(weeklySummary.totalMinutes)}</strong>
              <span>of {formatStudyTime(data.weeklyGoalMinutes)}</span>
            </div>
            <progress
              className='planner-goal-progress'
              max={data.weeklyGoalMinutes}
              value={Math.min(
                weeklySummary.totalMinutes,
                data.weeklyGoalMinutes
              )}
              aria-label='Weekly study goal completion'
            />
            <div className='planner-goal-meta'>
              <span>{goalProgress}% complete</span>
              <span>
                {formatStudyTime(
                  Math.max(
                    0,
                    data.weeklyGoalMinutes - weeklySummary.totalMinutes
                  )
                )}{' '}
                to go
              </span>
            </div>
            <form className='planner-goal-form' onSubmit={handleSaveGoal}>
              <label htmlFor='planner-weekly-goal'>
                Weekly target (minutes)
              </label>
              <div className='planner-inline-form'>
                <input
                  id='planner-weekly-goal'
                  type='number'
                  min='30'
                  max='2400'
                  step='15'
                  value={weeklyGoalDraft}
                  onChange={event => setWeeklyGoalDraft(event.target.value)}
                />
                <button
                  className='planner-button planner-button-secondary'
                  type='submit'
                >
                  Save goal
                </button>
              </div>
              <small>
                Set a target between 30 minutes and 40 hours per week.
              </small>
            </form>
            <div
              className='planner-week-bars'
              role='group'
              aria-label='Study time by day for the last seven days'
            >
              {weeklySummary.days.map(day => {
                const barPercent = Math.min(
                  100,
                  Math.round(
                    (day.minutes / Math.max(data.weeklyGoalMinutes / 7, 1)) *
                      100
                  )
                );
                return (
                  <div className='planner-week-day' key={day.date}>
                    <div className='planner-week-bar-track'>
                      <span
                        style={{
                          height: `${Math.max(
                            day.minutes > 0 ? 6 : 0,
                            barPercent
                          )}%`
                        }}
                      />
                    </div>
                    <span>
                      {new Intl.DateTimeFormat(undefined, {
                        weekday: 'narrow'
                      }).format(new Date(`${day.date}T12:00:00`))}
                    </span>
                    <small>
                      {day.minutes ? formatStudyTime(day.minutes) : '—'}
                    </small>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <div className='study-planner-grid study-planner-grid-lower'>
          <section className='planner-panel' aria-labelledby='tasks-title'>
            <div className='planner-panel-heading'>
              <div>
                <p className='planner-kicker'>NEXT ACTIONS</p>
                <h2 id='tasks-title'>Study task list</h2>
              </div>
              <span className='planner-count-pill'>
                {data.tasks.length}/{MAX_TASKS}
              </span>
            </div>
            <form className='planner-task-form' onSubmit={handleAddTask}>
              <label htmlFor='planner-task-title'>
                What do you want to learn?
              </label>
              <input
                id='planner-task-title'
                type='text'
                maxLength={180}
                placeholder='e.g. Practice JavaScript array methods'
                value={taskTitle}
                onChange={event => setTaskTitle(event.target.value)}
                required
              />
              <div className='planner-task-form-row'>
                <div>
                  <label htmlFor='planner-task-topic'>Topic (optional)</label>
                  <input
                    id='planner-task-topic'
                    type='text'
                    maxLength={60}
                    placeholder='JavaScript, Python, SQL…'
                    value={taskTopic}
                    onChange={event => setTaskTopic(event.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor='planner-task-due'>
                    Target date (optional)
                  </label>
                  <input
                    id='planner-task-due'
                    type='date'
                    min={today}
                    value={taskDueDate}
                    onChange={event => setTaskDueDate(event.target.value)}
                  />
                </div>
              </div>
              <button
                className='planner-button planner-button-primary'
                type='submit'
              >
                Add study task
              </button>
            </form>

            <div
              className='planner-task-filters'
              role='group'
              aria-label='Filter study tasks'
            >
              {(['all', 'open', 'completed'] as const).map(filter => (
                <button
                  key={filter}
                  type='button'
                  className={`planner-filter${
                    taskFilter === filter ? ' is-selected' : ''
                  }`}
                  aria-pressed={taskFilter === filter}
                  onClick={() => setTaskFilter(filter)}
                >
                  {filter === 'all'
                    ? 'All'
                    : filter === 'open'
                      ? 'To do'
                      : 'Completed'}
                </button>
              ))}
            </div>

            {visibleTasks.length === 0 ? (
              <div className='planner-empty-state'>
                <strong>
                  {data.tasks.length === 0
                    ? 'Your plan starts here'
                    : 'Nothing in this view'}
                </strong>
                <p>
                  {data.tasks.length === 0
                    ? 'Add a small, specific learning task to create momentum.'
                    : 'Try another filter or add a new study task.'}
                </p>
              </div>
            ) : (
              <ul className='planner-task-list'>
                {visibleTasks.map(task => (
                  <li
                    className={`planner-task${
                      task.completedAt ? ' is-complete' : ''
                    }`}
                    key={task.id}
                  >
                    <label className='planner-task-check'>
                      <input
                        type='checkbox'
                        checked={task.completedAt !== null}
                        onChange={() => handleToggleTask(task.id)}
                      />
                      <span className='planner-task-copy'>
                        <strong>{task.title}</strong>
                        {(task.topic || task.dueDate) && (
                          <small>
                            {task.topic && <span>{task.topic}</span>}
                            {task.topic && task.dueDate && (
                              <span aria-hidden='true'> · </span>
                            )}
                            {task.dueDate && (
                              <time dateTime={task.dueDate}>
                                Due {task.dueDate}
                              </time>
                            )}
                          </small>
                        )}
                      </span>
                    </label>
                    <button
                      type='button'
                      className='planner-task-delete'
                      aria-label={`Delete task: ${task.title}`}
                      onClick={() => handleDeleteTask(task.id)}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <p className='planner-footnote'>
              {completedTasks} of {data.tasks.length} tasks completed. Keep
              tasks small enough to finish in one or two focused sessions.
            </p>
          </section>

          <section className='planner-panel' aria-labelledby='notes-title'>
            <div className='planner-panel-heading'>
              <div>
                <p className='planner-kicker'>REFLECTION</p>
                <h2 id='notes-title'>Learning notes</h2>
              </div>
              <span className='planner-panel-icon' aria-hidden='true'>
                ✎
              </span>
            </div>
            <p className='planner-muted'>
              Capture questions, useful links, or the next idea to explore.
              Notes save automatically in this browser.
            </p>
            <label className='sr-only' htmlFor='planner-notes'>
              Personal learning notes
            </label>
            <textarea
              id='planner-notes'
              className='planner-notes'
              maxLength={MAX_NOTES_LENGTH}
              placeholder={
                'Today I learned…\n\nA question to revisit…\n\n' +
                'A small next step…'
              }
              value={notes}
              onChange={event => handleNotesChange(event.target.value)}
            />
            <div className='planner-notes-meta'>
              <span>
                {notes.length.toLocaleString()} /{' '}
                {MAX_NOTES_LENGTH.toLocaleString()} characters
              </span>
              <span>
                {storageAvailable ? 'Saved locally' : 'Not saved after closing'}
              </span>
            </div>
            <div className='planner-backup-actions'>
              <button
                className='planner-button planner-button-secondary'
                type='button'
                onClick={handleExport}
              >
                Export backup
              </button>
              <button
                className='planner-button planner-button-secondary'
                type='button'
                onClick={() => importInputRef.current?.click()}
              >
                Import backup
              </button>
              <input
                ref={importInputRef}
                className='planner-file-input'
                type='file'
                accept='.json,application/json'
                aria-label='Choose a Study Planner JSON backup'
                onChange={handleImport}
              />
            </div>
            <p className='planner-footnote'>
              Importing replaces the current planner on this browser. Export
              regularly if you want to move your plan to another device.
            </p>
          </section>
        </div>

        <aside
          className='study-planner-privacy'
          aria-label='Privacy information'
        >
          <strong>Private by design</strong>
          <p>
            Planner tasks, notes, and focus-session history are stored in this
            browser using local storage. They are not sent to the existing
            HEILOS.TECH or upstream freeCodeCamp APIs and do not change your
            official challenge completion record. Clearing browser data removes
            this planner unless you have an exported backup.
          </p>
        </aside>
      </div>
    </main>
  );
}

export default StudyPlanner;
