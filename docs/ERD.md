# Database map (ERD)

Status: design for approval. Milestones 1 to 5 in full detail, the rest as an outline.

## 1. Rules for every table

- **Key:** `id uuid DEFAULT uuidv7()`. **Times:** `timestamptz` in UTC.
- **Every table also has** `created_at, created_by, updated_at, updated_by`. Append-only tables have only `created_at, created_by`. These columns are not repeated below.
- **Tenancy S (school-owned):** `school_id uuid NOT NULL`, `UNIQUE (school_id, id)`, forced row-level security with the policy of SPEC 5.1. All foreign keys to other S tables are composite: `(school_id, x_id)`. Written below as `→ table`.
- **Tenancy G (global):** forced row-level security too, but with its own policy, listed in `SECURITY.md` section 4.
- **Append-only (AO):** `schoolos_app` gets only INSERT and SELECT. CI checks the list in section 9.
- **CHECK and empty values:** a CHECK passes when a value is empty. So each rule says what happens then.
- **Foreign keys** use `ON DELETE RESTRICT`. We archive with `status`, we do not delete.
- **Indexes:** every foreign key has an index that starts with `school_id`. Only additional indexes are listed.
- **Marks and weights** are `numeric`. Marks `numeric(6,2)`, weights `numeric(5,4)`.
- **Dated rows** have `valid_from date NOT NULL` and `valid_to date` (empty = still valid, last day included). "No overlap" means `EXCLUDE USING gist (school_id WITH =, … WITH =, daterange(valid_from, valid_to, '[]') WITH &&)`.
- **States** are `text` with a `CHECK`. Allowed steps are in `STATE_MACHINES.md`.

## 2. Identity and platform (milestone 1)

```mermaid
erDiagram
  users ||--o{ sessions : has
  users ||--o{ school_memberships : has
  schools ||--o{ school_memberships : has
  schools ||--o{ school_branches : has
  school_memberships ||--o{ membership_roles : has
  roles ||--o{ membership_roles : given
  roles ||--o{ role_permissions : has
  permissions ||--o{ role_permissions : in
  schools ||--o{ invitations : sends
  schools ||--o{ support_access_grants : allows
  schools ||--o{ files : owns
  schools ||--o{ outbox_events : writes
  schools ||--o{ audit_logs : writes
```

