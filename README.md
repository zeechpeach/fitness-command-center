# Unison

Body in unison.

A personal training log built for one person and one phone. Plain HTML, CSS and
JavaScript with no build step and no framework: `index.html` is the whole
interface, `src/js/app.js` is all the logic, `src/css/styles.css` is all the
styling. Data lives in Firebase Firestore, reached directly from the browser
with anonymous auth. GitHub Pages serves it straight from `main`, so whatever is
committed is live within about two minutes.

## Features

### Workout tracking
The Workout tab is ordered by priority: the plan, the next session, the
logger. Session ratings fold into an optional collapsible, the quick activity
log and the weekly set-distribution detail sit below the Complete button, and
the AI suggestion cards live on the Analytics tab.
- Five tracking types per exercise, so a hold, a walk and a bench press are each
  logged in the units that make sense:
  - **Weight & reps** - barbell, dumbbell, machine and cable work
  - **Reps only** - bodyweight work where load is not the variable
  - **Time (seconds)** - holds, planks, balance, levers, hangs
  - **Duration (minutes)** - walking, cycling, rowing, steady cardio
  - **Check it off** - stretches, mobility and primer work
- Previous-session numbers beside every set, with a one-tap Copy. History
  follows the exercise, not the session name - a generated session inherits
  the numbers logged under "Upper A" - and matches by rep scheme, so a light
  10x10 volume day never becomes the reference for a normal 3x8 day.
- Exercise approach variations (Standard, Heavy, Form Focus)
- Skill progression ladders for front lever, handstand and L-sit
- Pre- and post-session intensity ratings
- A session can be logged in parts: log at lunch, add to it in the evening, and
  it stays one saved session
- Sets autosave to the device as you type and survive backgrounding the tab
- **Every completed session is backed up on the device before the network is
  tried.** If the save fails - dead connection, auth lapse - the session is
  re-saved automatically on the next load, with a toast saying so. A failed
  save can inconvenience you; it can no longer lose a workout.

### The week
- **Weekly volume targets** per muscle group, shown at the top of the Workout
  tab: sets done against sets owed, ordered by what is furthest behind for the
  days remaining. The week is the unit, not the day - hit the volume across
  whatever days open up and the week is a success. The week runs Sunday to
  Saturday.
- **Counting is fractional.** An exercise credits its primary muscle a full
  set and each meaningfully-worked secondary half a set: dips are chest 1.0 +
  triceps 0.5 + front delts 0.5, rows are back 1.0 + biceps 0.5, squats are
  quads 1.0 + glutes 0.5. Because the units are fractional, targets are too:
  Chest 16, Back 16, Shoulders 16, arms 12 - calibrated so one focused 8-set
  day covers about half a muscle's week, and every big muscle genuinely needs
  two days. Lower-body targets stay low on purpose - fencing already loads
  legs, and
  fencing credit lands on those bars too. Recovery uses the same fractions, so
  a heavy press day part-fatigues triceps even with no pushdown logged.
- Credit is capped per group, so a big day on one muscle cannot paper over
  another that was never trained.
- **How many sessions are left**, rather than a grid of named days. A named
  weekly plan is an assignment you can fail; a session count is something you
  can plan around.

### The adaptive trainer
The built-in program is adaptive: no named sessions, no week-of-8 grid. The
contract is "show up six times a week", and the generator builds each 30-45
minute visit fresh - supersetted, from aesthetics-weighted targets, with the
injury exclusions enforced at generation (no barbell squats, barbell hinges
or standing barbell pressing, ever). Two feedback loops make it a trainer
rather than a spreadsheet:

- **Readiness**: a session rated exhausted yesterday trims today's budget,
  and five-plus straight training days earn a lighter day - each with the
  reason stated on the session card.
- **Effort is prescribed, not assumed**: every session card states its RIR
  target. Rebuilding or trimmed days ban failure outright (2-3 in reserve on
  every set - finishing all the sets is the win); normal days run 2 in
  reserve with the last set of an exercise allowed to reach 1. Failure is a
  tool, not a default.
- **Work capacity**: a session is capped at the biggest session actually
  completed in the last 7 days plus two sets, so a comeback is never sized
  by the clock - finish today's and tomorrow's grows. Tiny drop-ins do not
  define capacity, and with no recent history the time budget rules.
