# ADR-0007: Own small AI gateway and tool loop

**Date:** 2026-12-31
**Status:** accepted by the spec, confirmed. Final after the owner approves milestone 0.
**Deciders:** owner (spec), Claude (lead engineer)

## Context

AI must use the same permissions as the user, and student data must stay under our tenant wall.

## Decision

We write a small gateway over the official SDKs of two providers, and a tool loop with limits for steps, tokens, time and cost. Workflow state is stored in our own tables. Work starts in milestone 8.

## Alternatives

| Option | Good | Why not |
| --- | --- | --- |
| LiteLLM | Many providers at once. | Malicious releases in March and October 2026. |
| An agent framework | Quick demo. | Saves conversations in its own storage, outside our rules. |

## Consequences

**Good:** Full control of cost, logs and permissions.

**Cost and risk:** We maintain about two provider adapters ourselves.
