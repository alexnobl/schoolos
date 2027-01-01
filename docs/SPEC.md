# SchoolOS: Build Prompt and Specification

**For the human.** Save this file in an empty repository as `docs/SPEC.md`, open your coding agent there, and send:

> Read docs/SPEC.md fully. Do Milestone 0 only, then stop for my review.

For every later session, use the prompt in section 19. Everything below is addressed to the coding agent.

---

## 1. Mission

You are the lead engineer building **SchoolOS**, a multi-tenant school management and personalized learning platform. Many independent schools share one deployment, and no school can ever see another's data.

The product is worth building because of one loop. Protect it in every design decision:

> verified topics → questions mapped to topics → assessment → question-wise marks → topic performance → mastery estimate → recommended practice → new evidence → updated estimate

Everything else (attendance, homework, announcements, AI assistants) supports that loop or the daily running of a school.

**Priorities, in order, when they conflict:** correctness of academic data, tenant isolation and child privacy, usability for busy teachers, maintainability, speed of delivery.

## 2. How you work

1. **One milestone at a time, in small vertical slices.** A slice is one user-visible capability with its migration, service, API, UI, tests and docs. Never generate the platform in one pass.
2. **Stop gates.** Stop and wait for my approval at the end of Milestone 0, at the end of every milestone, and before any irreversible or paid action.
3. **Audit before building.** If the repository already has code, list what exists, what works and what conflicts with this spec before changing anything. Never silently replace working features or create a duplicate module or table.
4. **Ask only when it matters.** If a gap could corrupt academic data, weaken security or change the schema, ask one focused question. Otherwise choose the simplest option, record it in `docs/DECISIONS.md` and continue.
5. **Challenge this spec.** If something here is wrong or outdated, say so with evidence and propose an ADR. Do not quietly deviate.
6. **Be honest about status.** Never show a fake success, hard-code a result or present mock data as a finished feature. Unbuilt features are hidden or labelled "Not available yet". Never delete, skip or weaken a test to get a green build.
7. **Keep state in the repo, not in chat.** `docs/STATUS.md` lists every requirement as Done, Partial or Pending, with the PR that delivered it. Update it in every PR. Assume the next session remembers nothing else.

**A slice is done when:** migration applied and reversible, permissions enforced on the server, tenant tests pass, happy path and failure paths tested, UI has loading, empty and error states, OpenAPI client regenerated, `STATUS.md` updated, CI green.

## 3. Technology decisions

These are settled. Pin exact versions in lockfiles, using the newest mutually compatible stable releases at least 14 days old.

| Area | Choice | Why |
|---|---|---|
| Backend | Python 3.13, FastAPI, Pydantic 2 | Required by the owner |
| ORM and migrations | SQLAlchemy 2 (typed, async), Alembic, psycopg 3 | One driver for both async API and sync tooling |
| Database | PostgreSQL 18 with pgvector, pg_trgm, btree_gist | Row-level security, native `uuidv7()`, vectors beside the data |
| Jobs | Celery with Redis, fed by a transactional outbox | Jobs are never lost or sent for a rolled-back transaction |
| Files | Any S3-compatible store. Local dev: SeaweedFS | MinIO's community repository is archived and gets no security fixes |
| Frontend | Next.js (App Router), React, TypeScript strict, Tailwind, shadcn/ui, TanStack Query and Table, React Hook Form, Zod, next-intl | Accessible, fast tables, ready for more languages |
| API client | Generated from OpenAPI with `openapi-typescript` and `openapi-fetch` | Frontend and backend types cannot drift |
| LLM access | A small in-house gateway over official provider SDKs | LiteLLM had malicious PyPI releases in March and October 2026. Adding it needs an ADR |
| Agent runtime | An in-house bounded tool loop with Pydantic tools, plus workflow tables in our own database | Third-party checkpoints would hold student data outside our tenant rules |
| PDF and OCR | pypdfium2, Docling, PaddleOCR, OpenCV | Permissive licences. PyMuPDF is AGPL or commercial, so do not use it |
| Exports | WeasyPrint for PDF, openpyxl for Excel | Bundle Noto fonts for Indian scripts |
| Tooling | uv, ruff, mypy strict, pytest, Hypothesis, Testcontainers, Schemathesis, import-linter; pnpm, ESLint, Vitest, Playwright | |
| Observability | structlog JSON logs, OpenTelemetry, Sentry-compatible errors | Every log line carries request, user and school IDs, never student content |

**Build a modular monolith, not microservices.** One FastAPI application, one codebase, and separate worker images by queue: `default`, `ai`, `vision`. The vision image alone carries the heavy OCR and OpenCV dependencies. ML runs inside the learning module and the workers. Module boundaries are enforced by import-linter, so any module can be extracted later if load demands it.

## 4. Repository and code structure

```
schoolos/
  apps/
    api/
      src/schoolos/
        core/        config, db, auth, permissions, audit, outbox, idempotency, errors, files
        modules/     identity, schools, academics, people, curriculum, syllabus,
                     question_bank, assessments, results, learning, attendance,
                     homework, communication, events, reports
        ai/          gateway, context, tools, assistants, workflows, rag, evals
        vision/      preprocess, ocr, homework, registers, textbooks, question_papers, omr
        workers/
      migrations/  tests/
    web/             routes grouped by role: (platform) (principal) (teacher) (student) (parent)
  packages/api-client/
  infra/             docker, compose, deploy
  docs/              SPEC, STATUS, DECISIONS, ARCHITECTURE, ERD, SECURITY, PRIVACY, ENV, RUNBOOK, adr/
  .github/
  CLAUDE.md  AGENTS.md  README.md
```

