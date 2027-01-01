# Status

<!-- NOW:START (the session hook shows this part) -->
**Milestone:** 0 Design. All documents and the prototype are written. The owner answered the 7 questions on 2027-01-01 (D-023 to D-027). The prototype now shows every area of the plan (D-028).
**State:** STOP GATE. Waiting for the owner's words "milestone 0 approved". No product code may be written before that.
**Next step:** the owner tries the full prototype and approves milestone 0. Then milestone 1, slice 1 (`docs/MILESTONE_1.md`).
**Blocked by the owner:** approval of milestone 0.
**Updated:** 2027-01-01
<!-- NOW:END -->

## How to use this file

- States: **Pending** = not started. **Partial** = some of it works, the note says what is missing. **Done** = every point of "a slice is done when" in SPEC section 2 is true, with the pull request.
- **Prototype** is not a state. A screen in `prototype/` never makes a requirement Partial or Done.
- Every pull request updates this file. `node scripts/check-docs.mjs` checks it.

## Milestone 0 Design

| ID | Requirement | Spec | State | PR or note |
| --- | --- | --- | --- | --- |
| R-0.01 | Repository audit | 22.1 | Done | Local commit, waits for approval |
| R-0.02 | Spec review and questions | 22.2 | Done | Local commit, waits for approval |
| R-0.03 | Architecture document | 22.3 | Done | Local commit, waits for approval |
| R-0.04 | Database map | 22.4 | Done | Local commit, waits for approval |
| R-0.05 | Security and privacy documents | 22.5 | Done | Local commit, waits for approval |
| R-0.06 | State machines | 22.6 | Done | Local commit, waits for approval |
| R-0.07 | ADRs with checked versions | 22.7 | Done | Local commit, waits for approval |
| R-0.08 | CLAUDE, AGENTS, STATUS, DECISIONS | 22.8 | Done | Local commit, waits for approval |
| R-0.09 | Milestone 1 plan | 22.9 | Done | Local commit, waits for approval |
| R-0.10 | GitHub setup commands | 22.10 | Done | Local commit, waits for approval |
| R-0.11 | Prototype of the core loop and of every area (asked by the owner) | D-002, D-028 | Done | Local commit, waits for approval |
| R-0.12 | Lessons in simple English (asked by the owner) | D-006 | Done | Local commit, waits for approval |

## Milestone 1 Foundation

| ID | Requirement | Spec | State | PR or note |
| --- | --- | --- | --- | --- |
| R-1.01 | Repository layout, tools, lockfiles, Makefile | 4, 18.3 | Pending | |
| R-1.02 | CI with all checks, pinned actions | 18.3 | Pending | |
| R-1.03 | Settings, structured logs, traces, error format | 3, 15 | Pending | |
| R-1.04 | Database roles, migrations, forced row-level security | 5.1 | Pending | |
| R-1.05 | Catalogue test for the tenant wall | 5.1 | Pending | |
| R-1.06 | RequestContext from the session only | 5.1 | Pending | |
| R-1.07 | Sign-in, sessions, CSRF, Argon2id, two steps | 5.2 | Pending | |
| R-1.08 | Student login with school code | 5.2 | Pending | |
| R-1.09 | Basic email channel (proposed, D-016) | 5.2 | Pending | |
| R-1.10 | Permissions, policies, permission matrix test | 5.3, 18.2 | Pending | |
| R-1.11 | Audit log, append-only | 15 | Pending | |
| R-1.12 | Outbox, dispatcher, Celery worker | 3 | Pending | |
| R-1.13 | Idempotency keys, rate limits, 409 with current value | 15 | Pending | |
| R-1.14 | Files: signed links, scan, tenant paths | 5.1, 15 | Pending | |
| R-1.15 | School registration, approval, suspension, limits | 5.3 | Pending | |
| R-1.16 | First principal, invitation, last principal protected | 5.3 | Pending | |
| R-1.17 | Support access with approval | 5.3 | Pending | |
| R-1.18 | App shell: five homes, switch of school and role, light and dark, texts outside the code | 14 | Pending | |
| R-1.19 | Isolation suite from OpenAPI with two schools | 18.2 | Pending | |
| R-1.20 | Generated API client without drift | 3 | Pending | |
| R-1.21 | Staging and release process | 18.3 | Pending | |
| R-1.22 | Backup and restore test | 15 | Pending | |
| R-1.23 | Synthetic sample data | 16 | Pending | |

