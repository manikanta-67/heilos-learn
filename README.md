# HEILOS Learn

> A developer learning platform from HEILOS.TECH, built on the freeCodeCamp
> open-source project.

[![first-timers-only Friendly](https://img.shields.io/badge/first--timers--only-friendly-blue.svg)](https://www.firsttimersonly.com/)
[![Discord](https://img.shields.io/discord/692816967895220344?logo=discord&label=Discord&color=5865F2)](https://discord.gg/PRyKn3Vbay)
[![LFX Active Contributors](https://insights.linuxfoundation.org/api/badge/active-contributors?project=freecodecamp&repos=https://github.com/freeCodeCamp/freeCodeCamp)](https://insights.linuxfoundation.org/project/freecodecamp/repository/freecodecamp-freecodecamp)

HEILOS Learn brings a focused, local-first study planning tool alongside the
existing interactive coding curriculum. This repository is a HEILOS.TECH
customization of [freeCodeCamp/freeCodeCamp](https://github.com/freeCodeCamp/freeCodeCamp):
the original application, curriculum, account system, certifications, and
services remain the foundation. HEILOS.TECH does not claim authorship of the
upstream code, curriculum, certifications, or nonprofit organization.

**Official contact:** [heilos.service.tech@gmail.com](mailto:heilos.service.tech@gmail.com)

For instructions to run the existing application locally, see [HEILOS-LOCAL-SETUP.md](HEILOS-LOCAL-SETUP.md).
See [HEILOS-VERIFICATION-STATUS.md](HEILOS-VERIFICATION-STATUS.md) for static checks and runtime verification limitations.

## Table of Contents

- [About HEILOS.TECH](#about-heilostech)
- [What HEILOS Learn does](#what-heilos-learn-does)
- [HEILOS.TECH team](#heilostech-team)
- [About the upstream freeCodeCamp project](#about-the-upstream-freecodecamp-project)
- [Certifications](#certifications)
- [The Learning Platform](#the-learning-platform)
- [HEILOS.TECH Learning Tools](#heilostech-learning-tools)
- [Architecture and Development](#architecture-and-development)
- [Known limitations](#known-limitations)
- [Reporting Bugs and Issues](#reporting-bugs-and-issues)
- [Reporting Security Issues and Responsible Disclosure](#reporting-security-issues-and-responsible-disclosure)
- [Contributing](#contributing)
- [License](#license)

## About HEILOS.TECH

HEILOS.TECH is the brand used for this customized distribution of the upstream freeCodeCamp project. References below to freeCodeCamp, its learning resources, community, certifications, nonprofit status, and services describe the original upstream project unless explicitly stated otherwise.

## What HEILOS Learn does

Self-paced developer education can be difficult to organize into consistent,
manageable study sessions. HEILOS Learn keeps the existing freeCodeCamp
curriculum and adds the **Learning Sprint Studio** as a practical companion
for planning what to study, focusing on a task, and reviewing personal study
habits.

The application includes the upstream interactive coding challenges,
full-stack curriculum, authentication, certification workflows, and backend
services. The HEILOS-specific Studio adds a focus timer, study tasks and topics,
weekly goals, seven-day progress summaries, a recent-session history, personal
notes, and validated JSON backup and restore. Studio data stays in the current
browser; it is separate from signed-in account progress and official challenge
or certification records.

### Technology

The repository retains the upstream architecture: React, Gatsby, and
TypeScript for the client; Fastify and Prisma for the API; MongoDB for the
existing data layer; and pnpm workspaces with Turborepo. Vitest and Playwright
support automated testing. HEILOS Learn does not replace these services with a
new backend or mock integrations.

### Quick start

Use the [local setup guide](HEILOS-LOCAL-SETUP.md) for the supported
Dev Container workflow and service requirements. The project requires Node.js
26+ and pnpm 12+; a local development environment also needs the configured
MongoDB replica-set service and Mailpit. The guide documents the development
login and external-service credential limitations. Do not use production
credentials for local development.

For focused Studio instructions, see
[Learning Sprint Studio](docs/HEILOS-STUDY-PLANNER.md). For a reproducible
presentation, see the [hackathon demonstration guide](docs/HEILOS-HACKATHON-DEMO.md).

## HEILOS.TECH team

- **Founder:** [B. Mokshith Manikanta](https://github.com/manikanta-67)
- **Collaborator:** [S. Hitesh Jain](https://github.com/hiteshjain-67)

These roles identify the team responsible for this HEILOS.TECH customization; they do not imply authorship of the original upstream code.

## About the upstream freeCodeCamp project

[freeCodeCamp.org](https://www.freecodecamp.org) is the upstream project's public learning community. It is run by a [donor-supported 501(c)(3) charity](https://www.freecodecamp.org/donate) to help millions of busy adults transition into tech. The project reports that its community has helped more than 100,000 people get their first developer job.

The upstream full-stack web development and machine learning curriculum is free and self-paced, with thousands of interactive coding challenges.

### Certifications

freeCodeCamp.org offers several free developer certifications that make up the [Full-Stack Developer Curriculum](https://www.freecodecamp.org/learn/full-stack-developer-v9/):

- [Responsive Web Design](https://www.freecodecamp.org/learn/responsive-web-design-v9/)
- [JavaScript](https://www.freecodecamp.org/learn/javascript-v9/)
- [Front-End Development Libraries](https://www.freecodecamp.org/learn/front-end-development-libraries-v9/)
- [Python](https://www.freecodecamp.org/learn/python-v9/)
- [Relational Databases](https://www.freecodecamp.org/learn/relational-databases-v9/)
- [Back-End Development and APIs](https://www.freecodecamp.org/learn/back-end-development-and-apis-v9/)

Each of these certifications involves completing interactive lessons, workshops, labs, reviews, and quizzes. Throughout the certification, you'll need to complete 5 required projects to qualify for the exam. Once you pass the exam, then you can claim the certification.

freeCodeCamp.org also offers free language certifications designed around internationally recognized proficiency levels:

- [A2 English for Developers (Beta)](https://www.freecodecamp.org/learn/a2-english-for-developers/)
- [B1 English for Developers (Beta)](https://www.freecodecamp.org/learn/b1-english-for-developers/)
- [A1 Professional Spanish (Beta)](https://www.freecodecamp.org/learn/a1-professional-spanish/)
- [A1 Professional Chinese (Beta)](https://www.freecodecamp.org/learn/a1-professional-chinese/)

Each of these certifications is organized into modules, with sections for warm-ups, lessons, practice exercises, review pages, and quizzes to ensure you fully grasp the material before progressing to the next module. You'll need to complete all of the quizzes in order to qualify for the exam at the end of the certification.

Once you've earned a certification, you will always have it. You will always be able to link to it from your LinkedIn or resume. And when your prospective employers or freelance clients click that link, they'll see a verified certification specific to you.

The one exception to this is if we discover violations of our [Academic Honesty Policy](https://www.freecodecamp.org/news/academic-honesty-policy/). When we catch people unambiguously plagiarizing (submitting other people's code or projects as their own without citation), we do what all rigorous institutions of learning should do - we revoke their certifications and ban those people.

In addition, to help prepare for job interviews, freeCodeCamp.org includes The Odin Project (freeCodeCamp Remix), Coding Interview Prep, Project Euler, and Rosetta Code.

A free, professional Foundational C# with Microsoft Certification is also available.

### The Learning Platform

The upstream project runs at [freeCodeCamp.org](https://www.freecodecamp.org). A HEILOS.TECH deployment is a separate customized instance and must be configured for its own hosting environment.

### HEILOS.TECH Learning Tools

This distribution adds the **Learning Sprint Studio** at [`/study-planner`](docs/HEILOS-STUDY-PLANNER.md). It provides a browser-local focus timer, study task list, weekly learning goal, seven-day study summary, personal notes, and validated JSON backup/restore. Planner data remains in the current browser and does not change official freeCodeCamp challenge progress, account data, or certifications.

See the [hackathon demonstration guide](docs/HEILOS-HACKATHON-DEMO.md) for a reproducible walkthrough.

### Architecture and Development

- [Architecture overview](docs/HEILOS-ARCHITECTURE.md)
- [Security notes](docs/HEILOS-SECURITY.md)
- [Deployment guidance](docs/HEILOS-DEPLOYMENT.md)
- [Contributor guide](CONTRIBUTING.md)
- [Local setup instructions](HEILOS-LOCAL-SETUP.md)
- [Verification status](HEILOS-VERIFICATION-STATUS.md)
- [Protected-source integrity check](heilos/verify-protected-files.mjs)

## Known limitations

- Study tasks, notes, goals, and session history are stored in browser
  localStorage, not synced to an account or another device. Export a backup
  before clearing browser data or switching browsers.
- This repository is source code, not a deployed service. A HEILOS Learn
  deployment requires its own approved hosting, domain, and development or
  production service configuration.
- External integrations that require credentials cannot be verified with the
  placeholder values in the environment templates.
- The project inherits the upstream licensing, operational requirements, and
  development service topology; see the linked setup and architecture guides.

The upstream freeCodeCamp community also has:

- A [forum](https://forum.freecodecamp.org) where you can usually get programming help or project feedback within hours.
- A [YouTube channel](https://youtube.com/freecodecamp) with free courses on Python, SQL, Android, and a wide variety of other technologies.
- A [technical publication](https://www.freecodecamp.org/news) with thousands of programming tutorials and articles about mathematics and computer science.
- A [Discord server](https://discord.gg/Z7Fm39aNtZ) where you can hang out and talk with developers and people who are learning to code.

> #### [Join the community here](https://www.freecodecamp.org/signin).

### Reporting Bugs and Issues

If you think you've found a bug, first read the [how to report a bug](https://forum.freecodecamp.org/t/how-to-report-a-bug/19543) article and follow its instructions.

If you're confident it's a new bug and have confirmed that someone else is facing the same issue, go ahead and create a new GitHub issue. Be sure to include as much information as possible so we can reproduce the bug.

### Reporting Security Issues and Responsible Disclosure

We appreciate responsible disclosure of vulnerabilities that might impact the integrity of our platforms and users.

> #### [Read our security policy and follow these steps to report a vulnerability](https://contribute.freecodecamp.org/security/).

### Contributing

The upstream freeCodeCamp.org community is possible thanks to thousands of kind volunteers. Contributions to the original project should follow the upstream contribution process linked below.

> #### [Please follow these steps to contribute](https://contribute.freecodecamp.org).

Recent Contributions:

![Live summary of recent repository activity: contributions in the last 30 days, issue open/close ratio, pull requests opened, and pushes, each compared to the previous month. Below are bar charts of issues, pull requests, and pushes over time, and a list of top contributors.](https://repobeats.axiom.co/api/embed/89be0a1a1c8f641c54f9234a7423e7755352c746.svg 'Repobeats analytics image')

### License

Copyright © 2014 freeCodeCamp.org

The content of this repository is bound by the following licenses:

- The computer software is licensed under the [BSD-3-Clause](LICENSE.md) license.
- The learning resources in the [`/curriculum`](/curriculum) directory including their subdirectories therein are copyright © 2014 freeCodeCamp.org

---

### Sponsors

These organizations have supported our non-profit through grants:

<div align="center">
  <a href="https://www.vultr.com">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/assets/vultr_logo__on-dark.png">
      <img alt="Vultr" src=".github/assets/vultr_logo__on-white.png" width="480">
    </picture>
  </a>
</div>
