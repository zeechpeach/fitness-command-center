// Journey: the 30-day consistency block. It installs itself on the adaptive
// program (Day 1 = first open), the 10-minute corrective floor keeps the
// daily chain alive without polluting volume, recovery or the calorie target,
// lifting drops to a capped maintenance dose with deficit effort, and the
// panel counts the month down in public.
const { boot, ok, dayStr, finish } = require('./harness/drive');
const { realProgram } = require('./harness/seed');

const adaptive = (extra = {}) => realProgram({
  plan: { mode: 'adaptive', weeklySessions: 6 },
  weeklyTargets: { Shoulders: 16, Chest: 14, Back: 14, Core: 12, Biceps: 10,
                   Triceps: 10, Quads: 8, Hamstrings: 6, Glutes: 6, Calves: 6 },
  ...extra
});

const block = (startOffset) => ({
  mode: 'fatloss30', startDate: dayStr(startOffset), endDate: dayStr(startOffset + 29),
  liftDaysPerWeek: 4,
  focus: ['shoulders-scap', 'hips-glute-med', 'ankles-knees', 'low-back-core']
});

// Block one runs to the end of January 2027 when installed before then,
// otherwise a standard 30 days - mirror of the app's install rule.
function expectedEndDate() {
  return dayStr(0) <= '2027-01-31' ? '2027-01-31' : dayStr(29);
}

const goalsDoc = {
  id: 'bg1', bodyGoal: 'cutting', targetWeight: 165, goalStartDate: dayStr(-10),
  targets: { training: { calories: 2100, protein: 170, carbs: 200, fats: 60 },
             rest: { calories: 1900, protein: 170, carbs: 150, fats: 60 } }
};

const panelText = (page) => page.evaluate(() =>
  document.getElementById('program-panel')?.innerText.replace(/\s+/g, ' ').trim() || '');

function session(id, dayOffset, exercise, sets) {
  const date = dayStr(dayOffset);
  return {
    id, date, day: 'gen ' + id, programId: 'prog-real', timestamp: date + 'T10:00:00.000Z',
    exercises: { 0: { exercise, trackingType: 'weight_reps',
      sets: Array.from({ length: sets }, () => ({ weight: '60', reps: '10' })) } }
  };
}

const corrective = (id, dayOffset) => ({
  id, date: dayStr(dayOffset), day: 'Corrective Circuit', corrective: true,
  exercises: {}, programId: 'prog-real', timestamp: dayStr(dayOffset) + 'T08:00:00.000Z'
});

