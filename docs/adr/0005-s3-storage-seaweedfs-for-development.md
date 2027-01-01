# ADR-0005: S3 storage, SeaweedFS for development

**Date:** 2026-12-31
**Status:** accepted by the spec, confirmed. Final after the owner approves milestone 0.
**Deciders:** owner (spec), Claude (lead engineer)

## Context

Books and homework photos do not belong in the database. MinIO's community repository is archived.

## Decision

We use the S3 interface only. Development uses SeaweedFS (Apache-2.0, active). Production uses the storage of the chosen cloud.

## Alternatives

| Option | Good | Why not |
| --- | --- | --- |
| MinIO | Well known. | Archived, no security fixes, AGPL. |
| Files on disk | Simple. | Does not work with more than one server and has no signed links. |

## Consequences

**Good:** The cloud provider can change.

**Cost and risk:** Small differences between S3 systems. Tests run against SeaweedFS and staging.