| Table | T | Columns | Constraints and indexes |
| --- | --- | --- | --- |
| `users` | G | `email?`, `phone?`, `display_name`, `is_platform_admin`, `status`, `locale` | `UNIQUE (lower(email))` where not null. The app may update only `display_name`, `phone`, `locale` (column rights) |
| `user_credentials` | G | `user_id`, `password_hash?`, `totp_secret_enc?`, `changed_at` | `UNIQUE (user_id)`. No rights for `schoolos_app`. Only functions of `schoolos_auth` read it |
| `student_logins` | S | `user_id`, `username`, `status` | `UNIQUE (school_id, lower(username))`, `UNIQUE (user_id)` |
| `recovery_codes` | G | `user_id`, `code_hash`, `used_at?` | Single use |
| `sessions` | G | `user_id`, `token_hash bytea`, `active_membership_id?`, `csrf_hash`, `expires_at`, `last_seen_at`, `revoked_at?`, `user_agent`, `ip_prefix` | `UNIQUE (token_hash)`, index `(user_id) WHERE revoked_at IS NULL` |
| `schools` | G | `name`, `code`, `status`, `timezone`, `plan`, `limits jsonb`, `settings jsonb` | `UNIQUE (lower(code))`, `CHECK status IN (SETUP, ACTIVE, SUSPENDED)` |
| `school_branches` | S | `name`, `is_default`, `status` | One default: `UNIQUE (school_id) WHERE is_default` |
| `school_memberships` | G | `user_id`, `school_id`, `status`, `valid_from`, `valid_to?` | `UNIQUE (school_id, id)`, `UNIQUE (user_id, school_id) WHERE status = 'ACTIVE'` |
| `membership_roles` | S | → school_memberships, `role_id` | `UNIQUE (school_id, membership_id, role_id)`. A trigger accepts only built-in roles or roles of the same school. The last principal is protected in the service with a row lock |
| `roles` | G | `school_id?` (empty = built in), `key`, `name` | `UNIQUE NULLS NOT DISTINCT (school_id, key)` |
| `permissions` | G | `key`, `description` | `UNIQUE (key)`, filled by migrations |
| `role_permissions` | G | `school_id?`, `role_id`, `permission_id` | `UNIQUE (role_id, permission_id)`. A trigger keeps `school_id` equal to the role's |
| `invitations` | S | `kind`, `email?`, `phone?`, `token_hash`, `target_id?`, `role_id?`, `expires_at`, `accepted_at?`, `revoked_at?` | `UNIQUE (token_hash)` |
| `support_access_grants` | S | `requested_by`, `reason`, `approved_by?`, `starts_at?`, `ends_at?`, `revoked_at?` | `CHECK (approved_by IS NULL OR (starts_at IS NOT NULL AND ends_at IS NOT NULL AND ends_at <= starts_at + interval '8 hours'))` |
| `files` | S | `object_key`, `original_name`, `mime`, `size_bytes`, `sha256`, `scan_status`, `purpose`, `status` | `UNIQUE (object_key)`, `CHECK (object_key LIKE 'schools/' || school_id || '/%')`, index `(school_id, sha256)` |
| `outbox_events` | S | `type`, `payload jsonb`, `dedupe_key`, `available_at`, `sent_at?`, `attempts`, `last_error?` | `UNIQUE (school_id, dedupe_key)`, index `(available_at) WHERE sent_at IS NULL`. Payload holds IDs, no names |
| `idempotency_keys` | S | `user_id`, `key`, `route`, `request_hash`, `response_status?`, `response_body?`, `expires_at` | `UNIQUE (school_id, user_id, route, key)` |
| `audit_logs` | S | `actor_user_id?`, `actor_role`, `action`, `entity_type`, `entity_id`, `before jsonb?`, `after jsonb?`, `reason?`, `request_id` | AO. For personal fields only the field name is stored, never the value. Index `(school_id, created_at DESC)`, `(school_id, entity_type, entity_id)` |
| `platform_audit_logs` | G | Same without `school_id` | AO. Actions of platform admins outside a school |
| `platform_outbox_events` | G | Same as `outbox_events` without `school_id` | Emails that belong to no school, for example password reset |

`user_credentials`, `membership_roles`, `student_logins`, `recovery_codes`, `platform_audit_logs` and `platform_outbox_events` are additions to the table list in SPEC 15.

## 3. Academic structure and people (milestone 2)

```mermaid
erDiagram
  academic_years ||--o{ terms : has
  academic_years ||--o{ calendar_days : has
  academic_years ||--o{ divisions : has
  grades ||--o{ divisions : has
  grades ||--o{ grade_subjects : teaches
  subjects ||--o{ grade_subjects : in
  students ||--o{ student_enrollments : has
  divisions ||--o{ student_enrollments : in
  student_enrollments ||--o{ student_subjects : takes
  subjects ||--o{ student_subjects : in
  staff_profiles ||--o{ teacher_assignments : has
  divisions ||--o{ teacher_assignments : in
  subjects ||--o{ teacher_assignments : for
  staff_profiles ||--o{ class_teacher_assignments : has
  divisions ||--o{ class_teacher_assignments : in
  students ||--o{ student_guardians : has
  guardians ||--o{ student_guardians : has
  student_guardians ||--o{ guardian_permissions : has
  student_guardians ||--o{ consents : gives
```

