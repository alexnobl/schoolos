// Tests come from docs/SPEC.md. "Golden" numbers are copied from the spec: never change them to make a test pass.
import test from 'node:test';
import assert from 'node:assert/strict';
import E from '../prototype/engine.js';

const near = (got, want, tol = 0.001) => assert.ok(Math.abs(got - want) <= tol, `expected ${want}, got ${got}`);
const F = 'fractions', D = 'decimals', G = 'geometry';
const Q = (id, topic, max = 5) => ({ id, max, topics: [{ topic, w: 1 }], type: 'written' });
const paper = [Q('q1', F), Q('q2', D), Q('q3', G), Q('q4', F), Q('q5', G)];
const all = [{ need: 5, questions: paper }];
const award = (...m) => Object.fromEntries(m.map((v, i) => [paper[i].id, { state: 'AWARDED', mark: v }]));
const golden = award(3, 4, 2, 3, 3);
const exam = (marks, date = '2026-12-01') => E.evidenceFromMarks(paper, marks, { occasion: 'exam1', date, source: 'exam' });
const practice = [1, 2, 3].map(i => ({ topic: F, question: 'p' + i, s: 1, w: 0.5, g: 0.25, occasion: 'prac1', date: '2026-12-05' }));

test('golden 1: topic scores and total', () => {
  const t = E.topicScores(all, golden);
  assert.deepEqual([t[F].got, t[F].max, t[D].got, t[D].max, t[G].got, t[G].max], [6, 10, 4, 5, 5, 10]);
  assert.deepEqual(E.total(all, golden), { got: 15, max: 25, pending: 0 });
});

test('golden 2: a question split over two topics', () => {
  const q = [{ id: 'q', max: 5, type: 'written', topics: [{ topic: F, w: 0.6 }, { topic: 'reasoning', w: 0.4 }] }];
  const t = E.topicScores([{ need: 1, questions: q }], { q: { state: 'AWARDED', mark: 3 } });
  near(t[F].got, 1.8, 1e-9); near(t[F].max, 3, 1e-9); near(t.reasoning.got, 1.2, 1e-9); near(t.reasoning.max, 2, 1e-9);
  near(t[F].got + t.reasoning.got, 3, 1e-9);
});

test('golden 3: mastery', () => {
  const ev = exam(golden);
  near(E.mastery(ev, F).p, 0.508); near(E.mastery(ev, D).p, 0.616); near(E.mastery(ev, G).p, 0.300);
  const after = E.mastery([...ev, ...practice], F);
  near(after.history[1].before, 0.557); near(after.p, 0.896);
  const none = E.mastery([], F);
  assert.equal(none.state, 'NO_EVIDENCE'); assert.equal(none.p, null);
});

test('golden 4: recommendations after one exam', () => {
  const topics = [F, D, G].map(id => ({ id, name: id, taught: true, importance: 0.5, prereqs: [] }));
  const cards = E.recommend(topics, exam(golden), { today: '2026-12-02' });
  assert.deepEqual(cards.map(c => c.topic), [G, F]);
  assert.ok(cards.every(c => c.label === 'More practice'));
});

test('missing, zero, absent and exempt are four different things', () => {
  const m = { ...golden, q1: { state: 'AWARDED', mark: 0 }, q2: { state: 'EXEMPT' }, q3: { state: 'NOT_ATTEMPTED' }, q4: { state: 'PENDING' } };
  assert.deepEqual(E.total(all, m), { got: 3, max: 20, pending: 1 });
  const t = E.topicScores(all, m);
  assert.equal(t[D], undefined); assert.deepEqual([t[F].got, t[F].max], [0, 5]); assert.deepEqual([t[G].got, t[G].max], [3, 10]);
  assert.deepEqual(exam(m).map(e => e.question), ['q1', 'q5']);
});

test('choice rule: best required answers count', () => {
  const sec = [{ need: 2, questions: [Q('a', F), Q('b', F), Q('c', F)] }];
  const m = { a: { state: 'AWARDED', mark: 2 }, b: { state: 'AWARDED', mark: 5 }, c: { state: 'AWARDED', mark: 4 } };
  assert.deepEqual(E.total(sec, m), { got: 9, max: 10, pending: 0 });
  assert.deepEqual(E.total(sec, { ...m, c: { state: 'NOT_ATTEMPTED' } }), { got: 7, max: 10, pending: 0 });
});

test('mark validation', () => {
  assert.equal(E.checkMark('2.5', 5).ok, true); assert.equal(E.checkMark('0', 5).mark, 0);
  for (const bad of ['6', '-1', '2.3', 'x', '1e0', '']) assert.equal(E.checkMark(bad, 5).ok, false, bad);
});

test('property: question order inside an occasion never changes mastery', () => {
  let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < 300; n++) {
    const ev = Array.from({ length: 6 }, (_, i) => ({ topic: F, question: 'x' + i, s: Math.round(r() * 10) / 10, w: r(), g: 0.1, occasion: i < 3 ? 'a' : 'b', date: i < 3 ? '2026-01-01' : '2026-02-01' }));
    const mixed = [...ev].sort(() => r() - 0.5);
    near(E.mastery(mixed, F).p, E.mastery(ev, F).p, 1e-9);
  }
});

test('an answer that was already shown adds nothing, not even a learning step', () => {
  const ev = exam(golden), rep = { ...practice[0], w: 0, occasion: 'again', date: '2026-12-09' };
  assert.deepEqual(E.mastery([...ev, rep], F), E.mastery(ev, F));
});

test('one exam is an early signal; more work in a second sitting gives an estimate', () => {
  const ev = exam(golden);
  assert.equal(E.mastery(ev, F).state, 'EARLY_SIGNAL');
  assert.equal(E.mastery([...ev, ...practice], F).state, 'ESTIMATED');
});