(async () => {
  let fails = 0;
  const F = (n, c, d) => { if (!ok(n, c, d)) fails++; };

  // ---------- 1. The block installs itself; the floor keeps the chain ----------
  {
    const { browser, page, errors } = await boot({
      seed: { programs: [adaptive()], workouts: [], bodyGoals: [goalsDoc],
              weight: [{ id: 'wt1', date: dayStr(0), weight: 172 }] }
    });
    await page.waitForTimeout(900);

    const installed = await page.evaluate(() => {
      const w = (window.__writes || []).find(x => x.collection === 'programs'
        && x.op === 'updateDoc' && x.data.block);
      return w && w.data.block;
    });
    let panel = await panelText(page);
    console.log('installed: ' + JSON.stringify(installed) + '\npanel: ' + panel);
    F('the block self-installs on the adaptive program: Day 1 today, running to end of January',
      !!installed && installed.startDate === dayStr(0) && installed.endDate === expectedEndDate(),
      JSON.stringify(installed));
    F('the block writes the configured contract: 4 lifts a week, all four focus areas',
      !!installed && installed.liftDaysPerWeek === 4 && installed.focus.length === 4,
      JSON.stringify(installed));
    F('the panel counts the month down from Day 1', /Fat-loss block · Day 1 of \d+/.test(panel), panel);
    F('nothing yet today reads as an open chain, floor first',
      /floor keeps the chain/i.test(panel), panel);

    // The activity panel offers the floor; picking it shows the circuit.
    const circuit = await page.evaluate(async () => {
      window.pickCorrective();
      const t = document.getElementById('fencing-panel').innerText.replace(/\s+/g, ' ');
      return t;
    });
    F('the floor chip shows the full circuit before logging',
      /Band External Rotation/.test(circuit) && /Clamshell/.test(circuit)
        && /Tibialis Raise/.test(circuit) && /Dead Bug/.test(circuit), circuit.slice(0, 260));

    const logged = await page.evaluate(async () => {
      window.__writes.length = 0;
      await window.logCorrective();
      await new Promise(r => setTimeout(r, 400));
      return {
        doc: (window.__writes || []).find(w => w.collection === 'workouts' && w.op === 'addDoc'),
        streak: document.getElementById('workout-streak')?.textContent,
        target: document.getElementById('target-calories')?.textContent,
        label: document.getElementById('target-calories-label')?.textContent,
        panel: document.getElementById('program-panel')?.innerText.replace(/\s+/g, ' ')
      };
    });
    console.log('after floor: ' + JSON.stringify({ streak: logged.streak, target: logged.target, label: logged.label }));
    F('the floor saves as a setless workout document',
      !!logged.doc && logged.doc.data.corrective === true
        && Object.keys(logged.doc.data.exercises).length === 0, JSON.stringify(logged.doc && logged.doc.data));
    F('the floor keeps the chain: streak 1, panel moved 1',
      logged.streak === '1' && /1\s*of\s*1 moved/i.test(logged.panel) && /chain unbroken/.test(logged.panel),
      JSON.stringify({ streak: logged.streak, panel: logged.panel }));
    F('ten minutes of band work is NOT a training day for calories',
      logged.target === '1900' && /Rest day/.test(logged.label || ''),
      JSON.stringify({ target: logged.target, label: logged.label }));

    const dup = await page.evaluate(async () => {
      window.__writes.length = 0;
      await window.logCorrective();
      return (window.__writes || []).filter(w => w.collection === 'workouts').length;
    });
    F('logging the floor twice is a no-op', dup === 0, String(dup));

    F('no page errors', errors.length === 0, JSON.stringify(errors.map(e => e.message)));
    await browser.close();
  }

  // ---------- 2. Lifting becomes a capped maintenance dose with deficit effort ----------
  {
    const { browser, page, errors } = await boot({
      seed: { programs: [adaptive({ block: block(-6) })], workouts: [session('a', -1, 'Barbell Row', 8)] }
    });
    await page.waitForTimeout(900);

    const panel = await panelText(page);
    console.log('day 7 panel: ' + panel);
    F('day math holds: Day 7 of 30', /Day 7 of 30/.test(panel), panel);
    F('the lift counter knows the 4-a-week contract', /Lifts this week: \d of 4/.test(panel), panel);

    const s = await page.evaluate(() => {
      window.suggestSessionFor(60);
      window.suggestPlaceFor('full');
      const el = document.getElementById('today-panel');
      return {
        sets: Number((el.querySelector('.today-plan-meta')?.innerText.match(/(\d+) sets/) || [])[1]) || 0,
        text: el.innerText.replace(/\s+/g, ' ')
      };
    });
    console.log(`60-min ask in a deficit block: ${s.sets} sets`);
    F('a full hour still caps at the maintenance dose (12 sets)',
      s.sets > 0 && s.sets <= 12, String(s.sets));
    F('effort is priced for a deficit - nothing to failure, muscle told to stay',
      /Deficit effort/.test(s.text) && /tell the muscle to stay/.test(s.text), s.text.slice(0, 300));

    F('no page errors', errors.length === 0, JSON.stringify(errors.map(e => e.message)));
    await browser.close();
  }

  // ---------- 3. Moved-days honesty and the complete state ----------
  {
    const { browser, page, errors } = await boot({
      seed: { programs: [adaptive({ block: block(-4) })], workouts: [
        corrective('c1', -4), corrective('c2', -3), session('s1', -2, 'Goblet Squat', 8)
        // -1 was a zero day; today is open
      ] }
    });
    await page.waitForTimeout(900);
    const panel = await panelText(page);
    console.log('with a hole in the chain: ' + panel);
    F('moved-days counts floors, lifts - and the missed day honestly',
      /Day 5 of 30/.test(panel) && /3\s*of\s*5 moved/i.test(panel) && !/chain unbroken/.test(panel), panel);
    F('no page errors', errors.length === 0, JSON.stringify(errors.map(e => e.message)));
    await browser.close();
  }

  // ---------- 4. After day 30 the block closes and offers the next one ----------
  {
    const { browser, page, errors } = await boot({
      seed: { programs: [adaptive({ block: block(-35) })], workouts: [] }
    });
    await page.waitForTimeout(900);
    let panel = await panelText(page);
    F('a finished block says so and points at the trend line',
      /Block complete/.test(panel) && /trend line/.test(panel), panel);

    const restarted = await page.evaluate(async () => {
      window.__writes.length = 0;
      await window.startNewBlock();
      await new Promise(r => setTimeout(r, 300));
      return {
        write: (window.__writes || []).find(w => w.collection === 'programs' && w.op === 'updateDoc'),
        panel: document.getElementById('program-panel')?.innerText.replace(/\s+/g, ' ')
      };
    });
    F('one tap starts the next 30 days at Day 1',
      !!restarted.write && /Day 1 of 30/.test(restarted.panel), restarted.panel);

    F('no page errors', errors.length === 0, JSON.stringify(errors.map(e => e.message)));
    await browser.close();
  }

  finish(fails);
})();
