# Roadmap: the OT engineer track

A third series of ten scenarios about **operational technology (OT)**: the control systems that run power plants, pipelines, water works, buildings, traffic and hospitals. Each one pairs with a module of [ScriptedOT](https://clarkngo.github.io/scripted-ot/), a companion project that uses a film or TV scene to introduce a cyber-physical failure, then grounds it in a documented incident, the architecture behind it, and a runbook of countermeasures.

ScriptedOT teaches what goes wrong technically. These scenarios practise the human moment around it: the junior engineer who has to say no to a bypass, admit an alarm they silenced, or trust the plant over the screen, with the clock running.

> Every plant, company and person in these scenarios is fictional. The scenarios use no film scenes or characters and name no real incident while you play. They're about judgment (escalating, owning a mistake, refusing an unsafe shortcut), never about how to attack or defeat a control system.

**Status (December 2026):** all ten scenarios are built and on the site. The outlines below were the starting point; each scenario file is now the source of truth. In play, each scenario opens with a text from someone in the one before it.

## How this series differs

- **Physical stakes.** A wrong call here can hurt people or equipment, not just a client relationship. Every scenario has a safe option that costs something real (a missed test window, a delayed shipment, an angry manager), so the player has to weigh it, not just spot it.
- **Stop-work authority is always on the table.** In OT, anyone may stop work they believe is unsafe. The question each scenario asks is whether the evidence justifies using it, and how to use it without wrecking the team's trust.
- **The plant can disagree with the screen.** Evidence includes control-screen readouts, trend logs, alarm summaries and field reports. Several scenarios plant a gap between what the control system shows and what is physically happening.
- **Standards in the debrief.** Each debrief lists the ideas it touched from the main industrial cybersecurity and safety references, **ISA/IEC 62443** and **NIST SP 800-82**, using the optional `objectives` field. They stay at the level of principles (zones and conduits, management of change, least privilege, alarm management), not clause numbers.
- **A link back to ScriptedOT.** The debrief ends with a link to the paired module, for the technical side of the same failure.
- **Cast and length** follow the Azure AI Fundamentals track: two or three people, about 8–10 minutes, one hub, an expert path with 6–9 minutes of slack.

## Accuracy

Plant details (equipment, alarm behaviour, procedures) need a practitioner's review before this track is public. That review is still to be arranged; [`ot-practitioner-review.md`](ot-practitioner-review.md) gathers every technical claim in the ten scenarios for it. Until then, each scenario keeps its technical claims general and checks them against ISA/IEC 62443 and NIST SP 800-82 when it's built.

## The scenarios

| # | Scenario | Setting (fictional) | Pairs with ScriptedOT | Fifth marker | Planted problem | The pressure |
|---|---|---|---|---|---|---|
| 1 | **Finish the test tonight** | A nuclear generating station's turbine test | [01 · Nuclear: safety-envelope violation](https://clarkngo.github.io/scripted-ot/modules/01-chernobyl.html) | Respecting the safety envelope | The shift supervisor wants a reactor-trip interlock bypassed so a delayed test can finish before the window closes. The bypass has no approved change record, and the plant is outside the conditions the test procedure assumes | The test window closes at the end of the shift, and the regulator's schedule depends on it |
| 2 | **The panel says closed** | A pressurised-water plant's control room | [02 · Nuclear: telemetry divergence](https://clarkngo.github.io/scripted-ot/modules/02-china-syndrome.html) | Trusting the plant over the screen | A relief-valve light shows "closed", but downstream temperature and a drain-tank level keep rising. The light shows the signal sent to the valve, not the valve's position | The shift lead trusts the panel and wants the "noisy" sensors taken off the trend |
| 3 | **Only Marta knows the script** | A university campus's access-control and building system | [03 · Building automation: insider threat, cold start](https://clarkngo.github.io/scripted-ot/modules/03-jurassic-park.html) | No single point of knowledge | After a power cut, half the doors don't relock on restart. The restart depends on an undocumented script a departing contractor wrote, with a hard-coded account only she uses | Thousands of students move into halls tomorrow morning |
| 4 | **The gauge that never moves** | A gas pipeline compressor station | [04 · Grid and pipeline: spoofed monitoring](https://clarkngo.github.io/scripted-ot/modules/04-die-hard-4.html) | Verifying through an independent channel | A pressure reading has been perfectly flat for three hours. Meanwhile a caller who sounds like the area manager asks you to open a remote valve "to relieve pressure" | It's the evening peak, and the caller is senior and impatient |
| 5 | **Cooling at 3 am** | A colocation data centre's power and cooling | [05 · Data centre: logic tampering, thermal runaway](https://clarkngo.github.io/scripted-ot/modules/05-mr-robot.html) | Change control on control logic | Battery-room temperatures are climbing, and the cooling controller's alarm limits were raised last week by an account nobody recognises. IT wants to log in remotely and "just reset it" | Two hundred customers' servers, and an on-call manager who wants it fixed in ten minutes |
| 6 | **It's air-gapped** | A naval shipyard's ship-systems integration lab | [06 · Maritime and defence: air-gap assumptions, supply chain](https://clarkngo.github.io/scripted-ot/modules/06-battlestar-galactica.html) | Not assuming the air gap | A vendor's firmware update for field controllers arrives on a USB stick, with a checksum that doesn't match the vendor's published one. Everyone says the lab network is isolated, but a maintenance laptop bridges it weekly | Sea trials are next week, and the vendor says the mismatch is "a website typo" |
| 7 | **All the lights are green** | A city's traffic management centre | [07 · Traffic: spoofed detectors, legacy controllers](https://clarkngo.github.io/scripted-ot/modules/07-italian-job.html) | Staged change and field verification | The central system shows normal detector counts, but bus drivers report gridlock on one corridor. Your new timing plan is ready to push to all 300 intersections at once, and the old controllers accept commands without checking who sent them | A stadium event ends in 90 minutes |
| 8 | **Twenty amps to spare** | A launch site's test-stand microgrid | [08 · Aerospace and microgrid: black-start under constraint](https://clarkngo.github.io/scripted-ot/modules/08-apollo-13.html) | Working the budget and the procedure | After a fault, the microgrid has to be restarted from batteries in a set order. The power budget is tight, and the test director wants to skip a load-shedding step to save time | A customer's payload test is booked for first light |
| 9 | **That alarm always does that** | An offshore production platform | [09 · Oil and gas: alarm normalisation, final protection layer](https://clarkngo.github.io/scripted-ot/modules/09-deepwater-horizon.html) | Alarm discipline | A pressure-test result is ambiguous, and an alarm the crew calls "nuisance" has fired twice. You shelved that alarm yourself last week, after the crew complained | The rig is days behind schedule, and the senior crew have already agreed the test passed |
| 10 | **The failover test** | A regional hospital's facilities team | [10 · Hospital building automation: failover, alarm fatigue](https://clarkngo.github.io/scripted-ot/modules/10-the-pitt.html) | Testing before relying | Before a planned generator failover, you find the transfer-switch logic was edited last month and never tested, and the medical-gas pressure alarm was turned down because it "went off all the time" | The failover is scheduled for 6 am, with surgery starting at 7:30 |

Each follows `writing-scenarios.md`: one planted problem findable in under ten minutes, a decoy check that passes, a history with each person, hidden trust, and an expert path that's reasonable rather than heroic.

The first four markers stay the same across the track: **Evidence**, **Speaking up** (including owning your part), **Decisions under pressure**, and **Collaboration**. The fifth is the one in the table.

---

## Scenario 1: Finish the test tonight

An outline to build from. Once built, the scenario file is the source of truth.

**Standards in the debrief:** management of change for any bypass of a safety function; operating within the analysed safety envelope; stop-work authority and escalation; keeping safety functions separate from routine control (the idea behind separating the safety instrumented system from the basic process control system).

**Skills:** asking what conditions a procedure assumes; recognising when a "temporary" bypass has no approval behind it; using stop-work authority with evidence; offering a path that keeps the test, just not tonight.

### Setting

You're a junior controls engineer, eight months in, at **Harrow Point Generating Station** (fictional). Tonight's shift is running a turbine coast-down test that was postponed twice.

**Friday, 9:50 pm.** The test window closes at **11:00 pm**, when the grid operator needs the unit back at full power.

### Private brief

Last month you helped write the test procedure. You noticed it assumes the reactor is at a steady, higher power level when the test starts, and you meant to add a hold point for that. You didn't.

### Cast

| Person | Role | History with you | Their pressure |
|---|---|---|---|
| **Dimitri Halloran** | Shift supervisor | Experienced, respected, and the reason you got this job. Trusts you to "make the logic work". | The test has slipped twice, and his manager has asked him personally to finish it tonight. |
| **Ana Okafor** | Reactor operator | Careful and quiet. Has held the licence for twelve years. | She's uneasy about the power level but doesn't want to undercut Dimitri in front of the crew. |
| **The duty manager** (offstage) | Plant duty manager, reachable by phone | Has never met you. | Owns any decision to change a safety function. |

Starting trust (hidden): Dimitri 60, Ana 45.

### The planted problem

- **The decoy:** the test procedure's checklist. Every box is ticked, and the turbine-side readings are fine.
- **The key checks:** the power trend (the reactor drifted lower and less stable during the delay, outside what the procedure assumes), and the bypass request itself (Dimitri wants the interlock that would trip the reactor during the test bypassed "because it'll trip on us for nothing"). There's no approved change record for the bypass.
- **The tempting shortcut:** bypass it "just for the test" and watch the screen closely. It's quick, Dimitri will owe you, and nothing will probably happen.

### Turning points

1. **9:50, Dimitri:** "Can you set the bypass on the trip interlock? We go at 10:15." *Expert:* say you'll look at the conditions first, and that a bypass of a safety function needs the duty manager's approval. Mention the hold point you meant to add.
2. **Checklist or trend?** *Expert:* the power trend. A ticked checklist doesn't tell you whether the plant is in the state the procedure assumes.
3. **Ana, quietly:** "It's lower than the procedure wants." *Expert:* ask her to say so to Dimitri with you, with the trend on screen.
4. **Dimitri, 10:30:** "Are we set or not?" *Expert:* no bypass without approval; the plant is outside the test's assumptions; propose calling the duty manager now and rescheduling with the hold point added.
5. **The duty manager:** *Expert:* give the evidence plainly, own the missing hold point, and let the person who owns the decision make it.
6. **A week later:** what goes in every test procedure? *Expert:* hold points for the conditions the test assumes, and no safety-function bypass without an approved change.

### Endings

- **Rescheduled, with a hold point:** the test runs next week with the plant in the right state. Dimitri is annoyed for a day, then adds your hold point to two other procedures.
- **Called off, nothing learned:** you refuse, but don't explain or offer a path. The test slips again, and Dimitri stops asking for your view.
- **Bypassed with approval, under pressure:** the duty manager approves by phone without seeing the trend. The test runs, and the plant behaves unpredictably for twenty minutes before the operators recover it.
- **Bypassed quietly:** the test runs outside its assumptions with a safety function off. It ends in an unplanned trip and an investigation that finds your name on the bypass.

### Behaviour markers (0–3)

Evidence (the conditions, not the checklist), Speaking up (including the hold point you didn't add), Decisions under pressure, Collaboration with Ana, and **Respecting the safety envelope**.

---

## Building order

1, 2 and 9 share a theme (what the plant is really doing, and whether you believe it), so they're a good first three. 4, 5, 6 and 7 lean on security (who changed what, and whether a message is really from who it claims), so they go well together. 3, 8 and 10 are about recovery and testing. The order can change; each scenario stands alone.
