# HEILOS Learn deployment guidance

This repository contains application source, not a configured production
deployment. No HEILOS Learn domain, hosting provider, production database,
deployment secrets, or live third-party credentials are included or verified.
Do not treat the development Compose or Dev Container configuration as a
production deployment.

## Deployment prerequisites

1. Select and review a hosting environment for the existing Gatsby client and
   Fastify API. Keep the existing API architecture and MongoDB/Prisma
   configuration; do not substitute a database or mock provider.
2. Provision an isolated staging environment first, using a supported MongoDB
   replica set and the upstream API's expected runtime topology.
3. Configure the existing environment-variable names in the hosting
   provider's secret manager. Use `sample.env` only to identify configuration
   keys; its placeholder values are not deployable credentials. Never commit
   `.env` or paste secrets into build logs.
4. Configure service-specific development or production credentials and
   callback URLs only for integrations the deployment will enable. Preserve
   the existing authentication, email, payment, search, monitoring, and
   feature-flag implementations.
5. Confirm HTTPS, domain and callback allowlists, access controls, database
   backups, monitoring, retention, incident response, and rollback procedures
   with the deployment owner.

## Build and release checklist

In a clean CI environment with Node.js 26+, pnpm 12+, network access to the
project's required static data, and the repository's required source
submodules:

1. Install with `pnpm install --frozen-lockfile`.
2. Provide validated, non-production staging configuration and complete the
   repository's setup tasks.
3. Run `pnpm verify:heilos-protection`, `pnpm lint`, `pnpm test`, and
   `pnpm build`; include browser and API/database checks for the staging
   environment.
4. Deploy the build to staging, verify existing sign-in, curriculum,
   challenge, database, and enabled integrations, then review logs and
   monitoring before promoting the same artifact.
5. Back up the staging/production database before any approved migration.
   Never run development seed commands against production.
6. Document release ownership, rollback steps, and the specific integrations
   that were tested. Do not describe a workflow as deployed until it has
   actually completed and been verified.

The Learning Sprint Studio stores data in each learner's browser and does not
require an API, database table, or additional deployment secret. Its data is
not synced across devices.