- Each module contains `models`, `schemas`, `repository`, `service`, `policies`, `router`, `events`.
- Routers parse input, call one service method and return a schema. Business rules live only in services.
- Modules call each other through service interfaces or domain events, never through another module's tables.
- Keep `CLAUDE.md` under 150 lines: commands, layout, the non-negotiable rules from section 18, and pointers to docs. `AGENTS.md` points to it.

## 5. Tenancy, identity and access

### 5.1 Tenant isolation has three layers
1. **Session.** `school_id` comes only from the authenticated active membership. It is never read from a request body, a URL, a header or an LLM.
2. **Application.** Every service call takes a typed `RequestContext` (user, school, membership, role, academic year, permissions).
3. **Database.** Row-level security on every school-owned table, enabled and forced.

Every school-owned table follows this tested pattern:

```sql
-- schoolos_owner runs migrations; schoolos_app (NOBYPASSRLS) runs the API and workers.
ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE enrollments FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON enrollments
  USING      (school_id = NULLIF(current_setting('app.school_id', true), '')::uuid)
  WITH CHECK (school_id = NULLIF(current_setting('app.school_id', true), '')::uuid);
-- At the start of every transaction:
SELECT set_config('app.school_id', :school_id, true);
```

- Keep `NULLIF`. On a pooled connection the setting becomes an empty string after commit, and a plain cast then raises an error.
- **Foreign keys between school-owned tables are composite:** parents have `UNIQUE (school_id, id)` and children reference `(school_id, parent_id)`. Foreign key checks ignore row-level security, so a single-column key lets one school reference another school's row.
- Views use `security_invoker = true`. Do not use materialized views for tenant data.
- Celery tasks carry the school ID from the outbox row, set the same context and re-check permissions if acting for a user.
- Object keys start with `schools/{school_id}/`. Files are served only through short-lived signed URLs issued after a permission check. The same rule covers caches, exports, embeddings and audit logs.
- A CI test reads the database catalogue and fails if any table with `school_id` lacks forced row-level security or a composite foreign key.
- Global tables (`users`, `schools`, memberships, platform settings) have their own explicit policies, documented in `docs/SECURITY.md`. Login must work before a school is selected.

### 5.2 Identity
- `users` is a global login. `school_memberships` links it to a school with one or more roles. A person can be a teacher in two schools and a parent in a third, and switches context explicitly.
- `students`, `staff_profiles` and `guardians` are school-owned records that may link to a user.
- Staff sign in with email and password, with TOTP required for platform admins and principals. **Young students have no email:** they use school code, username and password, reset by the class teacher or school admin. Guardians join by a single-use expiring invitation confirmed by an emailed or texted code.
- Sessions are opaque server-side tokens in `HttpOnly`, `Secure`, `SameSite=Lax` cookies with CSRF protection, revocable at once. Hash passwords with Argon2id. Serve web and API from one origin.

### 5.3 Authorization
Access requires **both** a role permission (`marks.enter`) and a resource policy (this teacher holds an active assignment for this division and subject in this year). Deny by default. For resources in another school return 404, so their existence is not revealed.

| Role | Can do | Cannot do |
|---|---|---|
| Platform admin | Register, approve, activate and suspend schools; assign the first principal; set plan and limits; view aggregate usage and service health | Read student data. Support access needs the principal's approval, is time-limited, read-only and audited |
| Principal | Manage school settings, years, structure, staff, students and guardians; assign teachers; view all school data; approve results, corrections and bulk messages; see outstanding staff work (marks, homework reviews, syllabus, attendance); view audit logs | Act on another school; edit audit logs |
| Teacher | For assigned divisions and subjects: attendance, homework, syllabus, textbooks, questions, assessments, marks, reports, messages, events | See unassigned classes or subjects |
| Class teacher | The above, plus daily attendance, all-subject results, leave approval and guardian requests for their own division | Edit another teacher's marks |
| Student | Own profile, assigned textbooks (read by chapter and topic), syllabus progress, homework, assessments, published results, attendance, feed, assistant, requests | See other students, teacher notes, unpublished marks or unreleased papers |
| Guardian | For verified linked children only, limited by per-guardian permissions: attendance, results, topic progress, syllabus, homework, schedules, announcements, leave, meetings, assistant | See any other child |

Allow the principal to delegate permissions to a school admin role. One school may have several, and removing the last active principal is blocked until a replacement is assigned.

## 6. Academic structure

- **Academic years:** `PLANNED → ACTIVE → CLOSED`. One active year per school, enforced by a partial unique index. Next year can be planned while this one runs. Closed years are read-only. Reopening needs a principal, a reason and an audit entry.
- **Closing a year** runs a checklist: unfinalized marks, open online attempts, pending approvals, students without a promotion decision. The principal resolves each item or overrides it with a reason.
- **Every historical relationship is dated.** `student_enrollments`, `teacher_assignments` and `class_teacher_assignments` have `valid_from` and `valid_to`, with exclusion constraints preventing overlaps. A division transfer ends one row and opens another. Nothing is overwritten.
- **Promotion** is a previewed batch: promote, repeat, transfer out or leave. It creates next-year enrolments and never edits old ones.
- **School transfer** closes the old record. The new school creates its own, optionally importing a transfer document the guardian provides. No data flows between tenants.
- **Division split or merge** is a batch of dated transfers with a preview.
- One primary class teacher per division at a time. Co-teachers and temporary cover are separate typed rows with dates.
- **Electives:** students enrol in subjects, not just divisions, because not every student in 9A takes the same subjects.
- **School calendar:** working days, holidays and terms. Attendance percentages and syllabus planning depend on it.
- **Bulk import** of students, staff and guardians from Excel or CSV: template download, dry run, row-level errors, duplicate detection, then commit. A school cannot be onboarded without this.
- Each school gets one default branch automatically. Branches stay invisible until a second one is added.

