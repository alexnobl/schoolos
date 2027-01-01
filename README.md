# SchoolOS

**Marks should tell a student what to do next.** SchoolOS is a school platform in which the mark of each question becomes a topic result, then an estimate of what the student knows, and then the right practice.

**[Open the live prototype](https://alexnobl.github.io/schoolos/prototype/)** and follow the seven steps under *Learn → The loop*.

![School office](docs/images/office.webp)

![Teacher enters marks for each question](docs/images/marks.webp)

| Students type marks, the teacher checks one total | The student gets cards with a reason |
| --- | --- |
| ![Check typed marks](docs/images/typed-marks.webp) | ![Learning cards](docs/images/feed.webp) |

## Status

**Design phase.** The prototype runs in the browser with real calculations and invented data. It has five sides: platform, school office, teacher, student and parent. What one person does appears on the other sides. There is no server, no sign-in and no AI yet: assistant answers and scans are samples. The list of all requirements and their real state is in [docs/STATUS.md](docs/STATUS.md).

## What is interesting here

- **A calculation that can be explained.** Mastery uses Bayesian Knowledge Tracing with partial marks. No AI is in the calculation, and each number can be shown step by step.
- **Missing is not zero.** Empty, zero, blank, exempt and absent are five different things, everywhere.
- **A wall between schools inside the database.** We proved it on a real PostgreSQL with [scripts/prove-rls.sh](scripts/prove-rls.sh). The test also found three side effects that normal designs miss: backups fail, data repairs change nothing, and background jobs see nothing.
- **People decide.** Typed marks, imports and AI output are drafts until a person accepts them.

## Read more

| Topic | File |
| --- | --- |
| The idea in ten minutes | [docs/learn/big-picture.md](docs/learn/big-picture.md) |
| Architecture and database | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/ERD.md](docs/ERD.md) |
| Security and privacy of children | [docs/SECURITY.md](docs/SECURITY.md), [docs/PRIVACY.md](docs/PRIVACY.md) |
| Why we chose it | [docs/DECISIONS.md](docs/DECISIONS.md), [docs/adr/README.md](docs/adr/README.md) |
| The full plan | [docs/SPEC.md](docs/SPEC.md) |

Planned stack: Python, FastAPI, PostgreSQL 18, Celery, Next.js and TypeScript.

## Run and test

```
node scripts/serve.mjs            # http://localhost:4173, screen tests at /tests/screens.html
node --test tests/*.test.mjs      # calculations and permissions
node scripts/check-docs.mjs       # plan, tracking and links
bash scripts/prove-rls.sh         # needs PostgreSQL tools, uses a temporary database
```

Built with Claude Code. All names in the prototype are invented. Font Inter (OFL) and icons Lucide (ISC), see [prototype/licences](prototype/licences). No licence for reuse is given for the rest.