## Milestone 2 Academic structure

| ID | Requirement | Spec | State | PR or note |
| --- | --- | --- | --- | --- |
| R-2.01 | Academic years, close and reopen, checklist | 6 | Pending | |
| R-2.02 | Terms and school calendar | 6 | Pending | |
| R-2.03 | Grades, divisions, subjects, electives, branches | 6 | Pending | |
| R-2.04 | Students, staff, guardians | 5.2, 6 | Pending | |
| R-2.05 | Dated enrolments and transfers, no overlap | 6 | Pending | |
| R-2.06 | Teacher and class teacher assignments, cover | 6 | Pending | |
| R-2.07 | Promotion, split and merge with preview | 6 | Pending | |
| R-2.08 | Import from Excel and CSV with dry run | 6 | Pending | |
| R-2.09 | Guardian invitation and verified link | 5.2, 5.3 | Pending | |
| R-2.10 | Double check and reviewed merge of students | 17 | Pending | |
| R-2.11 | Past years are read-only with a banner | 6, 14 | Pending | |
| R-2.12 | Consent table (proposed, D-016) | 16 | Pending | |
| R-2.13 | Delegated school admin role | 5.3 | Pending | |
| R-2.14 | School transfer, with optional import of a transfer document | 6 | Pending | |

## Milestone 3 Curriculum

| ID | Requirement | Spec | State | PR or note |
| --- | --- | --- | --- | --- |
| R-3.01 | Topic tree with stable identity | 7 | Pending | |
| R-3.02 | Prerequisites without circles | 7 | Pending | |
| R-3.03 | Merge and split of topics | 7 | Pending | |
| R-3.04 | Textbooks, editions, parts, sections by hand | 7 | Pending | |
| R-3.05 | Map sections to topics, change of edition | 7 | Pending | |
| R-3.06 | Syllabus plan and progress, late rule, comparison | 7 | Pending | |

## Milestone 4 Exams and marks

| ID | Requirement | Spec | State | PR or note |
| --- | --- | --- | --- | --- |
| R-4.01 | Question bank, versions, parts, rubrics, all types | 8.1 | Pending | |
| R-4.02 | Maths, images and tables on screen and in PDF | 8.1 | Pending | |
| R-4.03 | Topic weights add up to exactly 1 | 8.1 | Pending | |
| R-4.04 | Secure and practice flag | 8.1 | Pending | |
| R-4.05 | Papers, sections, choice rules, states, frozen versions | 8.2 | Pending | |
| R-4.06 | Paper validator, errors and warnings | 8.2 | Pending | |
| R-4.07 | Three separate PDFs | 8.2 | Pending | |
| R-4.08 | Five separate tables for marks | 8.3 | Pending | |
| R-4.09 | Mark states, absent, grace marks | 8.3 | Pending | |
| R-4.10 | Marks grid and one-student form, keyboard, paste | 8.4 | Pending | |
| R-4.11 | Autosave, offline drafts, conflict of two teachers | 8.4 | Pending | |
| R-4.12 | Finalize and publish as two steps | 8.4 | Pending | |
| R-4.13 | Decimal calculation, topic roll-up | 8.6 | Pending | |
| R-4.14 | Corrections, wrong key, re-evaluation | 8.7 | Pending | |
| R-4.15 | Report cards, grading scales, stored snapshot | 8.8 | Pending | |
| R-4.16 | Core reports with export | 13 | Pending | |
| R-4.17 | Question analytics from 30 attempts | 9.5 | Pending | |
| R-4.18 | Approval requests with payload hash, used by corrections (D-016) | 10.3 | Pending | |
| R-4.19 | Students type own marks when the teacher allows it, check by paper total (D-024) | 8.4 | Pending | |
| R-4.20 | Blank answers in totals and topics (D-023) | 8.3 | Pending | |

## Milestone 5 Learning loop

