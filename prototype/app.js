// Screens. Every page is a function that returns HTML. Every button has data-a="action|argument". Rules live in engine.js and policy.js, not here.
'use strict';
const KEY = 'schoolos-prototype', TODAY = '2026-12-10';
const $ = s => document.querySelector(s), esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };
let S = store.get(KEY); if (!S || S.v !== seed().v) S = seed();
let ui = { grid: 'class', kid: 's1', session: null, filter: false };
const I = (n, s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || (console.error('missing icon ' + n), '')}</svg>`;
const btn = (l, a, i = '', c = '', x = '') => `<button type="button" class="b ${c}" data-a="${esc(a)}" ${x}>${i ? I(i, 17) : ''}${esc(l)}</button>`;
const pill = (s, t = '') => `<span class="pill ${t}">${esc(s)}</span>`;
const card = (t, b, x = '') => `<section class="card">${t ? `<div class="hd"><h2>${esc(t)}</h2><div class="row">${x}</div></div>` : ''}${b}</section>`;
const head = (t, s, x = '') => `<div class="top"><div><h1>${esc(t)}</h1><p>${esc(s)}</p></div><div class="row">${x}</div></div>`;
const note = (t, i = 'info', c = '') => `<div class="note ${c}">${I(i)}<div>${t}</div></div>`;
const why = t => note('<b>Why it works this way.</b> ' + t, 'lightbulb');
const li = (i, t, s, x = '', tone = '') => `<div class="li wr"><span class="${tone ? 't-' + tone : ''}"><span class="disc">${I(i)}</span></span><div class="x"><b>${esc(t)}</b><small>${esc(s)}</small></div><div class="row">${x}</div></div>`;
const table = (h, rows, c = '') => `<div class="scroll" tabindex="0" role="region" aria-label="${esc(h[0])} table"><table class="${c}"><thead><tr>${h.map(x => `<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
const tr = (...a) => '<tr>' + a.map(x => `<td>${x}</td>`).join('') + '</tr>';
const pct = x => Math.floor(x * 100 + 0.5) + '%', fmt = n => String(Math.round(n * 100) / 100);
const kid = id => KIDS.find(k => k.id === id), topicName = id => TOPICS.find(t => t.id === id).name;
const topics = () => TOPICS.map(t => ({ ...t, taught: S.taught[t.id], next: t.next && !S.taught[t.id] }));
const log = (who, what) => S.audit.unshift({ who, what });

// ---- Data questions, shared by all screens so the numbers always agree
const present = () => KIDS.filter(k => !S.absent[k.id]);
const totalOf = id => Engine.total(PAPER.sections, S.marks[id]);
const pendingAll = () => present().reduce((n, k) => n + totalOf(k.id).pending, 0);
const badAll = () => Object.keys(S.bad).filter(k => !S.absent[k.split('|')[0]]).length;
const visible = who => who === 'staff' ? S.status !== 'MARKS_OPEN' : S.status === 'PUBLISHED';
function evidence(id, who) {
  const exam = visible(who) && !S.absent[id] ? Engine.evidenceFromMarks(QS, S.marks[id], { occasion: 'exam-ut1', date: PAPER.date, source: 'exam' }) : [];
  return [...exam, ...S.practice.filter(e => e.student === id)];
}
const blanksOf = (id, who) => visible(who) && !S.absent[id] ? Object.fromEntries(Engine.blankTopics(PAPER.sections, S.marks[id]).map(t => [t, PAPER.date])) : {};
const cardsFor = (id, who = 'family') => Engine.recommend(topics(), evidence(id, who), { today: TODAY, blanks: blanksOf(id, who), pinned: S.pinned[id] || [], hidden: S.hidden[id] || [], limit: 6 });
const STATE = { NOT_TAUGHT: ['Not taught yet', ''], NO_EVIDENCE: ['No answers yet', ''], EARLY_SIGNAL: ['Early signal', 'bl'], ESTIMATED: ['Estimate', 'ac'] };
const stateText = (t, ev) => { const st = Engine.stateOf(t, ev), m = Engine.mastery(ev, t.id); return st === 'ESTIMATED' ? pill('Estimate ' + pct(m.p), 'ac') : pill(...STATE[st]); };
const LABEL = { 'Recommended by teacher': 'ac', 'New concept': 'bl', 'Prerequisite concept': 'bl', Improving: 'gr', 'Needs revision': 'am', 'More practice': 'am', 'Strong concept': 'gr' };
const STAT = { MARKS_OPEN: ['Marks open', 'am'], FINALIZED: ['Finalized', 'bl'], PUBLISHED: ['Published', 'gr'] };

// ---- Topic pictures, drawn in code
const PIC = {
  fractions: '<circle cx="160" cy="80" r="56" class="p1"/><path d="M160 80V24A56 56 0 1 1 104 80Z" class="p2"/><path d="M160 24V136M104 80H216" class="pl"/><text x="250" y="88">3/4</text>',
  decimals: Array.from({ length: 10 }, (_, i) => `<rect x="${50 + i * 22}" y="46" width="20" height="60" rx="4" class="${i < 7 ? 'p2' : 'p1'}"/>`).join('') + '<text x="150" y="134">0.7</text>',
  percentages: Array.from({ length: 100 }, (_, i) => `<rect x="${95 + (i % 10) * 13}" y="${15 + (i / 10 | 0) * 13}" width="11" height="11" rx="2" class="${i % 10 < 5 && i < 50 ? 'p2' : 'p1'}"/>`).join('') + '<text x="244" y="88">25%</text>',
  ratio: [0, 1, 2, 3, 4].map(i => `<circle cx="${70 + i * 45}" cy="72" r="18" class="${i < 2 ? 'p2' : 'p1'}"/>`).join('') + '<text x="142" y="130">2 : 3</text>',
  geometry: '<path d="M40 120H280M160 120L225 40" class="pl"/><path d="M190 120A30 30 0 0 0 179 97" class="pl"/><text x="200" y="108">50°</text><text x="105" y="100">130°</text>',
  equations: '<path d="M160 40V130M90 55H230M130 130H190" class="pl"/><rect x="66" y="66" width="48" height="30" rx="6" class="p2"/><rect x="206" y="66" width="48" height="30" rx="6" class="p1"/><text x="72" y="87" class="on">x + 7</text><text x="221" y="87">12</text>',
  data: [40, 70, 55, 90].map((h, i) => `<rect x="${90 + i * 38}" y="${130 - h}" width="26" height="${h}" rx="4" class="${i === 3 ? 'p2' : 'p1'}"/>`).join('') };
const pic = id => `<svg viewBox="0 0 320 160" class="pic tp" role="img" aria-label="Picture for ${esc(topicName(id))}">${PIC[id]}</svg>`;

// ---- Pages
const PAGES = {};
const NAV = {
  learn: ['Learn', 'graduation-cap', 'You, the builder', [['loop', 'The loop', 'refresh-cw'], ['phases', 'All 11 phases', 'layers'], ['maths', 'The maths, step by step', 'brain-circuit'], ['doors', 'Who can open what', 'key-round'], ['words', 'Words to know', 'book-open']]],
  teacher: ['Teacher', 'presentation', 'Meera Nair · 7A Maths', [['home', 'Today', 'house'], ['topics', 'Topics and syllabus', 'book-open'], ['paper', 'Question paper', 'file-text'], ['marks', 'Enter marks', 'clipboard-check'], ['analysis', 'Topic results', 'chart-column'], ['corrections', 'Corrections', 'pencil']]],
  principal: ['Principal', 'stamp', 'Anil Kurian · Green Valley', [['home', 'Waiting for you', 'inbox'], ['audit', 'Audit log', 'scroll-text']]],
  student: ['Student', 'backpack', 'Asha Rao · 7A', [['feed', 'My learning cards', 'sparkles'], ['type', 'Type my marks', 'pencil'], ['results', 'My results', 'chart-column']]],
  parent: ['Parent', 'heart-handshake', 'Leela Rao · mother of Asha', [['home', 'Asha’s progress', 'house']]],
};

PAGES['learn/loop'] = () => {
  const ev = evidence('s1', 'family'), prac = S.practice.some(e => e.student === 's1' && e.source === 'practice'), pub = S.status === 'PUBLISHED', fin = S.status !== 'MARKS_OPEN';
  const sc = Engine.topicScores(PAPER.sections, S.marks.s1).fractions, m = Engine.mastery(ev, 'fractions');
  const steps = [
    ['Topics are checked', 'A teacher confirms the topic tree. Nothing is taken from AI without a check.', true, 'teacher/topics'],
    ['Questions are linked to topics', 'Question 1 tests Fractions. Question 7 tests two topics, 60% and 40%.', true, 'teacher/paper'],
    ['The teacher enters marks for each question', fin ? 'Done and finalized.' : `${pendingAll()} marks are still missing. This is your turn.`, fin, 'teacher/marks'],
    ['Marks become topic results', fin ? `Asha has ${fmt(sc.got)} out of ${fmt(sc.max)} in Fractions.` : 'Waiting for finalized marks.', fin, 'teacher/analysis'],
    ['The principal publishes', pub ? 'Families can see the results now.' : 'Until then, the family side shows nothing about this exam.', pub, 'principal/home'],
    ['The system estimates and recommends', pub ? `Asha has ${cardsFor('s1').length} learning cards, each with a reason.` : 'Waiting for published results.', pub, 'student/feed'],
    ['Practice gives new evidence, and the estimate moves', prac ? `Fractions now: ${m.state === 'ESTIMATED' ? 'estimate ' + pct(m.p) : 'early signal'}.` : 'Practise one card as Asha to see it.', prac, 'student/feed'] ];
  const next = steps.findIndex(s => !s[2]);
  return head('One loop is the heart of SchoolOS', 'Follow the seven steps. The screens and numbers react to what you do.', btn('Start again', 'reset', 'rotate-ccw'))
    + card('', `<ol class="loop">${steps.map((s, i) => `<li class="${s[2] ? 'ok' : i === next ? 'now' : ''}"><span class="num">${s[2] ? I('check', 16) : i + 1}</span><div class="x"><b>${esc(s[0])}</b><small>${esc(s[1])}</small></div>${pill(s[2] ? 'Done' : i === next ? 'Do this now' : 'Later', s[2] ? 'gr' : i === next ? 'am' : '')}${btn('Open', 'go|' + s[3], 'arrow-right', i === next ? 'p s' : 's')}</li>`).join('')}</ol>`)
    + card('The whole school system', '<p>The loop is the heart. Around it are the school office, attendance, homework, messages, online tests, report cards and assistants.</p><div class="row">' + btn('See every feature', 'go|learn/features', 'layout-grid', 'p') + btn('Open the school office', 'go|principal/home', 'landmark') + '</div>')
    + `<div class="g">${card('What is real in this prototype', '<p>The calculations, the marks rules, the permission rules and the recommendations. They run in <code>engine.js</code> and <code>policy.js</code>, and automated tests check them.</p>')}${card('What is not real yet', '<p>There is no server, no sign-in, no database and no AI. Scans, costs and assistant answers are samples. The children are invented. Your changes stay only in this browser.</p>')}</div>`;
};
PAGES['learn/phases'] = () => head('All 11 phases', 'We build in this order. Each phase ends with a demo and your approval.')
  + PHASES.map(([n, what, reason, words, test], i) => `<details class="card ph" ${i ? '' : 'open'}><summary><span class="num">${i}</span><span class="x"><b>${esc(n)}</b><small>${esc(what)}</small></span>${pill(i ? 'Pending' : 'Waiting for your approval', i ? '' : 'am')}</summary><dl><dt>Why now</dt><dd>${esc(reason)}</dd><dt>New words</dt><dd><ul>${words.map(w => `<li>${esc(w)}</li>`).join('')}</ul></dd><dt>How we know it works</dt><dd>${esc(test)}</dd></dl></details>`).join('')
  + note('Between phases 6 and 7, one real school uses the product. AI starts only in phase 8, when it has checked data to work with.');
PAGES['learn/maths'] = () => {
  const ev = evidence('s1', 'staff'), t = ui.topic || 'fractions', m = Engine.mastery(ev, t);
  const chips = `<div class="chips" role="group" aria-label="Topic">${TOPICS.filter(x => S.taught[x.id]).map(x => `<button type="button" class="${x.id === t ? 'on' : ''}" aria-pressed="${x.id === t}" data-a="topic|${x.id}">${esc(x.name)}</button>`).join('')}</div>`;
  const steps = m.history.map((h, i) => `<div class="calc"><h3>${h.occasion.startsWith('exam') ? 'Unit test 1' : h.occasion.startsWith('online') ? 'Online test' : h.occasion.startsWith('homework') ? 'Homework' : 'Practice session'}</h3>${i ? `<p>Between two sittings a student learns a little. So we first move the estimate up by 10% of the missing part: ${m.history[i - 1].after.toFixed(3)} becomes <b>${h.before.toFixed(3)}</b>.</p>` : `<p>We start at <b>${h.before.toFixed(3)}</b>. This is only a starting point and nobody sees it.</p>`}${table(['Question', 'Score', 'Weight', 'Lucky guess'], h.items.map(e => tr(esc(e.question.replace(/^.*-p/, 'practice ').toUpperCase()), pct(e.s), fmt(e.w), pct(e.g))))}<p>After these answers the estimate is <b>${h.after.toFixed(3)}</b>.</p></div>`).join('');
  return head('The maths, step by step', 'Asha’s real calculation. It is plain arithmetic, with no AI, so we can test it and explain it to a parent.')
    + card('Choose a topic', chips) + card(topicName(t), m.history.length ? steps + `<div class="row">${pill(...STATE[m.state])}<span>${m.state === 'ESTIMATED' ? `Enough evidence (weight ${fmt(m.weight)}, ${m.occasions} sittings). We may show ${pct(m.p)}.` : `Weight ${fmt(m.weight)} of 3 and ${m.occasions} of 2 sittings. We show no percentage yet.`}</span></div>` : `<p>There is no evidence yet. ${visible('staff') ? 'Practise this topic as Asha.' : 'Finalize the marks as the teacher first.'} No evidence is not the same as weak.</p>`)
    + why('The formula has a name: Bayesian Knowledge Tracing. A good answer moves the estimate up, a poor one moves it down. A lucky guess counts less, so four-option practice proves less than a written exam answer.');
};
const thing = x => ({ school: 'Green Valley', division: '7A', subject: 'Maths', student: 's1', published: x.live ? S.status === 'PUBLISHED' : true, typing: S.typing, ...x });
PAGES['learn/doors'] = () => head('Who can open what', 'Each line asks the real permission rules of this prototype.')
  + card('', DOORS.map(([t, u, a, x]) => { const r = Policy.can(u, a, thing(x)); return li(r.ok ? 'check' : 'lock', t, r.why, pill(r.ok ? 'Allowed' : 'Refused ' + r.code, r.ok ? 'gr' : 're'), r.ok ? 'gr' : 're'); }).join(''))
  + why('For another school the answer is 404 "not found", not 403 "forbidden". "Forbidden" would tell a stranger that the child exists. In the real product the database blocks this a second time, even if our code has a mistake.');
PAGES['learn/words'] = () => head('Words to know', 'If you can explain these to a friend, you understand the product.') + card('', `<dl>${WORDS.map(([a, b]) => `<dt><b>${esc(a)}</b></dt><dd>${esc(b)}</dd>`).join('')}</dl>`);

PAGES['teacher/home'] = () => {
  const p = pendingAll(), open = S.status === 'MARKS_OPEN';
  return head('Good morning, Meera', 'Thursday, 10 December 2026 · Green Valley School · Year 2026-27')
    + card('Do this now', (open ? li('clipboard-check', p ? `${p} marks are missing in Unit test 1` : 'Unit test 1 is ready to finalize', '7A Maths · 8 students · 7 questions', btn('Enter marks', 'go|teacher/marks', '', 'p'), 'am') : li('check', 'Unit test 1 is finalized', S.status === 'PUBLISHED' ? 'Families can see it.' : 'The principal can publish it now.', btn('See topic results', 'go|teacher/analysis'), 'gr'))
      + li('book-open', 'Today’s topic: Simple equations', S.taught.equations ? 'Marked as taught.' : 'Next in your plan. Mark it as taught after the lesson.', btn('Open topics', 'go|teacher/topics')))
    + card('Also today', li('calendar-check', 'Attendance of 7A', S.o.reg['7A'].state === 'OPEN' ? 'Not sent yet' : 'Sent', btn('Open', 'go|teacher/attendance')) + li('notebook-pen', 'Homework', `${S.o.hw.flatMap(h => Object.values(h.subs)).filter(s => s.state === 'SENT').length} to review`, btn('Open', 'go|teacher/homework')) + li('messages-square', 'Messages and leave', `${badges()['teacher/messages']} waiting`, btn('Open', 'go|teacher/messages')));
};
PAGES['teacher/topics'] = () => {
  const units = [...new Set(TOPICS.map(t => t.unit))], taught = topics().filter(t => t.taught).length;
  return head('Topics and syllabus', `7A Maths · ${taught} of ${TOPICS.length} topics taught (${pct(taught / TOPICS.length)})`)
    + units.map(u => card(u, topics().filter(t => t.unit === u).map(t => li('book-open', t.name, `Maths Book 7, page ${t.page}${t.prereqs.length ? ' · needs ' + t.prereqs.map(topicName).join(' and ') : ''}`, `${pill(t.taught ? 'Taught' : t.next ? 'Next' : 'Planned', t.taught ? 'gr' : t.next ? 'bl' : '')}${btn(t.taught ? 'Mark as not taught' : 'Mark as taught', 'taught|' + t.id, '', 's')}`)).join(''))).join('')
    + why('Topics do not belong to a textbook. When the school buys a new edition, only the page numbers change. The history of every student stays.');
};
PAGES['teacher/paper'] = () => {
  const v = Engine.validatePaper(PAPER.sections, topics(), PAPER.total);
  return head(PAPER.name, `7A Maths · 8 December 2026 · ${PAPER.total} marks`, pill('Approved, questions frozen', 'gr'))
    + card('Automatic check', v.errors.map(e => li('triangle-alert', e, 'This blocks approval.', '', 're')).join('') + v.warnings.map(e => li('info', e, 'A warning. A person decides.', '', 'am')).join('') + (v.errors.length ? '' : li('check', `Marks add up to ${v.sum}, every key is there, topic weights are correct`, 'No errors found.', '', 'gr')))
    + PAPER.sections.map(s => card(`${s.name}: ${s.rule}`, s.questions.map(q => `<div class="li wr"><span class="num">${q.id.slice(1)}</span><div class="x"><b>${esc(q.text)}</b><small>Key: ${esc(q.key)}</small></div><div class="row">${q.topics.map(t => pill(topicName(t.topic) + (t.w < 1 ? ' ' + pct(t.w) : ''), 'ac')).join('')}${pill(q.max + ' marks')}</div></div>`).join(''))).join('')
    + why('After approval the paper keeps its own copy of each question. If somebody edits the question bank next month, this exam does not change. Try it: mark Fractions as "not taught" and come back to see a warning.');
};
const cellText = (s, q) => S.bad[s + '|' + q] ?? (m => m.state === 'AWARDED' ? fmt(m.mark) : m.state === 'NOT_ATTEMPTED' ? 'N' : m.state === 'EXEMPT' ? 'Ex' : '')(S.marks[s][q]);
const totalText = id => { if (S.absent[id]) return 'Absent'; const t = totalOf(id); return `${fmt(t.got)}/${fmt(t.max)}`; };
const rowState = id => S.absent[id] ? pill('Absent') : S.sent[id] === 'WAITING' ? pill('Typed by student', 'bl') : KEYBAD(id) ? pill('Check red cells', 're') : totalOf(id).pending ? pill(totalOf(id).pending + ' missing', 'am') : pill('Complete', 'gr');
const KEYBAD = id => Object.keys(S.bad).some(k => k.startsWith(id + '|'));
const cell = (k, q, lock) => { const b = S.bad[k.id + '|' + q.id]; return `<input id="c-${k.id}-${q.id}" data-s="${k.id}" data-q="${q.id}" value="${esc(cellText(k.id, q.id))}" ${lock || S.absent[k.id] ? 'disabled' : ''} class="${b != null ? 'bad' : ''}" ${b != null ? 'aria-invalid="true"' : ''} autocomplete="off" inputmode="text" aria-label="${esc(k.name)}, question ${q.id.slice(1)}, most ${q.max}">`; };
const counter = () => { const p = pendingAll(), b = badAll(); return (p ? pill(p + ' marks missing', 'am') : pill('No marks missing', 'gr')) + (b ? pill(b + ' to correct', 're') : ''); };
// ---- Marks typed by students: a proposal that the teacher accepts
const typedCheck = id => Engine.checkTyped(PAPER.sections, S.typed[id] || {}, S.paper[id], S.marks[id]);
const waiting = () => present().filter(k => S.sent[k.id] === 'WAITING'), matching = () => waiting().filter(k => typedCheck(k.id).state === 'MATCH');
const TYPED = { MATCH: () => pill('Same total', 'gr'), DIFFERENT: r => pill(`${fmt(Math.abs(r.diff))} ${r.diff > 0 ? 'more' : 'less'} than the paper`, 're'), NO_TOTAL: () => pill('Type the paper total', 'am'), INCOMPLETE: () => pill('Not complete', 'am') };
const typedState = id => { const r = typedCheck(id); return TYPED[r.state](r); };
const acceptBtn = () => { const n = matching().length; return btn(n ? `Accept ${n} with the same total` : 'Nothing to accept yet', 'accept', 'check', n ? 'p' : '', n ? '' : 'disabled'); };
const typedCard = () => card('Who types the marks?', `<div class="seg" role="group" aria-label="Who types the marks for 7A in this exam">${[['off', 'Only the teacher'], ['on', 'Students too']].map(([v, l]) => `<button type="button" class="${(v === 'on') === S.typing ? 'on Z' : ''}" aria-pressed="${(v === 'on') === S.typing}" data-a="typing|${v}">${l}</button>`).join('')}</div>`
  + (!S.typing ? '<p>You decide for each class and exam. Keep "Only the teacher" for young classes, for example class 1.</p>'
    : '<p>Students copy the marks from their own checked paper. You type only <b>one number</b> for each student: the total that you wrote on the paper.</p>'
      + (waiting().length ? table(['Student', 'Typed marks, Q1 to Q7', 'Sum', 'Total on the paper', 'Check'], waiting().map(k => tr(esc(k.name), QS.map(q => S.marks[k.id][q.id].state !== 'PENDING' ? cellText(k.id, q.id) : esc(S.typed[k.id]?.[q.id] || '?')).join(' · '), `<b>${fmt(typedCheck(k.id).sum)}</b>`, `<input class="f pt" data-paper="${k.id}" value="${esc(S.paper[k.id] || '')}" inputmode="decimal" autocomplete="off" aria-label="Total on the paper of ${esc(k.name)}">`, `<div class="ck2"><span data-tp="${k.id}">${typedState(k.id)}</span>${btn('Send back', 'back|' + k.id, 'reply', 's')}</div>`))) + `<div id="acc">${acceptBtn()}</div><small>The same total can still hide two swapped marks. Compare a few papers by hand.</small>` : `<p>${Object.values(S.sent).includes('ACCEPTED') ? 'All typed marks are accepted.' : 'Nobody is waiting.'} ${S.sent.s1 === 'ACCEPTED' ? '' : 'Open the student side and type the marks of Asha.'}</p>${S.sent.s1 === 'ACCEPTED' ? '' : btn('Be Asha and type marks', 'go|student/type', 'backpack', 's')}`)));

PAGES['student/type'] = () => {
  const ok = Policy.can({ role: 'student', school: 'Green Valley', self: 's1' }, 'self.marks.type', thing({})), h = head('Type my marks', 'Unit test 1 · Maths');
  if (S.sent.s1 === 'ACCEPTED') return h + card('', li('check', 'Your teacher accepted your marks', 'Thank you. Results come when the school publishes them.', '', 'gr'));
  if (!ok.ok || S.status !== 'MARKS_OPEN' || S.absent.s1) return h + card('', '<p>Your teacher enters the marks for this exam. You do not need to do anything.</p>') + why('The teacher decides for each class and exam. It is off at the start, because young children should not have this task. Switch it on at Teacher → Enter marks.');
  if (S.sent.s1 === 'WAITING') return h + card('', li('clock', 'Sent', 'Your teacher compares the total with your paper.', pill('Waiting', 'bl'), 'bl') + btn('Be the teacher and check', 'go|teacher/marks', 'presentation', 's'));
  return h + (S.sent.s1 === 'BACK' ? note('<b>Please check again.</b> Your sum is not the same as the total on your paper.', 'triangle-alert', 'am') : '')
    + card('Copy the marks from your checked paper', `<p>Type the mark next to each answer. Type <b>N</b> if you left the question blank.</p>` + QS.map(q => `<div class="li wr mk"><span class="num">${q.id.slice(1)}</span><div class="x"><b>${esc(q.text)}</b><small>Most ${q.max} marks</small></div><input id="t-${q.id}" data-t="${q.id}" value="${esc(S.marks.s1[q.id].state !== 'PENDING' ? cellText('s1', q.id) : S.typed.s1?.[q.id] || '')}" ${S.marks.s1[q.id].state !== 'PENDING' ? 'disabled' : ''} autocomplete="off" aria-label="Question ${q.id.slice(1)}, most ${q.max}"></div>`).join('') + `<p id="err" role="alert" class="er"></p><div class="row sp"><b id="mysum">My sum: ${fmt(typedCheck('s1').sum)}</b>${btn('Send to my teacher', 'sendmarks', 'send', 'p')}</div>`)
    + why('This saves the teacher a lot of typing. It is safe, because typed marks are only a proposal: nothing counts before the teacher accepts it. In this sample, the paper of Asha has 3, 4, 2, 3, 3, 3 and N.');
};
PAGES['teacher/marks'] = () => {
  const lock = S.status !== 'MARKS_OPEN' || S.o.closed, k = kid(ui.kid), i = KIDS.indexOf(k);
  const rows = KIDS.filter(x => !ui.filter || (!S.absent[x.id] && (totalOf(x.id).pending || KEYBAD(x.id))));
  const grid = rows.length ? table(['Student', ...QS.map(q => 'Q' + q.id.slice(1)), 'Total', 'State', ''], [
    `<tr class="sub"><td><small>Topic and<br>most marks</small></td>${QS.map(q => `<td><small>${q.topics.map(t => esc(topicName(t.topic))).join(' + ')}<br>${q.max}${PAPER.sections[1].questions.includes(q) ? ' · 1 of 2' : ''}</small></td>`).join('')}<td></td><td></td><td></td></tr>`,
    ...rows.map(x => `<tr data-row="${x.id}"><td><button type="button" class="lk" data-a="one|${x.id}">${esc(x.name)}</button></td>${QS.map(q => `<td>${cell(x, q, lock)}</td>`).join('')}<td class="tot"><b>${totalText(x.id)}</b></td><td class="st">${rowState(x.id)}</td><td>${lock ? '' : btn(S.absent[x.id] ? 'Was present' : 'Absent', 'absent|' + x.id, '', 's')}</td></tr>`)], 'mk')
    : '<p class="empty">No incomplete students. You can finalize.</p>';
  const single = `<div class="row sp">${btn('Before', 'one|' + (KIDS[i - 1] || KIDS.at(-1)).id, 'chevron-left', 's')}<b>${esc(k.name)}, roll ${k.roll}</b>${btn('Next', 'one|' + (KIDS[i + 1] || KIDS[0]).id, 'chevron-right', 's')}</div>`
    + QS.map(q => `<div class="li wr mk"><span class="num">${q.id.slice(1)}</span><div class="x"><b>${esc(q.text)}</b><small>${q.topics.map(t => topicName(t.topic)).join(' + ')} · most ${q.max}</small></div>${cell(k, q, lock)}${lock ? '' : btn('Exempt', `exempt|${k.id}|${q.id}`, '', 's', S.absent[k.id] ? 'disabled' : '')}</div>`).join('')
    + `<div class="row sp" data-row="${k.id}"><span class="tot"><b>${totalText(k.id)}</b></span><span class="st">${rowState(k.id)}</span>${lock ? '' : btn(S.absent[k.id] ? 'Was present' : 'Mark absent', 'absent|' + k.id, '', 's')}</div>`;
  return head('Enter marks', 'Unit test 1 · 7A Maths · two views of the same data', pill(...STAT[S.status]))
    + (lock ? note('These marks are finalized. A change needs a correction with a reason. ' + btn('Request a correction', 'go|teacher/corrections', '', 's'), 'lock') : '')
    + card('', `<div class="row sp"><div class="seg" role="group" aria-label="View">${[['class', 'Whole class'], ['one', 'One student']].map(([v, l]) => `<button type="button" class="${ui.grid === v ? 'on Z' : ''}" aria-pressed="${ui.grid === v}" data-a="view|${v}">${l}</button>`).join('')}</div><div class="row"><span id="count" class="row">${counter()}</span><small id="save" role="status">Saved in this browser</small></div></div>${ui.grid === 'class' ? grid : single}<p id="err" role="alert" class="er"></p>
      ${lock ? '' : `<div class="row sp">${ui.grid === 'class' ? btn(ui.filter ? 'Show all students' : 'Show only incomplete', 'filter', 'eye', 's') : '<span></span>'}${btn('Finalize marks', 'finalize', 'check', 'p')}</div>`}`)
    + (lock ? '' : typedCard())
    + (lock ? '' : note('<b>Keys:</b> arrows and Enter move. <b>A</b> marks the student absent. <b>N</b> means not attempted. You can paste a block of cells from Excel. Try to type 6, or 2.3.', 'keyboard' in ICONS ? 'keyboard' : 'info'))
    + why('An empty cell is "missing", and it stops you from finalizing. It never becomes zero by itself. A wrong zero would tell a child "you are weak" when nobody checked the answer.');
};
const waitCard = who => card('', `<p>${who}</p>${btn('Open the loop', 'go|learn/loop', 'refresh-cw')}`);
PAGES['teacher/analysis'] = () => {
  if (S.status === 'MARKS_OPEN') return head('Topic results', 'Unit test 1 · 7A Maths') + waitCard('Topic results appear after you finalize the marks. Drafts could still be wrong.');
  const ts = TOPICS.filter(t => S.taught[t.id]);
  const rows = present().map(k => { const sc = Engine.topicScores(PAPER.sections, S.marks[k.id]); return tr(esc(k.name), ...ts.map(t => { const x = sc[t.id]; if (!x) return '<small>No data</small>'; const r = x.got / x.max; return `<span class="ht ${r < .5 ? 'lo' : r < .7 ? 'mid' : 'hi'}"><b>${pct(r)}</b><small>${fmt(x.got)}/${fmt(x.max)}</small></span>`; }), btn('Cards', 'kid|' + k.id, '', 's')); });
  const avg = ts.map(t => { let g = 0, m = 0; present().forEach(k => { const x = Engine.topicScores(PAPER.sections, S.marks[k.id])[t.id]; if (x) { g += x.got; m += x.max; } }); return m ? [t.name, g / m] : null; }).filter(Boolean).sort((a, b) => a[1] - b[1]);
  const k = kid(ui.kid), cs = S.absent[k.id] ? [] : cardsFor(k.id, 'staff');
  return head('Topic results', `Unit test 1 · 7A Maths · result version ${S.version} · ${present().length} students, absent students are left out`, pill(...STAT[S.status]))
    + card('Class average for each topic, lowest first', avg.map(([n, r]) => `<div class="br"><span>${esc(n)}</span><div class="pb ${r < .5 ? 'am' : ''}" role="img" aria-label="${pct(r)}"><i style="width:${r * 100}%"></i></div><b>${pct(r)}</b></div>`).join(''))
    + card('Every student', table(['Student', ...ts.map(t => t.name), ''], rows))
    + `<div id="kidcards">${card('Cards for ' + k.name, (cs.length ? cs.map(c => li('sparkles', c.name, c.why, pill(c.label, LABEL[c.label]) + btn(c.pinned ? 'Unpin' : 'Recommend', `pin|${k.id}|${c.topic}`, '', 's') + btn('Hide', `hide|${k.id}|${c.topic}`, 'eye-off', 's'))).join('') : '<p>No cards.</p>') + ((S.hidden[k.id] || []).length ? btn('Show hidden cards again', 'unhide|' + k.id, 'eye', 's') : ''))}</div>`
    + why('This is what was scored in one exam. It is not yet mastery. "No data" means that the student answered enough other questions, so this blank was a free choice. A blank in a required question counts as 0 here, and the student gets a practice card: maybe the topic is not known, maybe there was no time. Practice shows which. See Chitra, Decimals.');
};
PAGES['teacher/corrections'] = () => {
  const done = S.corrections.map(c => li('history', `${kid(c.s).name}, question ${c.q.slice(1)}: ${fmt(c.old)} → ${fmt(c.new)}`, c.reason, pill(c.status, c.status === 'Approved' ? 'gr' : c.status === 'Rejected' ? 're' : 'am'))).join('');
  const awarded = present().filter(k => QS.some(q => S.marks[k.id][q.id].state === 'AWARDED'));
  return head('Corrections', 'Change a finalized mark, with a reason and an approval')
    + (S.status === 'MARKS_OPEN' ? card('', '<p>The marks are still open. Change them directly on the marks page.</p>' + btn('Enter marks', 'go|teacher/marks'))
      : card('New correction', `<form id="cor" class="g" style="--w:180px"><label class="fl">Student<select class="f" name="s">${awarded.map(k => `<option value="${k.id}">${esc(k.name)}</option>`).join('')}</select></label><label class="fl">Question<select class="f" name="q">${QS.map(q => `<option value="${q.id}">Question ${q.id.slice(1)}</option>`).join('')}</select></label><label class="fl">New mark<input class="f" name="m" inputmode="decimal" required></label><label class="fl">Reason<input class="f" name="r" required minlength="5" placeholder="Example: step 2 was not counted"></label><div class="row"><button class="b p">Send to the principal</button></div></form><p id="err" role="alert" class="er"></p>`))
    + card('History', done || '<p>No corrections yet.</p>') + why('A teacher and a principal together change a finalized mark. The old value stays forever, and topic results, estimate and cards are calculated again from the evidence.');
};
PAGES['principal/home'] = () => {
  const wait = S.corrections.filter(c => c.status === 'Waiting');
  return head('Waiting for you', 'Green Valley School · Year 2026-27')
    + card('Results', S.status === 'MARKS_OPEN' ? li('clipboard-check', 'Unit test 1, 7A Maths', `The teacher is still entering marks. ${pendingAll()} are missing.`, pill('Not ready', 'am'), 'am') : li('file-text', 'Unit test 1, 7A Maths', S.status === 'PUBLISHED' ? `Published to ${KIDS.length} families, version ${S.version}.` : `Finalized. Publishing shows the results to ${KIDS.length} families.`, S.status === 'PUBLISHED' ? pill('Published', 'gr') : btn(`Publish to ${KIDS.length} families`, 'publish', 'send', 'p'), S.status === 'PUBLISHED' ? 'gr' : 'am'))
    + card('Corrections', wait.map(c => li('pencil', `${kid(c.s).name}, question ${c.q.slice(1)}: ${fmt(c.old)} → ${fmt(c.new)}`, 'Reason: ' + c.reason, btn('Reject', 'cor|' + c.id + '|Rejected') + btn('Approve', 'cor|' + c.id + '|Approved', 'check', 'p'), 'am')).join('') || '<p>No corrections are waiting.</p>')
    + why('Finalize and publish are two steps by two people. A tired teacher cannot send a mistake to every family with one click.');
};
PAGES['principal/audit'] = () => head('Audit log', 'What happened, newest first. Nobody can edit or delete it, not even the principal.') + card('', S.audit.map((a, i) => li('scroll-text', a.what, `${a.who} · event ${S.audit.length - i}`)).join(''));

PAGES['student/feed'] = () => {
  if (ui.session) return sessionPage();
  const all = cardsFor('s1'), left = all.filter(c => !S.done[c.topic]), done = all.length - left.length;
  const post = c => { const t = TOPICS.find(x => x.id === c.topic), m = Engine.mastery(evidence('s1', 'family'), c.topic); return `<article class="card post"><div class="hd"><h2>${esc(c.name)}</h2>${pill(c.label, LABEL[c.label])}</div>${pic(c.topic)}<div class="in"><p>${esc(t.say)}</p><p><b>Why this card:</b> ${esc(c.why)}</p><div class="row">${m.state === 'ESTIMATED' ? pill('Estimate ' + pct(m.p), 'ac') : pill(...STATE[m.state])}${pill('3 questions, about 4 minutes')}</div><details><summary>How it was chosen</summary><small>Card score ${c.rank.toFixed(2)}: need ${c.factors.need.toFixed(2)}, helps a later topic ${c.factors.blocks.toFixed(2)}, exam soon ${c.factors.soon.toFixed(2)}, time since practice ${c.factors.time.toFixed(2)}, importance ${c.factors.importance.toFixed(2)}. Book page ${t.page}.</small></details><div class="row">${btn('Practise', 'practise|' + c.topic, 'play', 'p')}${btn('Explain', 'explain|' + c.topic, 'lightbulb')}</div></div></article>`; };
  return head('Hello Asha', left.length ? `${left.length} cards for today${done ? `, ${done} done` : ''}. Then you are finished.` : 'All cards are finished.')
    + (visible('family') ? '' : why('The exam is not published, so these cards do not use it. In the real product a student would not even see this message, because it would give away that results exist.'))
    + `<div class="feed">${left.map(post).join('')}<section class="card end"><span class="disc">${I(left.length ? 'target' : 'check', 20)}</span><h2>${left.length ? 'The cards end here' : 'Done for today'}</h2><p>${left.length ? 'There is no endless scrolling, no likes and no ranking.' : 'Well done. New cards come tomorrow. Close the app and rest.'}</p>${left.length ? '' : btn('Start the day again', 'day', 'rotate-ccw', 's')}</section></div>`;
};
function sessionPage() {
  const s = ui.session, qs = BANK.filter(q => q.topic === s.topic), q = qs[s.i];
  if (!q) {
    const a = s.before, b = Engine.mastery(evidence('s1', 'family'), s.topic), show = m => m.state === 'ESTIMATED' ? 'estimate ' + pct(m.p) : STATE[m.state][0].toLowerCase();
    return head(topicName(s.topic), 'Practice finished') + card(`${s.right} of ${qs.length} correct`, `<p>Before: <b>${show(a)}</b>. Now: <b>${show(b)}</b>.</p>${s.fresh < qs.length ? note(`${qs.length - s.fresh} of these questions already showed you the answer earlier. Practising them again is good, but they do not change the estimate.`) : ''}<div class="row">${btn('Next card', 'leave|done', 'arrow-right', 'p')}${btn('See the maths', 'maths|' + s.topic, 'brain-circuit')}</div>`);
  }
  const picked = s.pick != null;
  return head(topicName(s.topic), `Question ${s.i + 1} of ${qs.length}`, btn('Stop', 'leave', 'x')) + card('', `<h2 class="big">${esc(q.text)}</h2><div class="g" style="--w:220px">${q.options.map((o, i) => `<button type="button" class="opt ${picked && i === q.right ? 'right' : picked && i === s.pick ? 'wrong' : ''}" data-a="pick|${i}" ${picked ? 'disabled' : ''}>${esc(o)}${picked && i === q.right ? ' · correct' : picked && i === s.pick ? ' · your answer' : ''}</button>`).join('')}</div>${s.hint && !picked ? note('<b>Hint.</b> ' + esc(q.hint), 'lightbulb') : ''}${picked ? note(`<b>${s.pick === q.right ? 'Correct.' : 'Not yet.'}</b> ${esc(q.because)}`, s.pick === q.right ? 'check' : 'lightbulb') : ''}<div class="row">${picked ? btn(s.i + 1 < qs.length ? 'Next question' : 'Finish', 'nextq', 'arrow-right', 'p') : btn('Give me a hint', 'hint', 'lightbulb')}</div>`);
}
const resultRows = () => { const sc = Engine.topicScores(PAPER.sections, S.marks.s1), ev = evidence('s1', 'family'); return topics().filter(t => t.taught).map(t => tr(esc(t.name), sc[t.id] ? `<b>${fmt(sc[t.id].got)}/${fmt(sc[t.id].max)}</b>` : '<small>Not in your answers</small>', stateText(t, ev))); };
const notYet = () => card('', '<p>There are no published results.</p>');
PAGES['student/results'] = () => head('My results', 'Only results that the school has published') + (!visible('family') ? notYet() : S.absent.s1 ? card('Unit test 1', '<p>You were absent. This is not a zero.</p>') : card(`Unit test 1: ${totalText('s1')}`, table(['Topic', 'This exam', 'How well it is known'], resultRows()), pill('Version ' + S.version)) + note('"Early signal" means that we have only a few answers, so we do not show a percentage. After more practice you will see an estimate.'));
PAGES['parent/home'] = () => {
  if (!visible('family')) return head('Asha’s progress', '7A · Green Valley School · Year 2026-27') + notYet() + why('The page does not say "an exam is waiting". Parents would ask Asha about marks that nobody has checked.');
  if (S.absent.s1) return head('Asha’s progress', '7A · Green Valley School') + card('Unit test 1', '<p>Asha was absent. This is not a zero.</p>');
  const cs = cardsFor('s1'), good = topics().filter(t => { const x = Engine.topicScores(PAPER.sections, S.marks.s1)[t.id]; return t.taught && x && x.got / x.max >= .7; }).map(t => t.name), help = cs.filter(c => ['Prerequisite concept', 'More practice', 'Needs revision'].includes(c.label)).map(c => c.name);
  return head('Asha’s progress', '7A · Green Valley School · Year 2026-27') + card(`Unit test 1: ${totalText('s1')}`, li('check', 'Going well', good.join(', ') || 'We need more answers to say this.', '', 'gr') + li('target', 'A little more practice helps', help.join(', ') || 'Nothing special now.', '', 'am') + (cs[0] ? li('sparkles', 'Good next step at home', `Ask Asha to explain ${cs[0].name} to you for five minutes.`) : ''))
    + card('Every topic', table(['Topic', 'This exam', 'How well it is known'], resultRows())) + why('A parent sees calm words and one thing to do. There is no class rank and no word like "weak".');
};

// ---- Actions
const save = msg => { const ok = store.set(KEY, S), el = $('#save'); if (el) el.textContent = ok ? (navigator.onLine ? 'Saved in this browser' : 'Offline. Kept in this browser') : 'Not saved: this browser blocks storage'; if (msg) toast(msg); };
let tt; const toast = m => { const t = $('#toast'); t.textContent = m; t.className = 'on'; clearTimeout(tt); tt = setTimeout(() => t.className = '', 3800); };
const go = h => { if (location.hash === '#' + h) draw(); else location.hash = h; };
const flip = (o, id, t) => { const a = o[id] ||= []; const i = a.indexOf(t); if (i < 0) a.push(t); else a.splice(i, 1); };
const A = {
  go, reset() { const d = $('#dlg'); d.innerHTML = `<div class="dl"><h2>Start again?</h2><p>All marks, practice and corrections go back to the first sample.</p><div class="ft">${btn('Cancel', 'close')}${btn('Start again', 'wipe', 'rotate-ccw', 'p')}</div></div>`; d.showModal(); },
  close() { $('#dlg').close(); }, wipe() { S = seed(); ui = { grid: 'class', kid: 's1', session: null, filter: false }; save('Back to the first sample'); $('#dlg').close(); $('#dlg').className = ''; go('learn/loop'); },
  theme() { const d = document.documentElement, n = d.dataset.theme === 'dark' ? 'light' : 'dark'; d.dataset.theme = n; store.set(KEY + '-theme', n); draw(); },
  menu() { const o = $('#side').classList.toggle('open'); $('#menu').setAttribute('aria-expanded', o); }, topic(t) { ui.topic = t; draw(); }, maths(t) { ui.session = null; ui.topic = t; go('learn/maths'); },
  taught(t) { S.taught[t] = !S.taught[t]; save(); draw(); }, view(v) { ui.grid = v; draw(); }, one(id) { ui.kid = id; ui.grid = 'one'; draw(); }, filter() { ui.filter = !ui.filter; draw(); },
  absent(id) { if (S.status !== 'MARKS_OPEN') return; S.absent[id] = !S.absent[id]; save(); draw(); },
  typing(v) {
    if (S.status !== 'MARKS_OPEN' || (v === 'on') === S.typing) return; S.typing = v === 'on'; const blank = () => Object.fromEntries(QS.map(q => [q.id, { state: 'PENDING' }]));
    if (S.typing) { if (S.sent.s1 !== 'ACCEPTED') { S.keep = S.marks.s1; S.marks.s1 = blank(); S.typed.s1 = {}; for (const q of QS) delete S.bad['s1|' + q.id]; }
      if (!S.absent.s6 && totalOf('s6').pending) { S.typed.s6 = { q1: '3.5', q2: '3', q3: '2', q4: '2', q5: '4', q6: '3', q7: 'N' }; S.sent.s6 = 'WAITING'; S.paper.s6 = '16'; } }
    else { for (const k of Object.keys(S.sent)) if (S.sent[k] !== 'ACCEPTED') delete S.sent[k]; if (S.sent.s1 !== 'ACCEPTED' && S.keep) S.marks.s1 = S.keep; S.keep = null; }
    log('Teacher', S.typing ? 'Allowed the students of 7A to type their own marks for Unit test 1.' : 'Only the teacher types marks for Unit test 1.'); save(S.typing ? 'Sample: Farhan has already sent marks, and the row of Asha is empty so that you can try it.' : 'Only you can type marks now.'); draw();
  },
  sendmarks() { if (!S.typing || S.sent.s1 === 'WAITING') return; const r = typedCheck('s1'); if (r.wrong.length) { toast('Some marks are missing or wrong. We took you to the first one.'); return $('#t-' + r.wrong[0])?.focus(); } S.sent.s1 = 'WAITING'; log('Student', 'Asha Rao sent typed marks. They do not count yet.'); save('Sent to your teacher'); draw(); },
  back(id) { if (S.sent[id] !== 'WAITING') return; if (id === 's6') { S.typed.s6.q5 = '2.5'; save('Sample: Farhan found the mistake in question 5 and sent the marks again.'); } else { S.sent[id] = 'BACK'; save('Sent back'); } log('Teacher', `Sent typed marks back to ${kid(id).name}.`); save(); draw(); },
  accept() { const ok = matching(); if (S.status !== 'MARKS_OPEN' || !ok.length) return; for (const k of ok) { S.marks[k.id] = typedCheck(k.id).marks; S.sent[k.id] = 'ACCEPTED'; } log('Teacher', `Accepted marks typed by ${ok.map(k => k.name).join(', ')}. The totals are the same as on the papers.`); save('Accepted. These marks count now.'); draw(); },
  exempt(s, q) { S.marks[s][q] = { state: 'EXEMPT' }; delete S.bad[s + '|' + q]; save(); draw(); },
  finalize() {
    if (S.status !== 'MARKS_OPEN') return toast('Already finalized. Nothing changed.');
    if (badAll()) return toast('Correct the red cells first.');
    if (waiting().length) return toast(`${waiting().length} students wait under "Who types the marks?". Accept or send back first.`);
    if (pendingAll()) { const k = present().find(k => totalOf(k.id).pending), q = QS.find(q => S.marks[k.id][q.id].state === 'PENDING'); toast(`${pendingAll()} marks are missing. We took you to the first one.`); ui.filter = false; if (ui.grid === 'one') ui.kid = k.id; draw(); return $(`#c-${k.id}-${q.id}`)?.focus(); }
    S.status = 'FINALIZED'; log('Teacher', 'Finalized Unit test 1. The marks are locked.'); save('Finalized. The principal can publish now.'); draw();
  },
  publish() { if (S.status !== 'FINALIZED') return toast('Nothing to publish.'); S.status = 'PUBLISHED'; log('Principal', `Published Unit test 1 to ${KIDS.length} families.`); save('Published. Open the student side.'); draw(); },
  cor(id, st) { const c = S.corrections.find(c => c.id === id); if (!c || c.status !== 'Waiting') return; c.status = st; if (st === 'Approved') { S.marks[c.s][c.q] = { state: 'AWARDED', mark: c.new }; S.version++; } log('Principal', `${st} a correction: ${kid(c.s).name}, question ${c.q.slice(1)}, ${fmt(c.old)} → ${fmt(c.new)}. Reason: ${c.reason}`); save(st === 'Approved' ? `Approved. Result version ${S.version}. Everything is calculated again.` : 'Rejected. The mark stays.'); draw(); },
  kid(id) { ui.kid = id; draw(); $('#kidcards').scrollIntoView({ block: 'start' }); }, pin(k, t) { flip(S.pinned, k, t); save(); draw(); }, hide(k, t) { flip(S.hidden, k, t); S.pinned[k] = (S.pinned[k] || []).filter(x => x !== t); save(); draw(); }, unhide(k) { S.hidden[k] = []; save(); draw(); },
  practise(t) { ui.session = { topic: t, i: 0, right: 0, fresh: 0, id: 'prac-' + String(++S.seq).padStart(4, '0'), before: Engine.mastery(evidence('s1', 'family'), t) }; draw(); },
  explain(t) { const x = TOPICS.find(y => y.id === t), d = $('#dlg'); d.innerHTML = `<div class="dl"><h2>${esc(x.name)}</h2>${pic(t)}<p>${esc(x.say)}</p><small>From the textbook, page ${x.page}. In phase 8 an assistant can explain more, always with the page number.</small><div class="ft">${btn('Close', 'close')}</div></div>`; d.showModal(); },
  hint() { ui.session.hint = true; draw(); },
  pick(i) { const s = ui.session, q = BANK.filter(q => q.topic === s.topic)[s.i]; if (s.pick != null) return; s.pick = +i; const ok = s.pick === q.right, first = !S.seen[q.id]; s.right += ok; s.fresh += first; S.practice.push({ student: 's1', topic: q.topic, question: q.id, s: ok ? 1 : 0, w: first ? Engine.CFG.sourceWeight.practice : 0, g: Engine.guess(q), occasion: s.id, date: TODAY, source: 'practice' }); S.seen[q.id] = true; save(); draw(); },
  nextq() { const s = ui.session; s.i++; s.pick = null; s.hint = false; draw(); }, leave(d) { if (d) S.done[ui.session.topic] = true; ui.session = null; save(); draw(); },
};

