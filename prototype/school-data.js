// Invented data for the school office, daily work and online tests. No real school, person or child.
const DIVS = { '1A': 'Grade 1', '4B': 'Grade 4', '7A': 'Grade 7', '7B': 'Grade 7', '8A': 'Grade 8' };
const SUBJECTS = ['English', 'Maths', 'Science'];
const OTHER = { '1A': 'Anu Joseph,Bala Nair,Diya Shah,Ishan Roy', '4B': 'Arjun Rao,Kavya Pai,Mohan Lal,Nila George,Omar Syed', '7B': 'Pooja Sen,Rahul Bose,Sara Paul,Tarun Jain,Uma Devi', '8A': 'Varun Kapoor,Wasim Akram Ali,Yamini Reddy,Zoya Mirza' };
const TODAY_ = '2026-12-10', MONTH = '2026-12', LAST_DAY = '2026-12-09';
const CHAPTERS = TOPICS.map((t, i) => ({ id: 'c' + (i + 1), ch: i + 1, title: ['Parts of a whole', 'Working with decimals', 'Out of a hundred', 'Comparing amounts', 'Lines and angles', 'Keeping the balance', 'Pictures of numbers'][i], p1: t.page, p2: t.page + 4 + i * 2, topic: t.id }));
const MORE = [['numeric', 'fractions', 2, 'Easy', 'Write 3/4 as a decimal.', '0.75'], ['written', 'fractions', 5, 'Medium', 'Ravi eats 1/3 of a cake and Mina eats 2/5. How much is left?', '4/15'], ['written', 'decimals', 5, 'Medium', 'A rope of 7.2 m is cut into 6 equal parts. How long is each part?', '1.2 m'], ['single', 'percentages', 1, 'Easy', 'What is 10% of 350?', '35'], ['written', 'percentages', 5, 'Hard', 'After a 20% discount a shirt costs 480 rupees. Find the first price.', '600 rupees'], ['written', 'ratio', 5, 'Medium', 'Divide 360 rupees in the ratio 4 : 5.', '160 and 200 rupees'], ['truefalse', 'geometry', 1, 'Easy', 'Two right angles make a straight line.', 'True'], ['written', 'equations', 3, 'Medium', 'Solve 2x + 5 = 17.', 'x = 6']];
const ONLINE = { name: 'Class test: number skills', minutes: 10, questions: [
  { id: 'o1', type: 'single', topic: 'percentages', max: 1, text: 'What is 20% of 150?', options: ['20', '30', '35', '75'], key: 1 },
  { id: 'o2', type: 'truefalse', topic: 'ratio', max: 1, text: '4 : 6 is the same as 2 : 3.', options: ['True', 'False'], key: 0 },
  { id: 'o3', type: 'numeric', topic: 'decimals', max: 2, tol: .001, text: 'Work out 3.6 ÷ 4.', key: .9 },
  { id: 'o4', type: 'multi', topic: 'fractions', max: 2, text: 'Choose every fraction that is equal to 1/2.', options: ['3/6', '2/5', '5/10', '4/9'], key: [0, 2] },
  { id: 'o5', type: 'text', topic: 'percentages', max: 3, text: 'A price goes up by 10% and then down by 10%. Is it the same as before? Explain.', rubric: 'Says no (1). Uses an example or 1.1 × 0.9 (1). Finds 99% (1).' } ] };
const SCAN = [['s1', 'P', 98], ['s2', 'P', 97], ['s3', 'A', 93], ['s4', '', 41], ['s5', 'P', 95], ['s6', 'L', 88], ['s7', '', 0], ['s8', 'P', 96]];
const OTHER_MARKS = { s1: [22, 19], s2: [27, 26], s3: [18, 20], s4: [25, 28], s5: [12, 15], s6: [20, 17], s7: [21, 23], s8: [24, 22] };   // English and Science, out of 30
const PURPOSES = ['School records and learning', 'Photos in the school magazine', 'AI study assistant'];