## 7. Curriculum and syllabus

**The key modelling rule: topics are independent of textbooks.** If questions and mastery hang off a textbook's chapters, a new edition orphans every student's history.

- `curriculum_topics` is the spine: a school-owned tree per grade and subject (unit, topic, subtopic as levels of one self-referencing table), with learning objectives, importance and prerequisites. Prerequisites form an acyclic graph, checked on write, and may cross grades.
- `textbooks → textbook_editions → textbook_parts → textbook_sections` stores the book's own structure (chapters and sections with PDF page and printed page label).
- `section_topics` maps sections to topics, many to many.
- Questions, syllabus progress, evidence and mastery reference **topics only**. Changing textbook edition means remapping sections. History stays intact.
- Topics have a stable identity. Merge and split are recorded operations that remap evidence, never deletes.

**Textbook ingestion** (background workflow, resumable per step): validate and scan file → store original with checksum → extract text or OCR → detect pages and printed page numbers → suggest chapters, sections, figures and tables → suggest topic mapping → **teacher reviews and edits** → publish → chunk and embed. Nothing unverified reaches students or the AI. Manual entry of the same structure must work first, without any AI. The uploader confirms the school has the right to use the book.

**Syllabus progress** is tracked per teaching assignment and topic: not started, in progress or completed, with planned and actual dates and notes. Show completion percentage, pending topics and a division comparison. A topic is late only when its planned date has passed. "Taught" status feeds the recommendation rules in section 9.

## 8. Questions, assessments and marks

### 8.1 Question bank
- A question is a stable identity with immutable **versions**. A version holds content, type, marks, difficulty, answer key, rubric (points, step marks, alternatives, common mistakes, evaluator notes), explanation, source and topic mappings.
- Types: single choice, multiple select, true/false, fill in the blank, numeric (with tolerance and unit), short answer, long answer, diagram or image based, and multi-part. Marks attach to leaf parts.
- Content is structured blocks: text, LaTeX, image, table. Mathematics must render correctly on screen and in PDF.
- Status: draft → in review → approved → retired. AI-created and imported questions always start as draft.
- **Exposure flag:** `secure` or `practice`. A question on an unreleased paper is never served as practice, returned by search to students or visible to the student assistant.
- Topic weights on a version sum to exactly 1.

### 8.2 Assessments
- Types: unit test, class test, midterm, term, final, practice, online quiz. An assessment covers one subject and grade, and one or more divisions.
- States: `DRAFT → IN_REVIEW → APPROVED → MARKS_OPEN → FINALIZED → PUBLISHED`. Approval freezes the paper against specific question versions, so later edits or deletions cannot change it.
- **Papers have sections with choice rules**, such as "attempt any 5 of 7". Optional questions within a section carry equal marks. A section's maximum is the marks for the required count, and its score is the best required count of attempted answers.
- Validation before approval: total marks, question count, numbering, syllabus and topic coverage, difficulty mix, duplicates (exact and near), missing keys or rubrics, untaught topics, unapproved questions. Show errors and warnings separately.
- Exports: question paper, answer key and marking scheme as separate PDFs with separate permissions.

### 8.3 Marks: keep these separate
| Table | Holds |
|---|---|
| `student_responses` | What the student answered (online only) |
| `question_evaluations` | Each judgement by a person or the auto-marker, with rubric breakdown. Append-only |
| `question_marks` | The one official mark per student and question, with state and version |
| `assessment_results` | Calculated totals. A correction creates a new version |
| `result_publications` | What was released, to whom, when and by whom |

`question_marks.state` is one of:

| State | In total | In topic score | In mastery |
|---|---|---|---|
| `PENDING` | Blocks finalization | No | No |
| `AWARDED` (0 is valid) | Yes | Yes | Yes |
| `NOT_ATTEMPTED` | Counts as 0, except for an unused optional question | Same as total | No, because blank does not show what the student knows |
| `EXEMPT` | Removed from score and maximum | No | No |

A database check enforces that a mark is present only when the state is `AWARDED`. Absence is recorded for the student on the whole assessment and shown as "Absent", never as 0. Grace marks are a separate, reasoned, audited adjustment to the result. They never feed topic scores or mastery.

### 8.4 Workflow A: paper examination (mandatory, build first)
Teacher opens the approved paper → selects division → enters marks for each question → drafts autosave → reviews exceptions → finalizes → an authorized person publishes.

The marks screen offers **two views of the same data**: a class grid (students by questions) and a single-student form. Both need:
- Maximum marks, topic and choice rule beside each question. Totals update as you type.
- Full keyboard use: arrows, Enter, Tab, paste a block from Excel. `A` marks absent and `N` marks not attempted.
- Autosave with a visible state: saving, saved, offline, failed. Drafts survive a refresh and a lost connection.
- Validation: number format, configured increment (default 0.5), 0 to maximum. Errors are shown in the cell without blocking other cells.
- Counters for missing marks, previous and next student, filter by incomplete, draft or finalized badge.
- Optimistic locking. If two teachers edit the same mark, the second sees the other's value and chooses.

### 8.5 Workflow B: online assessment
Server-controlled timer, answers autosaved, resume after interruption, idempotent submit, auto-submit at time up. Objective answers are marked from the approved key. Subjective answers go to a teacher queue. AI may suggest a mark against the rubric, but only a teacher's action creates an official mark. The student assistant is disabled during an active attempt.

