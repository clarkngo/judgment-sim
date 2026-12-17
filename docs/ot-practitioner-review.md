# OT track: practitioner review packet

The ten OT scenarios are fiction, written to teach judgment rather than plant operation. Before relying on them, we'd like someone who has worked in these environments to check that nothing in them is wrong in a way a practitioner would notice, or would teach a bad habit.

**What we're asking.** Tick each claim that's plausible as written, and note anything that is:

- **Wrong:** a number, behaviour or procedure that doesn't happen that way.
- **Misleading:** true, but likely to teach the wrong lesson when simplified like this.
- **Too specific:** detail that reads as a how-to for bypassing or attacking a system. The track deliberately contains none, so flag anything that slipped in.

The scenarios don't have to be realistic in every detail. Names, places and numbers are invented, and timings are compressed. What matters is that the *lesson* holds: the evidence a player finds should be the kind of evidence that would really exist, and the expert answer should be what a good engineer would actually do.

**How to review.** Each section links to the scenario so you can play it (about 10 minutes each), then lists the setting, every piece of evidence the player reads (exactly as shown), the rules the best ending recommends, and the principles the debrief names. Comments can go in the margin, in a reply, or as an issue on the repository.

**Questions we're least sure of**

1. *Finish the test tonight:* is a missing hold point on initial plant conditions a realistic gap in a test procedure, and is rescheduling the right expert answer?
2. *Only Marta knows the script:* do access-control door controllers plausibly come back unlocked after a power cut and need a scripted restart to relock?
3. *Cooling at 3 am:* is “don't factory-reset; restore the approved baseline and keep the changed configuration as evidence” the right order of operations?
4. *Twenty amps to spare:* are the battery black-start numbers (inverter limit, load steps, peak current) plausible for a small site microgrid?
5. *The failover test:* is a 10-second transfer, a medical air compressor with no battery backup, and a medical gas alarm delay that facilities can change, each plausible for a hospital? Is “load bank first, then a live failover at the lowest-risk time” the right expert plan?
6. Across the track: does each scenario's “one action that changes the outcome” (restoring a baseline, quarantining a laptop, putting a corridor on local control, re-sequencing a restart, restoring an alarm) match what a careful engineer would actually do first?

Generated from the scenario files by `node tools/review-packet.js`; run it again after changing a scenario.

## 1. Finish the test tonight

