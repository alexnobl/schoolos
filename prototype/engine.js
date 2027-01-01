// SchoolOS learning engine, prototype version. Pure functions: no screen, no storage, no AI.
// The rules are docs/SPEC.md sections 8.3, 8.6 and 9. The real product repeats them in Python with Decimal numbers.
(function (root) {
  const CFG = { L0: 0.30, T: 0.10, S: 0.10, guessWritten: 0.10, minWeight: 3, minOccasions: 2, sourceWeight: { exam: 1, homework: 0.5, practice: 0.5 } };

  const guess = q => q.type === 'single' ? 1 / q.options.length : q.type === 'truefalse' ? 0.5 : CFG.guessWritten;

  // A mark typed by a teacher: a number, 0 to the maximum, in steps of 0.5
  function checkMark(text, max, step = 0.5) {
    const t = String(text).trim();
    if (!/^\d+(\.\d+)?$/.test(t)) return { ok: false, why: 'Type a number, A for absent or N for not attempted' };
    const m = Number(t);
    if (m > max) return { ok: false, why: `The most for this question is ${max}` };
    if ((m / step) % 1 !== 0) return { ok: false, why: `Use steps of ${step}` };
    return { ok: true, mark: m };
  }

  // Total of a paper. A section says how many answers are needed ("any 2 of 3").
  function total(sections, marks) {
    let got = 0, max = 0, pending = 0;
    for (const s of sections) {
      const live = s.questions.filter(q => marks[q.id]?.state !== 'EXEMPT');
      const need = Math.min(s.need, live.length);
      const scored = live.map(q => {
        const m = marks[q.id];
        if (!m || m.state === 'PENDING') pending++;
        return m?.state === 'AWARDED' ? m.mark : 0;
      }).sort((a, b) => b - a);
      got += scored.slice(0, need).reduce((a, b) => a + b, 0);
      max += live.map(q => q.max).sort((a, b) => b - a).slice(0, need).reduce((a, b) => a + b, 0);
    }
    return { got, max, pending };
  }

  // Marks for each topic: a question worth M with topic weight w gives mark × w out of M × w.
  // A blank counts as 0. In "answer any 5 of 7" only the missing answers count: they are shared equally by the
  // blank questions, so topics and total agree. With enough answers, a blank was a free choice (DECISIONS D-023).
  function blankShare(sec, marks) {
    const live = sec.questions.filter(q => marks[q.id]?.state !== 'EXEMPT'), count = st => live.filter(q => marks[q.id]?.state === st).length;
    const missing = Math.max(0, Math.min(sec.need, live.length) - count('AWARDED')), blanks = count('NOT_ATTEMPTED');
    return blanks ? Math.min(1, missing / blanks) : 0;
  }
  function topicScores(sections, marks) {
    const out = {};
    for (const sec of sections) for (const q of sec.questions) {
      const m = marks[q.id];
      if (!m || m.state === 'PENDING' || m.state === 'EXEMPT') continue;
      const share = m.state === 'NOT_ATTEMPTED' ? blankShare(sec, marks) : 1;
      if (!share) continue;
      for (const { topic, w } of q.topics) {
        const t = out[topic] ??= { got: 0, max: 0 };
        t.got += (m.state === 'AWARDED' ? m.mark : 0) * w; t.max += q.max * w * share;
      }
    }
    return out;
  }
  // Topics of blank questions. The student may not know them, or had no time: practice finds out.
  const blankTopics = (sections, marks) => [...new Set(sections.filter(s => blankShare(s, marks) > 0).flatMap(s => s.questions.filter(q => marks[q.id]?.state === 'NOT_ATTEMPTED').flatMap(q => q.topics.map(t => t.topic))))];

  // Marks typed by a student are a proposal. They match when the total equals the total the teacher wrote on the paper.
  function checkTyped(sections, typed, paperTotal, byTeacher = {}) {
    const marks = {}, wrong = [];
    for (const q of sections.flatMap(s => s.questions)) {
      const own = byTeacher[q.id]; if (own && own.state !== 'PENDING') { marks[q.id] = own; continue; }   // a mark from the teacher wins
      const t = String(typed[q.id] ?? '').trim(), r = /^n$/i.test(t) ? { ok: true, blank: true } : checkMark(t, q.max);
      if (!r.ok) { wrong.push(q.id); marks[q.id] = { state: 'PENDING' }; } else marks[q.id] = r.blank ? { state: 'NOT_ATTEMPTED' } : { state: 'AWARDED', mark: r.mark };
    }
    const sum = total(sections, marks), p = String(paperTotal ?? '').trim(), known = /^\d+(\.\d+)?$/.test(p), diff = known ? sum.got - Number(p) : null;
    return { marks, wrong, sum: sum.got, diff, state: wrong.length ? 'INCOMPLETE' : !known ? 'NO_TOTAL' : diff === 0 ? 'MATCH' : 'DIFFERENT' };
  }

  // Checks before a paper can be approved (SPEC 8.2). Errors block, warnings ask a person to look.
  function validatePaper(sections, topics, wantedTotal) {
    const errors = [], warnings = [], seen = new Set(); let sum = 0;
    for (const s of sections) {
      const maxes = s.questions.map(q => q.max);
      if (s.need > s.questions.length) errors.push(`${s.name}: asks for ${s.need} answers but has only ${s.questions.length} questions`);
      if (s.need < s.questions.length && new Set(maxes).size > 1) errors.push(`${s.name}: questions with a choice must carry equal marks`);
      sum += [...maxes].sort((a, b) => b - a).slice(0, s.need).reduce((a, b) => a + b, 0);
      for (const q of s.questions) {
        if (Math.abs(q.topics.reduce((a, t) => a + t.w, 0) - 1) > 1e-9) errors.push(`${q.id.toUpperCase()}: topic weights must add up to 1`);
        if (!q.key) errors.push(`${q.id.toUpperCase()}: the answer key is missing`);
        if (seen.has(q.text)) errors.push(`${q.id.toUpperCase()}: the same question is on the paper twice`); seen.add(q.text);
        for (const { topic } of q.topics) { const t = topics.find(x => x.id === topic); if (t && !t.taught) warnings.push(`${q.id.toUpperCase()}: ${t.name} is not taught yet`); }
      }
    }
    if (sum !== wantedTotal) errors.push(`The paper adds up to ${sum} marks, not ${wantedTotal}`);
    return { errors, warnings, sum };
  }

  // Only a real mark is evidence. A blank answer does not show what the student knows.
  function evidenceFromMarks(questions, marks, { occasion, date, source }) {
    return questions.filter(q => marks[q.id]?.state === 'AWARDED').flatMap(q => q.topics.map(({ topic, w }) => ({
      topic, question: q.id, s: marks[q.id].mark / q.max, w: w * CFG.sourceWeight[source], g: guess(q), occasion, date, source })));
  }

  // Bayesian Knowledge Tracing with partial credit (SPEC 9.2)
  function mastery(evidence, topic) {
    const ev = evidence.filter(e => e.topic === topic && e.w > 0), groups = {};
    for (const e of ev) (groups[e.occasion] ??= { id: e.occasion, date: e.date, items: [] }).items.push(e);
    const occ = Object.values(groups).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.id < b.id ? -1 : 1);
    if (!occ.length) return { state: 'NO_EVIDENCE', p: null, weight: 0, occasions: 0, history: [] };
    let p = CFG.L0, weight = 0; const history = [];
    occ.forEach((o, i) => {
      if (i) p = p + (1 - p) * CFG.T;                       // learning, once between sittings
      const before = p; let odds = p / (1 - p);
      for (const e of o.items) {
        const lr = (Math.pow(1 - CFG.S, e.s) * Math.pow(CFG.S, 1 - e.s)) / (Math.pow(e.g, e.s) * Math.pow(1 - e.g, 1 - e.s));
        odds *= Math.pow(lr, e.w); weight += e.w;
      }
      p = odds / (1 + odds); history.push({ occasion: o.id, date: o.date, before, after: p, items: o.items });
    });
    const enough = weight >= CFG.minWeight - 1e-9 && occ.length >= CFG.minOccasions;
    return { state: enough ? 'ESTIMATED' : 'EARLY_SIGNAL', p, weight, occasions: occ.length, history };
  }

  const stateOf = (topic, evidence) => topic.taught ? mastery(evidence, topic.id).state : 'NOT_TAUGHT';
  const ratio = ev => { const w = ev.reduce((a, e) => a + e.w, 0); return w ? ev.reduce((a, e) => a + e.s * e.w, 0) / w : null; };
  const days = (a, b) => (Date.parse(b) - Date.parse(a)) / 864e5;

  // Which cards, in which order, with which label (SPEC 9.3). Every card keeps the numbers behind it.
  function recommend(topics, evidence, { today, pinned = [], hidden = [], blanks = {}, limit = 8 } = {}) {
    const info = Object.fromEntries(topics.map(t => [t.id, { ...mastery(evidence, t.id), score: ratio(evidence.filter(e => e.topic === t.id)) }]));
    // DECISIONS D-014: "weak" for a blocked topic means evidence with a score under 70%
    const weak = t => t.taught && info[t.id].score !== null && info[t.id].score < 0.7;
    const cards = [];
    for (const t of topics) {
      const m = info[t.id], pin = pinned.includes(t.id);
      const leadsTo = topics.filter(x => x.prereqs.includes(t.id)), blocks = leadsTo.find(weak);
      if (hidden.includes(t.id) && !pin) continue;
      if (!(t.taught || pin || t.next || leadsTo.some(x => x.taught))) continue;
      const h = m.history, up = h.length >= 2 ? h[h.length - 1].after - h[h.length - 2].after : 0;
      const blank = t.taught && blanks[t.id] && !(h.length && h[h.length - 1].date > blanks[t.id]);   // left blank, and not practised since
      let label = null, why = '';
      if (pin) { label = 'Recommended by teacher'; why = 'Your teacher chose this topic for you.'; }
      else if (t.next || (t.taught && !m.occasions && !blank)) { label = 'New concept'; why = t.taught ? 'Your class has learned this. You have no answers on it yet.' : 'This topic is next in your class plan.'; }
      else if (blocks && weak(t)) { label = 'Prerequisite concept'; why = `This helps you with ${blocks.name}.`; }
      else if (blank) { label = 'More practice'; why = 'You left a question on this blank. Practice shows if you know it.'; }
      else if (up >= 0.15) { label = 'Improving'; why = 'Your last two sittings show clear progress.'; }
      else if (m.state === 'ESTIMATED' && m.p < 0.4) { label = 'Needs revision'; why = 'Several answers show this topic needs another look.'; }
      else if ((m.state === 'ESTIMATED' && m.p < 0.8) || (m.state === 'EARLY_SIGNAL' && m.score < 0.7)) { label = 'More practice'; why = m.state === 'ESTIMATED' ? 'You know part of this. A little more practice will help.' : 'We have only a few answers. Practice will show more.'; }
      else if (m.state === 'ESTIMATED') { label = 'Strong concept'; why = 'You are doing well here. One question keeps it fresh.'; }
      if (!label) continue;
      const last = h.length ? h[h.length - 1].date : null;
      const factors = {
        need: 0.40 * (m.p === null ? 0 : 1 - m.p) * Math.min(1, m.weight / 3),
        blocks: 0.20 * (leadsTo.length ? 1 : 0),
        soon: 0.15 * (t.examInDays != null ? Math.max(0, 1 - t.examInDays / 30) : 0),
        time: 0.15 * (last ? Math.min(1, Math.max(0, days(last, today)) / 30) : 0),
        importance: 0.10 * t.importance,
      };
      cards.push({ topic: t.id, name: t.name, label, why, factors, rank: Object.values(factors).reduce((a, b) => a + b, 0), pinned: pin, state: m.state, p: m.p });
    }
    return cards.sort((a, b) => b.pinned - a.pinned || b.rank - a.rank || (a.topic < b.topic ? -1 : 1)).slice(0, limit);
  }

  const api = { CFG, guess, checkMark, total, topicScores, blankTopics, checkTyped, validatePaper, evidenceFromMarks, mastery, stateOf, recommend, ratio };
  if (typeof module !== 'undefined') module.exports = api; else root.Engine = api;
})(this);
