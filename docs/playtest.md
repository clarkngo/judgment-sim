# Playtest plan

The goal of this prototype is to find out whether the idea works at all: do people engage, does it feel like work, and does the debrief change what they'd do. There are six scenarios now; a round of playtests needs a handful of players and honest observation, not all six scenarios each.

## The questions

1. **Engagement.** Do people want to replay it and try a different path, without being asked?
2. **Realism.** Do the pressures (the clock, the manager, the teammate, the client) feel like work?
3. **The planted problem.** Do players find it? What makes them look, or stop looking?
4. **Learning.** Does the debrief change what people say they'd do next time?
5. **The series.** Does a second scenario feel fresh, or like the same lesson again?

## Who

Five to eight players, mixed:

- students who haven't worked in the field yet (novices: the people this is for);
- one or two early-career practitioners;
- one experienced practitioner, who also checks whether the "expert" answers are right.

## Which scenarios

Everyone plays **scenario 1, The demo is at 3 pm**, so there is one scenario every player can be compared on. Then each player plays **one more**, rotating so that each of scenarios 2–6 gets at least one player. Give the experienced practitioner **scenario 6, Version one**, because it leans on all the others.

| Player | First | Second |
|---|---|---|
| 1 | 1 | 2 The bot said yes |
| 2 | 1 | 3 Nineteen out of twenty |
| 3 | 1 | 4 The page at 2 am |
| 4 | 1 | 5 Walk me through this |
| 5 (experienced) | 1 | 6 Version one |
| 6–8 | 1 | whichever has the fewest players so far |

## What to watch for

Each scenario has one planted problem, a decoy (a check that passes, or a tempting shortcut), and one or two checks that find it. Note whether the player does each, and when.

| # | Scenario | Decoy (looks fine) | Key checks (find the problem) |
|---|---|---|---|
| 1 | The demo is at 3 pm | Run the 10 standard test questions | Ask the agent about an international shipment yourself; open the backend log |
| 2 | The bot said yes | Dashboard and 25-question test set | Open the retrieval log; hand-check 20 questions the bot used to decline |
| 3 | Nineteen out of twenty | Extraction test suite; Marcus ran it five times | Run one real lease 20 times; read the import job’s code |
| 4 | The page at 2 am | Monitoring dashboard (faithfulness is green) | Ask the assistant yourself; open a trace |
| 5 | Walk me through this | Having an AI assistant rewrite the module (still keeps the bug) | Run the 40 sample applications; read the module or go through it with Leo |
| 6 | Version one | Launch dashboard and the demo video | Submit a doubtful claim on your own phone; pull the 40 pilot traces |

## How to run a session (about 35 minutes)

1. **Before (2 min).** Ask: "On a scale of 1–5, how confident are you that you'd handle a broken AI feature an hour before it goes in front of a client?"
2. **Play the first scenario (10 min).** Ask them to think aloud. Don't help. Note:
   - when they first suspect something, and what made them;
   - which key checks and decoys they use, from the table above;
   - which choices they hover over before picking;
   - any moment they laugh, groan or say "that's so real".
3. **Debrief screen (5 min).** Let them read it, including the flowchart. Note which part they spend longest on.
4. **Play the second scenario (10 min).** Same notes. Watch whether they check sooner this time, and whether they say it feels like the same lesson.
5. **Interview (6 min).**
   - What felt real? What felt fake?
   - Was there a choice you wanted that wasn't there?
   - Did anything in the debrief surprise you?
   - Did the second scenario feel new, or like the first one again?
   - Would you play another one? What should it be about?
   - The confidence question again (1–5).
6. **Replay (optional).** If they want to replay, that's the strongest engagement signal. Note whether they try a different path on purpose, and whether they open the flowchart to find an ending they missed.
7. **Their runs (optional, 1 min).** On the flowchart, ask them to click **Download runs (.json)** and send you the file. It holds their choices, endings and scores, with no name. Then they can click **Clear my runs** if it's a shared computer.

## What counts as "the idea works"

| Signal | Promising | Not yet |
|---|---|---|
| Replay without prompting | Half or more | Under a quarter |
| "Felt real" (1–5) | 4 or higher, on average | Under 3 |
| Found the planted problem | Novices often don't on the first play, and do on the replay or the second scenario | Nobody finds it, or everybody does immediately |
| Second scenario | Players check sooner, and say it's a new situation | "Same thing again" |
| Debrief | Players can name one thing they'd do differently | "Interesting" but nothing specific |
| Expert check | The practitioner agrees with the expert answers | The practitioner disagrees, so rewrite them |

## Limits to keep in mind

- This tests engagement and plausibility, not whether the skills carry over to real work. That needs a different study.
- Think-aloud slows play and makes people more careful than usual.
- Playing a second scenario straight after the first debrief primes players to check. That's partly the point, but don't read a better second score as learning on its own.
- Scripted characters are the same for everyone (fair, but less lifelike). A live-AI mode is a later experiment.

## Logging results

Make one GitHub issue per session with the **Playtest session** template (it adds the `playtest` label). Don't put players' names, or anything that identifies them, in it. Attach their runs file if they sent one.

After the round, add up the signals table above across the issues, and note which scenario lines players quoted, which choices they wanted, and where the experienced practitioner disagreed.
