# ADR-0006: Next.js frontend with TypeScript 5.9

**Date:** 2026-12-31
**Status:** proposed, one version pin challenged. Final after the owner approves milestone 0.
**Deciders:** owner (spec), Claude (lead engineer)

## Context

The spec asks for the newest compatible versions. TypeScript 7.0.2 is old enough, but `openapi-typescript` 7.13.0 requires 5.x and `typescript-eslint` requires below 6.1.

## Decision

We use Next.js 16, React 19, Tailwind 4 and TypeScript **5.9.3**. We move up when both tools support it.

## Alternatives

| Option | Good | Why not |
| --- | --- | --- |
| TypeScript 7 with ignored warnings | Faster compiler. | The generated API types are our protection against drift. We do not run them on an unsupported version. |
| Replace openapi-typescript | TypeScript 7 now. | Its last release was in February 2026, so we watch it. There is no need today. |

## Consequences

**Good:** Backend and frontend types cannot drift.

**Cost and risk:** The compiler is slower. Check both packages again at the start of every milestone.
