# ADR-0004: Jobs with Celery, Redis and an outbox

**Date:** 2026-12-31
**Status:** accepted by the spec, confirmed. Final after the owner approves milestone 0.
**Deciders:** owner (spec), Claude (lead engineer)

## Context

If we save marks and then send a message, a crash between the two loses the message. If we send first, we may announce marks that were never saved.

## Decision

The service writes an event into `outbox_events` in the same transaction. A dispatcher sends it to Celery. Each job can run twice without a second effect.

## Alternatives

| Option | Good | Why not |
| --- | --- | --- |
| Send to Celery directly | Less code. | Jobs are lost or sent for cancelled transactions. |
| Only PostgreSQL as a queue | One system less. | A good option. Celery has retries, schedules and separate queues ready. Look at it again if Redis becomes a burden. |

## Consequences

**Good:** No lost and no false messages.

**Cost and risk:** Every job needs a deduplication key. One more process to watch: alert when the oldest event waits more than 60 seconds.
