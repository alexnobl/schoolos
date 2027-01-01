# Milestone 1: Foundation

Status: plan, waits for approval. 13 slices, one pull request each, each below about 500 changed lines without generated files.

**Goal:** a platform admin registers a school, a principal signs in, and no door leads to another school.
**Exit test:** the isolation suite passes, and workflow 1 works up to "principal signs in to an empty school".

ECC skills for this milestone: tdd-workflow, fastapi-patterns, postgres-patterns, database-migrations, security-review, docker-patterns, e2e-testing, verification-loop.

## Slice 1: Repository, tools and CI

**Requirements:** R-1.01, R-1.02, R-1.20
**Labels:** chore, area:infra, p0
**Needs slice:** none
**Permission and tenancy:** Nothing private in this slice

**Accepted when**

- [ ] `make setup`, `make lint` and `make test` work on a clean computer and in CI
- [ ] Python and Node lockfiles use the pins of `docs/VERSIONS.md`, checked again on the day
- [ ] Actions are pinned to commit SHAs with read-only tokens. gitleaks, dependency audit and image build run
- [ ] 14 days waiting time is set in uv and Dependabot
- [ ] import-linter has the module drawing of `ARCHITECTURE.md`
- [ ] A small `/api/v1/health` route creates the first OpenAPI client, and CI fails when the client is old
- [ ] The points of SPEC section 2 ("A slice is done when") are true and `STATUS.md` is updated

## Slice 2: Settings, logs and errors

**Requirements:** R-1.03
**Labels:** feat, area:core, p0
**Needs slice:** 1
**Permission and tenancy:** No tenant data

**Accepted when**

- [ ] A missing setting stops the start with a clear message
- [ ] Every log line is JSON with request ID, and user and school ID when known
- [ ] Names, marks and tokens never appear in logs, tested with planted values
- [ ] Every error is a problem document with a stable code
- [ ] The points of SPEC section 2 ("A slice is done when") are true and `STATUS.md` is updated

## Slice 3: Database roles and the tenant wall

**Requirements:** R-1.04, R-1.05
**Labels:** feat, area:db, area:security, p0
**Needs slice:** 2
**Permission and tenancy:** The base of all later slices

**Accepted when**

- [ ] Migrations go up and down on PostgreSQL 18
- [ ] The roles exist with the rights of `SECURITY.md` (`schoolos_retention` comes in milestone 6)
- [ ] `schoolos_app` cannot read `user_credentials` and cannot change `is_platform_admin`
- [ ] The 13 lines of `scripts/prove-rls.sh` are pytest tests
- [ ] The catalogue test fails when someone adds a table without forced security or with a single-column key
- [ ] A helper for data migrations loops over schools and stops on an unexpected row count
- [ ] The points of SPEC section 2 ("A slice is done when") are true and `STATUS.md` is updated

## Slice 4: RequestContext, permissions and audit

**Requirements:** R-1.06, R-1.10, R-1.11
**Labels:** feat, area:security, p0
**Needs slice:** 3
**Permission and tenancy:** Defines `can()` and the matrix

**Accepted when**

- [ ] A `school_id` in body, address or header has no effect
- [ ] Every role is tested against every permission
- [ ] Another school gives 404, a missing permission gives 403
- [ ] The app role cannot change or delete rows of any append-only table
- [ ] School B cannot see or use an own role of school A
- [ ] A change and its audit row are saved together or not at all
- [ ] The points of SPEC section 2 ("A slice is done when") are true and `STATUS.md` is updated

## Slice 5: Sign-in for staff

**Requirements:** R-1.07, R-1.09
**Labels:** feat, area:identity, p0
**Needs slice:** 4
**Permission and tenancy:** Global tables with own policies

**Accepted when**

- [ ] Sign in, sign out, list of sessions, cancel at once
- [ ] TOTP is required for platform admins and principals, with recovery codes
- [ ] Wrong user and wrong password give the same answer in similar time
- [ ] CSRF and rate limits are tested
- [ ] Password reset by email with a link that works once. Development uses a local mail catcher
- [ ] The points of SPEC section 2 ("A slice is done when") are true and `STATUS.md` is updated

## Slice 6: Outbox, worker and idempotency

**Requirements:** R-1.12, R-1.13
**Labels:** feat, area:core, p0
**Needs slice:** 4
**Permission and tenancy:** Role `schoolos_dispatcher`

**Accepted when**

