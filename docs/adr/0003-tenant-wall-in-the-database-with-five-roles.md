# ADR-0003: Tenant wall in the database, with five roles

**Date:** 2026-12-31
**Status:** proposed, extends the spec. Final after the owner approves milestone 0.
**Deciders:** owner (spec), Claude (lead engineer)

## Context

The spec has two database roles. Our test on PostgreSQL 17.6 shows three side effects of forced row-level security: backups by the owner fail, data migrations change 0 rows without an error, and the job sender sees no events. Run `bash scripts/prove-rls.sh` to repeat it.

## Decision

We keep the pattern of the spec exactly. We add `schoolos_dispatcher` (reads and marks only `outbox_events`), `schoolos_backup` (read only, BYPASSRLS, usable only from the backup job) and `schoolos_auth` (owns the few functions that work before a school is known: login, invitation, registering a school). A sixth small role, `schoolos_retention`, deletes expired data from milestone 6.

## Alternatives

| Option | Good | Why not |
| --- | --- | --- |
| Give the app role BYPASSRLS | Everything works at once. | One bug would open every school. This removes the wall. |
| One database for each school | Very strong separation. | Hundreds of databases to migrate, back up and pay for. |
| Only filters in the code | Simple. | One forgotten filter leaks children's data. |

## Consequences

**Good:** A bug in the code still cannot cross schools. Each special power belongs to one small role.

**Cost and risk:** Data migrations must loop over schools with `SET LOCAL app.school_id` and fail when the row count is unexpected. The backup role is powerful. Its password lives only in the secret store and its use raises an alert.
