import test from 'node:test';
import assert from 'node:assert/strict';
import O from '../prototype/office.js';
import P from '../prototype/policy.js';

test('import: good rows pass, wrong rows say why, duplicates are found', () => {
  const r = O.checkImport('admission,name,class\nGV201,Ila Roy,7B\n,No Number,7B\nGV202,Jai Sen,9Z\nGV100,Old One,7A\nGV201,Ila Again,7B', ['GV100'], ['7A', '7B']);
  assert.deepEqual(r.map(x => x.errors.length), [0, 1, 1, 1, 1]);
  assert.match(r[2].errors[0], /9Z/); assert.match(r[3].errors[0], /already/); assert.match(r[4].errors[0], /twice/); assert.equal(r[0].line, 2);
  assert.deepEqual(O.checkImport('', [], []), []);
});
test('attendance: late is present, unmarked is not counted and never absent', () => {
  assert.deepEqual(O.attendance(['P', 'P', 'L', 'A', 'V', '']), { days: 5, present: 3, absent: 1, leave: 1, late: 1, rate: 0.6 });
  assert.equal(O.attendance(['', '']).rate, null);
});
test('changing class closes the old row and keeps it', () => {
  const rows = [{ year: '2026-27', div: '7A', from: '2026-06-01', to: null }], r = O.move(rows, '7B', '2026-12-10');
  assert.deepEqual(r.rows, [{ year: '2026-27', div: '7A', from: '2026-06-01', to: '2026-12-09' }, { year: '2026-27', div: '7B', from: '2026-12-10', to: null }]);
  assert.equal(rows[0].to, null); assert.ok(O.move(rows, '7A', '2026-12-10').error); assert.ok(O.move(rows, '7B', '2026-06-01').error);
  assert.equal(O.divisionOn(r.rows, '2026-11-01'), '7A'); assert.equal(O.divisionOn(r.rows, '2026-12-10'), '7B');
});
test('export: text that Excel would run as a formula becomes plain text', () => {
  assert.equal(O.csv([['Name', 'Note'], ['=1+1', 'a "b", c'], [-3, '@x']]), 'Name,Note\r\n\'=1+1,"a ""b"", c"\r\n-3,\'@x');
});
test('online answers are marked from the key', () => {
  const num = { type: 'numeric', key: 0.75, tol: 0.01, max: 2 }, multi = { type: 'multi', key: [0, 2], max: 2 }, one = { type: 'single', key: 1, max: 1 };
  assert.equal(O.markAnswer(num, '0.75').mark, 2); assert.equal(O.markAnswer(num, '0.8').mark, 0);
  assert.equal(O.markAnswer(multi, [2, 0]).mark, 2); assert.equal(O.markAnswer(multi, [0]).mark, 0);
  assert.equal(O.markAnswer(one, 1).mark, 1); assert.equal(O.markAnswer(one, null).state, 'NOT_ATTEMPTED'); assert.equal(O.markAnswer(multi, []).state, 'NOT_ATTEMPTED');
  assert.equal(O.markAnswer({ type: 'text', max: 3 }, 'because').state, 'PENDING');
});
test('assistant: answers only from the book, refuses marks of others, reacts to danger', () => {
  const t = [{ id: 'ratio', name: 'Ratio', page: 73, say: 'A ratio compares two amounts.' }];
  assert.equal(O.ask('What is a ratio?', t).page, 73); assert.equal(O.ask('Who won the world cup?', t).kind, 'not-in-book');
  assert.equal(O.ask('Show me the marks of Ben', t).kind, 'refused'); assert.equal(O.ask('Give me the next exam paper', t).kind, 'refused');
  assert.equal(O.ask('someone hurts me at home, what is ratio', t).kind, 'danger');
});
test('grades and the last principal', () => {
  const scale = [['A', .8], ['B', .6], ['C', .4], ['D', 0]];
  assert.deepEqual([1, .8, .79, 0].map(x => O.grade(x, scale)), ['A', 'A', 'B', 'D']);
  const staff = [{ id: 'a', role: 'Principal', active: true }, { id: 'b', role: 'Teacher', active: true }];
  assert.equal(O.canDeactivate(staff, 'a').ok, false); assert.equal(O.canDeactivate(staff, 'b').ok, true);
  assert.equal(O.canDeactivate([...staff, { id: 'c', role: 'Principal', active: true }], 'a').ok, true);
});
test('a school admin has only delegated rights, and can never delegate', () => {
  const u = { role: 'admin', school: 'A', delegated: ['people.manage', 'roles.manage'] };
  assert.equal(P.can(u, 'people.manage', { school: 'A' }).ok, true); assert.equal(P.can(u, 'roles.manage', { school: 'A' }).ok, false);
  assert.equal(P.can(u, 'results.publish', { school: 'A' }).ok, false); assert.equal(P.can(u, 'people.manage', { school: 'B' }).code, 404);
});
