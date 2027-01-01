// Invented sample data only. No real school, teacher or child.
const T = (id, name, unit, o) => ({ id, name, unit, prereqs: [], importance: .5, ...o });
const TOPICS = [
  T('fractions', 'Fractions', 'Number', { taught: true, importance: .9, page: 24, say: 'A fraction is a part of a whole. In 3/4, the whole is cut into 4 equal parts and we take 3.' }),
  T('decimals', 'Decimals', 'Number', { taught: true, importance: .7, page: 41, say: 'Decimals are fractions with 10, 100 or 1000 below. 0.7 is the same as 7/10.' }),
  T('percentages', 'Percentages', 'Number', { taught: true, importance: .8, examInDays: 12, prereqs: ['fractions', 'decimals'], page: 58, say: 'Percent means "out of 100". 25% is 25 out of 100, which is one quarter.' }),
  T('ratio', 'Ratio', 'Number', { taught: true, importance: .6, examInDays: 12, prereqs: ['fractions'], page: 73, say: 'A ratio compares two amounts. 2 : 3 means 2 parts of one thing for every 3 parts of another.' }),
  T('geometry', 'Angles', 'Geometry', { taught: true, importance: .6, page: 92, say: 'Angles on a straight line add up to 180 degrees. Around a full point they add up to 360.' }),
  T('equations', 'Simple equations', 'Algebra', { taught: false, next: true, importance: .8, prereqs: ['fractions'], page: 110, say: 'An equation is a balance. Do the same thing on both sides and it stays level.' }),
  T('data', 'Reading graphs', 'Data', { taught: false, importance: .4, page: 131, say: 'A graph turns numbers into a picture so that we can compare them quickly.' }),
];
const one = (topic, w = 1) => [{ topic, w }];
const PAPER = { id: 'ut1', name: 'Unit test 1', date: '2026-12-08', total: 30, sections: [
  { name: 'Section A', rule: 'Answer all 5', need: 5, questions: [
    { id: 'q1', max: 5, type: 'written', topics: one('fractions'), text: 'Add 2/3 and 1/4. Show each step.', key: '11/12' },
    { id: 'q2', max: 5, type: 'written', topics: one('decimals'), text: 'Multiply 2.4 by 0.35.', key: '0.84' },
    { id: 'q3', max: 5, type: 'written', topics: one('geometry'), text: 'Two angles on a line are x and 2x. Find both.', key: '60° and 120°' },
    { id: 'q4', max: 5, type: 'written', topics: one('fractions'), text: 'A tank is 3/5 full with 45 litres. How much does it hold?', key: '75 litres' },
    { id: 'q5', max: 5, type: 'written', topics: one('geometry'), text: 'Find the missing angle at a point: 90°, 120°, 85° and y.', key: 'y = 65°' } ] },
  { name: 'Section B', rule: 'Answer any 1 of 2', need: 1, questions: [
    { id: 'q6', max: 5, type: 'written', topics: one('percentages'), text: 'A 640 rupee bag is sold at 15% less. Find the new price.', key: '544 rupees' },
    { id: 'q7', max: 5, type: 'written', topics: [{ topic: 'percentages', w: .6 }, { topic: 'ratio', w: .4 }], text: 'Boys and girls are 3 : 2. What percent are girls?', key: '40%' } ] } ] };
