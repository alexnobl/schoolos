# State machines

A state machine says which steps are allowed. Everything that is not drawn is refused with `409`. Each change writes an audit row in the same transaction.

## 1. Academic year

```mermaid
stateDiagram-v2
  [*] --> PLANNED
  PLANNED --> ACTIVE: principal starts it, no other active year
  ACTIVE --> CLOSED: checklist is clean or overridden with a reason
  CLOSED --> ACTIVE: principal reopens with a reason
```

Checklist: unfinished marks, open online attempts, waiting approvals, students without a promotion decision. A closed year is read-only. Reopening is possible only if no other year is active.

## 2. Assessment

```mermaid
stateDiagram-v2
  [*] --> DRAFT
  DRAFT --> IN_REVIEW: teacher sends
  IN_REVIEW --> DRAFT: reviewer returns with a note
  IN_REVIEW --> APPROVED: validator has no errors, versions are frozen
  APPROVED --> MARKS_OPEN: exam was held
  MARKS_OPEN --> FINALIZED: no pending marks
  FINALIZED --> PUBLISHED: principal or delegate
  DRAFT --> CANCELLED
  IN_REVIEW --> CANCELLED
  APPROVED --> CANCELLED: with a reason
  MARKS_OPEN --> CANCELLED: with a reason
```

`CANCELLED` is an addition to the spec. Section 17 needs it for "year closes with work in progress" (D-020). With several divisions, `FINALIZED` and `PUBLISHED` are stored for each division (`assessment_divisions`), so 7A does not wait for 7B. The state of the assessment is the state of its slowest division.

## 3. Question mark

```mermaid
stateDiagram-v2
  [*] --> PENDING
  PENDING --> AWARDED: number from 0 to the maximum
  PENDING --> NOT_ATTEMPTED
  PENDING --> EXEMPT: with a reason
  AWARDED --> PENDING: cleared while marks are open
  NOT_ATTEMPTED --> PENDING: cleared while marks are open
  EXEMPT --> PENDING: cleared while marks are open
```

After `FINALIZED` a mark is locked. Then only a correction can add a new version. "Absent" is not a mark state. It belongs to the student in `assessment_participants`.

## 4. Mark correction

```mermaid
stateDiagram-v2
  [*] --> REQUESTED
  REQUESTED --> APPROVED: another person approves
  REQUESTED --> REJECTED
  REQUESTED --> WITHDRAWN: requester takes it back
  APPROVED --> APPLIED: new mark, new result version, evidence superseded
```

`APPROVED` to `APPLIED` happens in one transaction. The person who asks cannot approve.

## 4b. Marks typed by a student (D-024)

```mermaid
stateDiagram-v2
  [*] --> DRAFT: teacher allowed typing for this class and exam
  DRAFT --> WAITING: student sends, every question has a mark or N
  WAITING --> SENT_BACK: teacher asks to check again
  SENT_BACK --> WAITING: new version
  WAITING --> ACCEPTED: paper total is the same, teacher accepts
  DRAFT --> CLOSED: teacher switches typing off or enters the marks
  SENT_BACK --> CLOSED: teacher switches typing off or enters the marks
  WAITING --> CLOSED: teacher switches typing off or enters the marks
```

Only `ACCEPTED` writes into `question_marks`. Before that, no total, topic or learning card uses these numbers.

## 5. Question version

```mermaid
stateDiagram-v2
  [*] --> DRAFT
  DRAFT --> IN_REVIEW
  IN_REVIEW --> DRAFT: changes needed
  IN_REVIEW --> APPROVED
  APPROVED --> RETIRED
```

An approved version never changes. An edit creates a new version in `DRAFT`.

## 6. Homework for one student

```mermaid
stateDiagram-v2
  [*] --> ASSIGNED
  ASSIGNED --> SUBMITTED
  SUBMITTED --> RESUBMIT_REQUESTED: teacher asks
  RESUBMIT_REQUESTED --> SUBMITTED: new version
  SUBMITTED --> REVIEWED: accepted or scored
  ASSIGNED --> MISSED: deadline passed, late work not allowed
  ASSIGNED --> EXCUSED: with a reason
```

"Late" is a flag on the submission, not a state. Only scored work becomes evidence.

## 7. Approval request

```mermaid
stateDiagram-v2
  [*] --> WAITING
  WAITING --> APPROVED
  WAITING --> REJECTED
  WAITING --> EXPIRED: time is over
  WAITING --> CANCELLED: requester or closed year
  APPROVED --> EXECUTED: permission checked again, payload hash is the same
  APPROVED --> FAILED: a check did not pass, nothing was changed
```

`EXECUTED` can happen once only. A second click returns the first result.

## 8. Workflow run and step

```mermaid
stateDiagram-v2
  [*] --> QUEUED
  QUEUED --> RUNNING
  RUNNING --> WAITING_FOR_PERSON: needs review
  WAITING_FOR_PERSON --> RUNNING: person decided
  RUNNING --> SUCCEEDED
  RUNNING --> FAILED: all retries used
  FAILED --> QUEUED: person starts it again, finished steps are kept
  QUEUED --> CANCELLED
  RUNNING --> CANCELLED
  WAITING_FOR_PERSON --> CANCELLED
```

## 9. School

```mermaid
stateDiagram-v2
  [*] --> SETUP
  SETUP --> ACTIVE: approved and has an active principal
  ACTIVE --> SUSPENDED: platform admin, with a reason
  SUSPENDED --> ACTIVE
```

The last active principal cannot be removed before a replacement is assigned.
