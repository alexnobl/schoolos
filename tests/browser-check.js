// Runs inside the open prototype page (DevTools console or a browser tool). Walks the whole loop and checks every page. It resets the sample data.
async () => {
  const out = [], ok = (n, c, extra = '') => out.push((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + extra)), wait = (ms = 30) => new Promise(r => setTimeout(r, ms));
  const errors = []; addEventListener('error', e => errors.push(e.message));
  const $ = s => document.querySelector(s), text = () => $('#page').innerText, open = async h => { location.hash = h; await wait(); };
  const click = async a => { const b = [...document.querySelectorAll('[data-a]')].find(x => x.dataset.a === a); if (!b) throw Error('no button ' + a + ' on ' + location.hash); b.click(); await wait(); };
  const type = async (id, v) => { const c = $('#c-' + id); c.focus(); c.value = v; c.dispatchEvent(new Event('input', { bubbles: true })); await wait(5); };
  const w0 = innerWidth;
  await open('learn/loop'); await click('reset'); await click('wipe');
  await open('student/type'); ok('typing is off at the start', /teacher enters the marks/.test(text()) && !$('[data-t]'));
  await open('teacher/marks'); await click('typing|on'); ok('wrong typed total is found: 1.5 more', /1\.5 more than the paper/.test(text()), text().slice(-900)); ok('nothing to accept yet', $('#acc button').disabled);
  await click('finalize'); ok('finalize waits for typed marks', /Marks open/.test(text()));
  await open('student/type'); const put = async (s, v) => { const c = $(s); c.value = v; c.dispatchEvent(new Event('input', { bubbles: true })); await wait(5); };
  await put('#t-q1', '7'); ok('student cannot type above the maximum', /most for this question is 5/.test($('#err').innerText)); await click('sendmarks'); ok('incomplete marks are not sent', !!$('#t-q1'));
  for (const [i, v] of ['3', '4', '2', '3', '3', '3', 'N'].entries()) await put('#t-q' + (i + 1), v);
  ok('student sees the sum 18', /18/.test($('#mysum').innerText)); await click('sendmarks'); ok('marks are sent', /Waiting/.test(text()));
  ok('typed marks do not count yet', JSON.parse(localStorage.getItem('schoolos-prototype')).marks.s1.q1.state === 'PENDING');
  await open('teacher/marks'); await click('back|s6'); await put('[data-paper=s1]', '18'); ok('both totals match now', /Accept 2/.test($('#acc').innerText), $('#acc').innerText);
  await click('accept'); ok('accepted marks count', /18\/30/.test($('[data-row=s1]').innerText) && /16\/30/.test($('[data-row=s6]').innerText) && /No marks missing/.test($('#count').innerText));
  await click('finalize'); await open('teacher/analysis'); await click('kid|s3'); ok('blank required question: 0/5 and a practice card', /0%\s*0\/5/.test(text()) && /left a question on this blank/.test($('#kidcards').innerText));
  A.wipe(); await wait();
  await open('teacher/marks'); await click('typing|on'); await click('typing|off'); ok('switching off brings the old marks back', /18\/30/.test($('[data-row=s1]').innerText) && /4 marks missing/.test($('#count').innerText)); A.wipe(); await wait();
  await open('student/results'); ok('student sees nothing before publishing', /no published results/i.test(text()));
  await open('teacher/analysis'); ok('no topic results while marks are open', /after you finalize/.test(text()));
  await open('teacher/marks'); ok('4 marks missing at start', /4 marks missing/.test($('#count').innerText), $('#count').innerText);
  await click('finalize'); ok('finalize is blocked and moves to the first missing mark', document.activeElement.id === 'c-s6-q4', document.activeElement.id);
  await type('s6-q4', '6'); ok('mark above the maximum is refused', /most for this question is 5/.test($('#err').innerText) && $('#c-s6-q4').classList.contains('bad'));
  await click('finalize'); ok('finalize is blocked by a red cell', /Marks open/.test(text()));
  await type('s6-q4', '2.3'); ok('wrong step is refused', /steps of 0.5/.test($('#err').innerText));
  const dt = new DataTransfer(); dt.setData('text', '0\t2.5\t3\tN'); $('#c-s6-q4').focus(); $('#c-s6-q4').dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: dt })); await wait();
  ok('paste from Excel fills four cells', $('#c-s6-q7').value === 'N' && /No marks missing/.test($('#count').innerText), $('#count').innerText);
  ok('zero is a real mark: total 14/30', /14\/30/.test($('[data-row=s6]').innerText), $('[data-row=s6]').innerText);
  ok('absent student has no number', /Absent/.test($('[data-row=s7] .tot').innerText));
  $('#c-s1-q1').focus(); $('#c-s1-q1').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); ok('Enter moves down', document.activeElement.id === 'c-s2-q1', document.activeElement.id);
  await click('view|one'); ok('one student view shows the same marks', $('#c-s1-q1').value === '3'); await click('view|class');
  ok('drafts are stored', JSON.parse(localStorage.getItem('schoolos-prototype')).marks.s6.q5.mark === 2.5);
  await click('finalize'); ok('finalized', /finalized/i.test(text()) && $('#c-s1-q1').disabled);
  await open('teacher/analysis'); ok('Asha: Fractions 60%, Decimals 80%, Angles 50%', /Asha Rao\s*60%\s*6\/10\s*80%\s*4\/5\s*60%\s*3\/5\s*No data\s*50%\s*5\/10/.test(text()), text().slice(0, 900));
  await open('parent/home'); ok('parent still sees nothing', /no published results/i.test(text()));
  await open('learn/doors'); ok('mother gets 409 before publishing', /Refused 409/.test(text()) && (text().match(/Refused/g) || []).length === 7);
  await open('principal/home'); await click('publish'); ok('published', /Published to 8/.test(text()));
  await open('parent/home'); ok('parent sees 18/30 and no percentage for an early signal', /18\/30/.test(text()) && /Early signal/.test(text()) && !/Estimate \d/.test(text()));
  await open('student/feed'); ok('first card is Fractions as a prerequisite', /^Fractions/.test($('.post').innerText) && /Prerequisite concept/.test($('.post').innerText)); ok('feed is finite', document.querySelectorAll('.post').length <= 6 && /cards end here/.test(text()));
  for (let round = 0; round < 2; round++) {
    await open('student/feed'); if (round) A.practise('fractions'); else await click('practise|fractions');
    for (const q of BANK.filter(q => q.topic === 'fractions')) { if (!round) await click('hint'); await click('pick|' + q.right); await click('nextq'); }
    if (!round) { ok('practice moves the estimate to 90% (golden 0.896)', /estimate 90%/.test(text()), text()); await click('leave|done'); ok('card is done', /1 done/.test(text())); }
    else ok('repeating seen questions changes nothing', /do not change the estimate/.test(text()) && /Before: estimate 90%. Now: estimate 90%/.test(text()), text());
  }
  await open('learn/maths'); ok('maths page shows 0.508, 0.557 and 0.896', ['0.508', '0.557', '0.896'].every(x => text().includes(x)), text());
  await open('teacher/corrections'); const f = $('#cor'); f.s.value = 's1'; f.q.value = 'q1'; f.m.value = '4.5'; f.r.value = 'Step 2 was not counted'; f.requestSubmit(); await wait(); ok('correction waits', /Waiting/.test(text()));
  await open('principal/home'); await click([...document.querySelectorAll('[data-a^="cor|"]')].find(b => /Approved/.test(b.dataset.a)).dataset.a);
  await open('teacher/analysis'); ok('correction rebuilds results: version 2, 7.5/10', /version 2/.test(text()) && /7\.5\/10/.test(text()));
  await open('principal/audit'); ok('audit log has 5 events', /event 5/.test(text()) && !/event 6/.test(text()), text());
  const pages = Object.keys(PAGES);
  for (const p of pages) { await open(p); const m = $('#main'); if (m.scrollWidth > m.clientWidth + 1 || document.documentElement.scrollWidth > innerWidth) ok('no sideways scroll on ' + p, false, m.scrollWidth + '>' + m.clientWidth); const un = [...document.querySelectorAll('button,input,select')].filter(e => !(e.textContent || e.ariaLabel || e.closest('label') || '').toString().trim() && !e.getAttribute('aria-label')); if (un.length) ok('names on ' + p, false, un[0].dataset.a); }
  ok(pages.length + ' pages open at width ' + w0, true); ok('no script errors', !errors.length, errors.join());
  A.wipe(); return { failed: out.filter(x => x.startsWith('FAIL')), passed: out.filter(x => x.startsWith('PASS')).length, all: out };
}
