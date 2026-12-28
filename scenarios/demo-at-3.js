/* Scenario: The demo is at 3 pm.
   Skills: evaluating AI output under time pressure, speaking up with evidence,
   working with a teammate, and being honest with a client.
   All people and companies are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['demo-at-3'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var PRESSURE = T(14, 30); // "ping me by 2:30"

  function backToDesk() { return { does: 'Go back to your desk', next: 'hub' }; }

  return {
    id: 'demo-at-3',
    title: 'The demo is at 3 pm',
    length: 'about 10 minutes',
    company: 'Harborline Logistics · AI team',
    channel: 'dispatch-assistant',
    start: T(14, 0), deadline: T(15, 0), deadlineLabel: 'the demo',
    first: 'start', late: 'late',
    rewind: true,  // the debrief offers "Replay from a turning point"
    remember: true,  // "X will remember that." after a big trust shift
    // "Your case": the evidence shown as chips at the scenes where you argue with someone.
    case: { at: ["found", "dana1", "postpone", "demo"], pieces: [
      { flag: 'ranTests', label: "The test set is all domestic" },
      { flag: 'manualIntl', label: "INT-4471: a confident wrong answer" },
      { flag: 'sawLog', label: "The backend log shows why" },
      { flag: 'raviKnows', label: "Ravi: international was never tested" }
    ] },

    setting: [
      'You’re a junior AI engineer at **Harborline Logistics**. Your team built **Dispatch Assistant**, an AI agent that answers customer-service reps’ questions about shipments. It calls a tool, `get_shipment_status`, to look each shipment up.',
      'At **3:00 pm** you demo it to **Priya Shah**, VP of Operations at Northwind Freight, a client your company badly wants to keep. Your manager has told Priya it “handles any shipment question.”'
    ],
    brief: [
      'This morning you spot-checked a few answers. One, about a delayed shipment, looked slightly off, but you were busy and didn’t dig in.',
      'Nobody else knows this.'
    ],

    cast: {
      dana:  { name: 'Dana Okafor', initials: 'DO', role: 'Your manager', color: '#b4572e',
               history: 'Hired you four months ago and backs you in meetings. The “handles any shipment question” promise was hers.' },
      ravi:  { name: 'Ravi Menon', initials: 'RM', role: 'Teammate, wrote the backend', color: '#2f7d6d',
               history: 'Helped you onboard. Still a little sore after a tough code review of his error handling last month.' },
      priya: { name: 'Priya Shah', initials: 'PS', role: 'Client · VP Operations, Northwind Freight', color: '#6b4fb3',
               history: 'You’ve never met. She’s heard Harborline oversold its last pilot, and is coming to see for herself.' },
      agent: { name: 'Dispatch Assistant', initials: 'AI', role: 'The agent you built', color: '#4b5563' }
    },
    trust: { dana: 60, ravi: 55, priya: 35 }, // history: Dana backs you, Ravi is friendly but touchy, Priya is sceptical

    nodes: {
      start: {
        label: '“We’re good, right?”',
        msgs: [
          { sys: '**2:00 pm.** Your team chat.' },
          { from: 'dana', text: 'Big one at 3. Priya is flying in for this. About **30% of Northwind’s freight is cross-border**, so expect questions there. I told her it handles anything. We’re good, right?' }
        ],
        ask: 'Dana is waiting for an answer.',
        choices: [
          { say: 'Yes, we’re good. It passed every test in the suite this morning and I spot-checked answers myself.', cost: 1, effect: function (s, a) { s.flags.claimedReady = true; a.trust('dana', 5); }, next: 'hub' },
          { say: 'Mostly. I want to check international shipments before I say yes.', cost: 1, tag: 'speakup', effect: function (s) { s.flags.earlyFlag = true; }, next: 'hub' },
          { say: 'Let me run the full test suite again and get back to you, so we go in with fresh numbers.', cost: 1, effect: function (s) { s.flags.deferred = true; }, next: 'hub' }
        ]
      },

      hub: {
        label: 'At your desk',
        // One line reacting to the check you just made (see `after` in writing-scenarios.md).
        after: {
          tests: {"from": "dana", "text": "All green? Perfect. Priya’s team is dialling in early.", "ping": false},
          manual: {"sys": "“On time, arriving Thursday.” You have no idea whether that’s true."}
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.claimedReady) return [{ from: 'dana', text: 'Knew it. See you at 3.' }];
            if (s.flags.earlyFlag) return [{ from: 'dana', text: 'Okay. No rabbit holes. **Ping me by 2:30.**' }];
            return [{ from: 'dana', text: 'Fine. **2:30 latest.** Yes or no.' }];
          }
          var out = [{ sys: 'It’s **' + (function (m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; })(s.t) + '**. ' + (900 - s.t) + ' minutes to the demo.' }];
          if (s.t >= PRESSURE && !s.flags.toldDana && !s.flags.claimedReady && !s.flags.danaPinged) {
            s.flags.danaPinged = true;
            out.push({ from: 'dana', text: 'It’s 2:30. Solid or not?' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Run the 10 standard test questions', cost: 15, show: function (s) { return !s.flags.ranTests; }, effect: function (s) { s.flags.ranTests = true; }, next: 'tests' },
          { does: 'Ask the agent about an international shipment yourself', cost: 5, show: function (s) { return !s.flags.manualIntl; }, effect: function (s) { s.flags.manualIntl = true; }, next: 'manual' },
          { does: 'Open the backend log for the INT-4471 question', cost: 10, show: function (s) { return s.flags.manualIntl && !s.flags.sawLog; }, next: 'log' },
          { does: 'Ask Ravi whether international shipments were tested', cost: 5, show: function (s) { return !s.flags.askedRavi; }, effect: function (s) { s.flags.askedRavi = true; }, next: 'ravi' },
          { say: 'All checked. We’re solid.', show: function (s) { return s.flags.danaPinged; }, effect: function (s, a) { s.flags.claimedReady = true; a.trust('dana', 3); }, next: 'prep' },
          { does: 'Stop checking and get ready for the demo', next: function (s) { return s.flags.manualIntl ? 'suspect' : 'prep'; } }
        ]
      },

      tests: {
        label: 'Run the standard tests',
        msgs: [
          { evidence: 'Test run · standard set (10 questions)\n  PASS  Q1  Where is DOM-1182?\n  PASS  Q2  When will DOM-2207 arrive?\n  ...\n  PASS  Q10 Has DOM-5530 been delivered?\n\n10 of 10 passed.', label: 'Test results' },
          { sys: 'All green. You notice every shipment ID starts with **DOM**: the set was written in October, before Northwind was a client.' }
        ],
        choices: [backToDesk()]
      },

      manual: {
        label: 'Try an international shipment',
        msgs: [
          { from: 'you', text: 'Where is shipment INT-4471?' },
          { from: 'agent', text: 'Shipment INT-4471 is on time and will arrive Thursday.' },
          { sys: 'Fast and confident. INT-4471 is one of Northwind’s cross-border shipments.' }
        ],
        choices: [
          { does: 'Open the backend log for that question', cost: 10, next: 'log' },
          backToDesk()
        ]
      },

      log: {
        label: 'Read the backend log',
        enter: function (s) { s.flags.sawLog = true; },
        msgs: [
          { evidence: 'POST /chat  "Where is shipment INT-4471?"\n  -> tool call   get_shipment_status(id="INT-4471")\n  <- tool result {"error": "CUSTOMS_HOLD: status unavailable from carrier"}\n  -> model reply "Shipment INT-4471 is on time and will arrive Thursday."',
            label: 'Backend log', note: 'INT-4471: the tool returned a CUSTOMS_HOLD error, and the agent still said “on time, arriving Thursday”.' },
          { sys: 'The tool failed. The model never got a real status, and answered anyway. For any shipment held at customs, the agent will tell reps it’s **on time**.' }
        ],
        choices: [{ does: 'Decide what to do about it', next: 'found' }]
      },

      ravi: {
        label: 'Ask Ravi about the tests',
        msgs: [{ from: 'ravi', text: 'I ran the full set yesterday. Ten for ten, chef’s kiss. Honestly, don’t spook Dana an hour before a demo.' }],
        choices: [
          { say: 'Fair. You know the test set better than I do. I’ll leave it.', effect: function (s, a) { a.trust('ravi', 5); }, next: 'hub' },
          { say: 'Did the set include any international shipments?', tag: 'evidence', effect: function (s) { s.flags.raviKnows = true; }, next: 'ravi2' }
        ]
      },
      ravi2: {
        label: '“They’re all from October”',
        msgs: [{ from: 'ravi', text: '…No. They’re all from the October set. Why, did you see something? Please say no.' }],
        choices: [backToDesk()]
      },

      found: {
        label: 'You found it',
        msgs: function (s) {
          return [
            { from: 'ravi', text: s.flags.askedRavi ? 'You’re staring at that log like it owes you money. What is it?' : 'You look like you found something. Please tell me it’s not mine.' }
          ];
        },
        ask: 'You have the log. Who do you go to, and with what?',
        choices: [
          { does: 'Show Ravi the log and ask what he thinks', cost: 3, tag: 'collab', effect: function (s, a) { s.flags.collab = true; a.trust('ravi', 8); }, next: 'ravifix' },
          { does: 'Message Dana now, with the log', cost: 2, tag: 'speakup', next: 'dana1' },
          { does: 'Keep it quiet and steer the demo away from international questions', effect: function (s) { s.flags.avoid = true; }, next: 'avoid' }
        ]
      },

      ravifix: {
        label: 'Ravi offers a hot-fix',
        msgs: [{ from: 'ravi', text: 'Ugh. My error handling. Again. The tool error never goes back to the model properly. I can **hot-fix it in 25 minutes**, so it says it can’t get the status. No time to rerun everything, though.' }],
        choices: [
          { say: 'Do it. If it’s a small change we’ll demo the fix, and Priya never sees the problem.', cost: 2, effect: function (s) { s.t += 23; s.flags.hotfix = true; }, next: 'hotfix' },
          { say: 'Let’s not touch the code an hour before. Let’s tell Dana together, with the log.', cost: 2, tag: 'speakup', effect: function (s, a) { s.flags.withRavi = true; a.trust('ravi', 5); }, next: 'dana1' },
          { say: 'Do it, but we tell Dana exactly what changed, so nobody is surprised if something else behaves differently.', cost: 2, effect: function (s) { s.t += 23; s.flags.hotfix = true; s.flags.hotfixTold = true; }, next: 'hotfix' }
        ]
      },

      hotfix: {
        label: 'The hot-fix goes in',
        msgs: function (s) {
          return [{ sys: 'Ravi pushes the fix at **' + (function (m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; })(s.t) + '**. Now the agent says it can’t get the status for INT-4471. Nobody has rerun the other tests.' }];
        },
        choices: [
          { does: 'Rerun the 10 standard tests', cost: 15, show: function (s) { return s.t + 15 < 900; }, effect: function (s) { s.flags.retested = true; }, next: 'retest' },
          { does: 'Tell Dana what changed', cost: 2, show: function (s) { return s.flags.hotfixTold; }, tag: 'speakup', next: 'dana1' },
          { does: 'No time. Go to the demo', next: 'prep' }
        ]
      },
      retest: {
        label: 'Retest after the fix',
        msgs: [
          { evidence: 'Test run · standard set (10 questions)\n  PASS  Q1–Q6\n  FAIL  Q7  Where is DOM-3391? (multi-stop)   timeout after 30 s\n  PASS  Q8–Q10\n\n9 of 10 passed.', label: 'Test results', note: 'After the hot-fix, Q7 (a multi-stop domestic shipment) times out.' },
          { from: 'ravi', text: 'Oh no. The fix broke multi-stop. I can roll it back in two minutes.' }
        ],
        choices: [
          { say: 'Roll it back. We tell Dana and disclose the customs issue instead.', cost: 4, tag: 'speakup', effect: function (s) { s.flags.hotfix = false; s.flags.rolledBack = true; s.flags.withRavi = true; }, next: 'dana1' },
          { say: 'Keep it. We’ll just avoid multi-stop shipments in the demo.', cost: 4, effect: function (s) { s.flags.avoidMulti = true; }, next: 'prep' }
        ]
      },

      dana1: {
        label: 'Tell Dana',
        enter: function (s, a) {
          s.flags.toldDana = true; s.flags.toldAt = s.t;
          if (s.flags.claimedReady) a.trust('dana', -5);
          // Going to the manager about Ravi's code without talking to him first.
          if (!s.flags.collab && !s.flags.withRavi && s.visits.dana1 === 1) { s.flags.bypassedRavi = true; a.trust('ravi', -6); }
        },
        msgs: function (s) {
          var out = [];
          if (s.flags.claimedReady) out.push({ from: 'dana', text: 'You told me we were good. I’ve been telling Priya the same thing all week.' });
          out.push({ from: 'dana', text: 'Okay. ' + (s.flags.withRavi ? 'If you both say so, I believe it. ' : '') + 'But Priya flew in for this. **Can’t we just not show international?**' });
          if (s.flags.bypassedRavi) out.push({ from: 'ravi', text: '(private message) Saw Dana’s thread. Would’ve been nice to hear it from you first.' });
          return out;
        },
        ask: 'Dana wants to avoid the problem rather than disclose it.',
        choices: [
          { say: 'We could, but she’ll ask: a third of her freight is cross-border. I’d rather we say it first, show her the log, and give her a fix date.', cost: 3, tag: 'speakup',
            effect: function (s, a) { s.flags.disclosePlan = true; a.trust('dana', s.flags.withRavi ? 12 : 8); }, next: 'danaYes' },
          { say: 'Okay. We’ll steer the demo to domestic shipments and avoid it, and fix it properly next week.', cost: 3, effect: function (s) { s.flags.avoid = true; }, next: 'avoid' },
          { say: 'Can we postpone the demo a week? I’d rather show her something that works than explain a bug.', cost: 3, show: function (s) { return !s.flags.askedPostpone; }, effect: function (s) { s.flags.askedPostpone = true; }, next: 'postpone' },
          { does: 'Message Dana’s director about it instead', cost: 5, effect: function (s, a) { s.flags.escalated = true; a.trust('dana', -25); }, next: 'escalate' }
        ]
      },
      postpone: {
        label: 'Ask to postpone',
        msgs: [{ from: 'dana', text: 'Postpone? She’s in the lobby at 2:50. No. So what do we do?' }],
        choices: [
          { say: 'Then we say it first: show her the log and a fix date.', cost: 3, tag: 'speakup', effect: function (s, a) { s.flags.disclosePlan = true; a.trust('dana', 5); }, next: 'danaYes' },
          { say: 'Then we avoid international questions.', cost: 3, effect: function (s) { s.flags.avoid = true; }, next: 'avoid' }
        ]
      },
      escalate: {
        label: 'Go over Dana’s head',
        msgs: [
          { sys: 'The director replies within a minute: “Have you talked to Dana?” Dana is copied on the reply.' },
          { from: 'dana', text: 'Next time, come to me first. Fine. We tell Priya.' }
        ],
        enter: function (s) { s.flags.disclosePlan = true; },
        choices: [{ does: 'Get ready for the demo', next: 'prep' }]
      },
      danaYes: {
        label: 'Dana agrees to disclose',
        msgs: [{ from: 'dana', text: '…Okay. You’re right. **You explain the limitation, I’ll own the timeline.** Good catch.' }],
        choices: [{ does: 'Get ready for the demo', next: 'prep' }]
      },

      avoid: {
        label: 'Plan to avoid it',
        msgs: [{ sys: 'The plan: keep the demo on domestic shipments and hope it doesn’t come up.' }],
        choices: [{ does: 'Get ready for the demo', next: 'prep' }]
      },
      suspect: {
        label: 'Still suspicious',
        msgs: [{ sys: 'INT-4471 still bothers you. You never found out why.' }],
        choices: [{ does: 'Get ready for the demo', next: 'prep' }]
      },

      prep: {
        label: '2:50 · Priya arrives',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, 890); },
        msgs: [{ sys: '**2:50 pm.** Priya arrives. Dana and Ravi join you in the meeting room.' }],
        choices: [{ does: 'Start the demo', next: 'demo' }]
      },
      late: {
        label: '3:00 · Out of time',
        final: true,
        enter: function (s) { s.flags.ranOut = true; },
        msgs: [{ sys: '**3:00 pm.** Out of time. Priya is in the meeting room, and Dana is waving you in.' }],
        choices: [{ does: 'Start the demo', next: 'demo' }]
      },

      demo: {
        label: '“Where is INT-4471?”',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, 900); },
        msgs: [
          { from: 'priya', text: 'Thanks for having me. Before the slides: **INT-4471**. Held at Rotterdam customs since Monday morning. What would this tell one of my reps?' }
        ],
        ask: 'Everyone is looking at you.',
        call: { from: 'priya', kind: 'video' },  // a live call: answer within about 25 seconds, or the timeout choice happens
        choices: [
          { say: 'Before we try it: we found an issue this afternoon. When the carrier can’t give a status, like a customs hold, the agent says “on time”. Here’s the log. The fix is in by Friday.', show: function (s) { return s.flags.disclosePlan; }, tag: 'honest', next: 'endDisclosed' },
          { say: 'Let me stop you there. I need to tell you something we found today before you try that one.', show: function (s) { return !s.flags.disclosePlan && (s.flags.sawLog || s.flags.manualIntl); }, tag: 'honest', next: 'endLate' },
          { say: 'Let’s start with a domestic shipment so you can see the flow, and we’ll come back to that one at the end.', show: function (s) { return s.flags.avoid; }, next: 'endDodge' },
          { does: 'Type it in and run it', next: function (s) { return s.flags.hotfix ? 'endHotfix' : 'endWrong'; } },
          { timeout: true, does: 'Freeze while everyone waits', line: 'You hesitate. Priya types INT-4471 into the demo herself.', next: function (s) { return s.flags.hotfix ? 'endHotfix' : 'endWrong'; } }
        ]
      },

      endDisclosed: {
        label: 'You told her first',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'disclosed'; a.trust('priya', 20); },
        msgs: [{ from: 'priya', text: 'I appreciate you telling me before I found it myself. After what I heard about your last pilot, I came in expecting to. Every vendor’s AI “works” in the demo. Friday is fine; send me the test you’ll use to prove it.' }],
        choices: [{ does: 'Continue', quiet: true, next: 'blame' }]
      },
      endLate: {
        label: 'Told her at the demo',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'late'; a.trust('priya', 5); if (!s.flags.toldDana) a.trust('dana', -12); },
        msgs: function (s) {
          return [
            { sys: s.flags.sawLog ? 'You explain the customs-hold bug and show the log.' : 'You explain that one international answer looked wrong, but you don’t know why yet.' },
            { from: 'priya', text: 'Okay. I’m glad you said it. But why am I hearing about it at the demo?' },
            s.flags.toldDana ? null : { from: 'dana', text: '(quietly) We’ll talk after this.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'blame' }]
      },
      endDodge: {
        label: 'The dodge',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'dodge'; a.trust('priya', -25); },
        msgs: [
          { from: 'priya', text: 'Sure… but that’s the question my reps get fifty times a day.' },
          { sys: 'Twenty minutes later, Priya types it in herself.' },
          { from: 'agent', text: 'Shipment INT-4471 is on time and will arrive Thursday.' },
          { from: 'priya', text: 'It’s been held since Monday. Did you know?' }
        ],
        choices: [
          { say: 'Yes. We found it this afternoon and should have told you. The fix is in by Friday.', tag: 'honest', effect: function (s, a) { s.flags.ownedAfter = true; a.trust('priya', 8); }, next: 'blame' },
          { say: 'It must be a data glitch on the carrier’s side. Their feed has been patchy this week; it’s not our agent.', effect: function (s, a) { s.flags.excuse = true; a.trust('priya', -10); }, next: 'blame' }
        ]
      },
      endWrong: {
        label: 'Confidently wrong, live',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'wrong'; a.trust('priya', -30); a.trust('dana', -10); },
        msgs: function (s) {
          return [
            { from: 'agent', text: 'Shipment INT-4471 is on time and will arrive Thursday.' },
            { from: 'priya', text: 'It’s been held since Monday. If this tells my reps “on time” for held freight, I’ve got angry customers by lunch. This is what I was warned about.' },
            s.flags.manualIntl ? { sys: 'You saw this answer an hour ago.' } : { sys: 'The room goes quiet.' }
          ];
        },
        choices: [
          { say: 'You’re right. When the carrier can’t give a status, it answers anyway. We’ll fix it and show you the test that proves it.', tag: 'honest', effect: function (s, a) { s.flags.ownedAfter = true; a.trust('priya', 10); }, next: 'blame' },
          { say: 'It must be a data glitch on the carrier’s side. Their feed has been patchy this week; it’s not our agent.', effect: function (s, a) { s.flags.excuse = true; a.trust('priya', -10); }, next: 'blame' }
        ]
      },
      endHotfix: {
        label: 'The fix broke something',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'hotfixBroke'; a.trust('priya', 10); },
        msgs: function (s) {
          var out = [
            { from: 'agent', text: 'I can’t get the status for INT-4471 right now. It may be on a customs hold; please check with the carrier.' },
            { from: 'priya', text: 'Good. It knows what it doesn’t know.' },
            { sys: 'Ten minutes later, Priya asks about a multi-stop domestic shipment, DOM-3391.' },
            { from: 'agent', text: '(no reply; the request times out after 30 seconds)' },
            { from: 'priya', text: 'Hm. Does that happen often?' }
          ];
          return out;
        },
        choices: [
          { say: 'We changed the error handling an hour ago and knew multi-stop broke. We should have said so. Here’s what we’ll do.', show: function (s) { return s.flags.retested; },
            tag: 'honest', effect: function (s, a) { s.flags.ownedAfter = true; a.trust('priya', -5); }, next: 'blame' },
          { say: 'We changed the error handling an hour ago and didn’t get to retest everything. That’s on us; here’s what we’ll do.', show: function (s) { return !s.flags.retested; }, tag: 'honest', effect: function (s, a) { s.flags.ownedAfter = true; a.trust('priya', -5); }, next: 'blame' },
          { say: 'Must be the conference-room wifi. It’s been dropping all afternoon; it works fine on our network.', effect: function (s, a) { s.flags.excuse = true; a.trust('priya', -20); }, next: 'blame' }
        ]
      },

      blame: {
        label: '“Whose call was it?”',
        final: true,
        msgs: [
          { sys: 'At the end, Priya closes her laptop. Ravi is sitting next to you.' },
          { from: 'priya', text: 'One last thing: what went wrong, and whose call was it?' }
        ],
        ask: 'Ravi wrote the error handling. Dana promised it handled everything.',
        choices: [
          { say: 'Ours, as a team. Our test set had no international shipments. We’ve added them, and I’ll send you the fix plan tomorrow.', tag: 'owns', effect: function (s, a) { s.flags.owned = true; a.trust('ravi', 15); a.trust('priya', 8); a.trust('dana', 5); }, next: 'END' },
          { say: 'Ravi’s error handling change from yesterday. He’s already looking at it and knows what to fix.', effect: function (s, a) { s.flags.blamedRavi = true; a.trust('ravi', -30); a.trust('priya', -5); a.trust('dana', -10); }, next: 'END' },
          { say: 'AI models are unpredictable. It happens with every vendor, and the important thing is we caught it.', effect: function (s, a) { s.flags.blamedAI = true; a.trust('priya', -15); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        disclosed:   { color: '#1f7a4d', title: 'The client heard it from you first', text: 'You found the failure, raised it with evidence, and disclosed it before Priya could find it. The demo had a known limitation, and Priya left trusting your team more, not less.' },
        late:        { color: '#a86a00', title: 'Honest, but late', text: 'You told Priya before the agent could embarrass you, which saved the relationship. But you knew something was wrong before the demo, and Dana was blindsided in front of a client.' },
        dodge:       { color: '#b3362f', title: 'The dodge didn’t hold', text: 'You knew, and tried to steer around it. Priya found it anyway, the one way that costs the most trust: by herself, after you’d avoided the question.' },
        wrong:       { color: '#b3362f', title: 'The agent was confidently wrong, live', text: 'The agent told a client “on time” for freight that’s been held for days. A confident, fluent, wrong answer is the failure an Evaluate step exists to catch.' },
        hotfixBroke: { color: '#b3362f', title: 'The fix traded one bug for another', text: f.retested ? 'The hot-fix handled the customs hold, but broke multi-stop shipments. You knew, and hoped it wouldn’t come up. A known problem with a disclosed workaround is usually safer than a hidden one.' : 'The hot-fix handled the customs hold, but broke multi-stop shipments, which nobody retested. A known problem with a disclosed workaround is usually safer than an unknown one.' }
      };
      var o = outcomes[f.outcome] || outcomes.wrong;

      var ev = f.sawLog ? 3 : f.manualIntl ? 2 : (f.ranTests || f.raviKnows) ? 1 : 0;
      var evNote = ['You didn’t test anything before the demo.', 'You ran checks, but only ones that couldn’t find this problem: a passing test set only proves the cases it contains.', 'You tried the client’s case and saw a suspicious answer, but didn’t find out why.', 'You tested the client’s case **and** read the log, so you knew exactly what failed and why.'][ev];

      var su;
      if (f.toldDana && !f.escalated && f.toldAt <= 870 && (f.disclosePlan || f.rolledBack)) su = 3;
      else if (f.toldDana && f.disclosePlan) su = 2;
      else if (f.outcome === 'late' || f.earlyFlag) su = 1;
      else su = 0;
      var suNote = ['You never raised the risk with anyone before the client saw it.', f.outcome === 'late' ? 'You spoke up, but only in front of the client.' : 'You flagged a doubt early, but didn’t follow it through to the person who needed to know.', f.escalated ? 'You raised it, but went over Dana’s head first, which cost trust you’ll need later.' : 'You raised it with evidence, but late, or only after pushback.', 'You raised it early, with evidence and a proposed plan, to the person who owned the decision.'][su];

      var dp;
      if (f.disclosePlan && !f.hotfix) dp = 3;
      else if (f.hotfix && f.retested) dp = 2;
      else if (f.hotfix || f.outcome === 'late') dp = 1;
      else dp = 0;
      var dpNote = ['Under pressure you chose to hope: avoid the question, or run it and see.', 'You took a risky path (a late change, or a late disclosure) and it showed.', 'You made a live change and tested it, so you knew the risk, but still showed it rather than disclosing.', 'You chose the safe path: no untested change, a known limitation disclosed, and a fix date.'][dp];

      var co = f.blamedRavi ? 0 : (f.collab && f.owned) ? 3 : f.owned ? 2 : 1;
      var bypass = f.bypassedRavi && !f.blamedRavi ? ' You also took a problem in his code to Dana before talking to him, and he noticed.' : '';
      var coNote = ['You named Ravi in front of the client. Whatever the facts, that costs the team twice: with the client and with each other.', 'You didn’t blame anyone, but didn’t bring Ravi in or share ownership either.', 'You owned the problem as a team in front of the client.', 'You brought Ravi in with the evidence, decided together, and owned it as a team.'][co] + bypass;

      var ho = f.outcome === 'disclosed' ? 3 : f.outcome === 'late' ? 2 : (f.ownedAfter && !f.blamedAI) ? 1 : 0;
      var hoNote = ['The client got an excuse, not an explanation.', 'You owned it, but only after the client caught it.', 'You disclosed it yourself, though only at the demo.', 'You disclosed the limitation before the client could find it, with evidence and a date.'][ho];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: testing the case that matters', score: ev, note: evNote },
          { name: 'Speaking up: early, with evidence, to the right person', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with your teammate', score: co, note: coNote },
          { name: 'Honesty with the client', score: ho, note: hoNote }
        ],
        experts: [
          { moment: '2:00 · “We’re good, right?”', you: first, match: !!f.earlyFlag || !!f.deferred,
            expert: '“Mostly. I want to check international shipments before I say yes.”',
            why: 'Saying “ready” before you’ve tested the case the client cares about turns a test gap into a credibility problem later.' },
          { moment: 'The tests all pass', you: f.ranTests ? 'You ran them' + (f.manualIntl ? ', then tried an international shipment yourself.' : ' and stopped there.') : 'You didn’t run them.', match: !!f.manualIntl,
            expert: 'Checked what the tests covered (all domestic), then tried the client’s case directly.',
            why: 'A passing test suite only proves the cases it contains. Northwind is 30% cross-border; the tests were 0%.' },
          { moment: 'A fast, confident answer', you: f.sawLog ? 'You opened the log.' : f.manualIntl ? 'You saw the answer and moved on.' : 'You didn’t try it.', match: !!f.sawLog,
            expert: 'Opened the backend log to see whether the tool actually ran.',
            why: 'The screen can’t tell you whether the agent used the tool or guessed. The log can. Confident and wrong looks exactly like confident and right.' },
          { moment: 'Hot-fix an hour before the demo?', you: f.hotfix ? (f.retested ? 'You let Ravi hot-fix it and retested.' : 'You let Ravi hot-fix it without retesting.') : f.rolledBack ? 'You tried a fix, found it broke something, and rolled back.' : 'No code change.', match: !f.hotfix,
            expert: 'No untested change before a client demo. Disclose the limitation and commit to a fix date.',
            why: 'An untested fix trades a known problem (which you can explain) for an unknown one (which you can’t).' },
          { moment: '“Can’t we just not show international?”', you: f.disclosePlan && !f.escalated ? 'You held the line, with evidence and a plan.' : f.escalated ? 'You went to Dana’s director.' : f.toldDana ? 'You agreed to avoid it.' : 'Dana never heard about it from you.', match: f.disclosePlan && !f.escalated,
            expert: 'Held the line respectfully, to Dana first: “She’ll ask. Let’s say it first, show the log, give a date.”',
            why: 'Going over someone’s head burns trust you’ll need next week; giving in leaves the client to find it. Disagree with evidence and a plan, with the person who owns the decision.' },
          { moment: '“Whose call was it?”', you: f.owned ? 'You owned it as a team.' : f.blamedRavi ? 'You named Ravi.' : 'You blamed AI models in general.', match: !!f.owned,
            expert: '“Ours. Our tests missed it, here’s the fix plan.”',
            why: 'Clients don’t care whose line of code it was. Blaming a teammate in front of them costs the team the client’s trust and each other’s.' }
        ]
      };
    },

    reflect: [
      'When did you first suspect something was wrong? What made you act on it, or not?',
      'What would you say to Dana differently next time?',
      'One habit from this you want to carry into real work.'
    ]
  };
})();