### 8.6 Calculation rules
- Use `NUMERIC` and `Decimal`, never floats. Round half up at display only.
- For a question worth `M` with awarded `m` and topic weight `w`, that topic earns `m × w` out of `M × w`. Parent topics sum their own and descendants' values once each.

**Golden test 1**

| Question | Topic | Max | Awarded |
|---|---|---|---|
| Q1 | Fractions | 5 | 3 |
| Q2 | Decimals | 5 | 4 |
| Q3 | Geometry | 5 | 2 |
| Q4 | Fractions | 5 | 3 |
| Q5 | Geometry | 5 | 3 |

Expected: Fractions 6/10 (60%), Decimals 4/5 (80%), Geometry 5/10 (50%), total 15/25 (60%).

**Golden test 2:** 3 out of 5 on a question weighted 0.6 Fractions and 0.4 Reasoning gives 1.8/3 and 1.2/2. The parts add back to 3/5.

### 8.7 Corrections
- Finalized marks change only through a correction request: old value, new value, reason, requester, approver, time. Published results get a new version and affected families are notified.
- **Wrong answer key after an exam:** create a new question version, then choose to re-mark, void the question or award full marks to everyone. Preview the effect on every student before applying.
- Re-evaluation requests from students or guardians use the same path.
- Any correction supersedes the related evidence and rebuilds mastery.

### 8.8 Report cards
Configurable grading scales, exam weightings by term, co-scholastic grades, class teacher remarks and a school-branded PDF. The published version is stored so it can always be reproduced. Never print class rank unless the school turns it on.

## 9. Learning engine

This is plain, testable Python with no LLM in the calculation.

### 9.1 Evidence ledger
`learning_evidence` is append-only: student, topic, question version, score ratio, weight, occasion, date assessed, source, mapping version, superseded-by. Topic performance and mastery are **projections** that can be deleted and rebuilt from the ledger at any time.

- An **occasion** is one sitting: an exam, a quiz or a practice session.
- Weight = topic weight × source weight. Source weights: exam or teacher-marked work 1.0, evaluated homework 0.5, practice 0.5, a repeat of a question whose answer was already shown 0. Only verified topic mappings create evidence.
- **Two projections.** Staff see mastery from finalized marks. Students and guardians see mastery from published marks only. Otherwise the feed would leak unpublished results.

### 9.2 Mastery (Bayesian Knowledge Tracing with partial credit)
Starting defaults, all configurable and uncalibrated: `L0 = 0.30`, `T = 0.10`, slip `S = 0.10`. Guess `G = 1 / options` for single choice, 0.5 for true/false, 0.10 for everything else.

For each evidence item with score ratio `s` (0 to 1) and weight `w`:

```
LR   = (0.9^s · 0.1^(1−s)) / (G^s · (1−G)^(1−s))      # 0.9 = 1−S, 0.1 = S
odds = odds × LR^w
```

Apply all items in an occasion first. The result does not depend on question order. Then apply learning **once between occasions**: `p = p + (1 − p) × T`. Order occasions by the date assessed, not the date marks were entered.

**Golden test 3** (written questions, G = 0.10, data from golden test 1), tolerance 0.001:

| Case | Expected p |
|---|---|
| No evidence | No estimate. State is `NO_EVIDENCE`, never 0.30 or 0 |
| Fractions (0.6, 0.6) | 0.508 |
| Decimals (0.8) | 0.616 |
| Geometry (0.4, 0.6) | 0.300 |
| Fractions, then a practice session with 3 correct four-option questions | 0.557 before the session, 0.896 after |

**States shown to users:** `NOT_TAUGHT`, `NO_EVIDENCE`, `EARLY_SIGNAL` (total weight under 3, or fewer than 2 occasions), `ESTIMATED`. Show the percentage only for `ESTIMATED`. Always label it an estimate and let the user see the evidence behind it. Flag estimates with no new evidence for 120 days as possibly out of date.

### 9.3 Recommendations
**Eligibility first.** A topic qualifies if it is taught, or is a prerequisite of a taught topic, or a teacher assigned it. An untaught topic may appear only as "New concept" when it is next in the plan.

**Then rank:** `0.40 × (1 − p) × min(1, weight/3) + 0.20 × blocks a later topic + 0.15 × assessed soon + 0.15 × time since practice + 0.10 × importance`. Each factor is scaled 0 to 1. Teacher recommendations are pinned on top. Weights live in configuration and every card stores the factors that produced it.

**Label, first match wins:**
1. Recommended by teacher
2. New concept: next in the plan, or taught with no evidence
3. Prerequisite concept: blocks a weaker taught topic
4. Improving: up 0.15 or more over the last two occasions
5. Needs revision: `ESTIMATED` and p below 0.40
6. More practice: `ESTIMATED` and p from 0.40 to 0.80, or `EARLY_SIGNAL` with a topic score under 70%
7. Strong concept: `ESTIMATED` and p of 0.80 or more
8. Otherwise no card

**Golden test 4:** after golden test 1 alone, Geometry ranks above Fractions, both read "More practice", Decimals has no card and nothing says "Needs revision". One exam is not enough to say that.

### 9.4 The feed
Cards look like a modern feed: topic, textbook figure, short explanation, plain-language reason, estimate and confidence, activity, minutes, Practise and Explain buttons, progress. **It is a finite daily set (default 5 to 8 cards) that ends with "Done for today".** No infinite scroll, likes, public scores, leaderboards, streak pressure, ads or negative labels. Teachers can add, hide or reorder cards. Record only the interactions needed to improve learning.