| Table | T | Columns | Constraints and indexes |
| --- | --- | --- | --- |
| `academic_years` | S | `name`, `starts_on`, `ends_on`, `status` | One active: `UNIQUE (school_id) WHERE status = 'ACTIVE'`. No overlap of dates in a school. `CHECK (starts_on < ends_on)` |
| `terms` | S | → academic_years, `name`, `starts_on`, `ends_on` | No overlap in a year |
| `calendar_days` | S | → academic_years, → school_branches?, `day`, `kind`, `note?` | `UNIQUE NULLS NOT DISTINCT (school_id, branch_id, day)`, `kind IN (WORKING, HOLIDAY, HALF)` |
| `grades` | S | `name`, `sort`, `status` | `UNIQUE (school_id, name)` |
| `subjects` | S | `name`, `code`, `status` | `UNIQUE (school_id, code)` |
| `grade_subjects` | S | → grades, → subjects, `is_elective` | `UNIQUE (school_id, grade_id, subject_id)` |
| `divisions` | S | → academic_years, → grades, → school_branches, `name`, `status` | `UNIQUE (school_id, academic_year_id, grade_id, branch_id, name)` |
| `students` | S | `user_id?`, `admission_no`, `full_name`, `birth_date?`, `status`, `merged_into?` | `UNIQUE (school_id, admission_no)`. Trigram index on `full_name` for the double check |
| `student_enrollments` | S | → students, → academic_years, → divisions, `roll_no?`, `valid_from`, `valid_to?`, `end_reason?` | No overlap for each student. The division must be of the same year: composite key with `academic_year_id` |
| `student_subjects` | S | → student_enrollments, → subjects, `valid_from`, `valid_to?` | No overlap for each enrolment and subject |
| `promotion_batches`, `promotion_items` | S | From year, to year, `status`; → students, `decision`, → divisions? | `UNIQUE (school_id, batch_id, student_id)`. Decision: promote, repeat, transfer out, leave |
| `staff_profiles` | S | `user_id?`, `employee_no`, `full_name`, `status` | `UNIQUE (school_id, employee_no)` |
| `teacher_assignments` | S | → staff_profiles, → divisions, → subjects, `kind`, `valid_from`, `valid_to?` | No overlap for same teacher, division, subject. `kind IN (MAIN, CO_TEACHER, COVER)` |
| `class_teacher_assignments` | S | → staff_profiles, → divisions, `kind`, `valid_from`, `valid_to?` | No overlap for each division `WHERE kind = 'PRIMARY'` |
| `guardians` | S | `user_id?`, `full_name`, `phone?`, `email?`, `status` | Index on phone and email for the double check |
| `student_guardians` | S | → students, → guardians, `relation`, `verified_at?`, `revoked_at?` | `UNIQUE (school_id, student_id, guardian_id) WHERE revoked_at IS NULL` |
| `guardian_permissions` | S | → student_guardians, `permission`, `allowed` | `UNIQUE (school_id, student_guardian_id, permission)` |
| `consents` | S | → student_guardians, `purpose`, `text_version`, `decision`, `proof`, `decided_at` | AO. Points to the link of child and guardian, so nobody can consent for another child. The newest row for each purpose counts |
| `import_batches`, `import_rows` | S | `kind`, → files, `status`; `row_no`, `raw jsonb`, `errors jsonb`, `result_id?` | `UNIQUE (school_id, batch_id, row_no)`. Raw rows are deleted 30 days after commit |

## 4. Curriculum (milestone 3)

```mermaid
erDiagram
  curriculum_topics ||--o{ curriculum_topics : contains
  curriculum_topics ||--o{ topic_prerequisites : needs
  textbooks ||--o{ textbook_editions : has
  textbook_editions ||--o{ textbook_parts : has
  textbook_parts ||--o{ textbook_sections : has
  textbook_sections ||--o{ section_topics : covers
  curriculum_topics ||--o{ section_topics : covered
  teacher_assignments ||--o{ syllabus_progress : tracks
  curriculum_topics ||--o{ syllabus_progress : tracked
  grade_subjects ||--o{ curriculum_topics : has
```

