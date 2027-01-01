# Versions checked on 2026-12-31

Rule from the spec: the newest stable release that is at least 14 days old and works with the others. Sources: PyPI, npm, endoflife.date and the GitHub API. Milestone 1 writes them into lockfiles and checks them again on that day.

| Area | Pin |
| --- | --- |
| Runtime | Python 3.13.18, Node 24.24.0 (LTS), PostgreSQL 18.7, Redis 8.12.2 (released 2026-11-22), pnpm 12.30.0, uv 0.13.17 |
| API | fastapi 0.168.1, pydantic 2.14.4, sqlalchemy 2.1.10, alembic 1.20.1, psycopg 3.3.10, uvicorn 0.58.0, argon2-cffi 25.1.0 |
| Jobs | celery 5.7.0, redis 8.2.1 (kombu allows 6.4 up to, not including, 9.0) |
| Documents (M8, M9) | pypdfium2 5.15.2, docling 2.159.1, paddleocr 3.8.0, opencv-python-headless 5.1.0.95, pgvector 0.5.1 |
| Exports | weasyprint 70.0, openpyxl 3.1.5 (last release 2024, watch it) |
| Logs | structlog 26.1.0, opentelemetry-sdk 1.46.1, sentry-sdk 3.1.0 |
| Python checks | ruff 0.17.7, mypy 2.5.0, pytest 9.2.0, hypothesis 6.177.0, testcontainers 4.15.0, schemathesis 4.36.2, import-linter 2.17 |
| Web | next 16.5.2, react 19.3.1, **typescript 5.9.3** (see ADR-0006), tailwindcss 4.3.5, shadcn 4.24.1, @tanstack/react-query 5.108.7, @tanstack/react-table 9.3.1, react-hook-form 7.93.0, zod 4.6.7, next-intl 4.17.3 |
| Web checks | openapi-typescript 7.13.0, openapi-fetch 0.17.0, eslint 10.17.0, vitest 5.1.2, @playwright/test 1.66.0 |

**Checked together:** peer dependencies of next, next-intl, react-table, openapi-typescript and typescript-eslint, and the Redis range of kombu. **Not checked yet:** a real installation of everything. That is the first task of milestone 1.
