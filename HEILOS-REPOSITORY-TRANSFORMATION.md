# HEILOS Learn — repository integration notes

## Product additions

- Integrated the verified application source at the repository root and added
  the Learning Sprint Studio at `/study-planner`.
- Added focus sessions, study task management, weekly goals, study-time
  summaries, recent-session history, notes, and validated JSON backup/restore.
- Promoted HEILOS Learn in product-facing page metadata, browser metadata, and
  navigation branding while retaining freeCodeCamp attribution.
- Added a main-menu link to the planner.
- Added pure model tests and React interaction/persistence tests.
- Added architecture, feature, hackathon demonstration, and contribution
  documentation.
- Added a SHA-256 integrity verifier for protected upstream areas.

## Original foundation and HEILOS additions

| Area | Preserved foundation | HEILOS Learn addition |
| --- | --- | --- |
| Learning product | freeCodeCamp curriculum, coding challenges, authentication, and certification flows | Learning Sprint Studio to organize self-directed practice |
| Backend | Fastify API, MongoDB/Prisma data layer, existing endpoints and providers | No new backend, database, or external provider |
| Product identity | Upstream ownership, authorship, and licensing notices | HEILOS Learn brand, metadata, documentation, and contributor attribution |
| Local planning | Existing official account and challenge records | Browser-local goals, tasks, session summaries/history, notes, and JSON backups |
| Verification | Existing workspace test/build tools | Protected-source hash check and focused planner coverage |

## Integration boundary

The new Study Planner is local-first. It does not add API routes, change API
credentials, call a substitute/mock API, add a database, create Prisma
migrations, or alter official user learning records. The original backend,
MongoDB schemas, authentication and third-party integration implementation
remain untouched relative to the supplied upstream archive.

## Environment configuration

`sample.env` remains the canonical upstream sample and is unchanged. A root
`.env.example` is included as an exact byte-for-byte mirror for tools that expect
that conventional filename; keep it synchronized with `sample.env`. The Dev
Container continues to create `.env` from `sample.env`. A real `.env` was not
included in the delivery.

## Verification

See `HEILOS-VERIFICATION-STATUS.md` for the exact static and runtime checks. Run
`pnpm verify:heilos-protection` after changing the source to confirm that the
selected protected upstream files still match the supplied original archive.
