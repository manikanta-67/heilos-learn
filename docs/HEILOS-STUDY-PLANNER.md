# HEILOS Learn Learning Sprint Studio

Route: `/study-planner`

Learning Sprint Studio is a HEILOS Learn addition to the freeCodeCamp learning
experience. It helps a learner turn curriculum study intentions into practical
sessions without changing the upstream curriculum or official account record.

## Features

- **Focus timer:** 15-, 25-, 50-, and 90-minute sessions, with start, pause, and
  reset controls. A session is recorded only after the timer reaches zero.
- **Study tasks:** create, complete, filter, and remove tasks; optionally add a
  topic and target date.
- **Weekly goal:** choose a target from 30 to 2,400 minutes and compare it with
  recorded sessions from the trailing seven calendar days.
- **Progress summary:** see study time, active days, current streak, task counts,
  and a seven-day activity bar chart.
- **Session history:** review the eight most recent completed focus sessions,
  with older records retained in the planner and backup.
- **Learning notes:** keep up to 10,000 characters of personal notes.
- **Backup and restore:** export a JSON file or import a schema-validated JSON
  backup up to 4 MB.
- **Responsive and accessible UI:** semantic headings, form labels, keyboard
  focus states, accessible progress indicators, and reduced-motion support.

## Storage and privacy

Planner data is stored only in this browser using the local-storage key
`heilos-tech:study-planner:v1`. The page does not send task titles, session
history, weekly goals, or notes to the HEILOS Learn API or the upstream
freeCodeCamp API. It does not use a mock service or a new backend endpoint.

This has practical consequences:

- Data is local to the current browser profile and device.
- Clearing browser storage can delete planner data.
- A learner should export backups before clearing browser data or changing
  devices.
- Importing a backup replaces the planner currently stored in that browser.
- This planner does not alter the learner's signed-in account, saved challenge
  code, completed challenges, certifications, or official contribution history.

## Data format

The exported JSON includes `schemaVersion`, `weeklyGoalMinutes`, `tasks`,
`sessions`, and `notes`. Import validation rejects unsupported schema versions,
invalid dates, malformed records, duplicate record identifiers, excessive
record counts, and out-of-range values. The schema version allows future
changes to be handled explicitly rather than silently misreading old backups.
Session records store the study date and elapsed timer duration, not exact
start or finish times.

## Testing

The feature has pure model tests for serialization, import validation, date
summaries, streak calculation, and duration formatting, plus React tests for
rendering, task lifecycle, local persistence, and stored-data restoration.
Run the client test suite from the repository root:

```bash
pnpm test-client
```

For the project's complete checks, use the commands in the root README and
`HEILOS-LOCAL-SETUP.md`.

JSON backup imports are capped at 4 MB to reject unexpectedly large files.