// ---- Marks grid: typing, moving, pasting
function setCell(s, q, raw) {
  const t = String(raw).trim(), key = s + '|' + q, Q = QS.find(x => x.id === q); delete S.bad[key];
  if (/^a$/i.test(t)) { S.absent[s] = true; return 'absent'; }
  if (!t) S.marks[s][q] = { state: 'PENDING' }; else if (/^n$/i.test(t)) S.marks[s][q] = { state: 'NOT_ATTEMPTED' }; else if (/^ex$/i.test(t)) S.marks[s][q] = { state: 'EXEMPT' };
  else { const r = Engine.checkMark(t, Q.max); if (r.ok) S.marks[s][q] = { state: 'AWARDED', mark: r.mark }; else { S.marks[s][q] = { state: 'PENDING' }; S.bad[key] = t; return r.why; } }
  return '';
}
document.addEventListener('input', e => {
  const c = e.target; if (!c.dataset?.q || S.status !== 'MARKS_OPEN' || S.o.closed) return;
  const r = setCell(c.dataset.s, c.dataset.q, c.value);
  if (r === 'absent') { save(`${kid(c.dataset.s).name} is marked absent.`); return draw(); }
  c.classList.toggle('bad', !!r); r ? c.setAttribute('aria-invalid', 'true') : c.removeAttribute('aria-invalid'); $('#err').textContent = r ? `${kid(c.dataset.s).name}, question ${c.dataset.q.slice(1)}: ${r}` : '';
  const row = document.querySelector(`[data-row="${c.dataset.s}"]`); row.querySelector('.tot b').textContent = totalText(c.dataset.s); row.querySelector('.st').innerHTML = rowState(c.dataset.s); $('#count').innerHTML = counter(); save();
});
document.addEventListener('input', e => {
  const c = e.target; if (c.dataset?.paper) { S.paper[c.dataset.paper] = c.value; $(`[data-tp="${c.dataset.paper}"]`).innerHTML = typedState(c.dataset.paper); $('#acc').innerHTML = acceptBtn(); save(); }
  if (c.dataset?.t) { (S.typed.s1 ||= {})[c.dataset.t] = c.value; const v = c.value.trim(), r = !v || /^n$/i.test(v) ? { ok: true } : Engine.checkMark(v, QS.find(q => q.id === c.dataset.t).max); c.classList.toggle('bad', !r.ok); $('#err').textContent = r.ok ? '' : `Question ${c.dataset.t.slice(1)}: ${r.why.replace('A for absent or ', '')}`; $('#mysum').textContent = 'My sum: ' + fmt(typedCheck('s1').sum); save(); }
});
document.addEventListener('keydown', e => {
  const c = e.target; if (!c.dataset?.q) return;
  const all = [...document.querySelectorAll('.mk input:not([disabled])')], ids = QS.map(q => q.id), qi = ids.indexOf(c.dataset.q), col = all.filter(x => x.dataset.q === c.dataset.q); let to;
  if (ui.grid === 'one') { if (['Enter', 'ArrowDown'].includes(e.key)) to = all[all.indexOf(c) + 1]; if (e.key === 'ArrowUp') to = all[all.indexOf(c) - 1]; }
  else { if (['Enter', 'ArrowDown'].includes(e.key)) to = col[col.indexOf(c) + 1]; if (e.key === 'ArrowUp') to = col[col.indexOf(c) - 1]; if (e.key === 'ArrowRight' && c.selectionEnd === c.value.length) to = $(`#c-${c.dataset.s}-${ids[qi + 1]}`); if (e.key === 'ArrowLeft' && c.selectionStart === 0) to = $(`#c-${c.dataset.s}-${ids[qi - 1]}`); }
  if (e.key === 'Enter') e.preventDefault(); if (to) { e.preventDefault(); to.focus(); to.select(); }
});
document.addEventListener('paste', e => {
  const c = e.target, text = e.clipboardData?.getData('text') || ''; if (!c.dataset?.q || ui.grid !== 'class' || !/[\t\n]/.test(text.trim())) return; e.preventDefault();
  const rows = [...document.querySelectorAll('tr[data-row]')].map(r => r.dataset.row), r0 = rows.indexOf(c.dataset.s), q0 = QS.findIndex(q => q.id === c.dataset.q); let n = 0;
  text.replace(/\r/g, '').replace(/\n$/, '').split('\n').forEach((line, i) => line.split('\t').forEach((v, j) => { const s = rows[r0 + i], q = QS[q0 + j]; if (s && q && !S.absent[s]) { setCell(s, q.id, v); n++; } }));
  save(`${n} cells pasted${badAll() ? `, ${badAll()} to correct` : ''}.`); draw();
});
document.addEventListener('submit', e => {
  if (e.target.id !== 'cor') return; e.preventDefault(); const f = new FormData(e.target), s = f.get('s'), q = f.get('q'), m = S.marks[s][q], Q = QS.find(x => x.id === q), r = Engine.checkMark(f.get('m'), Q.max), reason = f.get('r').trim(), say = t => $('#err').textContent = t;
  if (m.state !== 'AWARDED') return say('This question has no mark. Choose a question with a mark.'); if (!r.ok) return say(r.why); if (r.mark === m.mark) return say('The new mark is the same as the old one.'); if (reason.length < 5) return say('Write a short reason.');
  if (S.corrections.some(c => c.s === s && c.q === q && c.status === 'Waiting')) return say('A correction for this mark is already waiting.');
  S.corrections.unshift({ id: 'c' + (++S.seq), s, q, old: m.mark, new: r.mark, reason, status: 'Waiting' }); log('Teacher', `Requested a correction: ${kid(s).name}, question ${q.slice(1)}, ${fmt(m.mark)} → ${fmt(r.mark)}. Reason: ${reason}`); save('Sent to the principal'); draw();
});
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const [n, ...a] = b.dataset.a.split('|'), no = stopped(n); if (no) return toast(no); A[n](...a); });