- [ ] An event is saved only when the change is saved
- [ ] If the dispatcher stops between two steps, the job still has one effect
- [ ] The worker sets the school and checks the permission again
- [ ] The same Idempotency-Key gives the same answer. The same key with another body gives 422
- [ ] Alert when the oldest event waits more than 60 seconds
- [ ] The points of SPEC section 2 ("A slice is done when") are true and `STATUS.md` is updated

## Slice 7: App shell

**Requirements:** R-1.18
**Labels:** feat, area:web, p1
**Needs slice:** 5
**Permission and tenancy:** Navigation follows the permissions of the server

**Accepted when**

- [ ] Five role homes with the Pearl look, light and dark, 360 px to desktop
- [ ] Loading, empty and error views
- [ ] All texts are in language files
- [ ] School, role and year are always visible
- [ ] Keyboard use and automatic accessibility check pass
- [ ] Pages that do not exist yet are hidden
- [ ] The points of SPEC section 2 ("A slice is done when") are true and `STATUS.md` is updated

## Slice 8: Register and approve schools

**Requirements:** R-1.15
**Labels:** feat, area:schools, p0
**Needs slice:** 6, 7
**Permission and tenancy:** Platform only

**Accepted when**

- [ ] Platform admin registers, approves, suspends and reactivates a school
- [ ] `register_school` creates school, default branch, invitation, email event and audit rows together or not at all
- [ ] A suspended school cannot sign in, its data stays
- [ ] The platform home shows totals and no student data
- [ ] The points of SPEC section 2 ("A slice is done when") are true and `STATUS.md` is updated

## Slice 9: First principal and context switch

**Requirements:** R-1.16, R-1.17
**Labels:** feat, area:identity, p0
**Needs slice:** 8
**Permission and tenancy:** Memberships and roles

**Accepted when**

- [ ] The invitation works once, expires after 7 days and can be sent again
- [ ] A school without a principal stays in setup
- [ ] The last active principal cannot be removed, also not by two requests at the same time
- [ ] A person with two schools switches by choice, and rights never mix
- [ ] Support access needs the principal, ends by itself and is in the audit log
- [ ] The points of SPEC section 2 ("A slice is done when") are true and `STATUS.md` is updated

## Slice 10: Student login

**Requirements:** R-1.08
**Labels:** feat, area:identity, p1
**Needs slice:** 9
**Permission and tenancy:** `student_logins`

**Accepted when**

- [ ] School code, username and password
- [ ] Slow down after wrong tries, no permanent lock
- [ ] Reset right exists, the screen for class teachers comes in milestone 2
- [ ] The answer never says which part was wrong
- [ ] The points of SPEC section 2 ("A slice is done when") are true and `STATUS.md` is updated

## Slice 11: Files

**Requirements:** R-1.14
**Labels:** feat, area:files, p1
**Needs slice:** 6
**Permission and tenancy:** Object keys start with the school

**Accepted when**

- [ ] Real type, size and scan are checked before use
- [ ] A link lives 5 minutes and is made after a permission check
- [ ] A link of another school gives 404
- [ ] A file that is not scanned cannot be opened
- [ ] The points of SPEC section 2 ("A slice is done when") are true and `STATUS.md` is updated

## Slice 12: Isolation suite

**Requirements:** R-1.19, R-1.23
**Labels:** test, area:security, p0
**Needs slice:** 9, 11
**Permission and tenancy:** Exit test of the milestone

**Accepted when**

- [ ] Two sample schools with invented data
- [ ] Each route from OpenAPI is called with IDs of the other school. A route without a test entry fails the build
- [ ] Files, jobs and exports are included
- [ ] Playwright runs workflow 1, first half
- [ ] The points of SPEC section 2 ("A slice is done when") are true and `STATUS.md` is updated

## Slice 13: Staging, backup and release

**Requirements:** R-1.21, R-1.22
**Labels:** chore, area:infra, p0
**Needs slice:** 12
**Permission and tenancy:** Backup role

**Accepted when**

- [ ] The whole system starts with one command (local Docker, D-017)
- [ ] A backup with `schoolos_backup` is restored into an empty database and the row counts are equal
- [ ] release-please creates the version and the notes
- [ ] RUNBOOK explains start, stop, restore and a data leak
- [ ] Demo script and lesson for phase 1 are written
- [ ] The points of SPEC section 2 ("A slice is done when") are true and `STATUS.md` is updated

## Order

1 → 2 → 3 → 4 → 5 and 6 → 7 → 8 → 9 → 10 and 11 → 12 → 13. Slice 3 is the most important. We do not hurry there.

## Not in this milestone

Students, classes, marks, AI. The screens say nothing about them.
