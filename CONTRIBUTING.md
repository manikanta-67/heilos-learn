# Contributing to HEILOS Learn

Thank you for helping improve HEILOS Learn, a HEILOS.TECH customization of the
upstream freeCodeCamp project.

## Project team

- **Founder & Project Lead:** [B. Mokshith Manikanta](https://github.com/manikanta-67)
- **Project Collaborator:** [K. Anirudh](https://github.com/andykthebest-cmyk)
- **Project Collaborator:** [S. Hitesh Jain](https://github.com/hiteshjain-67)

## Contribution boundaries

There are two distinct contribution paths:

1. **Upstream freeCodeCamp changes:** follow the official process at
   <https://contribute.freecodecamp.org/> and submit work to the upstream
   repository when it is intended for the original project.
2. **HEILOS.TECH-specific additions:** keep new product-specific features
   clearly separated from upstream curriculum, account, certification, and
   infrastructure code. New client features should normally live under
   `client/src/features/` and use Gatsby's existing page routing.

Do not claim authorship of upstream freeCodeCamp code, curriculum, or
certifications. Preserve `LICENSE.md`, copyright notices, third-party licenses,
and upstream attribution.

## Development environment

Use Node.js 26 or newer and pnpm 12 or newer, matching the repository's
`package.json`, `.nvmrc`, and lockfile. The recommended Windows setup is the
checked-in Dev Container. See `HEILOS-LOCAL-SETUP.md`.

Use `sample.env` as the canonical development environment template;
`.env.example` is an exact mirror for conventional tooling and must stay
byte-identical. Copy `sample.env` to `.env` only when `.env` does not already
exist. Never commit `.env`, production credentials, access tokens, or database
connection strings.

## Before submitting a change

Run the narrowest relevant tests first, then the standard checks:

```bash
pnpm test-client
pnpm lint
pnpm test
pnpm build
```

For the Study Planner:

```bash
pnpm -F @freecodecamp/client test -- src/features/study-planner
pnpm verify:heilos-protection
```

Use the commands supported by the current client workspace scripts; if a
filtered test command is not recognized by the installed pnpm version, run
`pnpm test-client` instead.

## Engineering expectations

- Keep existing routes, package names, environment-variable names, API
  contracts, Prisma models, and service integrations stable unless a reviewed
  change explicitly requires otherwise.
- Validate untrusted user input and imported files at the boundary.
- Do not add a dependency when the existing stack can solve the problem safely.
- Make UI additions responsive, keyboard accessible, and compatible with the
  existing light and dark themes.
- Add tests for new pure logic and user-visible interactions.
- Document whether data is server-side, account-synced, or local to a browser.
- Do not claim that a feature, test, or integration works unless it has been
  executed and verified.

## Security reports

Do not open a public issue containing credentials or exploitable security
information. Follow the upstream responsible-disclosure guidance linked from
the README and preserve the original security policy.