| ID | Requirement | Spec | State | PR or note |
| --- | --- | --- | --- | --- |
| R-5.01 | Evidence ledger, occasions, source weights | 9.1 | Pending | |
| R-5.02 | Staff and family projections | 9.1 | Pending | |
| R-5.03 | Mastery with partial credit, four states | 9.2 | Pending | |
| R-5.04 | Rebuild gives the same result as step by step | 9.1, 18.2 | Pending | |
| R-5.05 | Recommendations: eligibility, rank, labels | 9.3 | Pending | |
| R-5.06 | Finite daily feed with pictures | 9.4 | Pending | |
| R-5.07 | Practice with hints and objective marking | 9.4, 8.5 | Pending | |
| R-5.08 | Teacher can pin, hide, reorder | 9.4 | Pending | |
| R-5.09 | Model versions, trends, no ML without an ADR | 9.5 | Pending | |
| R-5.10 | Student portal | 14 | Pending | |
| R-5.12 | Practice card for topics left blank (D-023) | 9.3 | Pending | |
| R-5.11 | Flag for estimates without new evidence for 120 days | 9.2 | Pending | |

## Milestone 6 Daily operations

| ID | Requirement | Spec | State | PR or note |
| --- | --- | --- | --- | --- |
| R-6.01 | Attendance, corrections, leave pre-fill, alerts | 12, 9.5 | Pending | |
| R-6.02 | Homework with versions and review | 12 | Pending | |
| R-6.03 | Announcements | 12 | Pending | |
| R-6.04 | Notifications: dedupe, retries, quiet hours | 12 | Pending | |
| R-6.05 | Messages, requests, meetings, leave | 12 | Pending | |
| R-6.06 | Events | 12 | Pending | |
| R-6.07 | Parent portal | 14 | Pending | |
| R-6.08 | Consent screens and family data requests | 16 | Pending | |
| R-6.09 | Principal home with outstanding work | 5.3, 14 | Pending | |
| R-6.10 | Reports: attendance, homework, syllabus, learning progress, school overview | 13 | Pending | |
| R-6.11 | Retention periods and the nightly deletion job | 16 | Pending | |
| R-6.12 | Resumable uploads and image compression before upload | 14 | Pending | |

## Milestone P Pilot

| ID | Requirement | Spec | State | PR or note |
| --- | --- | --- | --- | --- |
| R-P.01 | External security review | 19 | Pending | |
| R-P.02 | Restore test on staging | 15, 19 | Pending | |
| R-P.03 | Lawyer confirms privacy | 16 | Pending | |
| R-P.04 | Training notes and feedback fixes | 19 | Pending | |
| R-P.05 | Baseline and results: minutes per class for marks | 19 | Pending | |
| R-P.06 | Certificates and school documents (after the pilot) | 12 | Pending | |

## Milestone 7 Online assessment

| ID | Requirement | Spec | State | PR or note |
| --- | --- | --- | --- | --- |
| R-7.01 | Attempts, server timer, autosave, resume | 8.5 | Pending | |
| R-7.02 | Submit once, auto-submit | 8.5 | Pending | |
| R-7.03 | Automatic marking and teacher queue | 8.5 | Pending | |

## Milestone 8 AI and retrieval

| ID | Requirement | Spec | State | PR or note |
| --- | --- | --- | --- | --- |
| R-8.01 | Gateway, tiers, failover, budgets, kill switch | 10.2 | Pending | |
| R-8.02 | Typed tools over the same services | 10.2 | Pending | |
| R-8.03 | One runtime, teacher and student assistants | 10.1 | Pending | |
| R-8.04 | Every number matches a tool result | 10.2 | Pending | |
| R-8.05 | Approval requests and workflows | 10.3 | Pending | |
| R-8.06 | Textbook ingestion with teacher review | 7 | Pending | |
| R-8.07 | Hybrid search with page citation | 10.4 | Pending | |
| R-8.08 | Student safeguards | 10.5 | Pending | |
| R-8.09 | Evaluation sets and release gates in CI | 10.6 | Pending | |
| R-8.10 | Paper drafting workflow | 10.3 | Pending | |
| R-8.11 | Names replaced before a provider sees them | 10.2 | Pending | |
| R-8.12 | School circulars: classification and summary | 10.1 | Pending | |
| R-8.13 | Report writing workflow | 10.1 | Pending | |

## Milestone 9 Document vision