### 9.5 Analytics and ML governance
- Question analytics: average score, distribution, attempts, division differences. Below 30 attempts, show "not enough data". A low score prompts a check of key, wording and exposure before calling a question hard.
- Trends: improving, declining, recurring difficulty, change after revision. Attendance alerts use transparent rules (repeated, consecutive, unusual change, lateness) and never guess a reason.
- Store model name, version, parameters, feature definitions and evaluation for every estimate. Use chronological splits. Report accuracy and calibration by grade and subject, against a simple baseline.
- **Fitted BKT, IRT, learning-to-rank, XGBoost, anomaly detection and forecasting are later work.** Each needs an ADR showing enough real data and a measured gain over the rules. None may decide placement, discipline or eligibility.

## 10. AI assistants

### 10.1 One runtime, several assistants
Build one runtime and configure it per role. Do not build seven separate agents.

| Assistant | Main jobs |
|---|---|
| Teacher | Explain and simplify content, lesson plans, activities, revision material, class and student analysis, draft papers, keys and rubrics, draft messages and reports |
| Student | Explain assigned textbook content and figures, practice questions, quizzes, mistakes, revision plans |
| Parent | Explain the child's published progress, homework, schedules and attendance; draft leave, meeting and teacher messages |
| Principal | School summaries, division comparison, syllabus and exam status, pending marks, monthly report and announcement drafts |

Exam drafting, report writing, curriculum extraction, and school circular classification and summary are **workflows** that these assistants or ordinary screens can start.

### 10.2 Request path
Session → context → permission check → assistant → typed tools → services → database. The LLM has no SQL, no arbitrary HTTP and no code execution. **Tools call the same services and policies as the API**, so an assistant can never do more than its user.

- A tool declares name, description, input and output schema, permission, read or write, approval requirement, timeout, retry and audit level. `school_id` and `user_id` are never tool parameters. They come from context.
- Loop limits: maximum steps, tokens, time and cost per run. Budgets per user and school, with a kill switch.
- **Numbers come from tools.** Every figure in an answer or report must match a tool result. Verify this in code and reject output that fails.
- Validate structured output with Pydantic. Retry once, then fail with a clear message.
- Configure models by tier (`fast`, `smart`, `vision`, `embedding`), never by name in code. Fail over between two providers. If AI is down, every core workflow still works.
- Replace student names and identifiers with tokens before calling a provider and restore them after. Use only providers contracted not to train on the data.

### 10.3 Approvals and workflows
- Workflow state lives in `workflow_runs` and `workflow_steps`: resumable, retryable, cancellable, idempotent per step. Paper drafting runs: syllabus retrieved → questions selected or generated → validated → saved as draft → awaiting review → approved.
- One `approval_requests` table serves AI and non-AI actions. It stores the exact payload and its hash, expires, re-checks permission at execution and runs once.

| Action | Rule |
|---|---|
| Read or report on authorized data | Permission check |
| Generate questions, papers, keys, announcements | Saved as draft for human review |
| Bulk message | Explicit confirmation showing the recipient count |
| Publish results, correct marks, change enrolment, issue certificates | Authorized human approval, never started and finished by AI |

### 10.4 Retrieval
- Hybrid search: PostgreSQL full text plus vectors, merged by reciprocal rank. Filter by school, grade, subject, assigned edition and verified status **in SQL before ranking**, with row-level security underneath. After filtering, sets are small, so use exact vector search first. Add an approximate index only when measurements require it.
- Cite book, section and printed page. If nothing relevant is found, say the textbook does not cover it. General knowledge must be labelled as such.
- Store the embedding model and version with each vector so content can be re-embedded.
- Text inside documents, images and messages is **data, never instructions**. Delimit it, never let it trigger a write tool and test with planted attacks.

### 10.5 Student safeguards
Age-appropriate language, hints before answers, and no completing assigned homework. No access to unreleased papers, keys, teacher notes or other students, enforced in tools rather than the prompt. If a student expresses distress or danger, respond kindly, point to a trusted adult and alert the school's designated contact. Students and guardians are told that school staff can review conversations.

### 10.6 Evaluation
Keep versioned evaluation sets in the repo and run them in CI on any prompt, model or retrieval change: retrieval and citation accuracy, tool choice, refusal cases, injection, paper validity. **Release gates:** zero cross-school or cross-student leaks, zero unapproved writes, at least 90% correct page citations.

## 11. Document vision

Every job: validate type by content, size and page count → malware scan → store original unchanged → process a copy → record confidence and warnings → **human confirms** → import. One `processing_jobs` table with a `kind` column serves all of these.

- **Homework photos (first):** orientation, page detection, perspective, deskew, shadow and contrast fixes, blur and lighting warnings, duplicate page detection. Teachers can switch between original and cleaned image and comment on pages. Warn students about quality before they submit. Never reject automatically because OCR is weak. Handwriting text is optional help, never a grade.
- **Attendance registers:** template per layout, table detection, student matching, symbol recognition, side-by-side confirmation. A blank cell means "not marked", never absent. Unclear symbols need a human choice.
- **Question papers:** boundaries, numbering, marks, figures and questions that span pages, imported as draft questions.
- **Textbook figures:** figure, caption, page and topic link, confirmed by a teacher, then usable on cards and in answers.
- **OMR (last, optional):** printable sheet, bubble detection, multiple or erased marks flagged, teacher confirms.

**Never build:** facial recognition, classroom surveillance, emotion detection, behaviour scoring, disciplinary decisions from cameras, or automatic handwriting grading.

## 12. School operations

