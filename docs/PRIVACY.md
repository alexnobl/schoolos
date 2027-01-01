# Privacy

**This is a technical design and not legal advice. A qualified lawyer must confirm it before any real child's data is entered.**

## 1. Roles and law

Market: India. Digital Personal Data Protection Act 2023 and Rules 2025. The school decides why data is used (data fiduciary). SchoolOS works for the school (data processor). Main duties apply from 13 May 2027 according to secondary sources.

## 2. Promises

1. Learning data is used only for learning. No advertising, no sale, no profile for other purposes.
2. We collect the minimum. No caste, religion, Aadhaar or health data, unless an ADR shows a legal need.
3. No face recognition, emotion detection or behaviour score.
4. No automatic decision about placement, discipline or promotion.
5. No real student data in development, tests, prompts, logs, screenshots or Ruflo memory.

## 3. Data inventory and proposed retention

| Data | Why | Who sees it | Keep (proposal) |
| --- | --- | --- | --- |
| Student: name, birth date, roll number, class | Run the school | School staff by assignment, family | While enrolled + 3 years, then remove the name |
| Guardian: name, phone, email, relation | Contact and consent | Class teacher, principal | While linked + 1 year |
| Staff profile | Assignments | Principal | While employed + 3 years |
| Marks, results, report cards | Academic record | See matrix | As the school board requires (open question 3) |
| Learning evidence, mastery | Help the student learn | Teachers, family (published part) | While enrolled + 1 year |
| Interactions with learning cards | Choose better cards | The system, totals for teachers | 12 months |
| Attendance, leave reasons | Duty of care | Class teacher, principal, family | 3 years |
| Homework photos | Review | Subject teacher, family | End of the next academic year |
| Messages | Communication | People in the thread. Safeguarding review is logged | 2 years |
| AI conversations (M8) | Help and safety | User, school staff if needed | 90 days |
| Sign-in and audit logs | Security | Principal, security staff | Audit 5 years, sign-in 1 year |
| Backups | Recovery | Backup role | 35 days |

The nightly job with the role `schoolos_retention` deletes expired rows, one school after the other, and writes what it did (milestone 6).

## 4. Consent

Table `consents`: child, guardian, purpose, text version, given or withdrawn, time, method of proof. One row for each purpose, for example `photo_homework` or `ai_assistant`. Withdrawing one purpose stops only that feature. Consent never replaces the permission check.

## 5. Requests from families

| Request | How it works |
| --- | --- |
| See or export | Export of the child's data as PDF and JSON, approved by the school |
| Correct | Normal correction with a reason |
| Erase | Remove name, contacts, photos and messages, also from report card snapshots and stored PDFs. Audit rows never hold personal values, only field names, so they can stay. Marks and evidence stay without a name. Backups lose it after 35 days. **Needs legal confirmation** (question 6 in `SPEC_REVIEW.md`) |

A request, its answer and its deadline are logged.

## 6. AI providers (milestone 8)

Names and IDs are replaced by tokens before sending. Only providers with a contract that forbids training on the data. Provider, region and contract are listed here before the first call. Students and guardians are told that school staff can review conversations.

## 7. Open legal questions

1. Which processing is covered by the exemption for educational institutions, and which needs parental consent? Does it cover a company that works for the school?
2. Are learning recommendations "tracking" or "behavioural monitoring" of a child, when they serve only education?
3. How long must a school keep marks and attendance (board and state rules)?
4. Is removing the name enough when a family asks for erasure?
5. What is accepted as verifiable consent: a code to the phone number that the school checked in person?
6. May student data leave India, for example to an AI provider?
7. What must the contract between school and SchoolOS contain, and who reports a leak, to whom and how fast?
8. May a school read messages of a child for safety, and how must it tell the family?
