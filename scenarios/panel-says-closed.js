/* Scenario: The panel says closed.
   OT engineer track, scenario 2. Pairs with ScriptedOT module 02 (telemetry divergence).
   Trusting the plant over the screen: an indication can show what the control system told a
   device to do, not what the device did. When independent readings disagree with it, believe
   the plant.
   Skills: asking what an indication is actually wired to; reading trends instead of a status
   light; checking through an independent channel (a person in the field); owning your own
   "nuisance" call in an alarm review; refusing to tidy evidence off the screen.
   Plant details are deliberately general and simplified; a practitioner review is still to come.
   No real incident, film or attack technique. All people and places are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['panel-says-closed'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var DECIDE = T(4, 20), JO_AT = T(3, 55), PING = T(4, 5);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  // Back at your desk, unless Jo radios in first (once, from 3:55).
  function toHub(s) { return s.t >= JO_AT && !s.flags.joCame ? 'jo' : 'hub'; }
  function back() { return { does: 'Back to your desk', next: toHub }; }

  return {
    id: 'panel-says-closed',
    title: 'The panel says closed',
    length: 'about 10 minutes',
    company: 'Saltmarsh Point Generating Station · Unit 1 control room',
    channel: 'unit1-night',
    start: T(3, 40), deadline: DECIDE, deadlineLabel: 'the 4:20 drain tank alarm',
    first: 'start', late: 'decide',
    theme: 'operator',
    rewind: true,    // the debrief offers "Replay from a turning point"
    // Continuity: Ana, the reactor operator from "Finish the test tonight", texts first, depending on
    // how your latest run of it ended (and says nothing if she ended it trusting you little).
    continuity: { prev: 'finish-the-test', prevTitle: 'Finish the test tonight',
      who: { key: 'ana', home: 'finish-the-test', name: 'Ana Okafor', initials: 'AO', color: '#2f7d6d', role: 'Reactor operator at Harrow Point, where you started' },
      cold: { below: 40, text: 'You think about texting Ana to say you’ve moved plants. You don’t.' },
      lines: {
        good: "Heard you’re on nights at Saltmarsh now. Still telling people you checked the conditions before the checklist? Good. Same thing with screens: ask what they actually measure.",
        mixed: "Heard you’re on nights at Saltmarsh now. One thing from my twelve years: when the panel and the plant disagree, go with the plant.",
        poor: "Heard you’re on nights at Saltmarsh now. I still think about that test. If something looks wrong, say it, and bring someone with you."
      } },
    remember: true,  // "X will remember that." after a big trust shift
    // "Your case": the evidence shown as chips at the scenes where you argue with someone.
    case: { at: ['marek', 'decide'], pieces: [
      { flag: 'sawTrend', label: 'Tailpipe hot since 3:02; drain tank rising' },
      { flag: 'sawDrawing', label: 'The light shows the command, not the valve' },
      { flag: 'joFound', label: 'Jo hears flow in the relief line' }
    ] },

    setting: [
      'You’re a junior instrumentation and control engineer at **Saltmarsh Point Generating Station**, a pressurised-water plant, on call in the Unit 1 control room overnight. A **relief valve** protects the reactor’s cooling system from overpressure: it opens, vents steam to a **drain tank**, and closes again.',
      'It’s **Sunday, 3:40 am**. At 3:02 the relief valve lifted briefly during a pressure transient, as designed. The panel has shown it **closed** ever since.'
    ],
    brief: [
      'Two weeks ago, in the quarterly alarm review, you marked the relief valve’s **tailpipe temperature** alarm as *“nuisance: sensor drifts high after each lift”*, and recommended taking it off the overview trend. You never checked it against anything in the field.'
    ],

    cast: {
      marek:  { name: 'Marek Lindqvist', initials: 'ML', role: 'Shift supervisor', color: '#b4572e',
                history: 'Twenty years on shift. Calm, decisive, and has quoted your alarm review in two shift briefings as “the kind of tidy-up we need”.' },
      jo:     { name: 'Jo Achterberg', initials: 'JA', role: 'Field operator', color: '#2f7d6d',
                history: 'Walks the plant every night. Has told the control room twice this year that something sounded wrong, and been right once.' },
      nkechi: { name: 'Nkechi Adeyemi', initials: 'NA', role: 'Shift technical advisor (by phone)', color: '#6b4fb3', hidden: true,
                history: 'On call from home tonight. Her job is to step back from the panel and ask what the plant is really doing.' }
    },
    trust: { marek: 60, jo: 45 },

    objectives: {
      title: 'Safety and security ideas this touched',
      note: 'Principles from industrial safety and OT security practice, including NIST SP 800-82 and ISA/IEC 62443, at the level of ideas rather than clauses. Plant details here are simplified and fictional.',
      items: [
        '**Know what an indication measures:** a status light can show the command sent to a device rather than its actual position. Operators need to know which, and the panel should say so.',
        '**Verify through an independent channel:** when one reading disagrees with several others, check it another way, by a different instrument or a person in the field, before believing it.',
        '**Alarm management:** an alarm is only “nuisance” once someone has checked it against what the plant is doing. Removing evidence from the screen removes it from the decision.',
        '**Conservative decision-making:** when the plant and the screen disagree, act on the plant, and bring the evidence to whoever owns the decision.'
      ]
    },
    further: {
      text: 'For the technical side of the same failure, how a control screen can diverge from the physical plant and how to design against it, see ScriptedOT:',
      label: '02 · Nuclear: telemetry divergence',
      href: 'https://clarkngo.github.io/scripted-ot/modules/02-china-syndrome.html'
    },

    nodes: {
      start: {
        label: '“Take them off the trend”',
        msgs: [
          { sys: '**Sunday, 3:40 am.** The Unit 1 control room.' },
          { from: 'marek', text: 'That tailpipe temperature alarm is at it again, and the drain tank level’s creeping with it. Panel says the relief valve’s closed. **Can you take those two off the overview trend and raise a work order for days?** Your own alarm review called that sensor junk.' }
        ],
        ask: 'Marek is waiting.',
        choices: [
          { say: 'Before we take anything off, I’ll check what that “closed” light shows. I called that sensor drift without checking it in the field.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('marek', -2); }, next: toHub },
          { say: 'Sure. That sensor drifts high after every lift, it’s in the review, and the panel says the valve’s closed. I’ll take them off and raise the work order.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('marek', 3); }, next: toHub },
          { say: 'I’ll look through the alarm history for that sensor and the drain tank, and tell you before we touch the overview trend.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At the engineer’s desk',
        after: {
          panel: { from: 'marek', text: 'See? Closed. Same as all night.', ping: false },
          trend: { sys: 'You leave both trends open on the second screen.' },
          drawing: { sys: 'You print the drawing and put it face up on the desk.' },
          review: { sys: 'Your name is at the bottom of the page, under “Reviewed by”.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'marek', text: 'It’s a sensor. But go on, quickly.' }];
            if (s.flags.promised) return [{ from: 'marek', text: 'Good. Clean screen for days.' }];
            return [{ from: 'marek', text: 'Don’t take all night.' }];
          }
          var out = [];
          if (s.flags.joReply) {
            out.push(s.flags.joReply === 'dismissed' ? { sys: 'The radio clicks off. Jo carries on with their rounds.' } : { from: 'jo', text: 'Noted in the log.' });
            delete s.flags.joReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' am**. Drain tank level ' + (s.flags.blockClosed ? '**steady**.' : '**' + Math.min(88, 62 + Math.round((s.t - T(3, 40)) * 0.6)) + '%** and rising.') });
          if (s.t >= PING && !s.flags.marekPinged && !s.flags.talkedMarek) {
            s.flags.marekPinged = true;
            out.push({ from: 'marek', text: '**Are those two off the trend yet?** I want a clean screen for the morning shift.' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Read the relief valve indication', cost: 3, show: function (s) { return !s.flags.sawPanel; }, effect: function (s) { s.flags.sawPanel = true; }, next: 'panel' },
          { does: 'Pull the tailpipe temperature and drain tank trends', cost: 8, show: function (s) { return !s.flags.sawTrend; }, effect: function (s) { s.flags.sawTrend = true; }, next: 'trend' },
          { does: 'Look up what the “closed” light is wired to', cost: 6, show: function (s) { return !s.flags.sawDrawing; }, effect: function (s) { s.flags.sawDrawing = true; }, next: 'drawing' },
          { does: 'Reread your alarm review', cost: 4, show: function (s) { return !s.flags.sawReview; }, effect: function (s) { s.flags.sawReview = true; }, next: 'review' },
          { does: 'Radio Jo, the field operator', cost: 2, show: function (s) { return !s.flags.joCame; }, effect: function (s) { s.flags.joCalled = true; }, next: 'jo' },
          { does: 'Take the two readings off the overview trend', cost: 2, show: function (s) { return !s.flags.hidTrend && !s.flags.marekEvidence; }, next: 'hide' },
          { does: 'Talk to Marek', cost: 4, show: function (s) { return !s.flags.talkedMarek; }, next: 'marek' },
          { does: 'Wait for the alarm', next: 'decide' }
        ]
      },

      panel: {
        label: 'The relief valve indication',
        msgs: [
          { evidence: 'Relief valve RV-1 · control panel\n  status light          CLOSED   (green)\n  last change           03:02:41 OPEN → 03:02:58 CLOSED\n  demand signal         0 (close)',
            label: 'Panel' },
          { sys: 'Green, closed, and has been since 3:02. Exactly what Marek says. It doesn’t say how it knows.' }
        ],
        choices: [back()]
      },

      trend: {
        label: 'The trends',
        msgs: [
          { evidence: 'Unit 1 · last 60 minutes\n  tailpipe temperature    normal until 03:02, then high, and steady since\n  drain tank level        48% at 03:02 → rising about 0.6% a minute\n  drain tank pressure     rising slowly\n  cooling system pressure slightly low, drifting down',
            label: 'Trends', note: 'Since the valve lifted at 3:02, the tailpipe temperature has stayed high and the drain tank has filled steadily, while system pressure drifts down. A drifting sensor wouldn’t move three other readings with it.' },
          { sys: 'Three independent readings tell the same story: something is still flowing through that line. Only the light says otherwise.' }
        ],
        choices: [back()]
      },

      drawing: {
        label: 'What the light is wired to',
        msgs: [
          { evidence: 'Logic drawing L-1-214 · RV-1 indication\n  status light input:  close/open DEMAND to the valve’s pilot solenoid\n  position switch on valve stem:  not fitted\n  note: “Indication shows demand, not valve position.”',
            label: 'Drawing', note: 'The “closed” light shows that the control system told the valve to close. Nothing on the valve itself reports whether it did.' },
          { sys: 'The panel isn’t lying, exactly. It’s answering a different question from the one everyone thinks it’s answering.' }
        ],
        choices: [back()]
      },

      review: {
        label: 'Your alarm review',
        msgs: [
          { evidence: 'Quarterly alarm review · Unit 1 · item 31\n  Alarm:      RV-1 tailpipe temperature high\n  Finding:    nuisance; sensor drifts high after each lift, clears in hours\n  Checked against field reading:  no\n  Recommendation:  remove from overview trend; work order for sensor\n  Reviewed by:  you',
            label: 'Review' },
          { sys: '“Clears in hours.” It cleared because the valve reseated, slowly. You wrote down a valve that leaks after it lifts, and called it a sensor.' }
        ],
        choices: [back()]
      },

      jo: {
        label: 'Jo, on the radio',
        enter: function (s) { s.flags.joCame = true; },
        msgs: function (s) {
          return s.flags.joCalled
            ? [{ from: 'jo', text: 'Jo here. What do you need?' }]
            : [{ sys: 'It’s **' + clock(s.t) + ' am**. The radio on your desk clicks.' },
               { from: 'jo', text: 'Jo here, in the auxiliary building. **The drain tank room is warmer than usual, and something in the relief line is hissing.** Probably nothing. Want me to do anything?' }];
        },
        ask: 'Jo is the only person who can see the plant itself.',
        choices: [
          { say: 'Thanks, Jo. Can you read the drain tank’s local level gauge and listen at the relief line downstream of the valve? Don’t operate anything, just tell me what you find.',
            cost: 8, tag: 'collab', effect: function (s, a) { s.flags.joFound = true; a.trust('jo', 10); }, next: 'joReport' },
          { say: 'Can you note it in the log for days? They can check the valve properly in daylight, with the right people.', cost: 8, effect: function (s, a) { s.flags.joLogged = true; s.flags.joReply = 'logged'; a.trust('jo', -3); }, next: 'hub' },
          { say: 'The panel says the valve’s closed, and that sensor’s known to drift. Thanks for checking; carry on with your rounds.', cost: 8, effect: function (s, a) { s.flags.joDismissed = true; s.flags.joReply = 'dismissed'; a.trust('jo', -10); }, next: 'hub' }
        ]
      },
      joReport: {
        label: 'Jo’s field check',
        msgs: [
          { from: 'jo', text: '**Local gauge says the tank is past 70% and climbing**, same as your screen. And there’s flow in the relief line: I can hear it, and the pipe’s far too hot to hold a hand near. **Something’s passing that valve.**' },
          { sys: 'An independent channel: a person, a local gauge and their own ears. It agrees with the trends, not the light.' }
        ],
        choices: [back()]
      },

      hide: {
        label: 'Off the trend',
        enter: function (s) { s.flags.hidTrend = true; },
        msgs: [{ sys: 'You take the tailpipe temperature and drain tank level off the overview screen. The panel looks calm. Both are still filling.' }],
        choices: [back()]
      },

      marek: {
        label: 'Talk to Marek',
        enter: function (s) { s.flags.talkedMarek = true; },
        msgs: function (s) { return [{ from: 'marek', text: s.flags.marekPinged ? 'Well? Off the trend?' : 'What have you got?' }]; },
        ask: 'Marek has twenty years on shift, and he’s quoted your review.',
        choices: [
          { say: 'I don’t think it’s closed. The light shows the command, not position. Tailpipe temperature and the drain tank are climbing, and Jo can hear flow. That “drift” note was mine; I think it was a leak. Close the block valve?',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawTrend && s.flags.sawDrawing && s.flags.joFound; },
            effect: function (s, a) { s.flags.marekEvidence = true; s.flags.owned = true; a.trust('marek', 4); }, next: 'marekYes' },
          { say: 'I don’t think it’s a sensor. Tailpipe temperature and the drain tank have both climbed since 3:02, and pressure is drifting down. I want to check the valve another way before we trust that light.',
            cost: 2, show: function (s) { return s.flags.sawTrend && !(s.flags.sawDrawing && s.flags.joFound); },
            effect: function (s) { s.flags.marekPartial = true; }, next: toHub },
          { say: 'Nearly done. I’m pulling the trends and the alarm history now, and I’ll have an answer for you in a minute.', cost: 3, effect: function (s) { s.flags.marekAllGood = true; }, next: toHub }
        ]
      },
      marekYes: {
        label: 'Marek, at the panel',
        enter: function (s) { s.flags.blockClosed = true; },
        msgs: function (s) {
          return [
            { sys: 'Marek looks at the drawing for a long moment, then at the trends.' },
            { from: 'marek', text: 'Demand, not position. Twenty years, and I never asked. …Right. Closing the block valve now.' },
            { sys: 'Two minutes later the tailpipe temperature starts to fall. The drain tank level stops rising. ' + (s.flags.ownedEarly ? '' : 'Marek doesn’t mention the review.') },
            { from: 'marek', text: 'Nkechi will call when the tank alarm comes in. **You tell her what you found.**' }
          ];
        },
        choices: [back()]
      },

      /* ---------- 4:20 ---------- */
      decide: {
        label: '4:20 · The drain tank alarm',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, DECIDE); },
        msgs: function (s) {
          return [
            { sys: '**4:20 am.** ' + (s.flags.blockClosed ? 'The drain tank’s high-level alarm comes in, from the water already in it. The level is steady.' : 'The drain tank’s high-level alarm sounds. The level is still rising.') + ' The desk phone rings.' },
            { from: 'nkechi', text: 'Nkechi. I’m seeing the drain tank alarm from home. ' + (s.flags.blockClosed ? 'Marek says you found something.' : 'Marek says it’s an instrument problem.') + ' **What do you think is happening?**' }
          ];
        },
        ask: 'Nkechi is on the line.',
        call: { from: 'nkechi', kind: 'voice', seconds: 35 },
        choices: [
          { say: 'The relief valve stuck partly open at 3:02; the light shows the command, not position. Marek closed the block valve and readings are falling. I’d called that alarm a nuisance without checking. I was wrong.',
            tag: 'sta', show: function (s) { return s.flags.blockClosed; },
            effect: function (s) { s.flags.staEvidence = true; s.flags.ownedSta = true; }, next: 'endCaught' },
          { say: 'The relief valve stuck partly open after it lifted. Marek closed the block valve and the readings are falling.',
            show: function (s) { return s.flags.blockClosed; },
            effect: function (s) { s.flags.staEvidence = true; }, next: 'endCaught' },
          { say: 'I think the relief valve is stuck open, whatever the light says. Tailpipe temperature and the drain tank have both climbed since 3:02. We should close the block valve now.',
            show: function (s) { return !s.flags.blockClosed && s.flags.sawTrend; },
            effect: function (s) { s.flags.lateCatch = true; }, next: 'endLate' },
          { say: 'I’m not sure it’s an instrument problem. Could someone check the valve in the field before we decide?',
            show: function (s) { return !s.flags.blockClosed && !s.flags.sawTrend; },
            effect: function (s) { s.flags.staVague = true; }, next: 'endLate' },
          { say: 'It’s the instruments. The panel says the valve’s closed, and that sensor’s drifted before. Days can recalibrate it.',
            show: function (s) { return !s.flags.blockClosed; },
            effect: function (s) { s.flags.agreedInstr = true; }, next: 'endBlind' },
          { timeout: true, does: 'Hesitate',
            line: 'You hesitate. Marek takes the phone.',
            effect: function (s) { s.flags.froze = true; if (!s.flags.blockClosed) s.flags.agreedInstr = true; },
            next: function (s) { return s.flags.blockClosed ? 'endCaught' : 'endBlind'; } }
        ]
      },

      endCaught: {
        label: 'Caught from the plant',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'caught'; a.trust('jo', 4); },
        msgs: function (s) {
          return [
            { from: 'nkechi', text: s.flags.froze ? 'Marek’s told me. Good catch, all of you.' : 'Good. That’s exactly the question the panel can’t answer. ' + (s.flags.ownedSta ? 'And thanks for telling me about the review yourself.' : '') },
            { sys: 'At the next outage the valve is found with debris on its seat, holding it slightly open after a lift. The water stayed in the drain tank. The light gets a new label, **“DEMAND”**, and a position switch is ordered for the valve. The tailpipe alarm goes back on the trend.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endLate: {
        label: 'Caught at the alarm',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'late'; a.trust('marek', -3); },
        msgs: function (s) {
          return [
            { from: 'nkechi', text: s.flags.lateCatch ? 'If the trends say that, close the block valve. Now, Marek.' : 'I’m coming in. Don’t trust that light until I get there.' },
            { sys: (s.flags.lateCatch ? 'The block valve closes at 4:22. ' : 'Nkechi arrives at 4:50 and has the block valve closed. ') + 'By then the drain tank has filled to its relief point and spilled to the containment sump. No one is hurt, and nothing leaves the building, but it’s a reportable event, and two days of clean-up.' },
            { from: 'jo', text: s.flags.joDismissed ? 'I did say it was hissing.' : 'Wish we’d known an hour ago.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endBlind: {
        label: 'The screen believed',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'blind'; a.trust('jo', -8); a.trust('marek', -6); },
        msgs: function (s) {
          return [
            { sys: 'Nobody touches the valve. At 4:45 system pressure falls far enough for the automatic protection to shut the reactor down, as designed. ' + (s.flags.hidTrend ? 'The two readings that showed the cause are no longer on the overview screen, and it' : 'It') + ' takes the morning shift three hours to find a stuck valve behind a green light.' },
            { sys: 'No one is hurt. The unit is offline for eleven days.' },
            { from: 'marek', text: 'Your review said that sensor was junk. I believed it. I believed the light. Next time, tell me what you actually know.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A week later · The alarm review',
        final: true,
        msgs: [
          { sys: '**A week later.** The station is redoing its alarm review.' },
          { from: 'marek', text: 'They’ve asked me what changes. **What would you put in?**' }
        ],
        ask: 'Marek is writing it down.',
        choices: [
          { say: 'Lights that show a command, not a position, are labelled that way. No alarm is called nuisance until checked in the field. And a second person signs every review, mine included.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('marek', 4); a.trust('jo', 4); }, next: 'END' },
          { say: 'Put back every alarm we removed, and add more on the relief valves. Too many alarms is annoying; too few nearly cost us tonight.', effect: function (s) { s.flags.moreAlarms = true; }, next: 'END' },
          { say: 'Fit position switches on every relief valve. Then the panel always shows where the valve really is, not what we told it.', effect: function (s) { s.flags.switchRule = true; }, next: 'END' },
          { say: 'Keep cutting nuisance alarms. Operators drowning in alarms is the bigger risk overall, and tonight was a one-off.', effect: function (s, a) { s.flags.cutRule = true; a.trust('jo', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        caught: { color: '#1f7a4d', title: f.froze ? 'Caught from the plant, quietly' : 'Caught from the plant', text: 'You believed the plant over the screen: the trends and a person in the field said “open”, and the drawing explained why the light said “closed”. The water stayed in the drain tank.' },
        late:   { color: '#a86a00', title: 'Caught at the alarm', text: 'The valve was found, but only when the alarm forced the question. An hour of flow went to the drain tank and beyond, while a green light said everything was fine.' },
        blind:  { color: '#b3362f', title: 'The screen believed', text: 'Everyone trusted a light that showed what the valve was told, not what it did. The plant protected itself in the end; the people watching it didn’t.' }
      };
      var o = outcomes[f.outcome] || outcomes.blind;

      var ev = (f.sawTrend ? 1 : 0) + (f.sawDrawing ? 1 : 0) + (f.joFound ? 1 : 0);
      if (!ev && f.sawPanel) ev = 1;
      var evNote = [
        'You went into the alarm without looking at anything.',
        f.sawPanel && !f.sawTrend && !f.sawDrawing && !f.joFound ? 'You read the light. It said closed, because that’s what the valve was told.' : 'You found one piece, not the whole picture.',
        'You found two of the three: ' + [f.sawTrend ? 'the trends' : '', f.sawDrawing ? 'what the light is wired to' : '', f.joFound ? 'a check in the field' : ''].filter(Boolean).join(' and ') + '.',
        'Trends, the drawing behind the light, and an independent check in the field: three ways of asking the plant, not the screen.'][ev];

      var told = f.marekEvidence || f.staEvidence, owned = f.ownedEarly || f.owned || f.ownedSta;
      var su = told && owned ? 3 : told ? 2 : (owned || f.marekPartial || f.lateCatch) ? 1 : 0;
      if (f.froze && su === 3 && !f.marekEvidence) su = 2;
      var suNote = [
        f.marekAllGood || f.promised ? 'You told Marek it was nearly done.' : 'Nobody heard your concern before the alarm.',
        f.ownedEarly && !told ? 'You owned the review at 3:40, but never brought back what you found.' : 'You raised a doubt, without the evidence to act on.',
        'You gave the evidence, but never said that the “nuisance” call in the review was yours.',
        'You gave the evidence plainly, and owned the review note that had everyone trusting the light.'][su];

      var dp = f.outcome === 'caught' ? (f.froze ? 2 : 3) : f.outcome === 'late' ? (f.lateCatch ? 2 : 1) : 0;
      if (f.hidTrend) dp = Math.min(dp, 1);
      var dpNote = [
        f.agreedInstr ? 'You told the advisor it was the instruments, because the light said so.' : 'Nobody acted on the valve.',
        f.hidTrend ? 'You took the evidence off the screen before you understood it.' : 'You asked someone else to check, at the alarm, without the evidence.',
        f.froze ? 'The valve was isolated, but at 4:20 you hesitated and let Marek speak for you.' : 'You called it right at the alarm, an hour after the evidence was there.',
        'Got the block valve closed from evidence, long before the alarm forced it, and told the advisor exactly what happened.'][dp];

      var co = f.joFound ? 3 : f.joLogged ? 1 : 0;
      var coNote = [
        f.joDismissed ? 'Jo told you the line was hissing. You told them the panel said closed.' : 'You never asked the one person who could see the valve.',
        'You asked Jo to write it in the log, instead of asking what they could find.',
        '',
        'You asked Jo for an independent check, and told them not to operate anything. Their ears beat the light.'][co];

      var pl = f.rules ? 3 : f.switchRule ? 2 : f.moreAlarms ? 1 : 0;
      if (f.hidTrend || f.agreedInstr) pl = Math.min(pl, 1);
      var plNote = [
        'Cutting alarms without checking them is how a leaking valve became a “drifting sensor”.',
        f.hidTrend || f.agreedInstr ? 'Tonight you trusted the screen over the plant. Whatever the rules say next week, that happened.' : 'More alarms without checking them just buries the next real one.',
        'Position switches help this valve. The habit of asking what an indication really measures helps every valve.',
        'Label commands as commands, check alarms in the field before calling them nuisance, and have a second person sign the review.'][pl];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: trends, wiring and the field', score: ev, note: evNote },
          { name: 'Speaking up, and owning the review', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Jo', score: co, note: coNote },
          { name: 'Trusting the plant over the screen', score: pl, note: plNote }
        ],
        experts: [
          { moment: '3:40 · “Take them off the trend”', you: first, match: !!f.acked,
            expert: '“Before we take anything off, I’ll check what that light is showing. And I called that sensor drift in the review without checking it. I may have been wrong.”',
            why: 'Evidence about the plant shouldn’t leave the screen until someone understands it. Owning your earlier call stops it being used as proof.' },
          { moment: 'Light or trends?', you: f.sawTrend ? 'You pulled the trends.' : f.sawPanel ? 'You read the light.' : 'Neither.', match: !!f.sawTrend,
            expert: 'Pulled the trends: tailpipe hot since 3:02, drain tank filling, pressure drifting down.',
            why: 'One indication against three readings that agree with each other: the odd one out is usually the one to doubt.' },
          { moment: 'What does “closed” mean?', you: f.sawDrawing ? 'You looked up what the light is wired to.' : 'You didn’t check.', match: !!f.sawDrawing,
            expert: 'Read the logic drawing: the light shows the demand to the valve, not its position.',
            why: 'Before you trust an indication, know what it measures. A command and a result look identical on a panel.' },
          { moment: 'Jo, on the radio', you: f.joFound ? 'You asked for a field check, hands off.' : f.joLogged ? 'You asked them to log it.' : f.joDismissed ? 'You told them the panel said closed.' : 'You didn’t ask.', match: !!f.joFound,
            expert: 'Asked Jo to read the local gauge and listen at the relief line, without operating anything.',
            why: 'A person in the field is an independent channel. It doesn’t share the control system’s assumptions, or its wiring.' },
          { moment: 'Telling Marek', you: f.marekEvidence ? 'Evidence, the review owned, close the block valve.' : f.marekPartial ? 'A doubt, with the trends.' : f.marekAllGood ? '“Nearly done.”' : 'You didn’t talk to him.', match: !!f.marekEvidence,
            expert: 'Showed the drawing, the trends and Jo’s report, owned the review note, and asked for the leaking-valve procedure.',
            why: 'A supervisor who’s been quoting your review needs to hear from you that it was wrong, with the evidence that shows why.' },
          { moment: '4:20 · “What do you think is happening?”', you: f.staEvidence ? (f.ownedSta ? 'What happened, and your part in it.' : 'What happened.') : f.lateCatch ? 'Stuck open; close it now.' : f.froze ? 'You hesitated.' : f.agreedInstr ? '“It’s the instruments.”' : 'Ask someone to check.', match: !!(f.staEvidence && f.ownedSta),
            expert: 'Told Nkechi what the plant did, what was done, and that the review note was yours, and that the alarm should go back on the trend.',
            why: 'The advisor’s job is to see past the panel. Give her everything, including the part that’s awkward for you.' }
        ]
      };
    },

    reflect: [
      'Think of an indicator you trust at work. Do you know what it actually measures?',
      'Have you ever called something a false alarm without checking it? What would checking have taken?',
      'Who is your “Jo”: the person who can see the real thing while you’re looking at a screen?'
    ]
  };
})();
