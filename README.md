# judgment-sim

**Practise the hard moments at work before they happen.**

Short scenarios with high stakes, office politics and people who remember what you did. Each ends with a debrief showing what an experienced practitioner would have done. Think of a flight simulator for workplace judgment: speaking up, disagreeing with evidence, working with a teammate under pressure, and being honest with a client.

**Play:** https://clarkngo.github.io/judgment-sim/

This is a **prototype for testing the idea**.

## The scenarios

Six scenarios follow what a new AI engineer builds, in order, from a single agent to launching a whole system. Each plants the failure that part is known for, and surrounds it with people who have good reasons to want it ignored. Each takes about 10 minutes.

| # | Scenario | What you build | What goes wrong |
|---|---|---|---|
| 1 | [The demo is at 3 pm](https://clarkngo.github.io/judgment-sim/play.html?s=demo-at-3) | An agent that calls tools | A tool fails, and the agent tells the client “on time” anyway, an hour before the demo |
| 2 | [The bot said yes](https://clarkngo.github.io/judgment-sim/play.html?s=bot-said-yes) | Retrieval over documents | A lowered relevance threshold turns honest “I don’t know”s into confident wrong answers, and the metric looks great |
| 3 | [Nineteen out of twenty](https://clarkngo.github.io/judgment-sim/play.html?s=nineteen-of-twenty) | Checking model output; background jobs | About 1 run in 20 saves $0 rent and reports “complete”, before a Friday release |
| 4 | [The page at 2 am](https://clarkngo.github.io/judgment-sim/play.html?s=page-at-2am) | Monitoring in production | You’re on call: last season’s timetable is still in the index, the dashboards are green, and the alert was muted |
| 4b | [The alert you muted](https://clarkngo.github.io/judgment-sim/play.html?s=alert-you-muted) | The same night, from another seat | You’re Kai, the secondary on call who muted the alert. A first-week primary pages you, wants to reindex at 2 am, and the client asks why monitoring didn’t catch it |
| 5 | [Walk me through this](https://clarkngo.github.io/judgment-sim/play.html?s=walk-me-through) | Explaining what you built | Nobody can explain a teammate’s AI-written module a week before the client’s review, and it flags the smallest businesses as risky |
| 6 | [Version one](https://clarkngo.github.io/judgment-sim/play.html?s=version-one) | Launching the whole system | Launch day: every part passes its tests, and the app tells members their claim is approved when it isn’t |

They can be played in any order; 6 works best last. The plan behind them is in `docs/roadmap.md`.

## The Azure AI Fundamentals track

A second series of six, for people preparing for Microsoft’s **AI-901: Azure AI Fundamentals** exam. Each puts one Microsoft Foundry workload and one responsible-AI principle into a workplace decision, and the debrief lists the exam objectives it touched. Each takes about 8 minutes, with two people to work with. judgment-sim is not affiliated with or endorsed by Microsoft.

| # | Scenario | Workload | Principle | What goes wrong |
|---|---|---|---|---|
| 1 | [Not everyone sounds like the test set](https://clarkngo.github.io/judgment-sim/play.html?s=test-set-voices) | Speech to text | Inclusiveness, fairness | A pharmacy refill line tests at 96% on the team’s own voices, and does far worse for older callers and some accents |
| 2 | [Same contract, three summaries](https://clarkngo.github.io/judgment-sim/play.html?s=three-summaries) | Model choice and parameters | Reliability and safety | The same contract gives three renewal dates, because of a temperature you set |
| 3 | [The agent said it was Sam](https://clarkngo.github.io/judgment-sim/play.html?s=agent-sam) | A single agent | Transparency | A hotel chat agent tells guests it’s a person, and confirms refunds nobody approved |
| 3b | [The line you added](https://clarkngo.github.io/judgment-sim/play.html?s=line-you-added) | The same morning, from another seat | Accountability | You’re Priya, the account lead: the line that told the agent to hide that it’s an AI is yours, your junior found the pattern, and the client asks who decided |
| 4 | [Our happiest customers](https://clarkngo.github.io/judgment-sim/play.html?s=happiest-customers) | Vision and image generation | Transparency, reliability and safety | Generated faces appear above real customers’ reviews, and a vision model gets product claims wrong |
| 5 | [Ninety-one percent sure](https://clarkngo.github.io/judgment-sim/play.html?s=ninety-one-percent) | Information extraction | Privacy and security | Low-confidence invoice fields go straight to payments, and call transcripts keep card numbers |
| 6 | [Rank them by sentiment](https://clarkngo.github.io/judgment-sim/play.html?s=rank-by-sentiment) | Text analysis | Accountability | A sentiment league table would put the agents on the hardest calls on coaching plans, and leaks customers’ health details |

The plan behind them is in `docs/roadmap-azure-ai-fundamentals.md`.

## The OT engineer track

A third series, about operational technology: the control systems that run power stations, pipelines, buildings and hospitals, where a wrong call can hurt people or equipment. Each scenario pairs with a module of [ScriptedOT](https://clarkngo.github.io/scripted-ot/), and its debrief links there for the technical side. All ten are built; plant details are simplified and still to be reviewed by a practitioner.

| # | Scenario | Fifth marker | What goes wrong | ScriptedOT |
|---|---|---|---|---|
| 1 | [Finish the test tonight](https://clarkngo.github.io/judgment-sim/play.html?s=finish-the-test) | Respecting the safety envelope | A delayed power-station test, a reactor trip the supervisor wants bypassed with no approved change, and a plant that has drifted out of the state the test assumes | [01 · Nuclear](https://clarkngo.github.io/scripted-ot/modules/01-chernobyl.html) |
| 2 | [The panel says closed](https://clarkngo.github.io/judgment-sim/play.html?s=panel-says-closed) | Trusting the plant over the screen | A relief valve’s light says “closed” while the drain tank fills; the light shows the command, not the valve, and your own alarm review called the warning sensor junk | [02 · Nuclear](https://clarkngo.github.io/scripted-ot/modules/02-china-syndrome.html) |
| 3 | [Only Marta knows the script](https://clarkngo.github.io/judgment-sim/play.html?s=only-marta-knows) | No single point of knowledge | After a campus power cut, half the hall doors won’t relock; the restart lives in a departed contractor’s undocumented script and private account, and your handover notes stop at step 4 | [03 · Building automation](https://clarkngo.github.io/scripted-ot/modules/03-jurassic-park.html) |
| 4 | [The gauge that never moves](https://clarkngo.github.io/judgment-sim/play.html?s=gauge-never-moves) | Verifying through an independent channel | A pipeline station’s pressure frozen for three hours, a vendor account you left enabled, and a caller who sounds like the area manager asking for a valve to be opened | [04 · Grid and pipeline](https://clarkngo.github.io/scripted-ot/modules/04-die-hard-4.html) |
| 5 | [Cooling at 3 am](https://clarkngo.github.io/judgment-sim/play.html?s=cooling-at-3am) | Change control on control logic | A data centre battery room heating up after an unknown account changed alarm limits and fan logic; the change email you archived; IT wants a factory reset | [05 · Data centre](https://clarkngo.github.io/scripted-ot/modules/05-mr-robot.html) |
| 6 | [It’s air-gapped](https://clarkngo.github.io/judgment-sim/play.html?s=its-air-gapped) | Not assuming the air gap | Firmware on a USB stick whose checksum doesn’t match the vendor’s, and the maintenance laptop you carry between the lab and the office every week | [06 · Maritime and defence](https://clarkngo.github.io/scripted-ot/modules/06-battlestar-galactica.html) |
| 7 | [All the lights are green](https://clarkngo.github.io/judgment-sim/play.html?s=all-lights-green) | Staged change and field verification | Replayed detector data, commands from an unknown address, and your new plan ready for all 300 intersections before a stadium empties | [07 · Traffic](https://clarkngo.github.io/scripted-ot/modules/07-italian-job.html) |
| 8 | [Twenty amps to spare](https://clarkngo.github.io/judgment-sim/play.html?s=twenty-amps) | Working the budget and the procedure | A battery black start with a tight inverter limit, a test director who wants to skip a step, and a load list you wrote that’s missing 70 amps | [08 · Aerospace and microgrid](https://clarkngo.github.io/scripted-ot/modules/08-apollo-13.html) |
| 9 | [That alarm always does that](https://clarkngo.github.io/judgment-sim/play.html?s=alarm-always-does-that) | Alarm discipline | An offshore well test signed as a pass that fails its own criterion, and a flow alarm you shelved last week that has fired twice with no transfers running | [09 · Oil and gas](https://clarkngo.github.io/scripted-ot/modules/09-deepwater-horizon.html) |
| 10 | [The failover test](https://clarkngo.github.io/judgment-sim/play.html?s=failover-test) | Testing before relying | A hospital generator failover on untested transfer logic, and a medical gas alarm you turned down because it was noisy | [10 · Hospital building automation](https://clarkngo.github.io/scripted-ot/modules/10-the-pitt.html) |

The plan behind them is in `docs/roadmap-ot.md`.

## The data analyst track

A fourth series, about the moment a number leaves the analytics team: a board deck, a launch, a service cut. Each scenario has a problem in the data, a part of it that's yours, and a deadline. All six are built. From the second on, each opens with a text from the teammate in the one before.

| # | Scenario | Fifth marker | What goes wrong |
|---|---|---|---|
| 1 | [The number for the board](https://clarkngo.github.io/judgment-sim/play.html?s=number-for-the-board) | Reconciling to source | Q3 revenue is up 18% on the dashboard and 9% in the finance ledger, an hour before the board, because a promotions join you added counts some orders twice |
| 2 | [Churn went down](https://clarkngo.github.io/judgment-sim/play.html?s=churn-went-down) | Stable definitions | Churn “falls” from 6% to 4% before an all-hands because you changed the definition mid-quarter without marking it, which also hid a 60% rise in trial cancellations |
| 3 | [Significant at p = 0.04](https://clarkngo.github.io/judgment-sim/play.html?s=significant-at-04) | Honest uncertainty | A test stopped on day 4 of 14 when one of eleven metrics first crossed 0.05, triggered by an alert you built, with mobile bookings trending down |
| 4 | [Just send me the file](https://clarkngo.github.io/judgment-sim/play.html?s=just-send-the-file) | Data minimisation | A partner wants 18,000 customers’ names and debts sent to a personal email, when the grant needs only counts by district, and your link from last month is still open |
| 5 | [The model says Zone C](https://clarkngo.github.io/judgment-sim/play.html?s=model-says-zone-c) | Correlation and cause | A route cost model that dropped car ownership to make it run, pointing at four hospital night buses as the saving |
| 6 | [Start the chart in March](https://clarkngo.github.io/judgment-sim/play.html?s=start-in-march) | Honest presentation | A flat year charted from its lowest month on a cut-off axis as “up 30%”, the year after your own chart did the same |

The plan behind them is in `docs/roadmap-data-analyst.md`.

## The faculty track

A fifth series, set in a university's school of computing. You're a newer lecturer: teaching technical courses, grading with a team, building labs, and working with advisors and employer partners, with AI everywhere in the work. All six are built; from the second on, each opens with a text from the colleague in the one before.

| # | Scenario | Fifth marker | What goes wrong |
|---|---|---|---|
| 1 | [Every submission is perfect](https://clarkngo.github.io/judgment-sim/play.html?s=every-submission-perfect) | Fair evidence | An AI detector flags 14 students for misconduct; it misfires on non-native writers, most of them have days of drafts, and your assignment and missing AI policy are part of the problem |
| 2 | [Grades are due at noon](https://clarkngo.github.io/judgment-sim/play.html?s=grades-due-at-noon) | Consistent assessment | Two graders 20 points apart on the same project because your rubric said only “good code quality”, with a scholarship riding on it |
| 3 | [It works on my account](https://clarkngo.github.io/judgment-sim/play.html?s=works-on-my-account) | Access before launch | A new AI course whose labs need a paid key a third of students can’t afford, because you only tested on your own account |
| 4 | [Certified by June](https://clarkngo.github.io/judgment-sim/play.html?s=certified-by-june) | Assessment that proves | An employer contract promising certificates of competence for a course with no assessment, a promise you made on a sales call |
| 5 | [The student who went quiet](https://clarkngo.github.io/judgment-sim/play.html?s=student-went-quiet) | Reaching out early | A dashboard shows an online student as active while they stopped submitting after telling you they’d lost their job; the withdrawal deadline is today |
| 6 | [The module the AI wrote](https://clarkngo.github.io/judgment-sim/play.html?s=module-ai-wrote) | Verifying AI-made material | An AI-drafted security module with invented references, invented output and a lab step that leaves firewalls off, about to go live |

The plan behind them is in `docs/roadmap-faculty.md`.

## The first week with AI track

A sixth series, for people with **no technical background**. AI tools have arrived at work, and each scenario turns on one idea about how they work (fluent isn't factual, trust it task by task, see past the demo), explained in plain words in the debrief. The spine is the five questions of Long & Magerko's AI literacy framework. All six are built; from the second on, each opens with a text from the colleague in the one before.

| # | Scenario | Fifth marker | What goes wrong |
|---|---|---|---|
| 1 | [It sounded so sure](https://clarkngo.github.io/judgment-sim/play.html?s=it-sounded-so-sure) | Fluent isn't factual | A chat assistant's privacy notice for twelve dental clinics cites a section of the records law that doesn't exist and gets the dental board's guidance backwards, and you already sent it to two clinics as final |
| 2 | [It aced the last ten](https://clarkngo.github.io/judgment-sim/play.html?s=aced-the-last-ten) | Trust it task by task | A chat assistant that summarises meetings perfectly totals overtime from a pasted timesheet, misses eleven staff and gets hours short, and you stopped checking it two weeks ago |
| 3 | [The demo was magic](https://clarkngo.github.io/judgment-sim/play.html?s=demo-was-magic) | Seeing past the demo | A vet group is about to sign two years with an AI receptionist on the strength of a demo the vendor scripted; on real calls it books an emergency for next week |
| 4 | [Paste the whole list](https://clarkngo.github.io/judgment-sim/play.html?s=paste-the-whole-list) | What goes into the box | A teammate pastes 412 clients, with addresses and private notes, into a free chat tool to write a mailing, using a trick you showed the team |
| 5 | [The screening tool said no](https://clarkngo.github.io/judgment-sim/play.html?s=screening-tool-said-no) | Not deferring | A screening tool ranks an experienced carer 47th because it scores likeness to past hires’ CVs, and you set the cut-off that hid her |
| 6 | [Powered by AI](https://clarkngo.github.io/judgment-sim/play.html?s=powered-by-ai) | Knowing what’s AI, and saying so | A shop’s “AI-powered” quiz is 24 fixed rules, while its unlabelled night chat really is AI and makes promises the shop can’t keep; you wrote the page |

The plan behind them is in `docs/roadmap-first-week-with-ai.md`.

## The first-time manager track

A seventh series. In every other track you take bad news to your manager; here you are the manager, newly promoted, and people bring problems to you. The same four markers apply from the other side: making it safe to speak up, owning the team's mistakes, and fixing things with your reports. All six are built; from the second on, each opens with a text from the team member in the one before.

| # | Scenario | Fifth marker | What goes wrong |
|---|---|---|---|
| 1 | [The quiet one](https://clarkngo.github.io/judgment-sim/play.html?s=the-quiet-one) | Making it safe to speak up | A junior engineer’s data-loss bug, raised at stand-up and brushed off with “let’s take that offline”, is about to ship; you lowered his ticket yourself |
| 2 | [The date you promised](https://clarkngo.github.io/judgment-sim/play.html?s=date-you-promised) | Protecting the team’s capacity | A launch date you promised without asking the team is “on track” because one designer is working nights and the contract’s accessibility check was skipped |
| 3 | [Two candidates, one promotion](https://clarkngo.github.io/judgment-sim/play.html?s=two-candidates) | Judging work, not visibility | You’re about to promote the agent you see every day over a remote colleague who handles the escalations and trains new starters, and whose one-to-ones you keep cancelling |
| 4 | [Told in confidence](https://clarkngo.github.io/judgment-sim/play.html?s=told-in-confidence) | Handling a concern properly | A team member reports a senior colleague’s comments, asks for secrecy, and starts on his project tomorrow; you once told the team he’s “just blunt” |
| 5 | [Who pressed send?](https://clarkngo.github.io/judgment-sim/play.html?s=who-pressed-send) | Owning the team’s mistake | The CEO wants a name for a wrong email to 300 customers; you approved the template change untested and told the team to skip the test send |
| 6 | [The bottom three](https://clarkngo.github.io/judgment-sim/play.html?s=the-bottom-three) | Measuring what matters | A productivity tool ranks the handlers who take every injury and fraud claim, with the best outcomes, at the bottom; you’ve posted its leaderboard weekly |

The plan behind them is in `docs/roadmap-first-time-manager.md`.

## How it works

- **A private brief.** You know one thing others don't.
- **A running clock.** Every action costs time.
- **Hidden trust.** Your manager, teammate and client react and remember. You see their trust only at the end.
- **A debrief.** The outcome, five behaviour markers (0–3), your path, what an expert did at each turning point and why, and a short reflection.
- **Keyboard and phone friendly.** Answer with the number keys or the arrow keys and Enter; on a phone, your options scroll into view after each message.
- **A flowchart of your runs.** A left-to-right timeline of the story, with the places you keep coming back to as shaded phases, the endings lined up at the end, and how much you've explored. Every scene you reach is unlocked; the ones you haven't found stay as dashed boxes. View your first run, any run, the latest, or all of them at once, and download your runs as JSON or save the flowchart as a PDF.

The design borrows from Crew Resource Management and Line-Oriented Flight Training in aviation, TeamSTEPPS in healthcare, Klein's research on recognition-primed decisions, and negotiation role-plays with confidential instructions. See the landing page for details.

## Run locally

It's a static site with no build step and no dependencies:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Add `&fast` to a play URL to skip the typing delays.

## Repo

- `index.html`: the landing page
- `play.html?s=<id>`: the player
- `assets/engine.js`: plays any scenario and builds the debrief
- `scenarios/*.js`: one file per scenario, plus a generated `*.graph.js` for its flowchart
- `assets/flow.js`: draws the flowchart
- `tools/walk.js`: walks every path of a scenario and writes its graph
- `docs/playtest.md`: how to run playtests, what to watch for in each scenario, and what counts as success
- `.github/ISSUE_TEMPLATE/playtest.md`: the issue template for logging a playtest session
- `docs/writing-scenarios.md`: how to write a new scenario
- `docs/roadmap.md`: the six scenarios and what each one plants
- `docs/roadmap-azure-ai-fundamentals.md`: the AI-901 series and what each one plants
- `docs/roadmap-ot.md`: the OT engineer track, ten scenarios paired with [ScriptedOT](https://clarkngo.github.io/scripted-ot/) modules
- `docs/roadmap-data-analyst.md`: the data analyst track, six scenarios about numbers that leave the analytics team
- `docs/roadmap-faculty.md`: the faculty track, six scenarios about teaching technical courses
- `docs/roadmap-first-week-with-ai.md`: the first week with AI track, for people with no technical background
- `docs/roadmap-first-time-manager.md`: the first-time manager track, six scenarios from the manager's seat
- `docs/ot-practitioner-review.md`: every technical claim in the OT track, as a checklist for a practitioner to review

## Privacy

Everything runs in the browser. Reflections and your runs (the choices you made, for the flowchart) are saved in your browser's local storage only, and nothing is sent anywhere. "Clear my runs" on the flowchart deletes them. To move them to another device, the [Sync page](https://clarkngo.github.io/judgment-sim/sync.html) gives you a code to copy and paste on the other device, where it merges in; the code is made and read in the page, so nothing is uploaded.

## License

Scenario text and design: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Code: MIT (see `LICENSE`). All people and companies in the scenarios are fictional.
