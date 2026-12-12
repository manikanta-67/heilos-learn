# HEILOS Learn

HEILOS Learn is a developer learning platform from HEILOS.TECH. It combines an
interactive, project-based coding curriculum with practical local-first study
tools that help learners plan and maintain consistent practice.

## Features

- Interactive HTML, CSS, JavaScript, Python, database, front-end, back-end,
  and machine-learning coursework.
- Responsive curriculum navigation, coding editors, quizzes, projects, exams,
  and certification workflows.
- Authentication, user profiles, learning progress, and existing application
  integrations.
- **Learning Sprint Studio** at `/study-planner`:
  - 15-, 25-, 50-, and 90-minute focus timers.
  - Study task creation, topics, target dates, filtering, completion, and
    removal.
  - Configurable weekly study goals.
  - Seven-day activity summaries, streaks, and active-day totals.
  - Recent completed-session history.
  - Browser-local personal notes.
  - Validated JSON backup export and restore.
- Responsive, accessible interfaces and automatic browser-light/dark theme
  support.

The Learning Sprint Studio stores its data in browser `localStorage`. It does
not sync study plans to an account or change challenge progress,
certifications, or existing learning records.

## Technology

- React 18 and Gatsby 5
- TypeScript
- Fastify 5 and Prisma
- MongoDB
- Redux Toolkit and Redux Saga
- pnpm workspaces and Turborepo
- Vitest and Playwright

HEILOS Learn preserves the existing application architecture and integration
boundaries. It does not replace the backend or introduce a second database.

## Installation

### Requirements

- Node.js 26 or newer
- pnpm 12.26 or newer
- Docker Desktop or Docker Engine with Compose
- Git

The Dev Container is the recommended setup. Docker Compose provides the
development application services and local database topology.

### Dev Container setup

1. Clone the repository:

   ```bash
   git clone https://github.com/manikanta-67/heilos-learn.git
   cd heilos-learn
   ```

2. Open the repository root in VS Code.
3. Install the **Dev Containers** extension.
4. Run **Dev Containers: Reopen in Container**.
5. Confirm the container versions:

   ```bash
   node --version
   pnpm --version
   ```

6. Start the application:

   ```bash
   pnpm run develop
   ```

The development client is available at `http://localhost:8000`. The API uses
port `3000`, and Mailpit is available at `http://localhost:8025` when enabled
by the Compose configuration.

### Host setup

For an equivalent host setup, provide a local MongoDB replica-set service and
Mailpit instance, then run:

```bash
test -f .env || cp sample.env .env
pnpm install --frozen-lockfile
pnpm seed
pnpm run develop
```

Do not seed or migrate a production database during local setup.

## Configuration

`sample.env` is the canonical environment template. `.env.example` must remain
an exact byte-for-byte copy of `sample.env`. Copy `sample.env` to `.env` only
when local setup requires it. Never commit `.env`, credentials, access tokens,
database connection strings, or other secrets.

The supplied templates contain placeholders for external services. Features
that depend on Auth0, Stripe, PayPal, Algolia, Sentry, GrowthBook, Patreon,
email, or other providers require valid development configuration. No live
credentials or production integrations are included in this repository.

## Usage

- Open `/learn` to browse the curriculum and coding challenges.
- Open `/study-planner` to manage tasks, run focus sessions, set a weekly goal,
  review progress, and write notes.
- Use **Export backup** in the Learning Sprint Studio to download a JSON copy.
- Use **Import backup** to validate and restore a previously exported planner.
- Complete a focus timer to add a session to the local history. Pausing or
  resetting does not add a session.

## Development and verification

```bash
pnpm verify:heilos-protection
pnpm test-client
pnpm lint
pnpm test
pnpm build
```

Additional documentation:

- [Architecture](docs/HEILOS-ARCHITECTURE.md)
- [Learning Sprint Studio](docs/HEILOS-STUDY-PLANNER.md)
- [Local setup](HEILOS-LOCAL-SETUP.md)
- [Security](docs/HEILOS-SECURITY.md)
- [Deployment](docs/HEILOS-DEPLOYMENT.md)
- [Contributing](CONTRIBUTING.md)
- [Verification status](HEILOS-VERIFICATION-STATUS.md)

## Our Team

- **Founder & Project Lead:** [B. Mokshith Manikanta](https://github.com/manikanta-67)
- **Project Collaborator:** [K. Anirudh](https://github.com/andykthebest-cmyk)
- **Project Collaborator:** [S. Hitesh Jain](https://github.com/hiteshjain-67)

## Known limitations

- The Learning Sprint Studio is local to the current browser profile and device;
  it is not account-synchronized.
- Clearing browser data removes the planner unless a JSON backup was exported.
- This repository is source code, not a provisioned production deployment.
- Live external integrations can only be verified with authorized development
  configuration and appropriate local services.
- Submodule content for optional curriculum and editor repositories may need
  initialization in a separate checkout.

## Open-source foundation and legal notices

HEILOS Learn is built by customizing an existing BSD-licensed open-source
learning platform. HEILOS.TECH does not claim authorship of third-party source,
curriculum content, certificates, or upstream organizations.

The `LICENSE.md` file and copyright notices from the original project remain
part of this repository. Redistribution and reuse must continue to comply with
the applicable BSD license and preserve required notices.