function seedOffice() {
  const students = [], add = (id, name, div, n) => students.push({ id, name, adm: 'GV' + (100 + n), active: true, rows: [{ year: '2025-26', div: { '1A': null, '4B': '3B', '7A': '6A', '7B': '6B', '8A': '7A' }[div], from: '2025-06-02', to: '2026-03-31' }, { year: '2026-27', div, from: '2026-06-01', to: null }].filter(r => r.div) });
  let n = 0; KIDS.forEach(k => add(k.id, k.name, '7A', ++n)); for (const [d, l] of Object.entries(OTHER)) l.split(',').forEach((name, i) => add('x' + d + (i + 1), name, d, ++n));
  const hist = Object.fromEntries(students.map((s, i) => [s.id, Array.from({ length: 24 }, (_, d) => (i * 7 + d * 5) % 23 === 0 || (s.id === 's5' && d > 20) ? 'A' : (i * 3 + d * 11) % 37 === 0 ? 'L' : 'P')]));
  const filled = d => ({ state: 'SUBMITTED', m: Object.fromEntries(students.filter(s => s.rows.at(-1).div === d).map((s, i) => [s.id, d === '8A' && i === 2 ? 'A' : 'P'])), log: [] });
  return {
    schools: [{ id: 'gv', name: 'Green Valley School', city: 'Kochi', state: 'ACTIVE', head: 'Anil Kurian', plan: 'Standard', limit: 500, students: 26 }, { id: 'ht', name: 'Hill Top School', city: 'Pune', state: 'ACTIVE', head: 'R. Deshmukh', plan: 'Small', limit: 300, students: 284 }, { id: 'rs', name: 'River Side Academy', city: 'Mysuru', state: 'WAITING', head: '', plan: 'Small', limit: 300, students: 0 }], support: null, aiOff: false,
    students, hist, staff: [['t0', 'Anil Kurian', 'Principal'], ['t1', 'Meera Nair', 'Teacher'], ['t2', 'Joseph Mathew', 'Teacher'], ['t3', 'Fatima Noor', 'Teacher'], ['t4', 'Sunil Varma', 'School admin']].map(([id, name, role]) => ({ id, name, role, active: true })),
    assign: { '7A|Maths': 't1', '7A|English': 't3', '7A|Science': 't2', '7B|Maths': 't2', '7B|English': 't3', '4B|Maths': 't3', '8A|Science': 't2' }, lead: { '1A': 't3', '4B': 't3', '7A': 't1', '7B': '', '8A': 't2' }, history: [],
    families: [['g1', 'Leela Rao', 'mother', ['s1', 'x4B1'], true], ['g2', 'Peter Thomas', 'father', ['s2'], true], ['g3', 'Rina Das', 'mother', ['s3'], false]].map(([id, name, rel, kids, ok]) => ({ id, name, rel, kids, ok, perms: { results: true, leave: true, messages: true } })),
    years: [{ y: '2025-26', s: 'CLOSED' }, { y: '2026-27', s: 'ACTIVE' }, { y: '2027-28', s: 'PLANNED' }], promo: {}, promoted: false,
    reg: { '7A': { state: 'OPEN', m: {}, log: [] }, '1A': filled('1A'), '4B': filled('4B'), '8A': filled('8A') }, leave: [{ id: 'l1', child: 's3', day: TODAY_, reason: 'Family function', status: 'Approved' }], scan: { pick: {}, done: false },
    hw: [{ id: 'h1', title: 'Fractions in the kitchen', topic: 'fractions', due: '2026-12-14', text: 'Find a recipe. Write the amounts for half and for double the people.', subs: { s2: { state: 'SENT', v: [{ text: 'Rice 1/2 cup becomes 1/4 cup, and 1 cup for double.', photo: '' }] } } }],
    ann: [{ id: 'a1', title: 'Sports day on 18 December', text: 'Please send sports shoes and a water bottle.', to: 'Whole school', state: 'SENT', n: 26, reads: 17 }], note: [], threads: [{ id: 'm1', from: 'parent', who: 'Leela Rao, mother of Asha', topic: 'Extra help in Angles', open: true, msgs: [['Leela Rao', 'Asha finds angles difficult. What can we do at home?']] }],
    events: [{ d: '2026-12-08', t: 'Unit test 1', k: 'Academic' }, { d: '2026-12-15', t: 'Parents meeting', k: 'Meeting' }, { d: '2026-12-18', t: 'Sports day', k: 'Sports' }, { d: '2026-12-25', t: 'Christmas', k: 'Holiday' }],
    bank: [...QS.map(q => ({ id: 'b' + q.id, type: q.type, topic: q.topics[0].topic, max: q.max, diff: 'Medium', text: q.text, key: q.key, state: 'APPROVED', secure: true, v: 1, from: 'Unit test 1' })), ...MORE.map(([type, topic, max, diff, text, key], i) => ({ id: 'n' + i, type, topic, max, diff, text, key, state: i === 4 || i === 7 ? 'DRAFT' : 'APPROVED', secure: false, v: 1, from: '' }))],
    paper: { name: 'Unit test 2', sel: [], total: 20, state: 'DRAFT', by: 'Teacher' }, book: { ed: 1, map: Object.fromEntries(CHAPTERS.map(c => [c.id, c.topic])) }, plan: {},
    online: { state: 'CLOSED', a: {}, end: 0, mark: null }, rc: { remarks: {}, state: 'DRAFT', snap: null }, scale: [['A', .8], ['B', .6], ['C', .4], ['D', 0]], rank: false,
    delegated: ['people.manage', 'calendar.manage'], consent: Object.fromEntries(students.map((s, i) => [s.id, [true, i % 3 !== 1, s.id === 's1' || i % 2 === 0]])), privacy: [{ id: 'p1', who: 'Former student Nikhil S.', kind: 'Erase', state: 'Waiting' }, { id: 'p2', who: 'Leela Rao, for Asha', kind: 'Copy of data', state: 'Waiting' }], certs: [], chat: {}, alerts: [], child: 's1',
  };
}