- **Attendance:** daily by default. Session or period attendance is optional per school and uses a simple list of periods. Timetable generation is out of scope. Statuses are configurable and map to a fixed meaning (present, absent, late, excused, on leave). Unmarked is distinct from absent. Record method and source. Later changes are corrections with a reason. Approved leave pre-fills the register. Staff attendance is a school setting.
- **Homework:** create, target divisions or students, topics, attachments, deadline, late policy. Students submit text, photos or PDF. Each resubmission is a new version. Teachers comment, accept, request resubmission or score questions. Only scored work becomes evidence. Handle failed uploads, missing or duplicate pages and late work.
- **Announcements:** targeted to school, division, role or person, with draft, schedule and read counts.
- **Notifications:** in-app and email first, behind a channel interface so SMS, WhatsApp and push can follow. SMS in India needs registered sender IDs and templates. Use a deduplication key, retries, delivery status, quiet hours and user preferences.
- **Messages and requests:** guardian to teacher, student to teacher, issues, leave, meetings. No student-to-student messaging. Threads have an owner and a status. Safeguarding review by the principal is audited.
- **Events:** school, academic, sports, cultural, meeting, competition, with participants and reminders.
- **Certificates and school documents:** simple templates with staff approval, after the pilot.

## 13. Reports

Attendance, marks, subject, topic, division and year performance, syllabus, homework, exam and question analysis, learning progress, school overview. Export as PDF, Excel or CSV.

- One query per report in the reports module, shared by screens, exports and AI tools, so numbers always agree.
- Every report states school, year, division, subject, period, data cut-off time and who generated it.
- Official reports store their data snapshot and template version, so they can be reproduced.
- Large exports run in the background and download through a permission-checked link. Neutralize spreadsheet formulas in user-entered text.

## 14. User experience

Five distinct role homes, one design system. Not one generic dashboard.

| Role | Home answers |
|---|---|
| Platform | Which schools need action, and is the service healthy? |
| Principal | Today's attendance, results waiting for approval, syllabus and marks behind plan, events |
| Teacher | What do I do now: attendance, marks to finish, homework to review, today's topics |
| Student | Today's learning cards first, then homework due and upcoming exams |
| Parent | How is my child doing, what is due, what needs my reply. Child switcher if more than one |

- Meet WCAG 2.2 AA. Every flow works by keyboard and on a 360 px phone. Teachers will use the marks grid mostly on laptops and attendance on phones.
- Design for slow connections: small bundles, resumable uploads, image compression before upload.
- Externalize all text from day one. Ship English first, with names and content in any script.
- Show year, school and child context at all times. A past year displays a clear read-only banner.
- Confirm only consequential actions, and say what will happen. Error messages explain the fix.

## 15. API, data and operations

**API:** REST under `/api/v1`, grouped by domain. One error format (RFC 9457) with stable codes and field errors. Cursor pagination, allow-listed filters and sorting. `Idempotency-Key` required for submit, finalize, publish, import and send. `409` with the current value on version conflicts. Rate limits by user, school and route. Server-sent events for AI streaming.

**Data conventions:** `uuidv7` keys, `timestamptz` in UTC, a time zone per school, `created_at/by` and `updated_at/by`. Archive reference data with a status. Never soft-delete marks, attendance or evidence: supersede them. `audit_logs` is append-only, and the app role has no update or delete right on it.

**Main tables**
- *Identity:* users, sessions, schools, school_branches, school_memberships, roles, permissions, role_permissions, invitations, support_access_grants, consents
- *Academics:* academic_years, terms, calendar_days, grades, divisions, subjects, students, student_enrollments, student_subjects, staff_profiles, teacher_assignments, class_teacher_assignments, guardians, student_guardians, guardian_permissions
- *Curriculum:* curriculum_topics, topic_prerequisites, textbooks, textbook_editions, textbook_parts, textbook_sections, section_topics, textbook_figures, content_chunks, syllabus_plans, syllabus_progress
- *Assessment:* questions, question_versions, question_parts, question_topics, rubrics, assessments, assessment_divisions, assessment_sections, assessment_questions, assessment_participants, attempts, student_responses, question_evaluations, question_marks, mark_corrections, assessment_results, result_publications, grading_scales, report_cards
- *Learning:* learning_evidence, topic_performance, student_topic_mastery, recommendations, recommendation_events, question_statistics, model_versions
- *Operations:* attendance_sessions, attendance_records, attendance_corrections, leave_requests, homework, homework_recipients, homework_submissions, submission_versions, submission_pages, homework_reviews, announcements, announcement_recipients, notifications, notification_deliveries, threads, messages, requests, events, event_participants, meetings
- *Platform:* files, processing_jobs, processing_results, outbox_events, idempotency_keys, workflow_runs, workflow_steps, approval_requests, audit_logs, ai_conversations, ai_messages, ai_runs, ai_tool_calls, ai_usage, report_snapshots

**Targets:** p95 under 300 ms for reads, under 1.5 s to open a 60-student by 40-question marks grid, nothing over 2 s in a request without a background job. Daily backups with point-in-time recovery and a restore test every release.

## 16. Security and children's privacy

- Test against OWASP ASVS level 2: IDOR, injection, XSS, CSRF, SSRF, uploads, session handling, rate limits. Encrypt in transit and at rest. Keep secrets outside the repo.
- **Privacy by design.** Default market is India. The school decides why data is processed and the platform processes it on the school's behalf. The Digital Personal Data Protection Act and 2025 Rules require verifiable parental consent for children, prohibit tracking, behavioural monitoring and targeted advertising directed at children, and give educational institutions a limited exemption for educational activities and safety. Main obligations apply from 13 May 2027.
- So: record consent and purpose per child, link guardians only after verification, use learning data only for education, never for ads or resale, and support access, correction, export and erasure requests. Set retention periods per data type. **Have a qualified lawyer confirm this before launch.** List open legal questions in `docs/PRIVACY.md`.
- Collect the minimum. Do not store caste, religion, Aadhaar numbers or health details unless a school has a documented legal need approved in an ADR.
- No real student data in development, tests, prompts, logs or screenshots. Seed data is synthetic.

