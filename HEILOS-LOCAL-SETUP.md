# HEILOS Learn local development setup

This repository is HEILOS Learn, a HEILOS.TECH customization of the upstream
freeCodeCamp application. It keeps the upstream development stack and its
service requirements. This guide explains how to start the existing app; it
does not replace or simplify its backend, database, or integrations.

## Recommended setup: Dev Containers

The repository includes a Dev Container configuration that provides the
expected development environment and coordinates MongoDB and Mailpit. It is
the recommended setup on Windows, Linux, and macOS; on Windows it also avoids
running the repository's Unix-oriented scripts directly in PowerShell or
Command Prompt.

Prerequisites:

- Docker Desktop with the WSL 2 backend enabled.
- Visual Studio Code.
- The **Dev Containers** extension for Visual Studio Code.

Steps:

1. Clone the repository or extract its source archive into a local folder.
2. Open the repository root (the folder containing `pnpm-workspace.yaml`) in
   Visual Studio Code. Do not open a nested `freeCodeCamp-main` directory.
3. Install the Microsoft **Dev Containers** extension if it is not installed.
4. Open the Command Palette and select **Dev Containers: Reopen in Container**.
5. Allow the first-time container setup to finish. The checked-in `on-create`
   script copies `sample.env` to `.env` only when `.env` does not already exist.
   The Dev Container then runs `pnpm install --prefer-offline`; Compose starts
   the configured MongoDB and Mailpit services; and the post-create script waits
   for MongoDB before seeding the local development database. An existing `.env`
   is not overwritten by the on-create script.
6. In the Dev Container terminal, verify the tool versions:

   ```bash
   node --version
   pnpm --version
   ```

   The repository requires Node.js **26 or newer** and pnpm **12 or newer**
   (the lockfile pins pnpm 12.26.0).

7. Start the application:

   ```bash
   pnpm run develop
   ```

8. Open the forwarded client URL at `http://localhost:8000`. The API listens
   on port `3000`, and Mailpit's web interface is available on port `8025`.

The repository's sample environment enables development login mode. The sample
file contains placeholders for some external service credentials; features
that depend on real Auth0, Stripe, PayPal, Algolia, Sentry, GrowthBook, Patreon,
or Socrates accounts may need valid development credentials. No production
credentials are supplied with this repository. Never commit your `.env` file.

**Codespaces security warning:** the existing `.devcontainer/post-start.sh`
tries to make port 3000 public so the client can reach the API. The development
sign-in route does not require a password, and anyone with the forwarded URL
may be able to reach that API. Do not use production credentials or sensitive
data in a Codespace, review port visibility, and stop the Codespace when you
finish. This is existing upstream development behavior, not a production setup.

## Linux or macOS

Use the same Dev Container workflow described above. The checked-in Compose
files coordinate the application container with MongoDB and Mailpit and forward
the development ports. The base `docker/docker-compose.yml` is not a host-native
port-publishing configuration; starting that file alone does not publish the
database or Mailpit ports to the host. For a host-native setup, provide a local
MongoDB replica-set service and Mailpit instance on the host addresses and ports
expected by your own `.env`, then follow the dependency-installation and
application-start commands below. Do not change the upstream database URL or
service configuration to point at an unrelated database. For a host-native
setup, once those services are available and `.env` is correctly configured,
run from the repository root:

```bash
test -f .env || cp sample.env .env
pnpm install --frozen-lockfile
pnpm seed
pnpm run develop
```

## Running checks

After dependencies and the development environment are installed, run the
repository's own checks from the root directory:

```bash
pnpm lint
pnpm test
pnpm build
```

For focused checks, the root scripts also include `pnpm test-client`,
`pnpm test-api`, and `pnpm test-curriculum-content`. These commands run the
upstream project checks; this branding customization does not replace them.

## Troubleshooting

- If a command reports an unsupported Node or pnpm version, check `.nvmrc`
  and `package.json` and use Node.js 26+ with pnpm 12+. Do not lower the
  repository's engine requirements to bypass the check.
- If the API cannot connect to MongoDB, check the container/service status.
  In the Dev Container, the database is managed by the Compose configuration.
  For manual setup, run `docker compose -f docker/docker-compose.yml ps`.
- If a third-party integration fails because a credential is a placeholder,
  configure that service's development credential in your own `.env` file.
  Do not replace existing production credentials or commit secrets.
- If startup fails, keep the full terminal error output when reporting the
  problem; do not delete database volumes or environment files as a first step.