- **Stalls**: a lift that has not moved in three straight appearances gets
  swapped for a fresh movement automatically ("X is stalled, so today swaps
  in Y"), or, when it is the only option, comes with a rep-zone change
  instead. Progression is per-exercise double progression, not a calendar
  wave.

### Plan programs
A program can carry an 8-week plan: a weekly session checklist (gym or
bodyweight-home version ticks the same slot), the current week's prescription
(reps in reserve, set additions, deload, retest), and program-specific weekly
targets that override the defaults. The built-in **8-Week Recomp** program
(Settings -> Start the 8-Week Recomp Program) trains shoulders and abs twice
a week with 48h between, chest and back once, arms folded into the shoulder
days, and two full leg days (quad-focused and posterior-chain) built
main-gym-first around goblet squats, split squats, hip thrusts and moderate
hinges - with injury rules baked into every exercise choice and a home twin
for every session. **No weekdays are assigned**: the week owes its five
sessions in an order that keeps the shoulder days 48h apart, and the next
unticked one is simply due whenever a window opens. Installed copies upgrade
in place when the built-in program's content changes.
Missed days carry no red: any session runs on any open day. A session cut
short does not lose its volume: the slot shows its true fraction ("3/21 sets
- rest rolls forward") and the leftovers become a "Finish" session that the
suggestion panel offers next, which on completion ticks the original slot. **While a plan
is active, the suggestion panel serves the plan**: it leads with the session
owed today (asking only where you are, which picks the gym version or its
bodyweight twin), and the freeform generator stays one tap away as the
explicit opt-out.

### The 30-day block (January 2027)
The month has one contract: do SOMETHING every single day, and lose fat. The
block installs itself on the adaptive program (Day 1 = the first open after it
shipped) and runs to January 31; the panel counts it down in public - "Day N
of M", days moved, lifts this week against the 4-a-week dose, and whether the
chain is unbroken.

- **The daily floor**: a fixed ~10-minute corrective circuit (rotator cuff,
  scap, glute med, hips, ankles, deep core) logged in two taps from the
  Activity panel. It counts as showing up - streak, chain, discipline - but
  adds nothing to muscle volume, recovery debt, capacity, or the calorie
  target's training-day detection: ten minutes of band work must never raise
  the day's calories. It doubles as the injury-prevention work, so the
  consistency habit and the prehab habit are the same habit.
- **Maintenance lifting**: during the block the weekly set targets scale to
  ~40%, any one session caps at 12 sets however much time is offered, the
  catch-up volume day is banned, and every card prescribes deficit effort -
  heavy-ish, 2 reps in reserve, nothing to failure. Strength holds for a month
  on well under half the volume as long as the sets stay heavy; the diet does
  the fat loss.
- **In a block, today defaults to a REST-day calorie target** until real
  training is actually logged - the conservative day is the right default in
  a deficit, and the chips still override by hand.
- **On the road**: a fourth location for tournament weekends and travel -
  bodyweight and floor work only, with the hotel bike logged through the
  Activity panel like any cardio.
- When the block ends, the panel closes it against the trend line and offers
  the next 30 days in one tap.
- **Cardio is a first-class daily choice** during the block: incline walk,
  bike or jump rope picked on the today card, minutes in one tap, banked into
  the chain and the calorie math - with optional MACHINE numbers. The
  treadmill's own calorie readout and the settings behind it ("12% @ 3.2")
  ride on the entry, and wherever a machine number exists it beats the
  per-hour estimate in the calorie math, because 30 minutes at 12% is not 30
  minutes at flat. Banked entries remove in one tap.

### The tab is about the workout
- **Session ratings appear only when there is something to answer** - a
  session logged today, not yet rated - and leave once answered. Two taps,
  written onto the saved session, and tomorrow's readiness is built from
  them. No always-on paperwork panel.
- **Session pills and past-day editing live in one collapsed drawer**; it
  opens itself whenever a session is in flight or a past date is being
  edited, so nothing in progress ever hides.
- **The weekly set distribution lives on the Analytics tab** - bookkeeping,
  not the plan.
- **The generated card shows the session and Start**; the reasoning
  (capacity sizing, readiness trims, stall swaps) and the escape hatches
  fold behind "Why this session".
- **Bodyweight reps calibrate to the owner's history, as a floor**: "3 x
  10-15" cannot know whether 15 push-ups is a max or a warm-up, so
  reps-tracked movements prescribe "N+ reps (2 in reserve)" - 80% of the
  best honest recent set, open-ended upward so a submaximal history can
  never insult the athlete. Cindy's fixed scheme reps are excluded from
  calibration, and with no trustworthy history the effort rule stands
  alone: "stop 2 shy of failure", no printed beginner range. Test Day
  protocol never leaks into generated sessions.

### Activity (fencing and cardio)
Fifteen hours a week of coaching and twelve-hour tournament days used to be
invisible to this app, which made the week look like a week of sitting still and
let the generator prescribe squats the morning after a night on the strip.

- Logged in two taps: the kind (coaching, training, tournament, incline walk,
  bike) and the hours. No keyboard, no date picker - it assumes today.
- Deliberate cardio (walks, bike) burns calories and counts the day active,
  but barely touches leg recovery or the weekly leg bars.
- Converted into an equivalent-set load for the muscles fencing actually taxes -
  quads, calves, glutes, hamstrings, core - weighted by kind, since coaching is
  not the same as competing.
- **It counts toward the week, capped at half of each target.** Footwork keeps
  legs busy but it is not loaded work, and loaded work is what holds muscle
  through a deficit, so fencing can quiet a leg bar and never fill it. The
  fencing share is drawn as a separate hatched segment so the two never read as
  the same thing.
- It feeds the recovery side of the suggestion, so a heavy coaching night pushes
  the next day toward upper body rather than toward nothing.
- A long day shrinks the whole session rather than dropping exercises from it,
  and the panel says why it was trimmed.
- **Cindy lives here too**: the 20-minute AMRAP of 5 pull-ups, 10 push-ups and
  15 squats, logged in two taps - the chip, then the rounds. It saves as a real
  workout (calendar, showing up, recovery, calories all see it), but the credit
  is honest: roughly every 3 rounds counts as one hard set per movement, capped
  at 5 - sixty submaximal circuit reps are not twelve hard sets. The rounds
  themselves are the score the app remembers and asks you to beat.
- **Rest days log too.** A planned rest day is a decision, and decisions go on
  the record: the Rest chip puts it on the calendar, the streak runs through
  it, and the discipline score leaves it out of the denominator - of the days
  you intended to train, how often did you show up. Only declared rest gets
  this treatment (an undeclared blank day still breaks the streak), the weekly
  show-up counter is untouched so the 6-a-week contract stays honest, and a
  day you actually trained refuses a rest log outright.

### Today's suggestion
Tap how long you have - 15, 30, 45 or 60 minutes - then where you are, and the
app builds a session from what the week still owes, what was trained in the
last 48 hours, the time available, and the equipment actually in the room.
Nothing is assigned in advance, so there is nothing to fall behind on - but
**once generated, the session is the day's plan and it stays**: previewed,
started or completed, it survives page refreshes and hours away, until it is
scrapped or the day ends.

Exercises come in training order: big multi-joint lifts first, isolation work
after them, core last - so a press is never run pre-exhausted after laterals
and logged as false regression.

The location is asked fresh every time, deliberately: which gym today is the
one fact that changes day to day.

- **Main gym** - squat rack, barbell, dumbbells, bench, cable stack, pull-up
  bar. No leg machines and no back-extension bench, so leg work comes as
  squats, Romanian deadlifts, good mornings, lunges and cable back extensions
  instead of leg press and leg curls.
- **Full gym** - everything, machines included.
- **Home** - a pull-up bar, dumbbells (one to 50 lb, two 25s), a flat bench,
  a bike, a treadmill and a Vitruvian, which covers cable-style loading. No
  barbell, no rack, no incline bench, no machines. Home is also the only
  place with a floor clean enough to touch, so floor work - push-ups,
  handstands, planks, anything lying down - is suggested at home only. The
  Vitruvian anchors at the floor, so low-pulley cable work (lateral raises,
  curls, rows, flys, Pallof) is offered at home while anything that needs a
  high pulley - face pulls, pulldowns, pushdowns - stays at the gyms.

When the program's own exercises for a muscle all need kit today's location
does not have, built-in fallbacks stand in, so a session is never blank and
never impossible.

- Trained chest hard yesterday? It picks back and legs today.
- Four hours of fencing last night? Legs drop down the order and it leads with
  upper body.
- Nothing logged for three days? Everything has recovered, so the biggest debts
  win and you get a full-body session.
- Capped at 8 hard sets per muscle group in one session: past roughly that,
  extra sets cost full fatigue for progressively less return, so it spreads
  across more groups rather than cramming.
- It will say **rest** when everything owed was trained too recently, or when
  the week is already covered.
- Exercise choice favours movements already logged often, so the same lifts
  recur and progressive overload still has something to track - but a
  movement used in the last few days is demoted, so the week's second session
  for a muscle reaches for a different variation instead of replaying the
  first, and the exercise that led last session does not lead again.
- **CNS cost is respected**: heavy axial barbell lifts (squats, deadlifts,
  RDLs, good mornings) trained in the last two days rule axial lifts out of
  today's suggestion - the same muscles come back through leg presses, split
  squats, leg curls and hip thrusts instead.
- **A real exercise library** sits behind the program: ~75 staple movements a
  coach would actually program, per muscle and per location, so the variation
  rule always has somewhere fresh to reach. The program's own exercises keep
  priority - their history is what progressive overload tracks.
- **Short sessions run as antagonist-paired supersets** (30 minutes and
  under): press pairs with pull, leg extensions with leg curls, core with
  anything - labelled A1/A2 in the plan and the logger notes, with a tighter
  time budget that fits roughly 40% more sets, which is what the pairing
  research prices supersets at.
- **Catch-up volume day**: when one muscle is essentially untouched with three
  or fewer days left in the week, a 45+ minute session leads with a 10x10 at
  ~60% - a light German-volume scheme, deliberately gated to late week so a
  catch-up tool never becomes the default.
- **A home session can open with Cindy**: one tap turns the 20-minute AMRAP
  into Block 1, the generator plans the lifted part around it (never more
  rows, presses or squats on top of twenty minutes of them), and at 30 minutes
  or less Cindy simply IS the session. The rounds are logged with the Cindy
  button afterwards - volume is credited from what actually happened, not from
  the plan.

### Sessions
- Custom programs of any length, built in Settings or pasted in as JSON
- **Nothing is assigned.** The scheduled day pills are gone: a queue that
  picked a day and marked it active was a daily assignment you could fail.
  The suggestion above is the way into a session; sessions the program
  defines but never schedules (the Tournament Circuit) stay one tap away.
- Calendar view of completed sessions
- Delete a mis-logged session from the calendar

### Nutrition
- **Fast logging** - one text box at the top of the tab. Type (or dictate with
  the phone keyboard's mic) "3 hard-boiled eggs and 16 oz fairlife milk with 1
  scoop whey" and plain code splits it, reads the amounts and units, matches
  each piece against the saved-foods library, and converts portions against
  each food's own serving ("3 eggs" is ONE serving of "Eggs (3)"; "8 oz" of
  the 16 oz milk is half). A preview shows every food, amount and the totals
  before one tap logs it all as a single meal. Anything unmatched is flagged -
  never silently dropped - and flows into the lookup or the manual form. No
  model parses or computes anything.
- **New-food lookup** - the create-food sheet searches USDA FoodData Central,
  which covers generic foods (USDA data) and branded products (the actual
  label). Results show the numbers, the serving and the source; "Use" fills
  the form and the save carries the source and FDC id. Nothing is saved
  without the confirm tap, hand-typed foods are marked `manual`, and a model
  never supplies nutrition numbers from memory. Needs a free api.data.gov
  key, pasted once in Settings; without it the lookup explains itself and
  manual entry still works.
- **Daily targets, one source of truth.** The Body tab's setup takes the goal
  type (cutting / recomp / bulking / maintaining) and suggests a training-day
  and rest-day pair of calorie + macro targets from the 7-day average weight
  and logged activity - every number hand-editable, saved on the goals
  record, and the owner's edits always win. The target card, the meal plan
  header and the what's-left card all read the same numbers; the day type
  comes from evidence (logged session or activity = training day), and
  tournament days add 450 kcal on top of training automatically.
- **"What's left looks like"** - under the target card, the remaining
  calories and protein divide across how many meals are left (1/2/3, one
  tap), snap to the nearest size tier (300/400/500/650/800 kcal), and render
  as two or three example plates from a fixed 30-plate reference list - the
  owner's own saved foods and combos first where they fit, protein-forward
  when protein is behind. Pure arithmetic, labeled a ballpark, never a recipe
  generator. Within 100 kcal of target it says the day is done; over target
  it says so without drama.
- **The meal plan** leads the tab: exactly what to eat and when, keyed to the
  day type (training, rest, tournament - switchable per date). The type is
  read from evidence, never the weekday: a date with a logged session or
  activity is a training day, today counts as one while the plan still owes
  sessions, and a finished week or an empty past day reads as rest. Each meal has a clock time, its foods and macros, and a one-tap
  Log that writes the whole meal to the diary. The structure IS the strategy:
  the day's biggest carbs land before evening fencing, the post-fencing meal
  is a fixed light shake, rest-day dinner ends by 7pm, and tournament days
  are eaten on the clock instead of fasted-then-feasted.
- **Combos** - several foods you always eat together (yogurt + frozen fruit,
  milk + protein powder) saved as one item and logged in a single tap. Built
  from foods already in your library. Not tied to a meal: the same combo can be
  breakfast one day and a late snack the next.
- **Quick add** - the eight things you log most, one tap each, no modal and no
  keyboard. Combos come first, and each remembers the amount you logged last.
- The meal (breakfast / lunch / dinner / snack) is guessed from the time of day
  and stays overridable
- Meals by type (breakfast, lunch, dinner, snack) with per-food macros
- Daily totals, a saved-foods library, and measured or serving-based portions
- **Calorie target that follows your real week.** Maintenance is a sedentary
  baseline (13 kcal/lb of the 7-day average weight) plus the last 7 days of
  logged activity - fencing hours by kind, hard sets at ~7 kcal each -
  averaged per day. A tournament weekend raises the target; a quiet week
  lowers it. Cutting takes 500 off; protein holds at 1 g/lb on a cut.
- Training-day vs rest-day comparison over the last 14 days

### Body metrics
- Daily weight logging with a 7-day moving average, plus optional waist and
  shoulder tape measurements for the program's week-1 / week-8 tests
- Weight progress chart
- Body goal (cutting, bulking, maintaining) with a projected completion date

### Nothing is ever hidden
A logged session counts and displays whatever program stamped it. Workouts
used to be filtered against the active program's id - and with two program
documents accidentally marked active, which one won could change between
loads, silently hiding real history. The filter is gone, and a duplicate
"active" program is now detected and repaired automatically.

### Analytics
- Estimated 1RM (Epley) per lift, so extra reps at the same load count
- Hard sets per muscle group per week, which counts bodyweight and skill work
  that volume-in-pounds scores as zero
- **Discipline score: did you show up at all.** A lifted session counts, a
  logged fencing night counts; which session it was does not matter. Scored
  over the last 30 days as active days out of available days, with rest days
  reported plainly rather than as failures. The streak works the same way,
  and fencing-only days paint on the calendar in their own shade. The
  calendar is a record of what happened - it projects nothing forward and
  never paints a day as missed.
- Strength progression and plateau detection
- Session comparison by exercise type

### Travel and sick days
Both leave the discipline score's denominator entirely and are transparent to
the streak - they neither count nor break it.

## Data storage

Firestore collections:

| Collection | Contents |
| --- | --- |
| `workouts` | Sessions: exercises, sets, tracking type, intensity ratings |
| `nutrition` | Meals, foods, macros |
| `weight` | Daily weight entries |
| `programs` | Program definitions and which one is active |
| `savedFoods` | The saved-foods library |
| `bodyGoals` | Goal type, target weight, start date |
| `dailyRoutines` | Morning primer and pre-bed routine completions |
| `travelMode` | Travel period date ranges |
| `sickDays` | Individual sick days |
| `fencing` | Coaching, training and tournament hours |

Export everything as JSON from Settings.

**Settings -> Data health** shows what the device actually has, live: app
version, sign-in state, how many workouts loaded, everything saved for today
listed by name (sessions with their set counts, a Cindy score with its rounds,
a rest day), today's logged activity hours, the week's show-up count against
its target, and any session stranded in the on-device backup - with a Sync now
button that loads, reconciles and re-renders on the spot. Asset URLs carry a
version query that is bumped on every release, so a phone cannot quietly run
last week's code.

**Every way of logging refreshes every panel.** A completed session, a Cindy
score, a rest day, fencing hours, a deletion - each funnels through one
refresh path that redraws the show-up counter, the week bars, the today card,
the streak, the calendar, the calorie target and Data health together, so the
screen can never disagree with the data. (It used to: logging Cindy updated
the volume bars but left the show-up counter stale until a reload, and an
empty logger form answered "enter at least one set first" even when today's
training was already saved another way - that refusal now names exactly what
IS on the books for the day.)

### Security rules

`firestore.rules` requires an authenticated session for every collection and
denies anything not listed. **Pushing to GitHub does not deploy these rules** -
GitHub Pages only serves the site. Apply them with:

```
firebase deploy --only firestore:rules
```

## Tests

`tests/` holds a browser-driven suite that opens the app at iPhone width, taps
real buttons, and asserts on what the app would have written to Firestore. It
never touches the real database. Nothing in that folder is loaded by the app.

```
node tests/run-all.js
```

See `tests/README.md` for what each one covers and how to add another.

## Dependencies

- Firebase 10.12.0 (Firestore + anonymous auth), loaded from gstatic
- Chart.js 3.9.1 and `chartjs-adapter-date-fns`, injected on demand the first
  time a chart is drawn rather than on every page load

## Privacy

All data is stored in a personal Firebase project. Nothing is shared with third
parties.

## Not built

- Rest timer
- Warm-up set marking, so warm-ups stop inflating weekly set counts
- Per-side logging for left/right asymmetry
- Progress photos. Removed: an iPhone photo base64s to several MB inside a
  Firestore document, against a hard limit of 1MB, so it failed every time.
  Restoring it needs canvas downscaling or Firebase Storage.