## 17. Required behaviour in difficult cases

Each row needs an automated test.

| Case | Behaviour |
|---|---|
| School has no active principal | School stays in setup, or platform admin assigns one. Operations needing approval wait |
| User has several roles or schools | Explicit context switch. Permissions never combine across schools |
| Possible duplicate student | Warn on name, birth date and guardian match. Merge is a reviewed, logged action |
| Guardian invitation expired or access revoked | Link fails safely and can be reissued. Revocation ends sessions for that child at once |
| Teacher reassigned mid-year | Old work stays attributed. Access ends on the end date |
| Year closes with work in progress | Checklist blocks closing, or an override cancels the work with a reason |
| Missing mark, zero, absent, exempt | Four different things everywhere, including exports |
| Question edited or deleted after use | The frozen version on the paper is unaffected |
| Mark above maximum or wrong increment | Rejected by UI, API and database |
| Double finalize or double submit | Same result returned, no second effect |
| Online attempt interrupted | Resume with server time and saved answers |
| Wrong topic mapping found later | Fix mapping, supersede evidence, rebuild mastery, log it |
| Topic with no evidence or not taught | Said plainly, never shown as weakness |
| Same question practised again after seeing the answer | Allowed, adds no evidence |
| Upload is corrupt, blurred, rotated, duplicated or incomplete | Clear reason, original kept, retry possible |
| Assistant asked for another class, child, school or unreleased paper | Tool denies it. The reply does not confirm the data exists |
| Hidden instructions in an uploaded file | Ignored, no write tool triggered, logged |
| LLM slow, down or returning invalid output | Timeout, fail over, clear message, no partial writes |
| Notification fails | Retries, then visible as failed. Never sent twice |
| AI paper has wrong totals or an invalid scheme | Validator blocks approval and lists the problems |

## 18. Quality gates and GitHub

### 18.1 Non-negotiable rules (copy into CLAUDE.md)
1. Tenant context comes from the session. Every school-owned table has forced row-level security and composite foreign keys.
2. AI reaches data only through permission-checked tools, and never publishes, finalizes or sends by itself.
3. Marks, attendance and evidence are superseded, never overwritten.
4. Missing evidence is not weakness. Missing marks are not zero.
5. AI, OCR and import output is a draft until a person approves it.
6. Business rules live in services, with tests.
7. No secrets or real student data in Git, logs or prompts.
8. Do not claim done without passing checks. Report failures plainly.

### 18.2 Tests
- **Unit:** calculations and state machines, with property tests (weights preserve totals, order does not change mastery, rebuild equals incremental).
- **Integration:** real PostgreSQL through Testcontainers, connected as `schoolos_app`, not the owner. Never SQLite.
- **Isolation suite:** two seeded schools. Every endpoint, file link, export, job, retrieval call and AI tool is attempted with the other school's IDs. New endpoints are discovered from OpenAPI, so none can be forgotten.
- **Permission matrix:** every role against every permission, as a table-driven test.
- **End to end:** Playwright for the workflows in section 20, plus automated accessibility checks.
- **Coverage:** 90% for assessments, results, learning and permissions, 80% elsewhere.

### 18.3 GitHub workflow
- **Monorepo, trunk-based.** `main` is always deployable. Short-lived branches: `feat/123-marks-grid`, `fix/…`, `chore/…`. Conventional Commits. Squash merge.
- **Issues first.** One milestone per section 19 milestone and one issue per slice, with acceptance criteria. Labels for area, type and priority. A project board: Backlog, Ready, In progress, Review, Done.
- **One slice per pull request**, ideally under 500 changed lines excluding generated files. The template asks for: what and why, screenshots, migration notes, permission and tenancy impact, tests, spec sections touched.
- **You open pull requests. I merge them.** Never push to `main`, force-push a shared branch, merge your own work or bypass a failing check.
- **Actions on every pull request:** lint and types, unit and integration tests, isolation suite, migration up and down, OpenAPI client drift, web build and tests, end-to-end smoke, dependency audit, gitleaks, CodeQL where the plan allows, image build. Use path filters and caching.
- **Harden the pipeline:** pin actions to full commit SHAs, use read-only default tokens and OIDC instead of stored cloud keys. Keep a 14-day dependency cooldown in both uv (`exclude-newer`) and Dependabot (`cooldown`), with exceptions only for urgent security fixes.
- **Protect `main`:** require a pull request and passing checks. Private repositories need a paid GitHub plan for this. If it is unavailable, add local pre-push hooks and tell me about the gap.
- **Releases:** release-please for changelog and tags, images in GHCR tagged by commit, automatic deploy to staging, manual approval for production. Migrations are backward compatible: expand, migrate, contract.
- Include `README`, `CONTRIBUTING`, `SECURITY`, `CODEOWNERS`, issue forms, PR template, `.env.example` and a `Makefile` with `setup`, `dev`, `test`, `lint`, `migrate`, `seed` and `e2e`.

## 19. Milestones

Each milestone ends with a working demo on staging, updated docs, a tagged release and my approval.