| Table | T | Columns | Constraints and indexes |
| --- | --- | --- | --- |
| `curriculum_topics` | S | → grade_subjects, `parent_id?` → curriculum_topics, `level`, `name`, `objectives jsonb`, `importance numeric(3,2)`, `sort`, `status`, `verified_at?` | `level IN (UNIT, TOPIC, SUBTOPIC)`. Parent has the same grade and subject (composite key). `importance` from 0 to 1 |
| `topic_prerequisites` | S | → curriculum_topics `topic_id`, → curriculum_topics `requires_id` | `UNIQUE (school_id, topic_id, requires_id)`, `CHECK (topic_id <> requires_id)`. Circles are refused in the service, with a lock for each school |
| `topic_changes` | S | `kind (MERGE, SPLIT)`, `from_ids`, `to_ids`, `rule jsonb`, `reason` | AO. Drives the remapping of evidence |
| `textbooks` | S | → grade_subjects, `title`, `publisher?`, `status` | |
| `textbook_editions` | S | → textbooks, `edition`, `year?`, → files?, `rights_confirmed_by`, `rights_confirmed_at`, `status` | `UNIQUE (school_id, textbook_id, edition)` |
| `textbook_parts` | S | → textbook_editions, `name`, `sort` | |
| `textbook_sections` | S | → textbook_parts, `parent_id?`, `kind (CHAPTER, SECTION)`, `title`, `pdf_page_from?`, `pdf_page_to?`, `printed_from?`, `printed_to?`, `sort`, `verified_at?` | `CHECK (pdf_page_from <= pdf_page_to)` |
| `section_topics` | S | → textbook_sections, → curriculum_topics | `UNIQUE (school_id, section_id, topic_id)` |
| `division_textbooks` | S | → divisions, → subjects, → textbook_editions | `UNIQUE (school_id, division_id, subject_id, edition_id)` |
| `textbook_figures`, `content_chunks` | S | Outline. Filled in M8 and M9 | `content_chunks` has `embedding vector`, `embedding_model`, `embedding_version`, `tsv` |
| `syllabus_plans` | S | → divisions, → subjects, `status` | `UNIQUE (school_id, division_id, subject_id)`. Groups the assignments of one class for the comparison |
| `syllabus_progress` | S | → syllabus_plans, → teacher_assignments, → curriculum_topics, `status`, `planned_from?`, `planned_to?`, `actual_from?`, `actual_to?`, `notes?` | `UNIQUE (school_id, teacher_assignment_id, topic_id)`. A new teacher gets a copy of the open plan. A topic is "taught" for a class when any assignment of that class and subject completed it |

## 5. Questions, exams and marks (milestone 4)

```mermaid
erDiagram
  questions ||--o{ question_versions : has
  question_versions ||--o{ question_parts : has
  question_parts ||--o{ question_topics : tests
  curriculum_topics ||--o{ question_topics : tested
  question_parts ||--o{ rubrics : has
  assessments ||--o{ assessment_divisions : for
  assessments ||--o{ assessment_sections : has
  assessment_sections ||--o{ assessment_questions : has
  question_versions ||--o{ assessment_questions : frozen
  assessments ||--o{ assessment_participants : has
  assessment_participants ||--o{ question_marks : gets
  assessment_questions ||--o{ question_marks : for
  question_marks ||--o{ question_evaluations : from
  question_marks ||--o{ mark_corrections : changed
  assessment_participants ||--o{ assessment_results : has
  assessments ||--o{ result_publications : has
  assessment_participants ||--o{ mark_submissions : proposes
  mark_submissions ||--o{ mark_submission_items : has
```

