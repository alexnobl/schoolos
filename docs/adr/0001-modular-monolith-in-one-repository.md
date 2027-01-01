# ADR-0001: Modular monolith in one repository

**Date:** 2026-12-31
**Status:** accepted by the spec, confirmed. Final after the owner approves milestone 0.
**Deciders:** owner (spec), Claude (lead engineer)

## Context

The product has many connected parts and a very small team. Marks, topics and mastery must change together in one transaction.

## Decision

We build one FastAPI application with clear modules, one codebase and three worker images (`default`, `ai`, `vision`). import-linter blocks forbidden imports between modules.

## Alternatives

| Option | Good | Why not |
| --- | --- | --- |
| Microservices | Each part can scale alone. | Network failures, many deployments, no shared transaction. Too much work for this team size. |
| One application without borders | Fastest start. | Nobody can take a module out later, and rules spread everywhere. |

## Consequences

**Good:** One transaction from marks to audit log. One place to test and deploy.

**Cost and risk:** The heavy vision libraries need their own image. Discipline is needed: a module never reads the tables of another module.