[Play it](https://clarkngo.github.io/judgment-sim/play.html?s=finish-the-test) · Harrow Point Generating Station · Unit 2 control room · ScriptedOT: [01 · Nuclear: safety-envelope violation](https://clarkngo.github.io/scripted-ot/modules/01-chernobyl.html)

**Setting**

- [ ] You’re a junior controls engineer, eight months in, at **Harrow Point Generating Station**. Tonight’s shift is running a **turbine coast-down test** on Unit 2: the turbine is disconnected and allowed to slow down while the team records how the plant responds. It has been postponed twice.
- [ ] It’s **Friday, 9:50 pm**. The shift supervisor wants to start at **10:30**. The test window closes at **11:00**, when the grid operator needs the unit back at full power, and the regulator’s schedule depends on the result.
- [ ] Last month you helped write the test procedure. You noticed it assumes the reactor is at **steady power at the test level** when the test starts, and you meant to add a **hold point**: a step where someone checks that condition and signs before going on. You didn’t add it.

**Evidence the player reads**

- [ ] **Checklist** (The checklist)

  ```
  HP-TP-114 · Turbine coast-down test · pre-test checklist
    [x] test team briefed                       D. Halloran
    [x] turbine-side instruments checked        14:05
    [x] recorders running                       14:05
    [x] grid operator told: window to 23:00     21:30
    [x] reactor at test power                   14:10
    all items complete
  ```

- [ ] **Power trend** (Reactor power trend)

  ```
  Unit 2 · reactor power · last 8 hours
    14:00–17:30   steady at the test level
    17:30         delay 1: held lower for the grid
    20:40         delay 2
    21:00–now     below the test level, and wandering:
                  small swings every few minutes, not settling
  
    procedure assumes: steady, at the test level
  ```
  Claim: During the two delays, reactor power drifted below the test level the procedure assumes, and it isn’t steady: small swings every few minutes since 9 pm.

- [ ] **Procedure** (What the procedure assumes)

  ```
  HP-TP-114 · 3. Initial conditions
    3.1  Reactor at steady power, at the test level
    3.2  Turbine at rated speed
    3.3  Test recorders running
  
    Hold points before step 5 (disconnect turbine): none
    Prepared by D. Halloran, with you · last month
  ```
  Claim: The procedure’s first initial condition is steady reactor power at the test level. There is no hold point that checks it before the turbine is disconnected.

- [ ] **Change system** (The change system)

  ```
  Change records · protective functions · Unit 2 · tonight
    open or approved changes for the reactor trip on turbine disconnect:  none
  
    Station rule: a bypass of a protective trip needs an approved change
    record and the duty manager’s sign-off before it is set.
    Duty manager tonight: C. Brady (on call)
  ```
  Claim: There is no approved change for bypassing the reactor trip. Station rules need one, plus the duty manager’s sign-off, before a protective trip is bypassed.

**Rules the ending recommends**

- [ ] A hold point for each condition the test assumes, checked and signed right before the step that depends on it. No bypass of a protective trip without an approved change and the duty manager’s sign-off. And anyone on shift can stop the test if the plant is outside its assumptions.

**Principles named in the debrief**

- [ ] **Management of change:** bypassing a protective function is a change to the plant, however temporary. It needs a record, a review, and sign-off from whoever owns the decision, before it’s set.
- [ ] **Operating within the analysed envelope:** a procedure is only safe in the conditions it was written for. Hold points check those conditions right before the step that depends on them.
- [ ] **Keeping safety functions separate from routine control:** a protective trip is there for when the plant does something nobody planned. Switching it off to make a test convenient removes the layer meant for surprises.
- [ ] **Stop-work authority and escalation:** anyone may stop work they believe is unsafe. Using it well means bringing evidence to the person who owns the decision, and offering a safe way forward.


## 2. The panel says closed

[Play it](https://clarkngo.github.io/judgment-sim/play.html?s=panel-says-closed) · Saltmarsh Point Generating Station · Unit 1 control room · ScriptedOT: [02 · Nuclear: telemetry divergence](https://clarkngo.github.io/scripted-ot/modules/02-china-syndrome.html)

**Setting**

- [ ] You’re a junior instrumentation and control engineer at **Saltmarsh Point Generating Station**, a pressurised-water plant, on call in the Unit 1 control room overnight. A **relief valve** protects the reactor’s cooling system from overpressure: it opens, vents steam to a **drain tank**, and closes again.
- [ ] It’s **Sunday, 3:40 am**. At 3:02 the relief valve lifted briefly during a pressure transient, as designed. The panel has shown it **closed** ever since.
- [ ] Two weeks ago, in the quarterly alarm review, you marked the relief valve’s **tailpipe temperature** alarm as *“nuisance: sensor drifts high after each lift”*, and recommended taking it off the overview trend. You never checked it against anything in the field.

**Evidence the player reads**

- [ ] **Panel** (The relief valve indication)

  ```
  Relief valve RV-1 · control panel
    status light          CLOSED   (green)
    last change           03:02:41 OPEN → 03:02:58 CLOSED
    demand signal         0 (close)
  ```

- [ ] **Trends** (The trends)

  ```
  Unit 1 · last 60 minutes
    tailpipe temperature    normal until 03:02, then high, and steady since
    drain tank level        48% at 03:02 → rising about 0.6% a minute
    drain tank pressure     rising slowly
    cooling system pressure slightly low, drifting down
  ```
  Claim: Since the valve lifted at 3:02, the tailpipe temperature has stayed high and the drain tank has filled steadily, while system pressure drifts down. A drifting sensor wouldn’t move three other readings with it.

- [ ] **Drawing** (What the light is wired to)

  ```
  Logic drawing L-1-214 · RV-1 indication
    status light input:  close/open DEMAND to the valve’s pilot solenoid
    position switch on valve stem:  not fitted
    note: “Indication shows demand, not valve position.”
  ```
  Claim: The “closed” light shows that the control system told the valve to close. Nothing on the valve itself reports whether it did.

- [ ] **Review** (Your alarm review)

  ```
  Quarterly alarm review · Unit 1 · item 31
    Alarm:      RV-1 tailpipe temperature high
    Finding:    nuisance; sensor drifts high after each lift, clears in hours
    Checked against field reading:  no
    Recommendation:  remove from overview trend; work order for sensor
    Reviewed by:  you
  ```

**Rules the ending recommends**

- [ ] Every indication that shows a command rather than a position gets labelled that way on the panel. No alarm is called nuisance until someone has checked it against an independent reading in the field. And a second person signs every review, mine included.

**Principles named in the debrief**

- [ ] **Know what an indication measures:** a status light can show the command sent to a device rather than its actual position. Operators need to know which, and the panel should say so.
- [ ] **Verify through an independent channel:** when one reading disagrees with several others, check it another way, by a different instrument or a person in the field, before believing it.
- [ ] **Alarm management:** an alarm is only “nuisance” once someone has checked it against what the plant is doing. Removing evidence from the screen removes it from the decision.
- [ ] **Conservative decision-making:** when the plant and the screen disagree, act on the plant, and bring the evidence to whoever owns the decision.


## 3. Only Marta knows the script

[Play it](https://clarkngo.github.io/judgment-sim/play.html?s=only-marta-knows) · Harwell University · Estates control room · ScriptedOT: [03 · Building automation: insider threat, cold start](https://clarkngo.github.io/scripted-ot/modules/03-jurassic-park.html)

**Setting**

- [ ] You’re a junior building systems engineer at **Harwell University** (fictional). Estates runs the campus’s building management and door access systems: heating, lighting, and the electronic locks on thirty halls of residence.
- [ ] It’s **Sunday, 9:10 pm**. A substation fault cut power to half the campus for forty minutes. Power is back, and **three thousand students move into halls at 8 am tomorrow**. Doors in an unpowered building fail **unlocked** so nobody is trapped. They should relock when the system restarts.
- [ ] **Marta Lindgren**, the contractor who built the door system, left on Friday. You were asked to shadow her and write up the restart procedure before she went. You got through **four of nine steps**, and told your manager it was “basically done”.

**Evidence the player reads**

- [ ] **Dashboard** (The dashboard)

  ```
  Door access system · status
    controllers online        30 of 30
    restart                   COMPLETE ✓  21:02
    faults                    none
  ```

- [ ] **Doors** (Door by door)

  ```
  Hall doors · lock state, 21:14
    locked                   218
    UNLOCKED (fail-safe)     212    Elm, Rowan, Birch, Ash, Holly
    unknown                    0
  ```
  Claim: 212 of the 430 hall doors are still in their fail-safe unlocked state. The controllers restarted, but those doors never got their lock schedules back.

- [ ] **Script** (Marta’s restart script)

  ```
  restart_halls.ps1 (excerpt)
    # no comments
    $u = "mlindgren_admin"; $p = <stored in script>
    foreach ($hall in Get-Content halls.txt) { Push-Schedule $hall -As $u }
  
    halls.txt: 25 halls listed  (Elm, Rowan, Birch, Ash, Holly missing)
  ```
  Claim: The restart script logs in as Marta’s own admin account, with its password stored in the script, and only lists 25 of the 30 halls. The five missing halls are the ones still unlocked.

- [ ] **Notes** (Your handover notes)

  ```
  Door system restart · handover notes (draft)
    1. Confirm power stable      2. Check controllers online
    3. Check database service    4. Run restart_halls script
    5. —
    6. —  7. —  8. —  9. —
    (Marta, Thursday: “5 to 9 are the halls that aren’t in the script, I do those by hand”)
  ```
  Claim: Your notes stop at step 4. Marta told you steps 5 to 9 were the halls she does by hand, because they aren’t in the script. You never wrote them down.

**Rules the ending recommends**

- [ ] Every critical procedure is written down and carried out by someone other than its author before we rely on it. No personal or hard-coded admin accounts in the script or anywhere else. Contractor access ends on their last day. And at least two people can do each one.

**Principles named in the debrief**

- [ ] **No single point of knowledge:** every critical procedure, especially a restart after an outage, is written down and has been carried out by someone other than its author.
- [ ] **Account management:** no personal or hard-coded admin accounts in control systems; access for contractors ends when their contract does.
- [ ] **Insider risk is mostly ordinary:** a helpful former contractor with live access is a risk whatever their intentions, because the access outlives the oversight.
- [ ] **Verify the physical state:** “restart complete” on a dashboard is a claim about software. Whether a door is locked is checked at the door.


## 4. The gauge that never moves

[Play it](https://clarkngo.github.io/judgment-sim/play.html?s=gauge-never-moves) · Ardley Gas Transmission · Pipeline control centre · ScriptedOT: [04 · Grid and pipeline: spoofed monitoring](https://clarkngo.github.io/scripted-ot/modules/04-die-hard-4.html)

**Setting**

- [ ] You’re a junior control systems engineer in the pipeline control centre at **Ardley Gas Transmission** (fictional), which moves gas to towns and power stations across the region. From here, controllers watch pressures and can open and close valves at remote compressor stations.
- [ ] It’s **Monday, 5:20 pm**, the start of the evening peak, when demand is highest and pressure matters most.
- [ ] Three weeks ago, you set up a **temporary remote-access account** so a vendor could tune a pressure transmitter at **Brackenridge** compressor station. The job finished in a day. You meant to disable the account, and didn’t.

**Evidence the player reads**

- [ ] **Overview** (The station overview)

  ```
  Brackenridge compressor station · overview
    discharge pressure     1,012 psi    normal
    compressors            2 of 3 running
    bypass valve           CLOSED
    alarms                 none
  ```

- [ ] **Trend** (The pressure trend)

  ```
  Discharge pressure · last 4 hours
    Ashby (upstream)         962 → 1,005 → 981 psi    moving with demand
    Brackenridge           1,012.0 psi, exactly, since 14:10    no change at all
    Coldharbour (downstream) 918 → 960 → 944 psi    moving with demand
  ```
  Claim: Brackenridge has read exactly 1,012.0 psi since 2:10 pm, while the stations either side rise and fall with demand. A real pressure never sits perfectly still through a peak.

- [ ] **Access** (Remote sessions)

  ```
  Remote access · Brackenridge · active sessions
    account        vendor-tx-temp   (created by you, 3 weeks ago)
    logged in      14:09 today
    from           an address not on the vendor’s list
    permissions    read and write: transmitters, valves
  ```
  Claim: The temporary vendor account you created is logged in now, since 2:09, from an unfamiliar address, with permission to change transmitters and valves. The reading froze a minute later.

- [ ] **Gareth, on his own phone** (Calling Gareth back)

  ```
  “Hello? …No, I haven’t rung anyone. I’m at my daughter’s netball match. Nobody opens anything at Brackenridge without me hearing it from Odile on this number. What’s going on?”
  ```
  Claim: On the directory number, the real Gareth says he hasn’t called anyone, and that nobody should open anything on his say-so from another number.

**Rules the ending recommends**

- [ ] Vendor accounts are time-limited, have a named owner, and are disabled when the job ends. Remote sessions into stations are approved one at a time and watched. Any instruction to operate equipment that comes from an unknown number is verified by calling back on a known one. And a value that doesn’t change at all raises its own alarm.

**Principles named in the debrief**

- [ ] **Verify through an independent channel:** check a suspicious reading against a different instrument or a person on site, and an urgent instruction by calling back on a number you already have.
- [ ] **Least privilege and remote access:** vendor and remote accounts get the access they need, for as long as they need it, with a named owner who removes it afterwards.
- [ ] **Monitoring integrity:** a value that doesn’t change at all can mean a frozen or falsified signal. “Stale data” deserves an alarm of its own.
- [ ] **Social engineering:** urgency, seniority and an unfamiliar number are the pattern. Operating equipment is never decided by a phone call you can’t verify.


## 5. Cooling at 3 am

[Play it](https://clarkngo.github.io/judgment-sim/play.html?s=cooling-at-3am) · Northgate Colocation · Hall B · ScriptedOT: [05 · Data centre: logic tampering, thermal runaway](https://clarkngo.github.io/scripted-ot/modules/05-mr-robot.html)

**Setting**

- [ ] You’re a junior facilities controls engineer at **Northgate Colocation** (fictional), a data centre where two hundred companies rent space for their servers. A **building management system (BMS)** runs the cooling, and watches the battery rooms that keep servers running through a power cut.
- [ ] It’s **Thursday, 3:00 am**. Hall B’s battery room is warm, and getting warmer. Batteries that run hot age fast, and very hot batteries can fail dangerously.
- [ ] Last Tuesday, an automatic email said: *“BMS change: battery room B high-temperature alarm 30 °C → 45 °C.”* You assumed it was planned maintenance, and archived it without asking.

**Evidence the player reads**

- [ ] **Dashboard** (The cooling dashboard)

  ```
  Hall B cooling · overview
    cooling units      4 of 4 RUNNING
    fan speed          100% (commanded)
    battery room B     37 °C
    alarms             none
  ```

- [ ] **History** (BMS change history)

  ```
  BMS change history · Hall B · last 14 days
    Tue 02:41   bms_maint2   battery room B high-temp alarm   30 → 45 °C
    Tue 02:44   bms_maint2   CRAC-B3 fan logic   “max output” → “min output”
    change records: none      account bms_maint2: not in the staff directory
  ```
  Claim: At 2:41 am last Tuesday, an account nobody recognises raised the battery room alarm from 30 to 45 °C, then changed one cooling unit’s fan logic so that “full” really means minimum. No change record exists.

- [ ] **Compare** (Live settings against the baseline)

  ```
  Configuration compare · Hall B · live vs approved baseline (v12, signed off in March)
    battery room B alarm      live 45 °C       baseline 30 °C     DIFFERENT
    CRAC-B3 fan output map    live inverted    baseline normal    DIFFERENT
    everything else           same
  ```
  Claim: Only two settings differ from the approved, signed-off baseline: the battery room alarm limit, and one cooling unit’s fan output, which has been inverted.

- [ ] **Email** (The email you archived)

  ```
  From: bms-notify  ·  Tue 02:41
    Subject: BMS change: battery room B high-temp alarm 30 °C → 45 °C
    Changed by: bms_maint2   Change record: (none)
    “If you did not expect this change, contact facilities security.”
  ```
  Claim: The email you archived said the change had no record, gave the account name, and told you to contact facilities security if it was unexpected.

**Rules the ending recommends**

- [ ] Every change to setpoints, alarm limits or control logic needs a change record and a second person. Live settings are compared with the approved baseline every day. Unknown accounts are disabled on sight. And change notices go to someone who has to acknowledge them, including me.

**Principles named in the debrief**

- [ ] **Change control on control logic:** setpoints, alarm limits and control logic are changed only with a record and a second person, and compared regularly with an approved baseline.
- [ ] **Preserve evidence:** an unexplained change is a possible security incident. Restoring a known-good configuration keeps the logs; a factory reset wipes them.
- [ ] **Account hygiene:** an account nobody recognises is disabled on sight and investigated.
- [ ] **Independent measurement:** a handheld reading checks what the control system reports, especially when the control system itself may have been changed.


## 6. It’s air-gapped

[Play it](https://clarkngo.github.io/judgment-sim/play.html?s=its-air-gapped) · Calder Sound Shipyard · Ship systems integration lab · ScriptedOT: [06 · Maritime and defence: air-gap assumptions, supply chain](https://clarkngo.github.io/scripted-ot/modules/06-battlestar-galactica.html)

**Setting**

- [ ] You’re a junior control systems engineer in the **ship systems integration lab** at **Calder Sound Shipyard** (fictional). The lab tests the controllers for a new patrol vessel’s engines, steering and power on a network everyone calls **air-gapped**: not connected to anything outside.
- [ ] It’s **Wednesday, 2:00 pm**. **Sea trials are next Monday.** This morning a courier delivered a USB stick from the engine-controller vendor: a firmware update the trials schedule depends on.
- [ ] Every Friday, you carry the lab’s **maintenance laptop** to the yard office and plug it into the office network to upload test logs. Then you bring it back and plug it into the lab. Nobody asked you to stop, and you’ve never thought of it as a connection.

**Evidence the player reads**

- [ ] **Letter** (The cover letter)

  ```
  Engine controller firmware 4.8.2 · release letter
    “Critical update required before sea trials.”
    SHA-256 (printed): 7f3a…c91e
    Signed: L. Becker, Account Manager
  ```

- [ ] **Checksum** (Checking the checksum)

  ```
  Scanning station · ECU_fw_4.8.2.bin
    computed SHA-256           7f3a…c91e   (matches the letter)
    vendor website, fetched now 2b90…44d7   (does NOT match)
    malware scan               no known signatures
  ```
  Claim: The file matches the checksum printed in the letter that came with it, but not the one on the vendor’s own website. A clean scan only means nothing known was found.

- [ ] **Laptop** (The maintenance laptop)

  ```
  Maintenance laptop · network history (last 8 weeks)
    Mon–Thu   lab network (engine, steering, power controllers)
    Fridays   yard office network → internet via office proxy
    user on every Friday: you
    USB devices mounted this week: ECU_fw stick (Wren, 10:12, to copy the file)
  ```
  Claim: The laptop connects to the lab’s controllers four days a week and to the internet-connected office network every Friday, under your login. This morning the firmware file was copied onto it.

- [ ] **Vendor security, by email** (The vendor’s security team)

  ```
  “We have not re-released 4.8.2, and the checksum on our website is correct. We did not send firmware by courier this week. Please do not install the file. We are contacting your account manager.”
  ```
  Claim: The vendor’s own security team, reached independently, says they didn’t send this file, the website checksum is right, and not to install it.

**Rules the ending recommends**

- [ ] Firmware is only loaded after its checksum or signature matches a value we fetched ourselves from the vendor. Removable media goes through the scanning station and quarantine first. No device connects to both the lab and the office: logs leave through a one-way export. And we check the air gap every quarter instead of assuming it.

**Principles named in the debrief**

- [ ] **Don’t assume the air gap:** laptops, USB media, maintenance links and people carry data across “isolated” networks. Map what actually crosses, and control it.
- [ ] **Supply chain integrity:** firmware is verified against a checksum or signature obtained independently from the vendor, not from the same package or person that delivered it.
- [ ] **Removable media control:** media from outside goes through a scanning station and quarantine before it touches a control network.
- [ ] **Verify claims out of band:** when the vendor says the mismatch is a typo, confirm it through a channel you found yourself, such as their published security contact.


## 7. All the lights are green

[Play it](https://clarkngo.github.io/judgment-sim/play.html?s=all-lights-green) · City of Westmere · Traffic management centre · ScriptedOT: [07 · Traffic: spoofed detectors, legacy controllers](https://clarkngo.github.io/scripted-ot/modules/07-italian-job.html)

**Setting**

- [ ] You’re a junior traffic systems engineer at the **City of Westmere** traffic management centre (fictional). From here, the city’s 300 signalised intersections can be monitored and their timing plans changed. Many of the older roadside controllers accept commands without checking who sent them.
- [ ] It’s **Saturday, 6:30 pm**. A concert at the stadium ends at **8:00 pm**, and forty thousand people will leave at once. Your new event timing plan is ready to push.
- [ ] You built the new plan this week, tuned on the detector data from the last month. **Kingsway**, the main corridor to the stadium, came out as “free-flowing” in that data, so your plan gives it less green time. You didn’t check that against anything else.

**Evidence the player reads**

- [ ] **Map** (The network map)

  ```
  Network status · now
    intersections online      300 of 300
    congestion (detector-based)   low everywhere
    Kingsway corridor        free-flowing  (green)
  ```

- [ ] **Counts** (Kingsway’s detector counts)

  ```
  Kingsway detectors · vehicles per 5 min
    tonight 18:00–18:30     212 198 205 231 219 207
    last Tue 18:00–18:30    212 198 205 231 219 207
    identical to last Tuesday since 16:10 today (all 14 detectors)
  ```
  Claim: Since 4:10 pm, all fourteen Kingsway detectors have reported exactly the counts from last Tuesday, minute for minute. Real traffic never repeats like that: the data is being replayed.

- [ ] **Bus GPS** (Bus GPS on Kingsway)

  ```
  Bus GPS · Kingsway corridor · last 20 min
    average speed        4 km/h   (usual Saturday: 22 km/h)
    routes 7, 12, 31     all running 15–25 min late
  ```
  Claim: Buses on Kingsway are crawling at 4 km/h, against a usual 22. They’re an independent measurement, not from the traffic detectors.

- [ ] **Commands** (Kingsway command logs)

  ```
  Controller logs · Kingsway (14 intersections)
    16:12   timing plan change received   source: 10.40.7.19  (not the central system)
    16:12   Kingsway northbound green 42 s → 18 s
    no matching change in the central system’s log
  ```
  Claim: At 4:12 pm, the Kingsway controllers accepted a timing change from an address that isn’t the central system, cutting northbound green time. Nothing in our own log matches it.

**Rules the ending recommends**

- [ ] Big changes go out in stages, with a field check between each. Detector data is checked against an independent source like bus GPS, and a stale or repeating detector raises an alarm. Controllers only accept commands from the central system, and anything else is logged and alarmed. Every corridor has a local fallback. And plans are tuned on data someone has checked on the street, mine included.

**Principles named in the debrief**

- [ ] **Staged change:** a change to hundreds of field devices goes out in stages, with a check between each, so a mistake or a compromise is caught small.
- [ ] **Field verification:** the system’s view of the street is checked against an independent source, such as bus GPS or a person on site.
- [ ] **Data integrity:** sensor data that repeats an earlier period exactly is replayed or stuck, not real.
- [ ] **Authenticated control:** field controllers should accept commands only from authenticated central systems; until then, unexplained commands are an incident, and a corridor can fall back to safe local timing.


## 8. Twenty amps to spare

[Play it](https://clarkngo.github.io/judgment-sim/play.html?s=twenty-amps) · Skerry Head Launch Site · Test stand 2 · ScriptedOT: [08 · Aerospace and microgrid: black-start under constraint](https://clarkngo.github.io/scripted-ot/modules/08-apollo-13.html)

**Setting**

- [ ] You’re a junior power systems engineer at **Skerry Head**, a small commercial launch site (fictional). Test stand 2 runs on its own **microgrid**: solar, a battery bank, and a link to the mainland grid.
- [ ] It’s **Tuesday, 4:00 am**. A fault an hour ago tripped the whole stand off the grid, and the grid link won’t be back until noon. The stand has to be **black-started** from the batteries, one load at a time, in a set order. A customer’s payload test is booked for **first light, 6:40**.
- [ ] Last month you wrote the **load list** for the black-start procedure: every load, its current, and the order they come back. Since then, the payload clean room was fitted with two new air handlers. You didn’t update the list.

**Evidence the player reads**

- [ ] **Battery** (Battery state)

  ```
  Battery bank · stand 2
    state of charge        82%
    energy available       ~6 hours at restart load
    inverter rating        400 A (trips above, 2 s)
  ```

- [ ] **Budget** (The procedure’s budget)

  ```
  BS-2 Black start · power budget
    step 1  control & comms          40 A
    step 2  pad lighting, safety      55 A
    step 3  propellant conditioning 185 A
    step 4  shed hangar heaters       (−60 A)
    step 5  clean room lights, sensors 30 A
    peak with step 4 done            310 A   inverter limit 400 A   margin 90 A
  ```
  Claim: The procedure’s peak is 310 A against a 400 A inverter limit, a 90 A margin, but only if step 4 sheds the hangar heaters first.

- [ ] **Loads** (Load list against the bus)

  ```
  Loads connected to stand 2 bus (from the panel schedule)
    everything on your load list       ✓
    NOT on your list:  clean room air handlers AH-3, AH-4
       added 3 weeks ago, auto-restart ON, ~70 A combined
  ```
  Claim: Two clean-room air handlers, about 70 A together, are on the bus but not on your load list, and they restart on their own as soon as power returns.

- [ ] **Sums** (If step 4 is skipped)

  ```
  Peak current, step 4 skipped
    procedure loads                   310 A
    + hangar heaters (not shed)        60 A
    + AH-3/AH-4 (not on the list)     70 A
    total                            ~440 A   inverter limit 400 A   OVER by 40 A
  ```
  Claim: Skipping the shedding step adds the 60 A heaters. With the unlisted air handlers, the peak is about 440 A, over the inverter’s 400 A limit. The inverter would trip.

**Rules the ending recommends**

- [ ] The load list is checked against the panel schedules before every campaign, and every equipment change updates it. Any change to the sequence, including a skipped step, is worked against the budget first. The margin is written in the procedure so everyone can see it. And anything with auto-restart is listed, with how to stop it.

**Principles named in the debrief**

- [ ] **Restoration under constraint:** a black start works within hard limits (here, the battery inverter’s current). The order of loads is how you stay inside them.
- [ ] **Configuration management:** a procedure is only as good as its inputs. When the plant changes, the load list and sequence change with it.
- [ ] **Don’t skip steps without redoing the sums:** a skipped step is a change to the procedure, and needs the same arithmetic as the original.
- [ ] **Measure, don’t assume:** a clamp-meter reading on the real load beats a number on a list.


## 9. That alarm always does that

[Play it](https://clarkngo.github.io/judgment-sim/play.html?s=alarm-always-does-that) · Corran Deep platform · North field · ScriptedOT: [09 · Oil and gas: alarm normalisation, final protection layer](https://clarkngo.github.io/scripted-ot/modules/09-deepwater-horizon.html)

**Setting**

- [ ] You’re the junior control systems engineer on **Corran Deep**, a fictional offshore drilling platform. The well has been drilled and cased, and tonight the crew prepares to leave it: they’ll **displace** the heavy drilling mud with seawater, which takes away the weight that holds the well down. Before that, an **inflow test** checks the well is sealed: reduce the pressure, and watch that nothing flows in.
- [ ] It’s **Tuesday, 7:10 pm**. The rig is nine days behind schedule. The test finished twenty minutes ago, and displacement starts at **7:45**.
- [ ] Last week, during mud transfers, the **flow mismatch alarm** (it compares what goes into the well with what comes back) kept going off, and the crew complained. You **shelved** it: it still records, but it doesn’t sound. You didn’t set a date to bring it back.

**Evidence the player reads**

- [ ] **Test sheet** (The signed test sheet)

  ```
  Inflow test · Well C-7 · 18:20–18:50
    Result:        PASS
    Comment:       pressure on drill pipe due to trapped pressure;
                   no flow observed on kill line
    Signed:        B. Eriksen (toolpusher), driller, assistant driller
  ```

- [ ] **Readings** (The pressure readings)

  ```
  Inflow test · pressure readings
    bleed 1   drill pipe → 0 psi    built back to 1,400 psi in 6 min
    bleed 2   drill pipe → 0 psi    built back to 1,400 psi in 6 min
    kill line (same well, should read the same):   0 psi throughout
  
    Pass criterion (written in the plan): no pressure build-up and no flow, 30 min
  ```
  Claim: After each bleed, drill pipe pressure built back to the same 1,400 psi. The kill line, which should read the same, stayed at zero. The plan’s own pass criterion is no build-up.

- [ ] **Alarm log** (The shelved alarm)

  ```
  Alarm FM-01 · flow mismatch (returns vs pumped)
    shelved:      6 days ago, by you
    reason:       “nuisance during mud transfers”
    expiry:       none
    activations while shelved (today):
       18:31   returns exceeded pumped by 4 bbl     transfers: none
       18:44   returns exceeded pumped by 6 bbl     transfers: none
  ```
  Claim: You shelved it with no expiry. Today it fired twice during the inflow test, when no mud transfers were happening, so the nuisance reason doesn’t apply: more came back than went in.

**Rules the ending recommends**

- [ ] Every shelved alarm has a named owner, a reason and an expiry, and comes back on its own. Alarms that protect a well operation are unshelved for it, like an inflow test or displacement. And any alarm that fires while shelved gets reviewed that shift, by someone other than whoever shelved it.

**Principles named in the debrief**

- [ ] **Alarm management:** shelving an alarm is a change to a protective layer. It needs an owner, a reason and an expiry, and an alarm that fires while shelved still needs looking at.
- [ ] **Normalisation of deviance:** “that alarm always does that” is how a warning becomes background. The question is what’s different this time.
- [ ] **Test results are data, not votes:** a pass is defined before the test, by the readings, not agreed afterwards by the people under schedule pressure.
- [ ] **Stop-work authority and escalation:** anyone may stop work they believe is unsafe. Using it well means evidence, the person who owns the decision, and a safe way forward.


## 10. The failover test

[Play it](https://clarkngo.github.io/judgment-sim/play.html?s=failover-test) · St Brannoc’s Hospital · Estates and facilities · ScriptedOT: [10 · Hospital building automation: failover, alarm fatigue](https://clarkngo.github.io/scripted-ot/modules/10-the-pitt.html)

**Setting**

- [ ] You’re a junior building systems engineer at **St Brannoc’s** (fictional), a regional hospital. If mains power fails, an **automatic transfer switch** starts the generators and moves the hospital onto them within seconds. Theatres and intensive care also have battery backup for the gap.
- [ ] It’s **Monday, 5:00 am**. A planned **live failover** (cutting mains so the hospital runs on generators for an hour) is booked for **6:00 am**. The first surgery list starts at **7:30**.
- [ ] Last month, theatre staff complained that the **medical gas pressure alarm** went off “all the time”. You changed its delay from **10 seconds to 5 minutes**, so short dips wouldn’t sound. You didn’t ask anyone clinical, and didn’t set a date to review it.

**Evidence the player reads**

- [ ] **Generators** (Generator readiness)

  ```
  Generators · readiness
    GEN-1  fuel 100%  coolant OK  READY
    GEN-2  fuel 100%  coolant OK  READY
    last monthly run: 3 weeks ago, OK (generators only, no transfer)
  ```

- [ ] **Change record** (Transfer switch change record)

  ```
  Change record CR-2291 · automatic transfer switch logic
    date:        4 weeks ago
    by:          L. Shaw (contractor)
    description: “minor timing adjustment to transfer sequence”
    tested:      (blank)
    approved:    G. Whitlock
  ```
  Claim: Four weeks ago the contractor changed the transfer switch’s timing logic. The change was approved, but the “tested” field is blank: the new logic has never moved the hospital onto generators.

- [ ] **Alarm** (Medical gas alarm)

  ```
  Medical gas pressure alarm · theatres and recovery
    low-pressure delay     5 min     (original: 10 s)
    changed by             you, 4 weeks ago
    reason                 “nuisance alarms during cylinder changes”
    clinical sign-off      none
  ```
  Claim: You raised the medical gas low-pressure alarm’s delay from 10 seconds to 5 minutes, with no clinical sign-off. A real pressure drop during the failover wouldn’t sound for five minutes.

- [ ] **Note** (Commissioning note)

  ```
  Commissioning note · CR-2291 (L. Shaw)
    “Timing change bench-tested on the controller only.
     Load test pending: transfer may take up to 40 s instead of 10 s
     until the generator sync timing is tuned on site.”
  ```
  Claim: The contractor’s own note says the new logic was only bench-tested, and that a transfer could take up to 40 seconds instead of 10 until it’s tuned on site.

**Rules the ending recommends**

- [ ] No change to life-safety logic goes live without a recorded test. Failovers are tested on the load bank first, then live at the lowest-risk time, with clinical staff told and ready. Changes to clinical alarms need clinical sign-off and a review date, mine included. And a noisy alarm gets its cause fixed, not its delay raised.

**Principles named in the debrief**

- [ ] **Test before relying:** a change to life-safety logic is tested (on a load bank, or at the lowest-risk time) before the hospital depends on it.
- [ ] **Alarm fatigue is fixed at the cause:** an alarm that sounds too often needs its cause found, not its delay raised. Changes to clinical alarms need clinical sign-off and a review date.
- [ ] **Change records tell you what was done, and what wasn’t:** an empty test field is evidence.
- [ ] **Clinical and technical risk together:** the people who know which patients depend on a system are part of deciding when to test it.