let last = '';
function draw() {
  let h = location.hash.slice(1); if (!PAGES[h]) h = 'learn/loop'; const [side, page] = h.split('/'), n = NAV[side], dark = document.documentElement.dataset.theme === 'dark', wait = { 'principal/home': (S.status === 'FINALIZED') + S.corrections.filter(c => c.status === 'Waiting').length, 'teacher/marks': S.status === 'MARKS_OPEN' ? pendingAll() : 0 };
  for (const [k, v] of Object.entries(badges())) wait[k] = (wait[k] || 0) + v;
  TOPICS.forEach(t => { const c = CHAPTERS.find(c => S.o.book.map[c.id] === t.id); t.page = c ? c['p' + S.o.book.ed] : 'not linked'; });
  if (side !== 'student') ui.session = null;
  const foc = document.activeElement?.dataset?.a;
  $('#bar').innerHTML = `<button type="button" id="menu" class="ib" data-a="menu" aria-label="Menu" aria-expanded="false" aria-controls="side">${I('menu')}</button><span class="tag">Prototype, invented data</span><nav class="sides" aria-label="Sides">${Object.entries(NAV).map(([k, v]) => `<button type="button" class="${k === side ? 'on' : ''}" ${k === side ? 'aria-current="true"' : ''} data-a="go|${k}/${v[3][0][0]}">${I(v[1], 17)}${v[0]}</button>`).join('')}</nav><button type="button" class="ib" data-a="theme" aria-label="${dark ? 'Use light colours' : 'Use dark colours'}">${I(dark ? 'sun' : 'moon')}</button>`;
  $('#side').innerHTML = `<div class="logo"><span class="disc">${I('school', 20)}</span><div><b>SchoolOS</b><small>${esc(n[2])}</small></div></div><nav aria-label="${n[0]} pages">${n[3].map(x => typeof x === 'string' ? `<h3>${x}</h3>` : (([p, l, i]) => `<button type="button" class="${p === page ? 'on' : ''}" ${p === page ? 'aria-current="page"' : ''} data-a="go|${side}/${p}">${I(i)}${esc(l)}${wait[side + '/' + p] ? `<em>${wait[side + '/' + p]}</em>` : ''}</button>`)(x)).join('')}</nav>`;
  const tab = $('.sides .on'); if (tab) $('.sides').scrollLeft = tab.offsetLeft - $('.sides').offsetLeft - 20;
  $('#side').classList.remove('open'); $('#page').innerHTML = PAGES[h]() + (PHASE(h) ? `<small class="phase">Sample screen. The real one is built in phase ${PHASE(h)}: ${esc(PHASES[PHASE(h)][0])}.</small>` : ''); document.title = `${n[3].find(x => x[0] === page)[1]} · SchoolOS prototype`;
  if (h !== last) { $('#main').scrollTop = 0; if (last) $('#main').focus({ preventScroll: true }); last = h; } else if (foc) [...document.querySelectorAll('[data-a]')].find(x => x.dataset.a === foc)?.focus({ preventScroll: true });
}
document.documentElement.dataset.theme = store.get(KEY + '-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

