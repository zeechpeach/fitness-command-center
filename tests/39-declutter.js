// Journey: the tab is about the workout. Ratings appear only when there is a
// session to rate and leave once rated; bodyweight reps calibrate to the
// owner's own history instead of a beginner's printed range; Test Day
// protocol never leaks into generated sessions; and cardio is a first-class
// one-tap choice during the block.
const { boot, ok, dayStr, finish } = require('./harness/drive');
const { realProgram } = require('./harness/seed');

const adaptive = (extra = {}) => realProgram({
  plan: { mode: 'adaptive', weeklySessions: 6 },
  ...extra
});

function session(id, dayOffset, day, entries) {
  const date = dayStr(dayOffset);
  const exercises = {};
  entries.forEach(([name, trackingType, sets], i) => { exercises[i] = { exercise: name, trackingType, sets }; });
  return { id, date, day, programId: 'prog-real', timestamp: date + 'T10:00:00.000Z', exercises };
}

(async () => {
  let fails = 0;
  const F = (n, c, d) => { if (!ok(n, c, d)) fails++; };

  // ---------- 1. Ratings: only after training, gone once answered ----------
  {
    const { browser, page, errors } = await boot({
      seed: { programs: [adaptive()], workouts: [] }
    });
    await page.waitForTimeout(900);

    let card = await page.evaluate(() => document.getElementById('rate-card').style.display);
    F('no session today, no rating card', card === 'none', String(card));

    // Log a session through the real pipeline: a Cindy score counts.
    const after = await page.evaluate(async () => {
      await window.logCindy(10);
      await new Promise(r => setTimeout(r, 400));
      const el = document.getElementById('rate-card');
      return { display: el.style.display, text: el.innerText.replace(/\s+/g, ' ') };
    });
    console.log('after a session: ' + JSON.stringify(after));
    F('a logged session summons the two-tap rating', after.display === 'block'
      && /How was Cindy/.test(after.text) && /Fatigue/.test(after.text) && /Quality/.test(after.text),
      JSON.stringify(after));

    const done = await page.evaluate(async () => {
      window.__writes.length = 0;
      await window.rateToday('fatigue', 4);
      await window.rateToday('satisfaction', 5);
      await new Promise(r => setTimeout(r, 300));
      const w = (window.__writes || []).find(x => x.op === 'updateDoc' && x.collection === 'workouts');
      return { intensity: w && w.data.intensity, display: document.getElementById('rate-card').style.display };
    });
    console.log('rated: ' + JSON.stringify(done));
    F('two taps write the rating onto the saved session and the card leaves',
      !!done.intensity && done.intensity.fatigue === 4 && done.intensity.satisfaction === 5
        && done.display === 'none', JSON.stringify(done));

    F('no page errors', errors.length === 0, JSON.stringify(errors.map(e => e.message)));
    await browser.close();
  }

  // ---------- 2. Calibrated bodyweight reps; Test Day never leaks ----------
  {
    const { browser, page, errors } = await boot({
      seed: {
        programs: [adaptive({
          workouts: {
            'Test Day (Week 1 & 8)': [
              { name: 'Max Pull-Up Test', sets: 3, reps: 'max', trackingType: 'reps' },
              { name: 'Max Push-Up Test', sets: 1, reps: 'max', trackingType: 'reps' }
            ]
          }
        })],
        workouts: [
          // 28 push-ups logged ten days ago: his real level.
          session('h1', -10, 'gen h1', [['Push-Up', 'reps',
            [{ reps: '28' }, { reps: '24' }, { reps: '20' }]]])
        ]
      }
    });
    await page.waitForTimeout(900);

    const s = await page.evaluate(() => {
      window.suggestSessionFor(45);
      window.suggestPlaceFor('road');
      const el = document.getElementById('today-panel');
      return {
        exercises: [...el.querySelectorAll('.today-plan-list li')].map(li =>
          li.textContent.replace(/\s+/g, ' ').trim()),
        text: el.textContent.replace(/\s+/g, ' ')
      };
    });
    console.log('on the road: ' + JSON.stringify(s.exercises));
    F('nothing from the Test Day protocol is ever prescribed',
      !s.exercises.some(e => /test/i.test(e)), JSON.stringify(s.exercises));
    const pushups = s.exercises.find(e => /^Push-Up /.test(e));
    F('push-up reps calibrate to HIS 28 as a FLOOR, never a ceiling (22+)',
      !!pushups && /22\+ reps \(2 in reserve\)/.test(pushups), String(pushups));
    F('a bodyweight move with no history gets the effort rule alone - no beginner range',
      s.exercises.some(e => !/^Push-Up /.test(e) && / stop 2 shy of failure$/.test(e))
        && !s.exercises.some(e => /\d+-\d+,? stop/.test(e)),
      JSON.stringify(s.exercises));

    F('no page errors', errors.length === 0, JSON.stringify(errors.map(e => e.message)));
    await browser.close();
  }

  // ---------- 2b. Cindy's fixed scheme never defines a max ----------
  {
    const cindyDoc = {
      id: 'cy', date: dayStr(-3), day: 'Cindy (20-min AMRAP)', programId: 'prog-real',
      cindy: { rounds: 12, minutes: 20 }, timestamp: dayStr(-3) + 'T10:00:00.000Z',
      exercises: {
        0: { exercise: 'Push-Up', trackingType: 'reps',
             sets: [{ reps: '10' }, { reps: '10' }, { reps: '10' }, { reps: '10' }] }
      }
    };
    const { browser, page, errors } = await boot({
      seed: { programs: [adaptive()], workouts: [cindyDoc] }
    });
    await page.waitForTimeout(900);
    const s = await page.evaluate(() => {
      window.suggestSessionFor(45);
      window.suggestPlaceFor('road');
      return [...document.querySelectorAll('#today-panel .today-plan-list li')].map(li =>
        li.textContent.replace(/\s+/g, ' ').trim());
    });
    console.log('with only Cindy history: ' + JSON.stringify(s));
    F("Cindy's sets of 10 do not become a 7-9 prescription - the effort rule stands",
      !s.some(e => /\d\+ reps/.test(e) && /Push-Up/.test(e))
        && s.filter(e => /stop 2 shy of failure/.test(e)).length >= 1,
      JSON.stringify(s));
    F('no page errors', errors.length === 0, JSON.stringify(errors.map(e => e.message)));
    await browser.close();
  }

  // ---------- 3. Cardio: pick the tool, tap the minutes, banked ----------
  {
    const { browser, page, errors } = await boot({
      seed: { programs: [adaptive()], workouts: [] }
    });
    await page.waitForTimeout(900);

    const row = await page.evaluate(() => {
      const el = document.getElementById('today-panel');
      return [...el.querySelectorAll('[data-cardiokind]')].map(b => b.textContent.trim());
    });
    console.log('cardio tools: ' + JSON.stringify(row));
    F('the block day offers the three cardio tools',
      row.join(',') === 'Incline walk,Bike,Jump rope', JSON.stringify(row));

    const logged = await page.evaluate(async () => {
      window.pickCardio('Bike');
      const minutes = [...document.querySelectorAll('[data-cardiomin]')].map(b => b.textContent.trim());
      // The machine's own numbers ride along when given.
      document.getElementById('cardio-kcal').value = '215';
      document.getElementById('cardio-note').value = 'level 12';
      window.__writes.length = 0;
      window.logCardio(20);
      await new Promise(r => setTimeout(r, 400));
      const w = (window.__writes || []).find(x => x.collection === 'fencing' && x.op === 'addDoc');
      return {
        minutes,
        entry: w && w.data,
        panel: document.getElementById('today-panel').textContent.replace(/\s+/g, ' '),
        removable: !!document.querySelector('#today-panel [data-cardioremove]')
      };
    });
    console.log('logged: ' + JSON.stringify(logged.entry));
    F('minutes come as one-tap chips', logged.minutes.join(',') === '10 min,15 min,20 min,30 min,45 min',
      JSON.stringify(logged.minutes));
    F('20 minutes of bike saves with the MACHINE numbers attached (215 kcal, level 12)',
      !!logged.entry && logged.entry.kind === 'Bike' && Math.abs(logged.entry.hours - 0.33) < 0.001
        && logged.entry.calories === 215 && logged.entry.note === 'level 12',
      JSON.stringify(logged.entry));
    F('the row shows it banked with the machine numbers, and removable',
      /✓ 20 min bike · 215 kcal · level 12/.test(logged.panel) && logged.removable,
      logged.panel.slice(-260));

    F('no page errors', errors.length === 0, JSON.stringify(errors.map(e => e.message)));
    await browser.close();
  }

  // ---------- 4. The furniture moved where it belongs ----------
  {
    const { browser, page, errors } = await boot({
      seed: { programs: [adaptive()], workouts: [] }
    });
    await page.waitForTimeout(700);
    const layout = await page.evaluate(() => ({
      weekPanelInAnalytics: !!document.querySelector('#analytics-content #weekly-volume-panel'),
      weekPanelOnWorkoutTab: !!document.querySelector('#workout-content #weekly-volume-panel'),
      pillsInDrawer: !!document.querySelector('#logtools #workout-day-selector'),
      dateInDrawer: !!document.querySelector('#logtools #workout-date-input'),
      oldRatingsPanel: !!document.querySelector('.ratings-panel')
    }));
    console.log(JSON.stringify(layout));
    F('the weekly set distribution lives on the Analytics tab now',
      layout.weekPanelInAnalytics && !layout.weekPanelOnWorkoutTab, JSON.stringify(layout));
    F('session pills and past-day editing live in one drawer',
      layout.pillsInDrawer && layout.dateInDrawer, JSON.stringify(layout));
    F('the always-on ratings panel is gone', !layout.oldRatingsPanel, JSON.stringify(layout));
    F('no page errors', errors.length === 0, JSON.stringify(errors.map(e => e.message)));
    await browser.close();
  }

  finish(fails);
})();
