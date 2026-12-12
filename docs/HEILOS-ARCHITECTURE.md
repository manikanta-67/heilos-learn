# HEILOS Learn architecture overview

## Product boundary

This repository is HEILOS Learn, a HEILOS.TECH-branded distribution based on the upstream
freeCodeCamp application. The upstream learning platform remains the core
product: curriculum, interactive coding challenges, accounts, certifications,
search, and the existing service integrations are not replaced by HEILOS-only
features.

## Existing application architecture

| Layer            | Existing implementation                          | Responsibility                                                   |
| ---------------- | ------------------------------------------------ | ---------------------------------------------------------------- |
| Web client       | React 18, Gatsby 5, TypeScript                   | Pages, learning interface, challenge experience, responsive UI   |
| Client state     | Redux Toolkit, Redux Saga, selectors             | Existing account, application, and learning state                |
| API server       | Fastify 5, TypeScript                            | HTTP endpoints, authorization, validation, service orchestration |
| Data access      | Prisma Client                                    | Existing database access and models                              |
| Primary database | MongoDB (`MONGOHQ_URL`)                          | Existing users, learning records, and related application data   |
| Workspace        | pnpm workspaces and Turborepo                    | Shared packages, builds, tests, and development tasks            |
| Quality          | Vitest, TypeScript, Oxlint, Prettier, Playwright | Unit, integration, type, lint, and browser-level checks          |

The API's OpenAPI/Swagger UI is conditionally registered by the existing
`FCC_ENABLE_SWAGGER_UI` setting or the upstream `swagger-ui` feature flag. When
enabled, the API logs its documentation URL as `${API_LOCATION}/documentation`.
The exact API location is determined by the existing environment configuration.

## HEILOS addition: Learning Sprint Studio

The `/study-planner` page is a client-side productivity tool for learners.
It is organized under `client/src/features/study-planner/` rather than being
mixed into the existing challenge editor, curriculum, or account modules.

Its data flow is intentionally local-first:

1. The page loads a versioned JSON record from the browser's `localStorage`.
2. `model.ts` validates, serializes, and summarizes planner data without side
   effects or network access.
3. React state manages tasks, the focus timer, the weekly goal, and notes.
4. Changes are persisted to the namespaced local-storage key
   `heilos-tech:study-planner:v1`.
5. A learner can explicitly export or import a validated JSON backup.

The planner does not call the API, add a database collection, modify Prisma
models, alter account records, or affect official challenge completion and
certification progress. It does not claim cloud synchronization.

## Protected integration boundary

The upstream API server, MongoDB schemas, authentication, payment providers,
email, search, feature-flag, monitoring, curriculum, and test infrastructure
remain the source repository's implementations. The planner is intentionally
isolated from those services. A protected-source hash manifest and verifier are
provided under `heilos/` to detect changes to selected backend, database,
integration, curriculum, and infrastructure paths.

## Repository conventions

- Keep existing workspace package names and import paths stable.
- Do not place credentials in frontend code, documentation, logs, or commits.
- Use `sample.env` as the canonical upstream development template. The root
  `.env.example` is an exact mirror for tooling that expects that filename;
  keep the two files byte-identical. The Dev Container continues to use
  `sample.env`.
- Keep `.env` and local runtime data out of version control (the root `.gitignore`
  already excludes `.env`, `.env.test`, and dependency/build artifacts).
- Put HEILOS-specific client features in `client/src/features/` and expose pages
  through Gatsby's existing file-based `client/src/pages/` routing.
- See [deployment guidance](HEILOS-DEPLOYMENT.md) before configuring a
  HEILOS Learn environment; this repository does not include production
  credentials or a deployment target.
