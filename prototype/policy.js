// Who may do what. Deny by default. Needs BOTH a role permission and a link to the record (SPEC 5.3).
(function (root) {
  const ALLOW = {
    platform: ['school.create', 'usage.read'],
    principal: ['student.read', 'marks.read', 'results.publish', 'correction.approve', 'audit.read'],
    teacher: ['student.read', 'marks.read', 'marks.enter', 'marks.accept', 'marks.finalize', 'correction.request'],
    student: ['self.results', 'self.practice', 'self.marks.type'],
    parent: ['child.results'],
  };
  // user: { role, school, divisions, subjects, self, children }   thing: { school, division, subject, student, published }
  function can(user, action, thing = {}) {
    const no = (code, why) => ({ ok: false, code, why });
    if (user.role !== 'platform' && thing.school && thing.school !== user.school) return no(404, 'Not found. The answer does not even say that this record exists in another school.');
    if (!(ALLOW[user.role] || []).includes(action)) return no(403, `The role "${user.role}" does not have the permission ${action}.`);
    if (user.role === 'teacher' && (!user.divisions.includes(thing.division) || !user.subjects.includes(thing.subject))) return no(403, 'This teacher is not assigned to that class and subject.');
    if (user.role === 'student' && thing.student !== user.self) return no(404, 'Not found. A student can open only their own record.');
    if (user.role === 'parent' && !user.children.includes(thing.student)) return no(404, 'Not found. This guardian is not linked to that child.');
    if (action === 'self.marks.type' && !thing.typing) return no(403, 'The teacher has not allowed this class to type marks for this exam.');
    if (['self.results', 'child.results'].includes(action) && !thing.published) return no(409, 'The results are not published yet.');
    return { ok: true, code: 200, why: 'Allowed: the role has the permission and is linked to this record.' };
  }
  const api = { can, ALLOW };
  if (typeof module !== 'undefined') module.exports = api; else root.Policy = api;
})(this);