| Table | T | Columns | Constraints and indexes |
| --- | --- | --- | --- |
| `questions` | S | → grade_subjects, `exposure (SECURE, PRACTICE)`, `status`, `current_version_id?`, `source` | Index `(school_id, exposure, status)` |
| `question_versions` | S | → questions, `version_no`, `type`, `content jsonb`, `difficulty`, `explanation?`, `status`, `content_hash`, `approved_by?`, `approved_at?` | `UNIQUE (school_id, question_id, version_no)`. A trigger blocks changes to content after approval. Trigram index on the text for near doubles |
| `question_parts` | S | → question_versions, `parent_id?`, `label`, `max_marks?`, `answer_key jsonb?`, `sort` | Only leaves have `max_marks > 0`. A simple question has one part. `UNIQUE (school_id, version_id, id)` and `UNIQUE (school_id, id, max_marks)` as targets for marks |
| `question_topics` | S | → question_parts, → curriculum_topics, `weight`, `mapping_version`, `verified_at?`, `superseded_at?` | `CHECK (weight > 0 AND weight <= 1)`. Sum is exactly 1 for each leaf part: deferred constraint trigger (D-019) |
| `rubrics` | S | → question_parts, `points jsonb`, `alternatives jsonb`, `mistakes jsonb`, `notes?` | `UNIQUE (school_id, part_id)` |
| `assessments` | S | → academic_years, → grade_subjects, → terms?, `type`, `name`, `held_on?`, `status`, `mark_step`, `total_marks` | Index `(school_id, academic_year_id, status)` |
| `assessment_divisions` | S | → assessments, → divisions, `marks_status`, `student_typing (default false)`, `typing_allowed_by?`, `finalized_by?`, `finalized_at?` | `UNIQUE (school_id, assessment_id, division_id)` |
| `assessment_syllabus` | S | → assessments, → curriculum_topics | `UNIQUE (school_id, assessment_id, topic_id)` |
| `assessment_sections` | S | → assessments, `name`, `sort`, `required_count` | `CHECK (required_count > 0)` |
| `assessment_questions` | S | → assessment_sections, → question_versions, `number`, `max_marks` | `UNIQUE (school_id, assessment_id, number)`. Frozen after approval by a trigger |
| `assessment_participants` | S | → assessments, → students, → student_enrollments, `attendance (PRESENT, ABSENT, EXEMPT)`, `version` | `UNIQUE (school_id, assessment_id, student_id)` |
| `question_marks` | S | → assessment_participants, → assessment_questions, → question_parts, `question_version_id`, `state`, `mark?`, `max_marks`, `version`, `is_current` | `CHECK ((state = 'AWARDED') = (mark IS NOT NULL))`, `CHECK (mark IS NULL OR mark BETWEEN 0 AND max_marks)`. Keys `(school_id, part_id, max_marks)` and `(school_id, question_version_id, part_id)` to the part, and `(school_id, assessment_question_id, question_version_id)` to the paper: the maximum and the part are always the real ones. A trigger refuses every change after `FINALIZED`, except a new version from an applied correction. `UNIQUE (school_id, participant_id, part_id) WHERE is_current`. Step (0.5) is checked by a trigger |
| `question_evaluations` | S | → assessment_participants, → question_parts, `evaluator_kind (PERSON, RULE, AI_SUGGESTION)`, `evaluator_id?`, `mark?`, `rubric_result jsonb?` | AO |
| `mark_submissions` | S | → assessment_participants, `version`, `status`, `submitted_by`, `paper_total?`, `decided_by?`, `decided_at?` | D-024. One open submission for each participant. `CHECK (status <> 'ACCEPTED' OR (decided_by IS NOT NULL AND paper_total IS NOT NULL))`. Insert only while `student_typing` is on and marks are open |
| `mark_submission_items` | S | → mark_submissions, → question_parts, `state`, `mark?`, `max_marks` | Same checks as `question_marks`. Never read by results or learning. Accepting copies them into `question_marks` and writes a `question_evaluations` row with the teacher as evaluator |
| `mark_corrections` | S | → question_marks, `old jsonb`, `new jsonb`, `reason`, `requested_by`, `decided_by?`, `status`, `batch_id?` | `CHECK (decided_by IS NULL OR requested_by <> decided_by)`, `CHECK (status NOT IN ('APPROVED', 'APPLIED', 'REJECTED') OR decided_by IS NOT NULL)`. One open request for each mark |
| `grace_adjustments` | S | → assessment_participants, `marks`, `reason`, `approved_by` | Never read by the learning module |
| `assessment_results` | S | → assessment_participants, `version`, `score`, `max_score`, `is_absent`, `grace`, `computed_from jsonb` | `UNIQUE (school_id, participant_id, version)`. AO |
| `result_publications` | S | → assessment_divisions, `version`, `published_by`, `published_at`, `audience` | AO |
| `grading_scales`, `grading_bands` | S | `name`, `status`; `from_percent`, `to_percent`, `label` | No overlap inside a scale |
| `report_card_templates`, `report_cards` | S | `weights jsonb`; → students, → terms, `version`, `snapshot jsonb`, → files | `UNIQUE (school_id, student_id, term_id, version)` |
| `attempts`, `student_responses` | S | Outline, milestone 7 | One active attempt for each participant |

