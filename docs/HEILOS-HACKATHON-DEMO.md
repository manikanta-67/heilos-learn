# HEILOS.TECH hackathon evaluation guide

This guide is a reproducible walkthrough of the work present in this source
repository. It does not claim external users, awards, performance results, or
production deployment status.

## Suggested 4-minute walkthrough

1. **Show the upstream foundation.** Open `/learn` and demonstrate that the
   existing curriculum and challenge experience remain part of the product.
2. **Open Learning Sprint Studio.** Navigate to `/study-planner` from the site
   menu. Explain that the planner supplements the curriculum instead of
   replacing challenge completion or certifications.
3. **Create a learning task.** Add a concrete task such as practising JavaScript
   array methods, add a topic, and optionally set a target date.
4. **Set a measurable weekly target.** Adjust the target and show the trailing
   seven-day progress view. Explain that time is counted only from completed
   focus sessions.
5. **Demonstrate the focus timer.** Select a preset, start it, pause it, and
   reset it. For a full session demonstration, use the 15-minute preset and
   allow it to finish; only then is a session added to the history.
6. **Capture a learning note.** Add a question or next step and show that the
   note is retained after a page refresh.
7. **Demonstrate portability.** Export a JSON backup. In a disposable browser
   profile, import the backup and show that its schema is validated before it
   replaces local planner data.
8. **Explain the security boundary.** Show the architecture and protected-file
   verification documents. The planner uses browser storage and does not
   introduce API credentials, new database tables, or external integrations.

## What judges can verify in the source

- The planner UI and page route are under `client/src/features/study-planner/`
  and `client/src/pages/study-planner.tsx`.
- Pure parsing, schema validation, serialization, and weekly calculations are
  in `model.ts` and covered by `model.test.ts`.
- Browser interactions are covered by `study-planner.test.tsx`.
- The planner uses a namespaced browser-storage key and does not call the API.
- `heilos/verify-protected-files.mjs` compares protected source paths with
  SHA-256 values captured from the provided original repository archive.

## Honest evaluation notes

The full upstream build, complete test suites, live API/database connectivity,
third-party authentication, payment workflows, and deployed mobile browser
behavior must be verified in the supported development environment with the
required runtime and credentials. Static repository checks are not a substitute
for those runtime tests. See `HEILOS-VERIFICATION-STATUS.md` for the actual
verification status of this delivery.
