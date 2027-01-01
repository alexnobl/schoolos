# ADR-0002: Python, FastAPI, SQLAlchemy and PostgreSQL 18

**Date:** 2026-12-31
**Status:** accepted by the spec, confirmed. Final after the owner approves milestone 0.
**Deciders:** owner (spec), Claude (lead engineer)

## Context

The owner requires FastAPI. The learning engine is Python. School data is relational and needs strong rules.

## Decision

We use Python 3.13, FastAPI, Pydantic 2, SQLAlchemy 2, Alembic, psycopg 3 and PostgreSQL 18 with pgvector, pg_trgm and btree_gist.

## Alternatives

| Option | Good | Why not |
| --- | --- | --- |
| Django REST | Admin pages and login are included. | An earlier draft proposed it. The owner now requires FastAPI. Two frameworks would double the work. |
| PostgreSQL 19 | Longer support, until 2031. | 19.0 is six weeks old. Managed clouds and extensions need time. 18 is supported until 2030-11. |
| Python 3.14 or 3.15 | Newer. | The OCR libraries follow slowly. 3.13 gets security fixes until 2029-10. |

## Consequences

**Good:** `uuidv7()` is built in. Vectors live beside the data, under the same tenant wall.

**Cost and risk:** Celery is synchronous and the API is asynchronous, so services need a synchronous entry for workers.
