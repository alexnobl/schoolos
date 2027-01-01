# Architecture

Status: design for approval. No product code exists yet. Reasons are in `adr/`.

## 1. Context: who uses it

```mermaid
flowchart LR
  PA[Platform admin] --> S
  PR[Principal] --> S
  TE[Teacher] --> S
  ST[Student] --> S
  GU[Guardian] --> S
  S((SchoolOS))
  S --> EM[Email service]
  S -. from milestone 8 .-> AI[Two AI providers]
  S -. after the pilot .-> SMS[SMS service]
```

## 2. Containers: what runs

```mermaid
flowchart TB
  B[Browser] -->|one address, HTTPS| RP[Reverse proxy]
  RP --> WEB[Next.js web]
  RP -->|/api/v1| API[FastAPI application]
  API --> PG[(PostgreSQL 18)]
  API --> S3[(S3 storage)]
  API --> RC[(Redis: rate limits)]
  D[Outbox dispatcher] --> PG
  D --> RQ[(Redis: job queues)]
  RQ --> W1[Worker: default]
  RQ --> W2[Worker: ai]
  RQ --> W3[Worker: vision]
  W1 --> PG
  W2 --> PG
  W3 --> PG
  W1 --> EM[Email service]
  W2 --> LLM[AI providers]
  W3 --> S3
```

The three workers use the same code. Only the `vision` image holds the heavy OCR libraries. `ai` arrives in milestone 8 and `vision` in milestone 9.

## 3. Modules: how the code is divided

```mermaid
flowchart TB
  core[core: config, db, auth, permissions, audit, outbox, files]
  identity --> core
  schools --> core
  academics --> schools
  people --> academics
  people --> identity
  curriculum --> academics
  syllabus --> curriculum
  syllabus --> people
  question_bank --> curriculum
  assessments --> question_bank
  assessments --> people
  assessments --> syllabus
  results --> assessments
  learning --> curriculum
  learning --> syllabus
  learning --> question_bank
  attendance --> people
  homework --> people
  homework --> curriculum
  communication --> people
  events --> people
  reports --> results
  reports --> learning
  reports --> attendance
  ai --> reports
  ai --> curriculum
  results -. event: marks_finalized .-> learning
  homework -. event: homework_scored .-> learning
```

An arrow means "may call the service of". A dotted arrow is an event. `learning` does not import `results` and the reverse is also not allowed. import-linter checks this drawing in CI.

Files in each module: `models`, `schemas`, `repository`, `service`, `policies`, `router`, `events`. The router reads input, calls one service method and returns a schema.

## 4. Path of a request

```mermaid
sequenceDiagram
  participant B as Browser
  participant R as Router
  participant C as RequestContext
  participant P as Policy
  participant S as Service
  participant D as PostgreSQL
  B->>R: PUT marks, cookie, CSRF token, Idempotency-Key
  R->>D: find session by token hash (auth function)
  R->>C: user, school, membership, role, year, permissions
  R->>D: BEGIN, SET LOCAL app.school_id
  R->>S: one service call with the context
  S->>P: permission AND assignment to this class and subject?
  P-->>S: yes (no: 403, other school: 404)
  S->>D: write with version check, audit row, outbox event
  D-->>S: row-level security checks every row again
  R->>D: COMMIT
  R-->>B: result, or a problem document (RFC 9457)
```

`school_id` comes only from the session. If the browser sends one, it is ignored and logged.

## 5. Path of a job

```mermaid
sequenceDiagram
  participant S as Service
  participant D as PostgreSQL
  participant O as Dispatcher
  participant Q as Redis queue
  participant W as Worker
  S->>D: change + outbox_events row, same transaction
  O->>D: read waiting rows (FOR UPDATE SKIP LOCKED), role schoolos_dispatcher
  O->>Q: send event ID and school ID
  O->>D: mark as sent
  W->>D: BEGIN, SET LOCAL app.school_id, check dedupe key
  W->>D: check the user's permission again, do the work, COMMIT
```

A crash between "send" and "mark as sent" sends the event twice. This is why each job has a deduplication key. Alerts: oldest waiting event above 60 seconds, or any job that failed all retries.

## 6. Path of an AI request (milestone 8)

```mermaid
flowchart LR
  U[Question] --> C[Session and context] --> K{Budget and kill switch}
  K -->|ok| L[Tool loop: limits for steps, tokens, time, cost]
  L --> G[Gateway: names replaced by tokens] --> M[Provider 1 or 2]
  M -->|asks for a tool| T[Typed tool] --> SV[Same service and policy as the API] --> DB[(PostgreSQL)]
  SV --> L
  M -->|answer| V[Checks: schema, every number matches a tool result, page exists]
  V -->|read only| A[Answer]
  V -->|wants to change something| D[Draft or approval request] --> H[A person decides]
```

If both providers are down, the assistant says so and every other screen works.

## 7. The learning loop in the system

```mermaid
flowchart LR
  T[curriculum_topics] --> Q[question_versions + question_topics]
  Q --> A[assessments] --> M[question_marks]
  M -->|finalized| E[learning_evidence]
  E --> TP[topic_performance]
  E --> MA[student_topic_mastery: staff view, family view]
  MA --> R[recommendations] --> P[Practice] --> E
```

`topic_performance`, `student_topic_mastery` and `recommendations` can be deleted and rebuilt from `learning_evidence`. For this, each evidence row also stores the earned and possible marks of the topic. A blank answer in a compulsory question gives a row with mastery weight 0: it counts in the topic score, but it says nothing about mastery.

## 8. Speed targets and how we measure them

| Target | How |
| --- | --- |
| 95% of reads under 300 ms | OpenTelemetry on each route, alert in staging |
| Marks grid of 60 × 40 opens under 1.5 s | One query for the grid, Playwright measures it in every release |
| Nothing above 2 s in a request | Longer work becomes a job with a progress view |
| Lost data after a disaster: 5 minutes at most. Back in 4 hours at most | Proposed values. Point-in-time recovery, restore test in every release |
