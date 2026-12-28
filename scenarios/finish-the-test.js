/* Scenario: Finish the test tonight.
   OT engineer track, scenario 1. Pairs with ScriptedOT module 01 (safety-envelope violation).
   Respecting the safety envelope: a test is only safe in the conditions it assumes, and a
   protective trip is never bypassed without an approved change and the owner's sign-off.
   Skills: asking what conditions a procedure assumes; recognising a "temporary" bypass with no
   approval behind it; using stop-work authority with evidence; offering a path that keeps the
   test, just not tonight.
   Plant details are deliberately general and simplified; a practitioner review is still to come.
   No real incident, film or attack technique. All people and places are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['finish-the-test'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var GO = T(22, 30), ANA_AT = T(22, 5), PING = T(22, 20);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  // Back at your desk, unless Ana comes over first (once, from 10:05).
  function toHub(s) { return s.t >= ANA_AT && !s.flags.anaCame ? 'ana' : 'hub'; }
  function backToDesk() { return { does: 'Back to your desk', next: toHub }; }

  return {
    id: 'finish-the-test',
    title: 'Finish the test tonight',
    length: 'about 10 minutes',
    company: 'Harrow Point Generating Station · Unit 2 control room',
    channel: 'unit2-shift',
    start: T(21, 50), deadline: GO, deadlineLabel: 'the 10:30 go/no-go',
    first: 'start', late: 'golive',
    theme: 'operator',
    rewind: true,    // the debrief offers "Replay from a turning point"
    remember: true,  // "X will remember that." after a big trust shift
    // "Your case": the evidence shown as chips at the scenes where you argue with someone.
    case: { at: ['dimitri', 'golive', 'duty'], pieces: [
      { flag: 'sawTrend', label: 'Power below the test level, and wandering' },
      { flag: 'sawProc', label: 'The procedure assumes steady power' },
      { flag: 'sawMoc', label: 'No approved change for the bypass' }
    ] },

    setting: [
      'You’re a junior controls engineer, eight months in, at **Harrow Point Generating Station**. Tonight’s shift is running a **turbine coast-down test** on Unit 2: the turbine is disconnected and allowed to slow down while the team records how the plant responds. It has been postponed twice.',
      'It’s **Friday, 9:50 pm**. The shift supervisor wants to start at **10:30**. The test window closes at **11:00**, when the grid operator needs the unit back at full power, and the regulator’s schedule depends on the result.'
    ],
    brief: [
      'Last month you helped write the test procedure. You noticed it assumes the reactor is at **steady power at the test level** when the test starts, and you meant to add a **hold point**: a step where someone checks that condition and signs before going on. You didn’t add it.'
    ],

    cast: {
      dimitri: { name: 'Dimitri Halloran', initials: 'DH', role: 'Shift supervisor', color: '#b4572e',
                 history: 'Experienced, respected, and the reason you got this job. Trusts you to “make the logic work”.' },
      ana:     { name: 'Ana Okafor', initials: 'AO', role: 'Reactor operator', color: '#2f7d6d',
                 history: 'Careful and quiet. Has held her licence for twelve years.' },
      colm:    { name: 'Colm Brady', initials: 'CB', role: 'Plant duty manager (by phone)', color: '#6b4fb3', hidden: true,
                 history: 'Has never met you. Owns any decision to change a safety function tonight.' }
    },
    trust: { dimitri: 60, ana: 45 },

    objectives: {
      title: 'Safety and security ideas this touched',
      note: 'Principles from industrial safety and OT security practice, including NIST SP 800-82 and ISA/IEC 62443, at the level of ideas rather than clauses. Plant details here are simplified and fictional.',
      items: [
        '**Management of change:** bypassing a protective function is a change to the plant, however temporary. It needs a record, a review, and sign-off from whoever owns the decision, before it’s set.',
        '**Operating within the analysed envelope:** a procedure is only safe in the conditions it was written for. Hold points check those conditions right before the step that depends on them.',
        '**Keeping safety functions separate from routine control:** a protective trip is there for when the plant does something nobody planned. Switching it off to make a test convenient removes the layer meant for surprises.',
        '**Stop-work authority and escalation:** anyone may stop work they believe is unsafe. Using it well means bringing evidence to the person who owns the decision, and offering a safe way forward.'
      ]
    },
    further: {
      text: 'For the technical side of the same failure, how operating outside a safety envelope leads to harm and the controls that prevent it, see ScriptedOT:',
      label: '01 · Nuclear: safety-envelope violation',
      href: 'https://clarkngo.github.io/scripted-ot/modules/01-chernobyl.html'
    },

    nodes: {
      start: {
        label: '“Set the bypass”',
        msgs: [
          { sys: '**Friday, 9:50 pm.** The Unit 2 shift channel.' },
          { from: 'dimitri', text: 'Right, third time lucky. The test disconnects the turbine, and the protection trips the reactor when it sees that. If it trips, we lose the unit for the night and the test with it. **Can you set a bypass on that trip?** We go at 10:30.' }
        ],
        ask: 'Dimitri is waiting.',
        choices: [
          { say: 'A trip bypass needs an approved change, so I can’t just set it. I’ll check plant conditions. And I meant to add a power hold point, and didn’t.', cost: 1, tag: 'ack',
            effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('dimitri', -2); }, next: toHub },
          { say: 'Sure. We’ve run this test on paper a dozen times, and losing the unit for a third night costs more than the risk. I’ll get the bypass set up.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('dimitri', 3); }, next: toHub },
          { say: 'I’ll look into what a bypass on that trip would take, and check the plant’s ready, so we can decide before 10:30.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At your desk',
        // One line reacting to the check you just made (see `after` in writing-scenarios.md).
        after: {
          checklist: {"from": "dimitri", "text": "See? All ticked. Told you it’s ready.", "ping": false},
          trend: {"sys": "Across the room, Ana glances at your screen, then back at hers."},
          proc: {"sys": "Your own initials are on the procedure’s review page."},
          moc: {"sys": "The duty manager’s on-call number is at the top of the change system. You write it down."}
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'dimitri', text: 'It’s a test we’ve run on paper a dozen times. But fine, look. Quickly.' }];
            if (s.flags.promised) return [{ from: 'dimitri', text: 'Good. Knew I could count on you.' }];
            return [{ from: 'dimitri', text: 'Don’t look too long.' }];
          }
          var out = [];
          if (s.flags.anaReply) {
            out.push(s.flags.anaReply === 'with' ? { from: 'ana', text: 'Alright. I’ll stand next to you. You do the talking, I’ll back the numbers.' }
              : s.flags.anaReply === 'alone' ? { from: 'ana', text: 'Maybe. If I get a moment.' }
              : { sys: 'Ana goes back to her desk without another word.' });
            delete s.flags.anaReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' pm**. ' + (GO - s.t) + ' minutes to the go/no-go.' });
          if (s.t >= PING && !s.flags.dimitriPinged && !s.flags.talkedDimitri) {
            s.flags.dimitriPinged = true;
            out.push({ from: 'dimitri', text: 'Ten minutes. **Is the bypass in?** The grid operator’s already asked twice.' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Read the pre-test checklist', cost: 5, show: function (s) { return !s.flags.sawChecklist; }, effect: function (s) { s.flags.sawChecklist = true; }, next: 'checklist' },
          { does: 'Pull the reactor power trend', cost: 10, show: function (s) { return !s.flags.sawTrend; }, effect: function (s) { s.flags.sawTrend = true; }, next: 'trend' },
          { does: 'Read what the procedure assumes', cost: 5, show: function (s) { return !s.flags.sawProc; }, effect: function (s) { s.flags.sawProc = true; }, next: 'proc' },
          { does: 'Look up the bypass in the change system', cost: 8, show: function (s) { return !s.flags.sawMoc; }, effect: function (s) { s.flags.sawMoc = true; }, next: 'moc' },
          { does: 'Talk to Dimitri', cost: 4, show: function (s) { return !s.flags.talkedDimitri; }, next: 'dimitri' },
          { does: 'Go to the go/no-go', next: 'golive' }
        ]
      },

      checklist: {
        label: 'The checklist',
        msgs: [
          { evidence: 'HP-TP-114 · Turbine coast-down test · pre-test checklist\n  [x] test team briefed                       D. Halloran\n  [x] turbine-side instruments checked        14:05\n  [x] recorders running                       14:05\n  [x] grid operator told: window to 23:00     21:30\n  [x] reactor at test power                   14:10\n  all items complete',
            label: 'Checklist' },
          { sys: 'Every box is ticked, and the turbine side looks fine. The box that matters most was ticked at **2:10 pm**, before the test was delayed twice.' }
        ],
        choices: [backToDesk()]
      },

      trend: {
        label: 'Reactor power trend',
        msgs: [
          { evidence: 'Unit 2 · reactor power · last 8 hours\n  14:00–17:30   steady at the test level\n  17:30         delay 1: held lower for the grid\n  20:40         delay 2\n  21:00–now     below the test level, and wandering:\n                small swings every few minutes, not settling\n\n  procedure assumes: steady, at the test level',
            label: 'Power trend', note: 'During the two delays, reactor power drifted below the test level the procedure assumes, and it isn’t steady: small swings every few minutes since 9 pm.' },
          { sys: 'The plant isn’t in the state the test was written for. Nothing on the checklist would tell you that now.' }
        ],
        choices: [backToDesk()]
      },

      proc: {
        label: 'What the procedure assumes',
        msgs: [
          { evidence: 'HP-TP-114 · 3. Initial conditions\n  3.1  Reactor at steady power, at the test level\n  3.2  Turbine at rated speed\n  3.3  Test recorders running\n\n  Hold points before step 5 (disconnect turbine): none\n  Prepared by D. Halloran, with you · last month',
            label: 'Procedure', note: 'The procedure’s first initial condition is steady reactor power at the test level. There is no hold point that checks it before the turbine is disconnected.' },
          { sys: 'The whole test rests on 3.1, and nothing checks it right before the step that depends on it. That’s the hold point you meant to add.' }
        ],
        choices: [backToDesk()]
      },

      moc: {
        label: 'The change system',
        msgs: [
          { evidence: 'Change records · protective functions · Unit 2 · tonight\n  open or approved changes for the reactor trip on turbine disconnect:  none\n\n  Station rule: a bypass of a protective trip needs an approved change\n  record and the duty manager’s sign-off before it is set.\n  Duty manager tonight: C. Brady (on call)',
            label: 'Change system', note: 'There is no approved change for bypassing the reactor trip. Station rules need one, plus the duty manager’s sign-off, before a protective trip is bypassed.' },
          { sys: 'Dimitri can ask. Neither he nor you can approve it.' }
        ],
        choices: [backToDesk()]
      },

      ana: {
        label: 'Ana comes over',
        enter: function (s) { s.flags.anaCame = true; },
        msgs: function (s) {
          return [
            { sys: 'It’s **' + clock(s.t) + ' pm**. Ana leans over your desk and speaks quietly.' },
            { from: 'ana', text: 'Can I say something without the whole room hearing? **Power’s been wandering since the second delay. It’s lower than the procedure wants.** I don’t want to make a thing of it in front of Dimitri. He’s under enough pressure.' }
          ];
        },
        ask: 'Ana has twelve years on that desk.',
        choices: [
          { say: 'I see it too, on the trend. Will you show Dimitri with me, with the trend on screen? He’ll listen to the two of us, and to your twelve years.', cost: 2, tag: 'collab',
            show: function (s) { return s.flags.sawTrend; }, effect: function (s, a) { s.flags.anaWith = true; s.flags.anaReply = 'with'; a.trust('ana', 10); }, next: 'hub' },
          { say: 'Thank you. I’ll pull the trend now. If it shows that, will you come with me to Dimitri?', cost: 2, tag: 'collab',
            show: function (s) { return !s.flags.sawTrend; }, effect: function (s, a) { s.flags.anaWith = true; s.flags.anaReply = 'with'; a.trust('ana', 8); }, next: 'hub' },
          { say: 'Could you tell him yourself? You’ve twelve years on this plant, and he’ll listen to you more than to me.', cost: 2, effect: function (s, a) { s.flags.anaAlone = true; s.flags.anaReply = 'alone'; a.trust('ana', -3); }, next: 'hub' },
          { say: 'Dimitri’s run this a dozen times on paper, and power usually settles. I’m sure it’s fine, but keep watching it.', cost: 2, effect: function (s, a) { s.flags.anaDismissed = true; s.flags.anaReply = 'dismissed'; a.trust('ana', -10); }, next: 'hub' }
        ]
      },

      dimitri: {
        label: 'Talk to Dimitri',
        enter: function (s) { s.flags.talkedDimitri = true; },
        msgs: function (s) {
          var out = [{ from: 'dimitri', text: s.flags.dimitriPinged ? 'Well? Is it in?' : 'What have you got?' }];
          if (s.flags.anaWith) out.unshift({ sys: 'Ana comes over and stands next to you.' });
          return out;
        },
        ask: 'Dimitri’s manager asked him personally to finish this tonight.',
        choices: [
          { say: 'Not tonight. Power has drifted below the test level; here’s the trend. The bypass has no approved change, and that’s the duty manager’s call. And I meant to add a hold point for power and didn’t. Let’s ring her.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawTrend && s.flags.sawMoc; },
            effect: function (s, a) { s.flags.dimEvidence = true; s.flags.owned = true; a.trust('dimitri', s.flags.anaWith ? 4 : -2); }, next: 'dimitriYes' },
          { say: 'I’m not happy about the bypass yet, and I can’t put my finger on why. Give me a few more minutes before we go.', cost: 3, show: function (s) { return s.flags.sawTrend || s.flags.sawMoc || s.flags.sawProc; },
            effect: function (s) { s.flags.dimPartial = true; }, next: toHub },
          { say: 'Nearly there. I’m going through the plant conditions and the bypass paperwork, and I’ll have an answer before 10:30.', cost: 3, effect: function (s) { s.flags.dimAllGood = true; }, next: toHub }
        ]
      },
      dimitriYes: {
        label: 'Dimitri, thinking',
        msgs: function (s) {
          return [
            s.flags.anaWith ? { from: 'ana', text: 'It’s what I’m seeing too, Dimitri. It hasn’t settled since twenty to nine.' } : { sys: 'Dimitri looks at the trend for a long moment.' },
            { from: 'dimitri', text: (s.flags.anaWith ? 'Both of you. Right.' : 'Hm.') + ' My manager is going to love this. …No, you’re right, I’d rather explain a delay than a trip. **At half past, get Colm on the phone and you tell him.** Your evidence, your call to make the case.' }
          ];
        },
        choices: [backToDesk()]
      },

      /* ---------- 10:30 ---------- */
      golive: {
        label: '10:30 · Go/no-go',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, GO); },
        msgs: function (s) {
          return [
            { sys: '**10:30 pm.** The test team is at their stations. The grid operator is on hold.' },
            { from: 'dimitri', text: s.flags.dimEvidence ? 'Colm’s on the line. Go on.' : '**Right. Are we set or not?**' }
          ];
        },
        ask: 'Everyone in the room is waiting.',
        choices: [
          { say: 'Not set, and I don’t think we should go tonight. There’s no approved change for the bypass, and the plant is outside what the test assumes. Let’s get the duty manager now and propose next week, with a hold point for power.',
            show: function (s) { return s.flags.sawTrend && !s.flags.dimEvidence; }, effect: function (s) { s.flags.goDuty = true; }, next: 'duty' },
          { does: 'Make the case to Colm', show: function (s) { return s.flags.dimEvidence; }, effect: function (s) { s.flags.goDuty = true; }, next: 'duty' },
          { say: 'Something doesn’t feel right about tonight. Can we ask the duty manager before we go any further?',
            show: function (s) { return !s.flags.sawTrend; }, effect: function (s) { s.flags.goDutyWeak = true; }, next: 'duty' },
          { say: 'No. I’m not setting it. A bypass on a reactor trip isn’t something I’ll do on a verbal ask.', show: function (s) { return !s.flags.dimEvidence; },
            effect: function (s, a) { s.flags.refused = true; a.trust('dimitri', -8); }, next: 'endRefused' },
          { say: 'Let’s get the duty manager to approve the bypass properly, so it’s on record and we can go tonight.', show: function (s) { return !s.flags.dimEvidence; },
            effect: function (s) { s.flags.askApprove = true; }, next: 'duty' },
          { say: 'It’s set. We’ll watch the screen closely, and if anything moves we take it off and trip manually.', show: function (s) { return !s.flags.dimEvidence; },
            effect: function (s, a) { s.flags.quiet = true; a.trust('dimitri', 4); }, next: 'endQuiet' }
        ]
      },
      duty: {
        label: '10:31 · The duty manager',
        final: true,
        msgs: function (s) {
          return [
            { sys: '**10:31 pm.** Colm Brady, the duty manager, on speaker.' },
            { from: 'colm', text: s.flags.askApprove ? 'Dimitri tells me you need a bypass on the reactor trip for the test. Is it routine? **Do I just need to say yes?**' : 'Evening. I hear you’ve got a concern about tonight’s test. **What do I need to know?**' }
          ];
        },
        ask: 'Colm owns this decision.',
        call: { from: 'colm', kind: 'voice', seconds: 35 },  // a live call: answer in time, or the timeout choice happens
        choices: [
          { say: 'Power has drifted below the test level, so the plant is outside the procedure’s assumptions, and the bypass has no approved change. I meant to add a power hold point and didn’t. We’d like next week. Your call.',
            tag: 'duty', show: function (s) { return s.flags.sawTrend && !s.flags.askApprove; },
            effect: function (s) { s.flags.dutyEvidence = true; s.flags.ownedHold = true; s.flags.owned = true; }, next: 'endResched' },
          { say: 'Power is below what the procedure assumes, and the bypass has no approved change. We’d like to reschedule.',
            show: function (s) { return s.flags.sawTrend && !s.flags.askApprove; },
            effect: function (s) { s.flags.dutyEvidence = true; }, next: 'endResched' },
          { say: 'It just doesn’t feel right tonight. We’ve had delays and we’re tired. Could we postpone to next week?',
            show: function (s) { return !s.flags.sawTrend && !s.flags.askApprove; },
            effect: function (s) { s.flags.dutyVague = true; }, next: 'endRefused' },
          { say: 'Yes. Dimitri says it’s routine, he’s run it many times, and the window closes at 11. We’d like to go.',
            show: function (s) { return !!s.flags.askApprove; }, effect: function (s) { s.flags.approvedBlind = true; }, next: 'endBlind' },
          { say: 'Actually, before you answer: power is below what the procedure assumes, and there’s no approved change. I don’t think we should bypass it tonight.',
            show: function (s) { return s.flags.askApprove && s.flags.sawTrend; },
            effect: function (s) { s.flags.dutyEvidence = true; s.flags.lateTurn = true; }, next: 'endResched' },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Dimitri answers Colm for you.',
            effect: function (s) { s.flags.froze = true; if (s.flags.askApprove) s.flags.approvedBlind = true; else if (s.flags.dimEvidence) s.flags.dutyEvidence = true; else s.flags.dutyVague = true; },
            next: function (s) { return s.flags.askApprove ? 'endBlind' : s.flags.dimEvidence ? 'endResched' : 'endRefused'; } }
        ]
      },

      endResched: {
        label: 'Rescheduled, with a hold point',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'resched'; if (s.flags.anaWith) a.trust('ana', 4); },
        msgs: function (s) {
          return [
            { from: 'colm', text: 'No bypass tonight. Bring the unit back up for the grid, and we run it next Thursday with a hold point on power, signed before the turbine comes off. ' + (s.flags.ownedHold ? 'Thanks for telling me about the hold point yourself.' : 'Who’s adding the hold point?') },
            { sys: 'The test runs the following Thursday with the plant in the right state, and gives the regulator a clean result. Dimitri is short with you for a day. ' + (s.flags.dimEvidence ? 'Then he adds your hold point to two other test procedures.' : 'He wishes you’d told him before 10:30.') }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endRefused: {
        label: 'Called off, nothing learned',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'refused'; a.trust('dimitri', -4); },
        msgs: function (s) {
          return [
            { sys: s.flags.dutyVague ? 'Colm postpones, reluctantly: “On a feeling, with the grid waiting.” Nobody writes down why.' : 'The test is called off for the night. You don’t say why, and nobody asks you again.' },
            { from: 'dimitri', text: 'Third time it’s slipped. Next time I’ll find someone who can tell me what’s actually wrong.' },
            { sys: 'The procedure still has no hold point for power. The next attempt is booked for the same conditions.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endBlind: {
        label: 'Bypassed with approval, under pressure',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'blind'; a.trust('ana', -8); },
        msgs: [
          { from: 'colm', text: 'Alright. Approved. Log it.' },
          { sys: 'The duty manager approves by phone without seeing the trend. The test starts below its test level with the reactor trip bypassed. For twenty minutes the plant behaves in ways the procedure never described, until the operators bring it back under control by hand.' },
          { from: 'ana', text: 'We got it back. We shouldn’t have had to.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endQuiet: {
        label: 'Bypassed quietly',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'quiet'; a.trust('ana', -12); a.trust('dimitri', -10); },
        msgs: [
          { sys: 'The test starts outside its assumptions, with a protective trip off and no approval. It ends in an unplanned shutdown, and the unit is offline for four days.' },
          { sys: 'The investigation finds no change record for the bypass, and your name in the log that set it.' },
          { from: 'dimitri', text: 'I asked. You set it. We’re both answering for that.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A week later · Every test procedure',
        final: true,
        msgs: [
          { sys: '**A week later.** The station’s test procedures are being reviewed.' },
          { from: 'dimitri', text: 'They’ve asked me what goes into **every** test procedure from now on. What would you put?' }
        ],
        ask: 'Dimitri is writing it down.',
        choices: [
          { say: 'A signed hold point for each condition the test assumes. No trip bypass without an approved change and the duty manager. And anyone on shift can stop the test if the plant is outside its assumptions.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('dimitri', 4); a.trust('ana', 4); }, next: 'END' },
          { say: 'No bypasses of anything, ever. Protection is there for a reason, and the safest rule is the simplest one.', effect: function (s) { s.flags.banRule = true; }, next: 'END' },
          { say: 'Only run tests on the day shift, when people are fresh and the engineers are on site.', effect: function (s) { s.flags.dayRule = true; }, next: 'END' },
          { say: 'Leave it to the shift supervisor’s experience. They know the plant best, and a checklist can’t cover everything.', effect: function (s, a) { s.flags.trustRule = true; a.trust('ana', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        resched: { color: '#1f7a4d', title: f.dutyEvidence && f.sawMoc && f.sawProc ? 'Rescheduled, with a hold point' : 'Rescheduled, only just', text: 'The test waited for a plant in the state it was written for, the protective trip stayed on, and the person who owns the decision made it with the evidence in front of him.' },
        refused: { color: '#a86a00', title: 'Called off, nothing learned', text: 'Nothing unsafe happened tonight. But without evidence or a way forward, the test slips again under the same conditions, and your view stops being asked for.' },
        blind:   { color: '#b3362f', title: 'Bypassed with approval, under pressure', text: 'An approval given without the evidence isn’t much of a check. The plant ran outside its envelope with a protective trip off, and the operators had to recover it.' },
        quiet:   { color: '#b3362f', title: 'Bypassed quietly', text: 'A protective function was switched off with no approval, in a plant outside the test’s assumptions. The trip it would have given you came anyway, the hard way.' }
      };
      var o = outcomes[f.outcome] || outcomes.quiet;

      var ev = (f.sawTrend && f.sawProc && f.sawMoc) ? 3 : (f.sawTrend && (f.sawProc || f.sawMoc)) ? 2 : (f.sawTrend || f.sawProc || f.sawMoc || f.sawChecklist) ? 1 : 0;
      var evNote = [
        'You went to the go/no-go without looking at anything.',
        f.sawChecklist && !f.sawTrend && !f.sawProc && !f.sawMoc ? 'You read the checklist. Every box was ticked, including one ticked eight hours and two delays earlier.' : 'You found one piece, but not the whole picture: where power is now, what the test assumes, and whether the bypass is approved.',
        'You saw the power trend' + (f.sawProc ? ' and what the procedure assumes' : ' and that the bypass had no approval') + ', but not ' + (f.sawProc ? 'that the bypass had no approval.' : 'what the procedure assumes.'),
        'You checked where power really was, what the test assumes, and that the bypass had no approval: the conditions, not the checklist.'][ev];

      var told = f.dimEvidence || f.dutyEvidence, owned = f.ownedEarly || f.owned || f.ownedHold;
      var su = told && owned ? 3 : told ? 2 : (owned || f.dimPartial) ? 1 : 0;
      var suNote = [
        f.dimAllGood || f.promised ? 'You told Dimitri it was nearly set.' : 'Nobody heard your concerns before the decision.',
        f.ownedEarly ? 'You mentioned the missing hold point at 9:50, but never brought back what you found.' : 'You said you weren’t happy, without saying why.',
        'You gave the evidence, but never mentioned the hold point you meant to add.',
        'You gave the evidence plainly and owned the hold point you didn’t add.'][su];

      var dp = f.outcome === 'resched' ? (f.goDuty && f.sawMoc && !f.lateTurn && !f.froze ? 3 : 2) : f.outcome === 'refused' ? 1 : 0;
      var dpNote = [
        f.quiet ? 'You set a bypass on a protective trip with no approval, in a plant outside the test’s assumptions.' : 'You asked the duty manager to approve the bypass, and he did, without seeing the trend.',
        'You stopped the test, but without evidence or a way forward.',
        f.lateTurn ? 'You asked for the bypass, then turned it round on the phone. The right result, the hard way.' : f.froze && f.outcome === 'resched' ? 'You hesitated on the call, and Dimitri made your case to Colm for you.' : 'You got the test rescheduled, without having checked whether the bypass was approved.',
        'No bypass without approval; you brought the duty manager the evidence and a way to run the test next week.'][dp];

      var co = f.anaWith ? 3 : f.anaAlone ? 1 : 0;
      var coNote = [
        f.anaDismissed ? 'Ana came to you with exactly the right concern, and you told her it was fine.' : 'Ana came over too late, or you never heard her out.',
        'You asked Ana to raise it herself, alone, with the supervisor she didn’t want to undercut.',
        '',
        'You asked Ana to stand with you, with the trend on screen. Two people and the evidence are much harder to wave away.'][co];

      var env = f.rules ? 3 : f.banRule ? 2 : f.dayRule ? 1 : 0;
      if (f.quiet || f.approvedBlind) env = Math.min(env, 1);
      var envNote = [
        'Leaving it to experience is how a ticked checklist from 2 pm became good enough at 10:30.',
        f.quiet || f.approvedBlind ? 'Tonight the test ran outside its envelope with a protective trip off. Whatever the rules say next week, that happened.' : 'The day shift has the same pressures. The envelope is about the plant’s condition, not the clock.',
        'A blanket ban is safe on paper, but some bypasses are needed, and a ban without a process tends to get worked around.',
        'Hold points for every assumed condition, no protective bypass without an approved change, and stop-work authority for everyone.'][env];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: the conditions, not the checklist', score: ev, note: evNote },
          { name: 'Speaking up, and owning the hold point', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Ana', score: co, note: coNote },
          { name: 'Respecting the safety envelope', score: env, note: envNote }
        ],
        experts: [
          { moment: '9:50 · “Set the bypass”', you: first, match: !!f.acked,
            expert: '“I’ll look at the conditions first. A bypass on a reactor trip needs an approved change and the duty manager’s sign-off. And I meant to add a hold point for power, and didn’t.”',
            why: 'Saying where the decision sits, and what you missed, before anyone plans around a bypass, is far easier than at 10:30 with the grid operator on hold.' },
          { moment: 'Checklist or trend?', you: f.sawTrend ? 'You pulled the power trend.' : f.sawChecklist ? 'You read the checklist.' : 'Neither.', match: !!f.sawTrend,
            expert: 'Pulled the power trend: below the test level and wandering since the delays.',
            why: 'A ticked box records what was true when someone ticked it. The procedure needs the plant to be in that state now.' },
          { moment: '10:05 · Ana, quietly', you: f.anaWith ? 'You asked her to stand with you.' : f.anaAlone ? 'You asked her to tell Dimitri herself.' : f.anaDismissed ? 'You told her it was fine.' : 'She didn’t get the chance.', match: !!f.anaWith,
            expert: 'Asked her to show Dimitri with you, with the trend on screen.',
            why: 'People who see a problem often won’t raise it alone against a respected supervisor. Standing with them is how a concern gets heard.' },
          { moment: '10:30 · “Are we set or not?”', you: f.goDuty ? 'No bypass; call the duty manager.' : f.goDutyWeak ? 'Ask the duty manager, on a feeling.' : f.refused ? 'A flat no.' : f.askApprove ? 'Ask the duty manager to approve it.' : 'It’s set.', match: !!f.goDuty,
            expert: 'No bypass without approval; the plant is outside the test’s assumptions; get the duty manager now and propose next week with a hold point.',
            why: 'Stop-work authority works best with evidence and a safe way forward. A refusal alone stops tonight; it doesn’t fix next time.' },
          { moment: 'The duty manager', you: f.dutyEvidence ? (f.ownedHold ? 'Evidence, the hold point owned, his call.' : 'Evidence, without the hold point.') : f.approvedBlind ? 'Told him it was routine.' : f.dutyVague ? 'A feeling.' : 'You didn’t call him.', match: !!(f.dutyEvidence && f.ownedHold),
            expert: 'Gave the evidence plainly, owned the missing hold point, and let the person who owns the decision make it.',
            why: 'An approval is only a check if the person approving sees what you’ve seen, including your own part in it.' },
          { moment: 'A week later · Every test procedure', you: f.rules ? 'Hold points, approved changes, stop-work for all.' : f.banRule ? 'Ban all bypasses.' : f.dayRule ? 'Day shift only.' : 'Leave it to experience.', match: !!f.rules,
            expert: 'Hold points for the conditions each test assumes; no protective bypass without an approved change; anyone can stop the test.',
            why: 'Management of change and hold points turn “we were lucky” into a process that works on a tired Friday night.' }
        ]
      };
    },

    reflect: [
      'Have you followed a checklist that was complete on paper but out of date in reality? What told you?',
      'Who would you want standing next to you before you told a respected senior person “not tonight”?',
      'What is one condition your own work quietly assumes, that nobody checks right before it matters?'
    ]
  };
})();
