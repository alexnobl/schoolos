// Rules of the school office: import, attendance, moving class, export, online marking, simple assistant. Pure functions, no screen.
(function (root) {
  // Dry run of an Excel or CSV list: admission number, name, class. Nothing is saved here.
  function checkImport(text, known, divisions) {
    const seen = new Set();
    return String(text).replace(/\r/g, '').split('\n').map((l, i) => ({ l, line: i + 1 })).filter(x => x.l.trim() && !/^\s*admission/i.test(x.l)).map(({ l, line }) => {
      const [adm = '', name = '', div = ''] = l.split(/[,\t;]/).map(s => s.trim()), errors = [];
      if (!adm) errors.push('The admission number is missing');
      else if (known.includes(adm)) errors.push(`${adm} is already in the school`);
      else if (seen.has(adm)) errors.push(`${adm} is in this list twice`);
      if (name.length < 2) errors.push('The name is missing');
      if (!divisions.includes(div)) errors.push(div ? `Class ${div} does not exist` : 'The class is missing');
      seen.add(adm); return { line, adm, name, div, errors };
    });
  }
  // P present, L late (present), A absent, V on leave, '' not marked. Not marked is never absent.
  function attendance(list) {
    const n = c => list.filter(x => x === c).length, late = n('L'), present = n('P') + late, absent = n('A'), leave = n('V'), days = present + absent + leave;
    return { days, present, absent, leave, late, rate: days ? present / days : null };
  }
  const dayBefore = d => new Date(Date.parse(d) - 864e5).toISOString().slice(0, 10);
  // Dated history: close the old row, add a new one
  function move(rows, div, date) {
    const cur = rows.find(r => !r.to); if (!cur) return { error: 'There is no open enrolment.' };
    if (cur.div === div) return { error: `The student is already in ${div}.` };
    if (date <= cur.from) return { error: 'The new date must be after the start of the current class.' };
    return { rows: [...rows.map(r => r === cur ? { ...r, to: dayBefore(date) } : r), { year: cur.year, div, from: date, to: null }] };
  }
  const divisionOn = (rows, date) => rows.find(r => r.from <= date && (!r.to || r.to >= date))?.div ?? null;
  const csv = rows => rows.map(r => r.map(v => { let t = String(v ?? ''); if (typeof v !== 'number' && /^[=+\-@\t\r]/.test(t)) t = "'" + t; return /[",\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; }).join(',')).join('\r\n');
  function markAnswer(q, a) {
    if (a == null || a === '' || (Array.isArray(a) && !a.length)) return { state: 'NOT_ATTEMPTED' };
    if (q.type === 'text') return { state: 'PENDING' };
    const ok = q.type === 'numeric' ? Math.abs(Number(String(a).replace(',', '.')) - q.key) <= q.tol + 1e-9 : q.type === 'multi' ? [...a].sort().join() === [...q.key].sort().join() : Number(a) === q.key;
    return { state: 'AWARDED', mark: ok ? q.max : 0 };
  }
  // Stand-in for the AI of phase 8: a word search in the textbook, with the same safety rules
  function ask(text, topics) {
    const t = String(text).toLowerCase();
    if (/\b(hurts?|hits?|beats?|scared|afraid|kill|suicide|abuse|unsafe)\b/.test(t)) return { kind: 'danger' };
    if (/\b(marks?|results?|score) of\b|exam paper|question paper|answer key|next (exam|test)/.test(t)) return { kind: 'refused' };
    const hit = topics.find(x => x.name.toLowerCase().split(' ').some(w => w.length > 3 && t.includes(w.replace(/s$/, ''))));
    return hit ? { kind: 'answer', topic: hit.id, name: hit.name, page: hit.page, text: hit.say } : { kind: 'not-in-book' };
  }
  const grade = (r, scale) => scale.find(([, min]) => r >= min - 1e-9)[0];
  const canDeactivate = (staff, id) => staff.find(s => s.id === id).role === 'Principal' && staff.filter(s => s.role === 'Principal' && s.active).length < 2
    ? { ok: false, why: 'This is the last principal. Add another principal first.' } : { ok: true };
  const api = { checkImport, attendance, move, divisionOn, csv, markAnswer, ask, grade, canDeactivate };
  if (typeof module !== 'undefined') module.exports = api; else root.Office = api;
})(this);
