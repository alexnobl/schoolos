# Phase 0: Design

**Date:** 2026-12-31. **Product code written:** none, on purpose.

## 1. In one sentence

We decided on paper what we build, how the data is stored, who may do what, and how we will know that it works.

## 2. What we have now

| Thing | What it is for | Where |
| --- | --- | --- |
| The plan | Your specification, locked with a fingerprint | `docs/SPEC.md` |
| The review | 7 questions (now answered), and the problems we found | `docs/SPEC_REVIEW.md` |
| The structure | Which programs run and how they talk | `docs/ARCHITECTURE.md` |
| The database map | Every table and its rules | `docs/ERD.md` |
| The allowed steps | For example: marks open → finalized → published | `docs/STATE_MACHINES.md` |
| Safety | Attacks, rights, children's privacy | `docs/SECURITY.md`, `docs/PRIVACY.md` |
| The reasons | 10 short decision notes | `docs/adr/` |
| The memory | Where we are, and what comes next | `docs/STATUS.md`, `CLAUDE.md` |
| The prototype | The whole plan, to touch and to learn | `prototype/` |

## 3. How the project remembers

- `STATUS.md` has a line for every requirement. At the start of each session, a small program shows its first part to Claude.
- The plan has a **fingerprint** (SHA-256). If one letter changes, the fingerprint changes and the check fails.
- Every choice is a line in `DECISIONS.md`. We add lines and do not rewrite them.

So the project does not depend on a chat. A new person or a new AI session can continue.

## 4. The most important idea: the wall between schools

Think of an apartment house. Many families share one building.

1. **Session:** your key opens only your flat. The user cannot choose the school in the address.
2. **Code:** the guard asks at every door: do you have this right, and is this your class?
3. **Database:** even if the guard sleeps, the door is locked. PostgreSQL itself hides the rows of other schools.

We tested the third wall on a real PostgreSQL. It works. The test also showed three hidden problems: normal backups fail, data repairs change 0 rows without an error, and the job sender sees nothing. We solved them in the design, before one line of product code. This is the value of phase 0.

## 5. New words

- **ADR:** a one-page note: the problem, the choice, the other options, the price.
- **ERD:** a map of tables and their connections.
- **State machine:** the list of allowed steps. A mark cannot jump from "open" to "published".
- **Threat model:** we think like an attacker first.
- **Milestone and slice:** a milestone is a phase. A slice is one small finished piece of it.
- **Golden test:** an example with a known answer. If the program gives another answer, the program is wrong.

## 6. Try it yourself (20 minutes)

1. Open `prototype/index.html`, then **Learn → The loop**.
2. **Teacher → Enter marks.** Press *Finalize marks*. It refuses and jumps to the first missing mark (Farhan, question 4).
3. Type `6`. The cell gets red. Type `2.3`. Red again. Now type `2`, `3`, `2` and `N` for the four missing cells.
4. Press *Finalize marks*. Look at **Parent**. Still nothing. Why?
5. **School office → Overview → Publish.** Look at **Parent** again.
6. **Student:** practise Fractions. Get all three right, then press *See the maths*.
7. **Learn → The loop → Start again.** Then **Teacher → Enter marks → Students too**. Be Asha, type 3, 4, 2, 3, 3, 3, N and send. Back at the teacher, type 18 as the paper total and accept. What about Farhan?
8. Finalize, then **Teacher → Corrections:** change question 1 of Asha to 4.5 with a reason. Approve it as the principal. What changed on the student's side?

**One day in the school (15 minutes):**

1. **Parent → Attendance and leave:** ask for leave for 10 December.
2. **Teacher → Messages and leave:** approve it. Open **Attendance**. What does the register already show?
3. Press *Send attendance* too early. What does the system refuse, and why?
4. **School office → Import a list:** check the sample list. Which lines are wrong?
5. **School office → Teachers and staff:** close the access of the only principal. What happens?
6. **Teacher → Online tests:** open the test. Write it as the student. Who marks question 5?
7. **Learn → Every feature** shows all areas and the phase in which each one is built for real.

## 7. Quiz

1. What does the third wall do that the second wall cannot?
2. Why is the plan locked with a fingerprint?
3. Why do two people need to act before parents see marks?
4. A student leaves a required question blank. What happens to the total, the topic and the mastery?
5. Why did we not use the newest TypeScript?

**Answers.** 1: It protects us even when our code has a mistake. 2: So nobody, not even an AI, changes it in silence. 3: One tired click must not send a mistake to every family. 4: Total and topic count 0. Mastery does not move, but the student gets a practice card, because we do not know the reason for the blank. 5: Two tools that protect us do not support it yet.

## 8. What is not finished

- Nothing here is product code. The prototype has no server, no sign-in and no database.
- The versions were compared, but not installed together yet.
- The privacy design needs a lawyer.
- You have not approved it yet.

## 9. The phase in 30 seconds

"Before writing product code, we tested the riskiest part, the separation of schools, on a real database. We found three problems that would have cost weeks later. The calculations match all four reference examples. Next we build the foundation in 13 small steps."

**Do now:** ask one teacher to enter and add up the marks of one class on paper, and measure the minutes. This is your "before" number.
