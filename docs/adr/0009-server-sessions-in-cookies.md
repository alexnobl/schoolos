# ADR-0009: Server sessions in cookies

**Date:** 2026-12-31
**Status:** accepted by the spec, confirmed. Final after the owner approves milestone 0.
**Deciders:** owner (spec), Claude (lead engineer)

## Context

A teacher who leaves the school must lose access at once.

## Decision

A random token lives in an HttpOnly cookie. Only its hash is stored in the database. Passwords use Argon2id.

## Alternatives

| Option | Good | Why not |
| --- | --- | --- |
| JWT | No database read. | Cannot be cancelled at once. |
| A login service | Less code. | Young children have no email, and their data would go to one more company. |

## Consequences

**Good:** Access ends in the same second.

**Cost and risk:** One small database read for each request. We do not cache it, because a removed guardian must lose access at once.