**Marks grid:** one query reads `question_marks WHERE is_current` for one assessment and division. Index `(school_id, assessment_id, division_id) INCLUDE (state, mark, version) WHERE is_current`. For this, `assessment_id` and `division_id` are copied into `question_marks` and protected by composite keys.

**Not in the spec list:** `mark_submissions`, `mark_submission_items`, `assessment_syllabus`, `grace_adjustments`, `grading_bands`, `report_card_templates`.

## 6. Learning (milestone 5)

```mermaid
erDiagram
  students ||--o{ learning_occasions : sits
  learning_occasions ||--o{ learning_evidence : gives
  curriculum_topics ||--o{ learning_evidence : about
  question_versions ||--o{ learning_evidence : from
  students ||--o{ student_topic_mastery : has
  students ||--o{ topic_performance : has
  students ||--o{ recommendations : gets
  recommendations ||--o{ recommendation_events : has
  model_versions ||--o{ student_topic_mastery : calculated
```

| Table | T | Columns | Constraints and indexes |
| --- | --- | --- | --- |
| `learning_occasions` | S | → students, `kind (EXAM, QUIZ, PRACTICE, HOMEWORK)`, `source_id`, `assessed_on date`, `sequence` | `UNIQUE (school_id, student_id, kind, source_id)`. Order: `assessed_on`, then `sequence` |
| `learning_evidence` | S | → students, → curriculum_topics, → question_versions, → question_parts, → learning_occasions, `score_ratio numeric(6,5)?`, `weight numeric(6,5)`, `earned numeric(9,5)`, `possible numeric(9,5)`, `guess numeric(4,3)`, `source_kind`, `source_mark_id?`, `visible_to_family_at?`, `mapping_version`, `superseded_at?`, `superseded_by?`, `superseded_reason?` | `CHECK (score_ratio BETWEEN 0 AND 1)`, `CHECK (weight >= 0)`, `CHECK (weight = 0 OR score_ratio IS NOT NULL)`. A row is live while `superseded_at` is empty. `superseded_by` may stay empty, for example when a mark becomes exempt. Index `(school_id, student_id, topic_id) WHERE superseded_at IS NULL`. `earned` and `possible` rebuild the topic score (for a blank, `possible` is the shared part of D-023), `weight` is for mastery. The app may update only `visible_to_family_at` and the three `superseded` columns, and only from empty |
| `topic_performance` | S | → students, → curriculum_topics, → assessments?, `audience (STAFF, FAMILY)`, `earned`, `possible`, `rebuilt_at` | `UNIQUE NULLS NOT DISTINCT (school_id, student_id, topic_id, assessment_id, audience)`. Can be rebuilt |
| `student_topic_mastery` | S | → students, → curriculum_topics, `audience`, `state`, `p numeric(6,5)?`, `total_weight`, `occasions`, `last_assessed_on?`, → model_versions, `rebuilt_at` | `UNIQUE (school_id, student_id, topic_id, audience)`, `CHECK (state <> 'NO_EVIDENCE' OR p IS NULL)`. Can be rebuilt |
| `recommendations` | S | → students, → curriculum_topics, `for_day date`, `position`, `label`, `factors jsonb`, `pinned_by?`, `hidden_by?`, `status` | `UNIQUE (school_id, student_id, for_day, topic_id)` |
| `recommendation_events` | S | → recommendations, `kind (OPENED, PRACTISED, FINISHED)` | AO. No time-on-page and no scroll tracking |
| `practice_sessions`, `practice_answers` | S | → students, → curriculum_topics, `status`; → question_versions, `answer jsonb`, `is_correct`, `answer_was_seen` | `UNIQUE (school_id, session_id, question_version_id)` |
| `question_statistics` | S | → question_versions, `attempts`, `mean_ratio`, `distribution jsonb`, `rebuilt_at` | Shown only from 30 attempts |
| `model_versions` | G | `name`, `version`, `parameters jsonb`, `features jsonb`, `evaluation jsonb`, `status` | `UNIQUE (name, version)`. No student data |

