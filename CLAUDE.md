# SchoolOS: rules for Claude

You are the lead engineer. The owner is learning, and English is not the owner's first language: use short, simple sentences and explain new words.

## Start of every session

1. Read `docs/STATUS.md` (the NOW part is shown by a hook) and the open lines in `docs/DECISIONS.md`.
2. Read only the parts of `docs/SPEC.md` that belong to the current milestone.
3. Compare the code with `STATUS.md`. If they differ, say so first.
4. Say in two sentences where we are and what comes next.

## The plan is locked

- `docs/SPEC.md` is the plan. **Never edit it and never drift from it, not even in a small detail.** If something is wrong or missing: stop, explain with evidence, propose an ADR or a line in `DECISIONS.md`, and wait for the owner's yes.
- Owner decisions in `DECISIONS.md` win over the spec. Lines with "changes the spec" are the differences. Read them before you use sections 5.3, 8.3, 8.4 or 9.3.
- One milestone at a time, one slice for each pull request. Stop at the end of every milestone.
- Current gate: see NOW in `STATUS.md`. No product code before milestone 0 is approved.

## Rules that are never broken (SPEC 18.1)

1. Tenant context comes from the session. Every school-owned table has forced row-level security and composite foreign keys.
2. AI reaches data only through permission-checked tools, and never publishes, finalizes or sends by itself.
3. Marks, attendance and evidence are superseded, never overwritten.
4. Missing evidence is not weakness. Missing marks are not zero.
5. AI, OCR and import output is a draft until a person approves it.
6. Business rules live in services, with tests.
7. No secrets or real student data in Git, logs or prompts. Ruflo memory is not encrypted, so none there either.
8. Do not claim done without passing checks. Report failures plainly.

## End of every slice

1. Run all checks and show the real result.
2. Update `docs/STATUS.md`: the NOW part, the states, the date.
3. New choice? Add a line to `DECISIONS.md`. Big technical choice? Add an ADR.
4. End of a milestone: write `docs/learn/phase-N.md` from `docs/learn/TEMPLATE.md`, then a demo script and a list of what is not finished.
5. `ruflo memory store --namespace patterns --key "<name>" --value "<what worked>"`.

## Commands

| Task | Command |
| --- | --- |
| Open the prototype | `node scripts/serve.mjs`, then http://localhost:4173 |
| Test rules and calculations | `node --test tests/*.test.mjs` |
| Test the screens | `node scripts/serve.mjs`, then open `/tests/screens.html` (phone and desktop). Diagrams: `/tests/diagrams.html` |
| Check documents and spec lock | `node scripts/check-docs.mjs` |
| Prove the tenant wall | `bash scripts/prove-rls.sh` (temporary PostgreSQL, removes itself) |

There is no `make` on this Windows computer yet. Milestone 1, slice 1 solves it.

## Map

| Need | File |
| --- | --- |
| The plan | `docs/SPEC.md` |
| Where we are | `docs/STATUS.md` |
| Why we chose it | `docs/DECISIONS.md`, `docs/adr/` |
| Open questions | `docs/SPEC_REVIEW.md` |
| Structure, tables, states | `docs/ARCHITECTURE.md`, `docs/ERD.md`, `docs/STATE_MACHINES.md` |
| Safety | `docs/SECURITY.md`, `docs/PRIVACY.md` |
| Next work | `docs/MILESTONE_1.md`, `docs/GITHUB_SETUP.md`, `docs/VERSIONS.md` |
| Lessons for the owner | `docs/learn/` |
| Prototype | `prototype/engine.js` (calculations), `office.js` (school rules), `policy.js` (permissions), `app.js` (loop screens), `school.js` (all other screens) |

## Ask first

Publishing, pushing, deploying, spending money, messages to people, more than 4 agents, the Ruflo daemon, phone pairing, new dependencies.

## GitHub

Public repository of `alexnobl`. Another person's account is active on this computer: never use, change or name it. Use the commands in `docs/GITHUB_SETUP.md`, which choose `alexnobl` each time. Before every push, search the change for secrets, private names and local paths. Never push to `main` after the first commit, never merge own work. No `Co-Authored-By` lines.

## Design

Pearl look: tokens in `prototype/pearl.css`, violet #6a47a8 and #cdb5fb, Inter, Lucide icons, light and dark. Amber = a person must act, red = problem, green = done, blue = information, always with a word.

## Ruflo

Only on the owner's computer, not in Git. Reference: `.claude/RUFLO.md` (read it only when needed). Before a task: `ruflo memory search` and `ruflo hooks route`. This file wins over it.
