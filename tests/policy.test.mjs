import test from 'node:test';
import assert from 'node:assert/strict';
import P from '../prototype/policy.js';

const rec = { school: 'A', division: '7A', subject: 'Maths', student: 's1', published: true };
const teacher = { role: 'teacher', school: 'A', divisions: ['7A'], subjects: ['Maths'] };
const users = [teacher, { role: 'principal', school: 'A' }, { role: 'student', school: 'A', self: 's1' }, { role: 'parent', school: 'A', children: ['s1'] }];
const actions = [...new Set(Object.values(P.ALLOW).flat())];

test('nobody reaches a record of another school, whatever the action', () => {
  for (const u of users) for (const a of actions) assert.equal(P.can(u, a, { ...rec, school: 'B' }).code, 404, `${u.role} ${a}`);
});
test('the platform admin never reads student data', () => {
  for (const a of actions.filter(a => !P.ALLOW.platform.includes(a))) assert.equal(P.can({ role: 'platform' }, a, rec).ok, false, a);
});
test('teacher: only the assigned class and subject', () => {
  assert.equal(P.can(teacher, 'marks.enter', rec).ok, true);
  assert.equal(P.can(teacher, 'marks.enter', { ...rec, division: '7B' }).code, 403);
  assert.equal(P.can(teacher, 'marks.enter', { ...rec, subject: 'Science' }).code, 403);
  assert.equal(P.can(teacher, 'results.publish', rec).code, 403);
});
test('families see only their own child, and only published results', () => {
  assert.equal(P.can(users[3], 'child.results', rec).ok, true);
  assert.equal(P.can(users[3], 'child.results', { ...rec, student: 's2' }).code, 404);
  assert.equal(P.can(users[3], 'child.results', { ...rec, published: false }).code, 409);
  assert.equal(P.can(users[2], 'self.results', { ...rec, student: 's2' }).code, 404);
});
test('unknown role or action is refused', () => {
  assert.equal(P.can({ role: 'visitor', school: 'A' }, 'marks.read', rec).ok, false);
  assert.equal(P.can(teacher, 'anything.else', rec).ok, false);
});
test('a student types marks only when the teacher allowed it, and only own marks', () => {
  const asha = users[2], open = { ...rec, typing: true };
  assert.equal(P.can(asha, 'self.marks.type', open).ok, true);
  assert.equal(P.can(asha, 'self.marks.type', rec).code, 403);
  assert.equal(P.can(asha, 'self.marks.type', { ...open, student: 's2' }).code, 404);
  assert.equal(P.can(asha, 'marks.enter', open).ok, false);
  assert.equal(P.can(teacher, 'marks.accept', open).ok, true);
  assert.equal(P.can(asha, 'marks.accept', open).ok, false);
});