const QS = PAPER.sections.flatMap(s => s.questions);
const KIDS = [['s1','Asha Rao'],['s2','Ben Thomas'],['s3','Chitra Das'],['s4','Dev Menon'],['s5','Esha Khan'],['s6','Farhan Ali'],['s7','Gita Pillai'],['s8','Hari Iyer']].map(([id, name], i) => ({ id, name, roll: i + 1 }));
// one row per student: a number, N = not attempted, E = exempt, - = not entered yet
const ROWS = { s1: '3 4 2 3 3 3 N', s2: '5 4.5 4 4 5 N 4', s3: '2 N 3 1.5 4 2 N', s4: '4 5 5 4 4.5 5 N', s5: '0 2 E 1 E N 2', s6: '3.5 3 2 - - - -', s8: '4 3.5 4 5 3 N 4.5' };
const parseMark = c => c === 'N' ? { state: 'NOT_ATTEMPTED' } : c === 'E' ? { state: 'EXEMPT' } : c === '-' ? { state: 'PENDING' } : { state: 'AWARDED', mark: +c };
const P = (topic, list) => list.map(([text, options, right, hint, because], i) => ({ id: topic + '-p' + (i + 1), topic, type: 'single', text, options, right, hint, because }));
const BANK = [
  ...P('fractions', [['What is 1/2 + 1/4?', ['2/6', '3/4', '1/6', '2/4'], 1, 'Write 1/2 as quarters first.', '1/2 is 2/4, and 2/4 + 1/4 = 3/4.'], ['Which is the largest?', ['2/3', '3/5', '1/2', '4/9'], 0, 'Compare each one with one half, then look closer.', '2/3 is about 0.67, 3/5 is 0.6.'], ['2/5 of 30 is', ['6', '10', '12', '15'], 2, 'Find one fifth of 30 first.', 'One fifth is 6, so two fifths are 12.']]),
  ...P('decimals', [['0.6 + 0.07 is', ['0.13', '0.67', '1.3', '0.607'], 1, 'Line up the decimal points.', '0.60 + 0.07 = 0.67.'], ['Which is the same as 3/10?', ['0.03', '3.10', '0.3', '0.13'], 2, 'Tenths are the first place after the point.', '3 tenths is 0.3.'], ['1.5 × 4 is', ['6', '4.5', '5.5', '60'], 0, 'Double 1.5, then double again.', '1.5 → 3 → 6.']]),
  ...P('percentages', [['25% of 80 is', ['25', '20', '40', '32'], 1, '25% is one quarter.', '80 ÷ 4 = 20.'], ['0.45 as a percentage is', ['4.5%', '450%', '45%', '0.45%'], 2, 'Percent means out of 100.', '0.45 = 45/100 = 45%.'], ['A price goes from 200 to 230. The rise is', ['15%', '30%', '23%', '13%'], 0, 'Compare the change with the first price.', '30 out of 200 is 15 out of 100.']]),
  ...P('ratio', [['Simplify 12 : 18', ['6 : 8', '2 : 3', '3 : 2', '4 : 9'], 1, 'Which number divides both?', 'Divide both by 6.'], ['Share 50 as 2 : 3. The smaller part is', ['25', '10', '20', '30'], 2, 'How many equal parts are there in total?', '5 parts of 10, so 2 parts are 20.'], ['1 : 4 means the first is what part of the whole?', ['1/5', '1/4', '4/5', '1/3'], 0, 'Add the parts to get the whole.', '1 + 4 = 5 parts, so 1/5.']]),
  ...P('geometry', [['Angles on a straight line add up to', ['90°', '360°', '180°', '270°'], 2, 'Think of half a turn.', 'Half a turn is 180°.'], ['One angle on a line is 70°. The other is', ['110°', '20°', '290°', '70°'], 0, 'Both together make 180°.', '180 − 70 = 110.'], ['An angle of 135° is called', ['acute', 'obtuse', 'right', 'reflex'], 1, 'It is more than 90° and less than 180°.', 'Angles between 90° and 180° are obtuse.']]),
  ...P('equations', [['x + 7 = 12. x is', ['19', '5', '7', '12'], 1, 'Take 7 away from both sides.', '12 − 7 = 5.'], ['3x = 21. x is', ['18', '24', '7', '63'], 2, 'Divide both sides by 3.', '21 ÷ 3 = 7.'], ['x/2 = 4. x is', ['8', '2', '6', '1/2'], 0, 'Multiply both sides by 2.', '4 × 2 = 8.']]),
];
const seed = () => ({ v: 3, o: seedOffice(), status: 'MARKS_OPEN', typing: false, typed: {}, sent: {}, paper: {}, keep: null, version: 1, seq: 0, absent: { s7: true }, bad: {}, practice: [], seen: {}, done: {}, pinned: {}, hidden: {}, corrections: [], taught: Object.fromEntries(TOPICS.map(t => [t.id, t.taught])),
  marks: Object.fromEntries(KIDS.map(k => [k.id, Object.fromEntries(QS.map((q, i) => [q.id, parseMark((ROWS[k.id] || '- - - - - - -').split(' ')[i])]))])),
  audit: [{ who: 'Teacher', what: 'Paper approved. Its questions are now frozen (version 1).' }] });