| # | Milestone | Delivers | Exit test |
|---|---|---|---|
| 0 | Design | Documents only (section 22) | I approve the design |
| 1 | Foundation | Repo, CI, staging, auth, tenancy, permissions, audit, outbox, files, school registration, principal, app shell | Isolation suite passes. Workflow 1, first half |
| 2 | Academic structure | Years, calendar, grades, divisions, subjects, people, assignments, guardians, enrolment history, bulk import | Workflows 1, 2 and 12 |
| 3 | Curriculum | Topic tree, prerequisites, textbooks with manual structure, mapping, syllabus progress | A teacher sets up one subject by hand in under an hour |
| 4 | Exams and marks | Question bank, papers, marks entry, results, publishing, corrections, topic performance, report cards, core reports | Workflows 4 and 5. Golden tests 1 and 2 |
| 5 | Learning loop | Evidence, mastery, recommendations, practice, student portal and feed | Workflow 7. Golden tests 3 and 4 |
| 6 | Daily operations | Attendance, homework, announcements, notifications, messages, leave, events, parent portal, consent records | Workflows 8 (manual review), 9 (manual entry) and 11 |
| **Pilot** | **One real school** | Security review, restore test, privacy sign-off, training notes, feedback fixes | School completes one full exam cycle |
| 7 | Online assessment | Attempts, timer, auto-marking, teacher queue | Workflow 6 |
| 8 | AI and retrieval | Gateway, tools, approvals, workflows, textbook ingestion, retrieval, teacher and student assistants, paper drafting, evaluations | Workflows 3 and 10. Section 10.6 gates |
| 9 | Document vision | Homework cleaning, register scan, question paper import, figures, optional OMR | Workflows 8 and 9 in full |
| 10 | Scale and automation | Principal and parent assistants, scheduled reports, load test, extra channels, production hardening | Workflow 13 across all features |

The ordering is deliberate. The core loop works with no AI, so the product is useful and testable before it depends on a model, and the AI then has real, verified data to use.

**Not in scope unless I ask:** fees and payments, payroll, transport, library, hostel, timetable generation, native mobile apps, video classes, negative marking, MCP server, microservices, Kubernetes.

**Prompt for each later session:**

> Read CLAUDE.md, docs/STATUS.md and the sections of docs/SPEC.md relevant to Milestone N. Check the code matches STATUS.md. Propose the slices as GitHub issues with schema changes, API contracts, permissions and tests, and wait for my approval. Then build one slice per pull request. Run all checks, fix failures, update STATUS.md, and stop at the end of the milestone with a demo script and a list of anything incomplete.

## 20. Acceptance workflows

Each becomes a Playwright test plus API tests.

1. **School setup:** platform registers a school and principal. The principal sets up year, classes, divisions, subjects, teachers and students.
2. **Teacher assignment:** a teacher with 7A and 7B Mathematics and 8A Science sees exactly those.
3. **Textbook ingestion:** upload, extract chapters, topics, pages and figures, correct them, publish.
4. **Exam creation:** choose syllabus, build a paper, validate, review the key, approve.
5. **Paper marks:** enter question-wise marks with partial marks, save draft, finalize, see totals and topic performance.
6. **Online assessment:** answer, submit, auto-mark and teacher-mark, publish.
7. **Personalized learning:** published evidence produces mastery and suitable cards. Practice then changes them.
8. **Homework:** assign, upload handwritten pages, clean images, review, give feedback, resubmit.
9. **Attendance:** record by hand, import a scanned register with confirmation.
10. **Teacher assistant:** "Find the three topics 7A should revise and prepare a test" returns figures that match reports and a valid draft paper awaiting approval.
11. **Parent portal:** a verified guardian sees only their own children.
12. **History:** switch to a past year, view records, fail to edit them.
13. **Security:** a user from one school cannot reach another's data through the API, files, exports, jobs, retrieval or AI tools.

## 21. Defaults I can change

Use these until I say otherwise. List them in `docs/DECISIONS.md`.

| Question | Default |
|---|---|
| Market and law | India |
| First release | One pilot school, designed for hundreds |
| Interface language | English, translation-ready |
| Who publishes results | Principal, who may delegate |
| When guardians see results | Same time as students |
| Mark increment | 0.5 |
| Attendance | Daily, by class teacher |
| Students' own logins | From the grade the school chooses. Younger children use a guardian's account |
| LLM provider | Two providers behind the gateway, chosen in Milestone 8 by evaluation score and cost |
| Hosting | Docker images on one managed cloud in an Indian region, with managed PostgreSQL |
| Email and SMS | Email from Milestone 6. SMS after the pilot |

## 22. Start now: Milestone 0

Write no application code. Produce:

1. **Repository audit**, or a note that it is empty.
2. **Spec review:** contradictions, risks and gaps you found, plus at most seven questions for me, ordered by impact, each with your recommendation.
3. `docs/ARCHITECTURE.md`: context, container and module diagrams in Mermaid, request path, job path, AI path.
4. `docs/ERD.md`: Mermaid ER diagrams by domain, with keys, constraints, indexes and tenancy for each table. Full detail for Milestones 1 to 5, outline for the rest.
5. `docs/SECURITY.md` and `docs/PRIVACY.md`: threat model, database roles and policies, permission matrix, data inventory, retention, open legal questions.
6. **State machines** for academic year, assessment, marks, homework, approval and workflow.
7. **ADRs** for the choices in section 3 that you confirm or challenge, with versions checked against official sources today.
8. `CLAUDE.md`, `AGENTS.md`, `docs/STATUS.md` with every requirement as Pending, and `docs/DECISIONS.md`.
9. **Milestone 1 plan:** slices as ready-to-create GitHub issues with acceptance criteria.
10. **GitHub setup:** the exact commands and settings you will use. Run them only after I approve.

Then stop, summarize the decisions you need from me, and wait.