Rebuild order: supersede evidence → rebuild `topic_performance` → rebuild `student_topic_mastery` → new `recommendations` tomorrow. A test compares "rebuild everything" with "step by step".

## 7. Operations (milestone 6, outline)

```mermaid
erDiagram
  divisions ||--o{ attendance_sessions : has
  attendance_sessions ||--o{ attendance_records : has
  attendance_records ||--o{ attendance_corrections : changed
  students ||--o{ leave_requests : asks
  homework ||--o{ homework_recipients : for
  homework_recipients ||--o{ homework_submissions : sends
  homework_submissions ||--o{ submission_versions : has
  submission_versions ||--o{ submission_pages : has
  submission_versions ||--o{ homework_reviews : gets
  announcements ||--o{ announcement_recipients : for
  notifications ||--o{ notification_deliveries : has
  threads ||--o{ messages : has
  events ||--o{ event_participants : has
```

All tables are type S. Main rules:

- `attendance_sessions`: `UNIQUE NULLS NOT DISTINCT (school_id, division_id, day, period_id)`. `attendance_records.status_id` may be empty = not marked, which is not absent. `attendance_statuses` maps school words to five fixed meanings.
- `homework_submissions`: one for each recipient. `submission_versions`: numbered, append-only.
- `notifications`: `UNIQUE (school_id, dedupe_key)`. `notification_deliveries`: one row for each channel, with tries and state.
- `requests`, `meetings`, `threads`: owner, status, history.

## 8. AI and documents (milestones 8 to 10, outline)

All tables are type S.

| Table | Note |
| --- | --- |
| `processing_jobs`, `processing_results` | One table for all kinds of document work. Results are drafts until a person confirms |
| `workflow_runs`, `workflow_steps` | `UNIQUE (school_id, run_id, step_key)` makes each step safe to repeat |
| `approval_requests` | `payload jsonb`, `payload_hash`, `expires_at`, `executed_at?`. Used from milestone 4 for corrections (D-016) |
| `ai_conversations`, `ai_messages` | Deleted after the retention time |
| `ai_runs`, `ai_tool_calls`, `ai_usage` | Model, tokens, cost, time, decision. No student names |
| `report_snapshots` | Data, template version, cut-off time |

## 9. Automatic checks in CI (milestone 1)

1. **Every** table with `school_id`, and every G table, has forced row-level security. No exceptions. Only the *standard policy* has exceptions: the G tables, in one list.
2. Every foreign key between S tables contains `school_id`. Keys from an S table to a G table with an optional `school_id` (`roles`) need a trigger, also in one list.
3. Every foreign key has an index.
4. `schoolos_app` cannot bypass row-level security and has no UPDATE or DELETE on the append-only tables: `audit_logs`, `platform_audit_logs`, `consents`, `topic_changes`, `question_evaluations`, `assessment_results`, `result_publications`, `recommendation_events`. No DELETE on `question_marks`, `attendance_records` and `learning_evidence`.
5. `schoolos_app` has no right on `user_credentials` and cannot update `users.is_platform_admin`.
