# HEILOS Learn security notes

HEILOS Learn is a customization of the freeCodeCamp open-source project. The
existing authentication, API, MongoDB, payment, search, email, and monitoring
integrations remain part of the upstream architecture; this project does not
replace them or provide a production deployment configuration.

## Credentials and environment

- Use `sample.env` as the canonical development template. `.env.example` must
  remain byte-identical to it.
- Put local credentials only in `.env`, which is ignored by Git. Never commit
  production secrets, tokens, private keys, or database connection strings.
- Template values are placeholders. No live third-party credentials or
  production integrations are included or verified here.
- Do not point local setup or seed commands at production databases.

## Learning Sprint Studio privacy

Study tasks, notes, weekly goals, and completed focus sessions are stored in
the current browser's localStorage. They are not sent to the API or synced
between devices. Anyone with access to that browser profile may be able to
view the data; clear browser storage only after exporting a backup if the data
is needed.

Imported JSON backups are treated as untrusted input and validated for schema,
record limits, identifiers, and field values before replacing current planner
data. Importing requires explicit confirmation because it replaces local data.

## Development services

The existing Dev Container configuration can expose development services,
including an API with the upstream development sign-in behavior. Review
Codespaces port visibility, do not use sensitive data or production
credentials, and stop development environments when finished. See
[the local setup guide](../HEILOS-LOCAL-SETUP.md) for environment-specific
details.

## Protected upstream source

The integrity check in `heilos/verify-protected-files.mjs` verifies selected
upstream source paths and the environment-template mirror without modifying
files or connecting to a database. Run `pnpm verify:heilos-protection` after
changes. Report security issues through the responsible-disclosure process
linked from the [README](../README.md); do not publish credentials or
exploitable details in public issues.
