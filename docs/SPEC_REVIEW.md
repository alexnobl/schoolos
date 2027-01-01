# Repository audit and spec review

Date: 2026-12-31. Reviewed: `docs/SPEC.md` (22 sections). Nothing in the spec was changed.

## 1. Repository audit

This repository was new and empty. Two older folders exist on the same computer:

| Folder | What it is | Action |
| --- | --- | --- |
| `Downloads/website-factory/sites/school-ai-platform` | Wide clickable prototype, five sides, fixed sample numbers | Kept, not changed. A source of screen ideas for milestones 6 to 10 |
| `Downloads/school-ai-platform` | An older copy of the same folder | Kept. The owner can delete it |

Reused here: the Pearl look, font and icons. Not reused: its calculations. The new `prototype/` calculates with the rules of this spec.

## 2. Questions for the owner, ordered by impact

**Answered on 2027-01-01.** 1: changed by the owner, see D-023. 2: changed by the owner, see D-024. 3: public repository, D-025. 4, 5, 6: as recommended. 7: no board given, default CBSE, D-026. The original questions stay here as a record.

1. **"Answer any 5 of 7": how do missing or extra answers count for a topic?** The spec defines the total but not the topic. If a student answers 3 of 5 needed questions, two zeros are in the total, but no rule says which topic gets them.
   *Recommendation:* the total keeps the zeros, no topic is charged. If a student answers more than needed, the total uses the best ones and every answer counts for topics and mastery. **This changes academic data, so it needs your yes.** The prototype works this way now.
2. **May students type their own marks?** On 29 December you wanted both teacher and student. This spec allows only the teacher.
   *Recommendation:* follow the spec. A mark is official evidence.
3. **GitHub.** On 29 December you wanted this project off GitHub. Now you chose the account `alexnobl`.
   *Recommendation:* one private repository `alexnobl/schoolos`. To protect `main` in a private repository, the account needs a paid plan (Pro or higher). Without it we use local hooks, which are weaker.
4. **Staging needs a cloud account and money, already in milestone 1.**
   *Recommendation:* run staging on this computer with Docker during milestone 1. Choose the Indian cloud region and a monthly limit before milestone 2 ends.
5. **Email is planned for milestone 6, but invitations and password resets need it in milestones 1 and 2.**
   *Recommendation:* build a small email channel in milestone 1. Announcements and preferences stay in milestone 6.
6. **A family asks us to erase a child's data, but marks, evidence and audit logs are never deleted.**
   *Recommendation:* erase identity and contact data, and keep records without a name. A lawyer must confirm this.
7. **Who is the pilot school, and which class, board and language come first?**
   *Recommendation:* one school, class 7, Mathematics, English. I need the board before milestone 3, because the topic tree depends on it.

## 3. Problems found and how the design solves them

| # | Finding | Evidence | Solution |
| --- | --- | --- | --- |
| F1 | Forced row-level security makes `pg_dump` fail for the table owner | `scripts/prove-rls.sh`, line 12 | Separate role `schoolos_backup`, see ADR-0003 |
| F2 | A data migration run by the owner changes 0 rows and gives no error | Same script, line 8 | Migrations loop over schools and check the row count |
| F3 | The outbox sender runs as the app role, so it sees no events | Same script, lines 9 and 10 | Role `schoolos_dispatcher`, which can read only the outbox |
| F4 | TypeScript 7 is the newest, but `openapi-typescript` needs 5.x and `typescript-eslint` needs below 6.1 | npm peer dependencies, 2026-12-31 | Pin TypeScript 5.9.3, see ADR-0006 |
| F5 | Practice (M5) needs automatic marking, which arrives in M7 | Section 19 | A small marking function in M5. Timer and attempts stay in M7 |
| F6 | Consent records arrive in M6, but children's data is entered from M2 | Sections 16 and 19 | The `consents` table moves to M2, the screens stay in M6. No real child data before the pilot |
| F7 | A session with only already seen questions (weight 0) could still add a learning step or count as an occasion | Section 9.2 does not say | It does neither. Tested in the prototype |
| F8 | Section 9.3 does not define "a weaker taught topic" | Section 9.3, label 3 | Both topics have evidence and score below 70%. See D-014 |
| F9 | Staff see mastery from finalized marks. A card pinned by a teacher could reveal an unpublished result | Section 9.1 | A pinned card shows only "Recommended by teacher", without numbers |
| F10 | Many questions in one sitting push the estimate too fast, because answers in one exam are related | Known limit of BKT | Keep the formula. The rule "3 weight and 2 occasions" protects users. Check calibration after the pilot |
| F11 | `ON DELETE SET NULL` on a composite key would also empty `school_id` | PostgreSQL behaviour | School-owned keys use `RESTRICT`. We archive, we do not delete |
| F12 | Grace marks and "best 5 of 7" mean that topic marks do not always add up to the total | Sections 8.2 and 8.3 | Screens and reports say "topic marks" and "total" separately |

| F13 | Topic scores must be rebuilt from the ledger (9.1), but blank answers count in the topic score and not as evidence (8.3) | Sections 8.3 and 9.1 | See D-021 |
| F14 | The platform admin assigns the first principal, but has no school context, so the wall refuses it | Sections 5.1 and 5.3 | One audited function `register_school`, `SECURITY.md` section 4 |
| F15 | "Weights on a version sum to 1" does not work for questions with several marked parts | Section 8.1 | See D-019 |

F13 to F15 and other mistakes in the first draft were found by an independent review on 2026-12-31. All 15 of its findings are repaired in these documents.

## 4. Facts checked today

| Claim in the spec | Result |
| --- | --- |
| MinIO community repository is archived | True (GitHub API: archived, AGPL-3.0) |
| LiteLLM had malicious releases in March and October 2026 | True: 1.82.7 and 1.82.8 in March, 1.107.0 in October |
| PyMuPDF is AGPL or commercial | True (PyPI) |
| Main DPDP duties apply from 13 May 2027 | Confirmed by secondary sources (DSCI). A lawyer must check the Gazette text |
| Private repositories need a paid plan for branch protection | True for protected branches and rulesets (GitHub docs) |
| PostgreSQL 18 | Fits. 19.0 is new (2026-11-19). We stay on 18.7 |
| Golden tests 1 to 4 | Recalculated by code, all correct |

Sources: [Help Net Security on LiteLLM](https://www.helpnetsecurity.com/2026/10/22/litellm-compromised-supply-chain-attack-pypi-docker/), [LiteLLM notice of March](https://docs.litellm.ai/blog/security-update-march-2026), [DSCI brief on DPDP Rules](https://www.dsci.in/files/content/knowledge-centre/2025/Insight-Brief-on-DPDP-Rules.pdf), [DPDP Fourth Schedule](https://www.dpdpa.com/schedule/schedule4.html), [GitHub protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches), [GitHub rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets).

## 5. Risks

| Risk | What we do |
| --- | --- |
| Very large scope for a small team | One slice at a time. The pilot starts after milestone 6, before any AI |
| Teachers do not enter marks for each question because it is slow | Measure minutes per class on paper first, then with the app. This is the most important number of the pilot |
| Wrong topic mapping gives wrong advice | Only checked mappings create evidence. Mapping fixes rebuild everything |
| Children's data law changes or is misunderstood | `PRIVACY.md` lists open questions. No launch without a lawyer |
