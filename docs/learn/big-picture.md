# The big picture

## 1. The problem

A normal exam ends with one number: "Asha has 18 out of 30". The number does not say what Asha should do tomorrow. The teacher sees it while checking the papers, but has 40 students and no time to write 40 plans.

## 2. Our idea

Each question tests a topic. If we keep the mark of each question, the computer can say: "Asha is good at decimals. Fractions need a little practice, and fractions are needed for percentages. Start there."

## 3. The loop

1. A teacher checks the **topics**.
2. Each **question** is linked to a topic.
3. The class writes an **exam**.
4. The teacher enters **marks for each question**. If the teacher allows it, students type the marks from their own paper, and the teacher only checks the total.
5. The system adds the marks of each **topic**.
6. It **estimates** how well the topic is known.
7. It shows **learning cards**. Asha practises. This is new evidence, and we go back to step 6.

Attendance, homework and messages support the school every day. AI makes some steps faster. But the loop works without AI. That is on purpose.

## 4. Follow one number

Asha has 3 out of 5 in question 1 and 3 out of 5 in question 4. Both test Fractions.

- **Topic score:** 3 + 3 = 6 out of 10. That is 60%. This is a fact.
- **Estimate:** the formula starts at 0.300 and moves to 0.508. This is a careful guess about what Asha knows.
- **What we show:** "Early signal", without a percentage. One exam is not enough.
- **After practice:** Asha answers 3 of 3 questions correctly on another day. The estimate goes to 0.557 (a little learning between two days) and then to 0.896. Now there are two sittings and enough answers, so we show "Estimate 90%".

You can see each step in the prototype: **Learn → The maths, step by step**.

## 5. Four things that look the same but are not

| In the table | Meaning | In the total |
| --- | --- | --- |
| empty | The teacher has not typed it yet | We cannot finalize |
| 0 | The student tried and got nothing | Counts as 0 |
| N | Not attempted | Counts as 0 in the total and the topic. The student gets a practice card to find out why |
| Ex | The student does not have to do it | Removed from the maximum |

"Absent" belongs to the student and not to a question. If a system mixes these up, it tells a child "you are weak" when the truth is "nobody checked". Many school systems make this mistake.

## 6. The three promises

1. **Correct:** a mark is never changed in silence. Old values stay.
2. **Separate:** one school can never see another school.
3. **Human:** AI writes drafts. People decide.

## 7. Who uses it

| Person | Main question |
| --- | --- |
| Platform admin (we) | Which schools need help? Never sees student data |
| Principal | What waits for my decision? |
| Teacher | What do I do now? |
| Student | What should I learn today? |
| Parent | How is my child, and what can I do? |

## 8. Quiz

1. Why do we link questions to topics and not to book chapters?
2. Asha has 60% in Fractions. Why do we not show "60% mastery"?
3. What is the difference between finalized and published?
4. Why does AI come only in phase 8?

**Answers.** 1: Books change, topics stay, so the history of the student survives. 2: 60% is the score of one exam. Mastery is an estimate from many answers, and one exam is not enough. 3: Finalized = the teacher is finished. Published = the family can see it, after the principal decides. 4: AI needs checked data, and the product must work when the AI is down.
