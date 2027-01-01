# Decisions

Rules: newest number last. Never edit the text of an old decision, only its status. If it changes, add a new line that says which one it replaces. Big technical choices have an ADR in `adr/`.

**An owner decision wins over `SPEC.md`.** The spec file itself stays as it was written. Lines with "changes the spec" are the list of differences.

**Status:** Owner = the owner said it. Accepted = recommended, and the owner agreed on 2027-01-01. Default = section 21 of the spec, valid until the owner changes it. Proposed = needs the owner's yes. Engineering = small choice made by Claude, can be challenged.

| ID | Date | Decision | Status |
| --- | --- | --- | --- |
| D-001 | 2026-12-31 | `docs/SPEC.md` is the plan. It is locked by a fingerprint in `scripts/check-docs.mjs`. A change needs the owner's yes, a line here and a new fingerprint | Owner |
| D-002 | 2026-12-31 | A prototype comes first. It is a learning tool and not product code. Milestone 1 does not copy its code | Owner |
| D-003 | 2026-12-31 | GitHub account is `alexnobl`. This replaces the decision of 2026-12-29 to keep the project off GitHub. Nothing is created there before the owner approves `GITHUB_SETUP.md` | Owner |
| D-004 | 2026-12-29 | Look: Pearl, violet #6a47a8 light and #cdb5fb dark, Inter font, Lucide icons, light and dark | Owner |
| D-005 | 2026-12-29 | No photos of exam papers. Teachers enter marks for each question. Homework photos stay | Owner |
| D-006 | 2026-12-31 | Every phase ends with a lesson in `docs/learn/` in simple English | Owner |
| D-007 | 2026-12-31 | Market and law: India | Default |
| D-008 | 2026-12-31 | One pilot school first, designed for hundreds. English, ready for translation | Default |
| D-009 | 2026-12-31 | The principal publishes results and may delegate. Families and students see them at the same time | Default |
| D-010 | 2026-12-31 | Mark step 0.5. Daily attendance by the class teacher | Default |
| D-011 | 2026-12-31 | Student logins start at a grade the school chooses. Two AI providers, chosen in milestone 8. One managed cloud in an Indian region. Email first, SMS after the pilot | Default |
| D-012 | 2026-12-31 | Choice sections: a blank is not charged to a topic, and extra answers still count for topics and mastery (question 1) | Replaced by D-023 |
| D-013 | 2026-12-31 | A session where all questions were already seen adds no evidence, no occasion and no learning step | Engineering |
| D-014 | 2026-12-31 | Label "Prerequisite concept" needs both topics below 70% with evidence. Needs milestone 5 review | Engineering |
| D-015 | 2026-12-31 | Three more database roles: `schoolos_dispatcher`, `schoolos_backup` and `schoolos_auth` (ADR-0003) | Accepted |
| D-016 | 2026-12-31 | Moved earlier: basic email to M1, `consents` table to M2, objective marking function to M5 (F5, F6, question 5), `approval_requests` to M4 for corrections | Accepted |
| D-017 | 2026-12-31 | Staging runs locally in Docker during milestone 1 (question 4) | Accepted |
| D-018 | 2026-12-31 | Only the teacher enters marks. This would replace the idea of 2026-12-29 that students may type marks too (question 2) | Refused by the owner, see D-024 |
| D-019 | 2026-12-31 | Topic weights add up to 1 for each marked part. The spec says for each version. For a question with one part both are the same. With several parts only this works, because marks belong to parts | Accepted |
| D-020 | 2026-12-31 | Extra assessment state `CANCELLED`, needed when a year closes with open work | Accepted |
| D-021 | 2026-12-31 | Evidence rows also store earned and possible marks. A blank compulsory answer gives a row with mastery weight 0. So the topic score can be rebuilt from the ledger, as the spec wants, and blanks still do not touch mastery | Accepted |
| D-022 | 2026-12-31 | Passwords and TOTP secrets live in `user_credentials`, which the app role cannot read | Engineering |
| D-023 | 2027-01-01 | **Blank answers.** Owner: a student who leaves a question blank may not know it. So a blank in a required question counts as 0 in the total and in its topics. In "answer any 5 of 7" the missing answers are shared equally by the blank questions. Blanks beyond the needed number were a free choice and cost nothing. The topic also gets a practice card. Mastery does not go down from a blank alone, because the reason may be missing time: practice shows which. Extra answers still count for topics | Owner, changes the spec (8.3, 9.3) |
| D-024 | 2027-01-01 | **Students may type their own marks** when the teacher allows it for that class and exam. Off at the start, so young classes such as class 1 stay with the teacher. Typed marks are a proposal: the teacher types only the total from the paper, and the system compares. Marks count after the teacher accepts them. A mark entered by the teacher always wins | Owner, changes the spec (5.3, 8.4). The check by total is Claude's proposal |
| D-025 | 2027-01-01 | The repository is **public**, `alexnobl/schoolos`, as a showcase. Branch protection is free then. Real data, secrets and names of private people never enter it. Ruflo files stay on the computer | Owner |
| D-026 | 2027-01-01 | First content: CBSE, class 7, Mathematics, English. The owner gave no board, so this can change until milestone 3 | Default |
| D-027 | 2027-01-01 | Erasure removes identity and contacts and keeps marks without a name. A lawyer must confirm it | Accepted |
| D-028 | 2027-01-01 | The prototype shows the **whole plan**, not only the learning loop: platform, school office, daily work, online test, report cards, reports, assistants and register scan. Assistant answers and scans are samples without AI. It stays a prototype: no requirement becomes Done because of it | Owner |