test('an untaught topic is never called weak', () => {
  const topics = [{ id: F, name: F, taught: false, importance: 1, prereqs: [], next: false }];
  assert.deepEqual(E.recommend(topics, exam(golden), { today: '2026-12-02' }), []);
  assert.equal(E.stateOf(topics[0], []), 'NOT_TAUGHT');
});

test('teacher cards are first and hidden cards stay away', () => {
  const topics = [F, D, G].map(id => ({ id, name: id, taught: true, importance: 0.5, prereqs: [] }));
  const cards = E.recommend(topics, exam(golden), { today: '2026-12-02', pinned: [D], hidden: [G] });
  assert.deepEqual(cards.map(c => [c.topic, c.label]), [[D, 'Recommended by teacher'], [F, 'More practice']]);
});

test('an unused optional question does not lower its topic', () => {
  const sec = [{ need: 1, questions: [Q('a', F), Q('b', D)] }];
  const t = E.topicScores(sec, { a: { state: 'AWARDED', mark: 4 }, b: { state: 'NOT_ATTEMPTED' } });
  assert.equal(t[D], undefined); assert.deepEqual(t[F], { got: 4, max: 5 });
});

test('paper validator finds each problem', () => {
  const q = (id, max, w = 1, key = 'k') => ({ id, max, key, text: id, topics: [{ topic: F, w }] });
  const topics = [{ id: F, name: 'Fractions', taught: true }], sec = questions => [{ name: 'Section A', need: 1, questions }];
  assert.deepEqual(E.validatePaper(sec([q('a', 5)]), topics, 5).errors, []);
  assert.match(E.validatePaper(sec([q('a', 5, 0.9)]), topics, 5).errors[0], /weights/);
  assert.match(E.validatePaper(sec([q('a', 5, 1, '')]), topics, 5).errors[0], /key/);
  assert.match(E.validatePaper(sec([q('a', 5), q('b', 4)]), topics, 5).errors[0], /equal marks/);
  assert.match(E.validatePaper(sec([q('a', 5)]), topics, 6).errors[0], /adds up to 5/);
  assert.match(E.validatePaper(sec([q('a', 5)]), [{ ...topics[0], taught: false }], 5).warnings[0], /not taught/);
});

test('the next untaught topic stays "New concept", also after a weak practice', () => {
  const topics = [{ id: F, name: F, taught: false, next: true, importance: 1, prereqs: [] }];
  const weak = [1, 2, 3].map(i => ({ ...practice[0], question: 'w' + i, s: 0 }));
  assert.deepEqual(E.recommend(topics, weak, { today: '2026-12-06' }).map(c => c.label), ['New concept']);
});

test('blanks: a missing required answer lowers the topics of the blank questions (D-023)', () => {
  const N = { state: 'NOT_ATTEMPTED' }, A = m => ({ state: 'AWARDED', mark: m });
  // "answer any 5 of 7", only 3 answered: 2 answers are missing, spread over 4 blanks = half of each question
  const qs = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((id, i) => Q(id, i < 3 ? F : G)), sec = [{ need: 5, questions: qs }];
  const m = { a: A(5), b: A(4), c: A(3), d: N, e: N, f: N, g: N };
  const t = E.topicScores(sec, m);
  assert.deepEqual([t[F].got, t[F].max, t[G].got, t[G].max], [12, 15, 0, 10]);
  assert.deepEqual(E.total(sec, m), { got: 12, max: 25, pending: 0 });
  assert.equal(t[F].max + t[G].max, 25);
  // enough answers: the blanks were a free choice and cost nothing
  assert.equal(E.topicScores(sec, { ...m, d: A(1), e: A(1) })[G].max, 10);
  assert.deepEqual(E.blankTopics(sec, { ...m, d: A(1), e: A(1) }), []);
  assert.deepEqual(E.blankTopics(sec, m), [G]);
});

test('a blank gives a practice card, but never a lower mastery', () => {
  const topics = [F, D].map(id => ({ id, name: id, taught: true, importance: 0.5, prereqs: [] }));
  const m = { ...golden, q2: { state: 'NOT_ATTEMPTED' } }, ev = exam(m);
  const card = E.recommend(topics, ev, { today: '2026-12-02', blanks: { [D]: '2026-12-01' } }).find(c => c.topic === D);
  assert.equal(card.label, 'More practice'); assert.match(card.why, /blank/); assert.equal(card.p, null);
  const after = [...ev, { ...practice[0], topic: D }];
  assert.ok(!E.recommend(topics, after, { today: '2026-12-06', blanks: { [D]: '2026-12-01' } }).some(c => /blank/.test(c.why)));
});

test('marks typed by a student are compared with the total on the paper', () => {
  const typed = { q1: '3', q2: '4', q3: '2', q4: '3', q5: '3' };
  const same = E.checkTyped(all, typed, '15');
  assert.equal(same.state, 'MATCH'); assert.equal(same.marks.q2.mark, 4);
  assert.equal(E.checkTyped(all, { ...typed, q2: '5' }, '15').state, 'DIFFERENT'); assert.equal(E.checkTyped(all, { ...typed, q2: '5' }, '15').diff, 1);
  assert.equal(E.checkTyped(all, typed, '').state, 'NO_TOTAL'); assert.equal(E.checkTyped(all, typed, 'abc').state, 'NO_TOTAL');
  assert.equal(E.checkTyped(all, { ...typed, q2: '' }, '11').state, 'INCOMPLETE'); assert.equal(E.checkTyped(all, { ...typed, q2: '6' }, '17').state, 'INCOMPLETE');
  assert.equal(E.checkTyped(all, { ...typed, q2: 'n' }, '11').marks.q2.state, 'NOT_ATTEMPTED');
});