| ID | Requirement | Spec | State | PR or note |
| --- | --- | --- | --- | --- |
| R-9.01 | Homework photos | 11 | Pending | |
| R-9.02 | Attendance registers | 11 | Pending | |
| R-9.03 | Question paper import | 11 | Pending | |
| R-9.04 | Textbook figures | 11 | Pending | |
| R-9.05 | OMR (optional) | 11 | Pending | |

## Milestone 10 Scale and automation

| ID | Requirement | Spec | State | PR or note |
| --- | --- | --- | --- | --- |
| R-10.01 | Principal and parent assistants | 10.1 | Pending | |
| R-10.02 | Scheduled reports | 13 | Pending | |
| R-10.03 | Load test against the targets | 15 | Pending | |
| R-10.04 | SMS, WhatsApp, push | 12 | Pending | |
| R-10.05 | Production hardening | 15, 16 | Pending | |

## Golden tests (SPEC 8.6, 9.2, 9.3)

| ID | Test | Milestone | State | PR or note |
| --- | --- | --- | --- | --- |
| G-1 | Topic scores and total | 4 | Pending | Passes in the prototype engine only |
| G-2 | Split weights | 4 | Pending | Passes in the prototype engine only |
| G-3 | Mastery | 5 | Pending | Passes in the prototype engine only |
| G-4 | Recommendations | 5 | Pending | Passes in the prototype engine only |

## Difficult cases (SPEC 17)

| ID | Case | Milestone | State | PR or note |
| --- | --- | --- | --- | --- |
| C-01 | School without an active principal | 1 | Pending | |
| C-02 | Several roles or schools | 1 | Pending | |
| C-03 | Possible double student | 2 | Pending | |
| C-04 | Guardian invitation expired or access revoked | 2 | Pending | |
| C-05 | Teacher reassigned in the middle of the year | 2 | Pending | |
| C-06 | Year closes with open work | 2 | Pending | |
| C-07 | Missing, zero, absent and exempt are different | 4 | Pending | |
| C-08 | Question changed or deleted after use | 4 | Pending | |
| C-09 | Mark above the maximum or wrong step | 4 | Pending | |
| C-10 | Double finalize or submit | 4 | Pending | |
| C-11 | Online attempt interrupted | 7 | Pending | |
| C-12 | Wrong topic mapping found later | 5 | Pending | |
| C-13 | Topic without evidence or not taught | 5 | Pending | |
| C-14 | Same question again after seeing the answer | 5 | Pending | |
| C-15 | Bad upload | 6 | Pending | |
| C-16 | Assistant asked for data outside the permission | 8 | Pending | |
| C-17 | Hidden instructions in a file | 8 | Pending | |
| C-18 | AI slow, down or invalid | 8 | Pending | |
| C-19 | Notification fails | 6 | Pending | |
| C-20 | AI paper with wrong totals | 8 | Pending | |

## Acceptance workflows (SPEC 20)

| ID | Workflow | Milestone | State | PR or note |
| --- | --- | --- | --- | --- |
| W-01 | School setup | 1, 2 | Pending | |
| W-02 | Teacher assignment | 2 | Pending | |
| W-03 | Textbook ingestion | 8 | Pending | |
| W-04 | Exam creation | 4 | Pending | |
| W-05 | Paper marks | 4 | Pending | |
| W-06 | Online assessment | 7 | Pending | |
| W-07 | Personalised learning | 5 | Pending | |
| W-08 | Homework | 6, 9 | Pending | |
| W-09 | Attendance | 6, 9 | Pending | |
| W-10 | Teacher assistant | 8 | Pending | |
| W-11 | Parent portal | 6 | Pending | |
| W-12 | History | 2 | Pending | |
| W-13 | Security | all | Pending | |

## Numbers that prove the value

Write the "before" number first. Without it there is no proof of value.

| Number | Before (paper) | After | When |
| --- | --- | --- | --- |
| Minutes to enter and add up marks for one class | Not measured | | Pilot |
| Minutes for one class when students type their own marks | Not measured | | Pilot |
| Days from the exam to published results | Not measured | | Pilot |
| Mistakes in totals for each 100 papers | Not measured | | Pilot |
| Students who practise a recommended topic within a week | 0 | | Milestone 5 |
| AI cost for each teacher and month | 0 | | Milestone 8 |
