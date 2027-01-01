# ADR-0010: Topics are the spine, evidence is a ledger

**Date:** 2026-12-31
**Status:** accepted by the spec, confirmed. Final after the owner approves milestone 0.
**Deciders:** owner (spec), Claude (lead engineer)

## Context

Textbooks change. Marks get corrected. The history of a student must survive both.

## Decision

Questions, evidence and mastery point to topics, never to chapters. Evidence is only added or superseded. Topic results and mastery are calculated from it and can be rebuilt.

## Alternatives

| Option | Good | Why not |
| --- | --- | --- |
| Link questions to chapters | Easier import. | A new edition destroys the history. |
| Store only the newest mastery number | Small table. | Nobody can explain or correct it. |

## Consequences

**Good:** Every number can be explained to a parent.

**Cost and risk:** More rows. An index on school, student and topic keeps it fast.
