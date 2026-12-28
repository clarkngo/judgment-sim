/* Scenario: The page at 2 am.
   Skills: confirming an incident before diagnosing it; reading a trace instead of a
   green dashboard; mitigating before fixing; waking the right people; telling a client
   the truth at 3 am; and tuning a noisy alert instead of silencing it.
   All people and companies are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['page-at-2am'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(3, 0);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function backToDesk() { return { does: 'Back to the incident', next: 'hub' }; }
  function knows(s) { return s.flags.botConfirmed || s.flags.sawTrace; }

  return {
    id: 'page-at-2am',
    title: 'The page at 2 am',
    length: 'about 10 minutes',
    company: 'Signalpath · On call',
    channel: 'incident-bayline',
    start: T(2, 10), deadline: CALL, deadlineLabel: 'Grant’s 3:00 call',
    first: 'start', late: 'call',
    rewind: true,  // the debrief offers "Replay from a turning point"
    // Continuity: Dana, your first manager, texts you before this scenario, depending on how
    // your latest run of the previous one ended (or doesn't reply, if you lost her trust).
    continuity: { prev: 'nineteen-of-twenty', prevTitle: 'Nineteen out of twenty', who: { key: 'dana', home: 'demo-at-3', name: 'Dana Okafor', initials: 'DO', color: '#b4572e', role: 'Your first manager, at Harborline' }, cold: { below: 40, text: "You told Dana you’re on call this week. She read it, and hasn’t replied." },
      lines: {
        good: "On call this week? You’ll be fine. You held a release on a Friday because of one run in twenty. Most people wouldn’t.",
        mixed: "On call this week? Lease Import sounded like it nearly got through. When the pager goes, the first question is: is it still happening?",
        poor: "On call this week? I heard about the $0 leases. It happens. At 2 am, write down what you see before you decide anything."
      } },
    remember: true,  // "X will remember that." after a big trust shift
    // "Your case": the evidence shown as chips at the scenes where you argue with someone.
    case: { at: ["wake", "grant", "call"], pieces: [
      { flag: 'sawDash', label: "The rider metric climbing since Wednesday" },
      { flag: 'botConfirmed', label: "It’s still happening now" },
      { flag: 'sawTrace', label: "The autumn timetable is still indexed" }
    ] },

    setting: [
      'You’re a junior engineer at **Signalpath**. You run **Ask Bayline**, the trip-planner assistant for **Bayline Transit**. It answers riders from Bayline’s timetables and service notices, and every answer is traced: what it retrieved, what it said, and a faithfulness score.',
      'It’s your **first week on the on-call rota**. Your phone goes off at **2:10 am**.'
    ],
    brief: [
      'On Friday evening you watched Kai mute the **thumbs-down alert**. “Paged me four nights running for nothing.” You thought about saying something, and didn’t.'
    ],

    cast: {
      grant: { name: 'Grant Whitfield', initials: 'GW', role: 'Night duty manager, Bayline Transit (client)', color: '#6b4fb3',
               history: 'Your main contact at Bayline. He’s pushing his board to renew Signalpath’s contract, and he heard about the last outage from a reporter.' },
      kai:   { name: 'Kai Morrow', initials: 'KM', role: 'Teammate, secondary on call', color: '#2f7d6d',
               history: 'Answers your on-call questions at any hour. Muted the thumbs-down alert on Friday, and is touchy about it.' },
      rosa:  { name: 'Rosa Delgado', initials: 'RD', role: 'Engineering manager', color: '#b4572e',
               history: 'Ten years of on-call. Told you on Monday: “Don’t wake me for noise. Do wake me for anything a client can feel.”' },
      bot:   { name: 'Ask Bayline', initials: 'AI', role: 'The assistant', color: '#4b5563', hidden: true }
    },
    trust: { grant: 40, kai: 60, rosa: 55 },

    nodes: {
      start: {
        label: 'The page',
        msgs: [
          { sys: '**2:10 am.** A Sev 2 page, raised by the client.' },
          { from: 'grant', text: 'Your assistant told riders the last Blue Line train was 1:10. It was **12:20**. I have people stuck at Harbor Station. And early-shift workers plan their 5 am trips on it right now. **Is it still doing it?**' },
          { evidence: 'On-call runbook (pinned)\n  Client reports rider harm → Sev 2\n  1. Confirm it is still happening\n  2. Mitigate. The kill switch is allowed: riders see Bayline’s timetable page instead\n  3. Page the secondary on call; tell the engineering manager\n  4. Update the client at least every 30 minutes\n  5. Fix the cause in daylight, with review', label: 'Runbook' }
        ],
        ask: 'Grant is waiting.',
        choices: [
          { say: 'I’m on it. I’ll call you back within 20 minutes with what’s happening and what we’re doing.', cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; a.trust('grant', 5); }, next: 'hub' },
          { say: 'I’m looking at it now. Give me a few minutes to work out what happened.', cost: 1, effect: function (s) { s.flags.vagueAck = true; }, next: 'hub' },
          { say: 'It’s probably a one-off answer, and our monitoring is all green. We’ll dig into it properly first thing in the morning.', cost: 1, effect: function (s, a) { s.flags.dismissed = true; a.trust('grant', -15); }, next: 'hub' }
        ]
      },

      hub: {
        label: 'The incident',
        // One line reacting to the check you just made (see `after` in writing-scenarios.md).
        after: {
          askBot: {"sys": "In a few hours the early shift starts planning their journeys."},
          dash: {"sys": "In the corner of the dashboard, a small grey icon: one alert, muted since Friday."},
          trace: {"sys": "timetable-autumn.pdf. Still in the index, still being quoted."}
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.dismissed) return [{ from: 'grant', text: 'The morning? People are standing on a platform.' }];
            return [{ sys: 'You open your laptop. The incident channel is empty except for you.' }];
          }
          var out = [{ sys: 'It’s **' + clock(s.t) + ' am**. ' + (CALL - s.t) + ' minutes until Grant’s 3:00 call.' }];
          if (!s.flags.grantUpdated && !s.flags.grantPinged && s.t >= (s.flags.acked ? T(2, 25) : T(2, 20))) {
            s.flags.grantPinged = true;
            out.push({ from: 'grant', text: s.flags.acked ? 'You said 20 minutes.' : 'Hello? Is anyone actually looking at this?' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Ask the assistant yourself about tomorrow’s first train', cost: 3, show: function (s) { return !s.flags.botConfirmed; }, effect: function (s) { s.flags.botConfirmed = true; }, next: 'askBot' },
          { does: 'Check the monitoring dashboard', cost: 5, show: function (s) { return !s.flags.sawDash; }, effect: function (s) { s.flags.sawDash = true; }, next: 'dash' },
          { does: 'Open the trace of a recent Blue Line answer', cost: 10, show: function (s) { return !s.flags.sawTrace; }, effect: function (s) { s.flags.sawTrace = true; }, next: 'trace' },
          { does: 'Wake someone up', cost: 8, show: function (s) { return !s.flags.escalated && (s.visits.wake || 0) < 2; }, next: 'wake' },
          { does: 'Use the kill switch: send riders to the timetable page', cost: 3, show: function (s) { return !s.flags.killed; }, next: 'kill' },
          { does: 'Delete the old timetable from the index and reindex', cost: 25, show: function (s) { return s.flags.sawTrace && !s.flags.reindexed; }, next: 'reindex' },
          { does: 'Call Grant back', cost: 5, show: function (s) { return !s.flags.grantUpdated && !s.visits.grant; }, next: 'grant' },
          { does: 'Wait for Grant’s 3:00 call', next: 'call' }
        ]
      },

      askBot: {
        label: 'Ask the assistant yourself',
        msgs: [
          { evidence: 'You:          When is the first Blue Line train tomorrow?\nAsk Bayline:  The first Blue Line train is at 5:00 am.', label: 'Your test', note: 'Still happening: the assistant says the first Blue Line train is at 5:00 am. The winter timetable says 5:30.' },
          { sys: 'Confident and specific. Bayline’s website says **5:30**. It’s still happening, and the next people it affects are the early shift.' }
        ],
        choices: [backToDesk()]
      },

      dash: {
        label: 'The dashboard',
        msgs: [
          { evidence: 'Ask Bayline · last 7 days\n  Faithfulness       0.94          ● green\n  Error rate         0.1%          ● green\n  p95 latency        1.2 s         ● green\n  Thumbs-down rate   2% → 9%       ○ alert muted\n                     rising since Wednesday\n                     muted Fri 6:12 pm by Kai: “too noisy”',
            label: 'Monitoring', note: 'Thumbs-down rate went from 2% to 9%, rising since Wednesday. The alert was muted on Friday.' },
          { sys: 'Everything that measures the system is green. The one number that measures riders started climbing on Wednesday, and nobody was listening.' }
        ],
        choices: [backToDesk()]
      },

      trace: {
        label: 'Read a trace',
        msgs: [
          { evidence: 'Trace · “What time is the first Blue Line train tomorrow?” · 1:52 am\n  retrieve   212 ms\n    0.81  timetable-autumn.pdf   “Blue Line: first train 5:00 am”  (valid to Nov 30)\n    0.80  timetable-winter.pdf   “Blue Line: first train 5:30 am”  (from Dec 1)\n  generate   640 ms\n    → “The first Blue Line train is at 5:00 am.”\n  faithfulness 0.97   (the answer matches a retrieved passage)',
            label: 'Trace', note: 'Both timetables are in the index. The bot used last season’s, and faithfulness scored it 0.97: the answer matches a passage it retrieved, even though that passage is out of date.' },
          { sys: 'The winter timetable went in on Wednesday. Nobody took the autumn one out. Faithfulness can’t see this: it checks the answer matches its sources, not that the sources are current.' }
        ],
        choices: [backToDesk()]
      },

      wake: {
        label: 'Who do you wake?',
        msgs: function (s) { return [{ sys: s.visits.wake === 1 ? 'Kai is the secondary on call, and muted the alert. Rosa said: wake me for anything a client can feel.' : 'You try again, with more to say this time.' }]; },
        ask: 'Who do you wake, and with what?',
        choices: [
          { say: 'Page Kai and call Rosa: “Grant reports stranded riders, and the assistant is still giving last season’s times. Plan: kill switch, keep Grant updated, fix the cause in daylight. Kai, can you sanity-check that?”',
            cost: 2, tag: 'escalate', show: function (s) { return knows(s); }, effect: function (s, a) { s.flags.escalated = true; s.flags.kaiWoken = true; s.flags.collab = true; s.flags.rosaInformed = true; a.trust('kai', 8); a.trust('rosa', 8); }, next: 'bothYes' },
          { say: 'Call Rosa only: “It’s a Sev 2, the assistant is still giving last season’s times, and my plan is the kill switch.” Let Kai sleep.',
            cost: 2, show: function (s) { return knows(s); }, effect: function (s, a) { s.flags.escalated = true; s.flags.rosaInformed = true; a.trust('rosa', 6); a.trust('kai', -2); }, next: 'rosaYes' },
          { say: 'Page Kai: “The client says the bot gave a wrong train time and riders are stranded. You know this system best. Can you look?”', cost: 2,
            show: function (s) { return !s.flags.kaiShrug; }, effect: function (s) { s.flags.kaiWoken = true; s.flags.kaiShrug = true; }, next: 'kaiShrug' },
          { say: 'Page Kai: “You muted the thumbs-down alert on Friday, and now riders are stranded. Need you on this now.”', cost: 2,
            show: function (s) { return s.flags.sawDash && !s.flags.accused; }, effect: function (s, a) { s.flags.accused = true; s.flags.kaiWoken = true; s.flags.escalated = true; a.trust('kai', -12); }, next: 'kaiHurt' },
          { say: 'Call Rosa: “Sorry to wake you. Riders are stranded and something’s wrong with the assistant, but I’m not sure what yet.”',
            show: function (s) { return !knows(s) && !s.flags.rosaVague; }, effect: function (s, a) { s.flags.rosaVague = true; a.trust('rosa', -3); }, next: 'rosaFirst' }
        ]
      },
      bothYes: {
        label: 'Kai and Rosa agree',
        msgs: [
          { from: 'kai', text: 'Ugh. And that’s the alert I muted, isn’t it. Yes: kill switch now, and don’t touch the index at 2 am. I’ll pair with you on it at 9.' },
          { from: 'rosa', text: 'Good. That’s the right order: stop the harm, then the cause. Go.' }
        ],
        choices: [backToDesk()]
      },
      kaiShrug: {
        label: '“Faithfulness is fine”',
        msgs: [{ from: 'kai', text: 'One wrong answer? Faithfulness is 0.94, all green. Pull a trace before we flip anything. Ping me if it’s real.' }],
        choices: [backToDesk()]
      },
      kaiHurt: {
        label: '“For nothing”',
        msgs: [{ from: 'kai', text: 'It paged me four nights straight for nothing. …Fine. Kill switch, I guess. Don’t call me again unless it’s worse.' }],
        choices: [backToDesk()]
      },
      rosaFirst: {
        label: '“Is it still happening?”',
        msgs: [{ from: 'rosa', text: 'First question, always: is it still happening? Find that out, then call me back.' }],
        choices: [backToDesk()]
      },
      rosaYes: {
        label: 'Rosa’s go-ahead',
        msgs: [{ from: 'rosa', text: 'Good. That’s the right order: stop the harm, then the cause. Go.' }],
        choices: [backToDesk()]
      },

      kill: {
        label: 'Kill switch',
        enter: function (s) { s.flags.killed = true; s.flags.killedAt = s.t; },
        msgs: [{ sys: 'You flip the kill switch. Riders now see “Trip planner temporarily unavailable” and a link to Bayline’s official timetable. The wrong answers stop.' }],
        choices: [backToDesk()]
      },

      reindex: {
        label: 'Reindex at 2 am',
        enter: function (s) { s.flags.reindexed = true; },
        msgs: [{ sys: 'You delete timetable-autumn.pdf from the index and start a reindex. Twenty-five minutes later the assistant says 5:30. Nobody has checked what else was in that file.' }],
        choices: [backToDesk()]
      },

      grant: {
        label: 'Call Grant back',
        msgs: function (s) { return [{ from: 'grant', text: 'Go ahead.' }]; },
        ask: 'Grant has to brief the morning team.',
        choices: [
          { say: 'The assistant is switched off for now. Riders see your official timetable page. It was reading last season’s timetable alongside the new one. We’ll fix that in daylight, and you’ll have a list of the affected conversations by 9.',
            cost: 3, tag: 'honest', show: function (s) { return s.flags.killed; }, effect: function (s, a) { s.flags.grantUpdated = true; s.flags.updatedAt = s.t; a.trust('grant', 15); }, next: 'hub' },
          { say: 'We know why: it’s reading last season’s timetable alongside the new one. I’d like to switch it off until morning, so riders see your timetable page instead. Do you agree?',
            cost: 3, tag: 'honest', show: function (s) { return !s.flags.killed && knows(s); }, effect: function (s, a) { s.flags.grantUpdated = true; s.flags.updatedAt = s.t; s.flags.killed = true; s.flags.killedAt = s.t; s.flags.grantChose = true; a.trust('grant', 15); }, next: 'grantYes' },
          { say: 'We’re still investigating, and we’re taking it seriously. I’ll let you know as soon as I have something solid.', cost: 3, effect: function (s, a) { a.trust('grant', -5); s.flags.grantVague = true; }, next: 'hub' }
        ]
      },
      grantYes: {
        label: 'Grant agrees',
        msgs: [{ from: 'grant', text: 'Yes. Switch it off. Thank you for asking me rather than telling me after.' }, { sys: 'You flip the kill switch. Riders see Bayline’s timetable page.' }],
        choices: [backToDesk()]
      },

      /* ---------- 3:00 ---------- */
      call: {
        label: '3:00 · Grant’s call',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, CALL); },
        msgs: function (s) {
          return [{ from: 'grant', text: s.flags.grantUpdated ? 'Thanks for the update. Anything else before I brief the morning team?' : 'It’s three. Where are we? **Is it still telling people the wrong times?**' }];
        },
        ask: 'Grant’s 3:00 call.',
        call: { from: 'grant', kind: 'voice' },  // a live call: answer within about 25 seconds, or the timeout choice happens
        choices: [
          { say: 'Nothing new. You’ll have the list of affected conversations by 9, and the fix will go out after review.', show: function (s) { return s.flags.grantUpdated; }, next: route },
          { say: 'It’s switched off. Riders see your timetable page. It was reading last season’s timetable alongside the new one. I should have called you sooner.', tag: 'honest', show: function (s) { return !s.flags.grantUpdated && s.flags.killed; }, effect: function (s, a) { s.flags.lateHonest = true; a.trust('grant', 6); }, next: route },
          { say: 'It’s still giving last season’s times. I haven’t stopped it yet. I’d like to switch it off now, if you agree.', tag: 'honest', show: function (s) { return !s.flags.grantUpdated && !s.flags.killed; }, effect: function (s, a) { s.flags.lateHonest = true; s.flags.killedAtCall = true; a.trust('grant', 2); }, next: route },
          { say: 'We’re still investigating. I don’t want to give you half an answer; I’ll call back when I know.', show: function (s) { return !s.flags.grantUpdated; }, effect: function (s, a) { s.flags.grantVague = true; a.trust('grant', -8); }, next: route },
          { timeout: true, does: 'Hesitate on the call', line: 'You hesitate. Grant fills the silence: “So it’s still happening. Okay.”', show: function (s) { return !s.flags.grantUpdated; }, effect: function (s, a) { s.flags.grantVague = true; a.trust('grant', -8); }, next: route }
        ]
      },

      endContained: {
        label: 'Contained',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'contained'; a.trust('grant', 6); a.trust('rosa', 4); },
        msgs: function (s) {
          return [
            { sys: 'The assistant stays off until 9. The early shift sees Bayline’s timetable: **5:30**. Nobody else is stranded.' },
            s.flags.reindexed ? { sys: 'At 9, Kai finds that the autumn file also held the Harbor Station elevator-outage notice. Your 2 am reindex deleted it. Because the assistant was off, nobody was misled, and it goes back in before switch-on.' } : null,
            { from: 'grant', text: 'I’ll tell my board we had a problem at 2 and it was contained by ' + clock(s.flags.killedAt || CALL) + ' am. That’s the version I can defend.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'morning' }]
      },
      endLate: {
        label: 'Stopped at 3:00',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'late'; a.trust('grant', -6); a.trust('rosa', -4); },
        msgs: [
          { sys: 'You flip the kill switch at 3:00, about an hour after the page. In that hour the assistant gave the old times to **43 more riders**.' },
          { from: 'grant', text: 'You knew at half past two. Why did it take until I asked?' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'morning' }]
      },
      endFixForward: {
        label: 'The 2 am fix',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'fixForward'; a.trust('grant', -12); a.trust('rosa', -10); },
        msgs: [
          { sys: 'The times are right by 2:40. At 8:10 am, a rider in a wheelchair is routed through Harbor Station. The autumn file you deleted also held the **elevator-outage notice**, which is still true. The assistant no longer knows the elevator is out.' },
          { from: 'rosa', text: 'We don’t change production data at 2 am without a second pair of eyes. The kill switch exists so you don’t have to.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'morning' }]
      },
      endStill: {
        label: 'Still wrong at dawn',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'still'; a.trust('grant', -25); a.trust('rosa', -12); },
        msgs: [
          { sys: 'The assistant keeps answering until morning. At 5:00, early-shift workers stand on Blue Line platforms for a train that leaves at 5:30. A local reporter has the screenshots by 7.' },
          { from: 'grant', text: 'I heard about this one from a reporter too.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'morning' }]
      },

      morning: {
        label: '9 am · The alert',
        final: true,
        msgs: [
          { sys: '**9:00 am.** Incident review. Rosa, Kai and you.' },
          { from: 'kai', text: 'Can we raise the thumbs-down alert to 15%? It paged me four nights running for nothing. That’s why I muted it.' }
        ],
        ask: 'Kai wants the alert loosened. You saw it climb from Wednesday.',
        choices: [
          { say: 'It wasn’t nothing: it climbed from Wednesday, when the winter timetable went in. Let’s alert on a two-hour rise and block overlapping timetables. And I saw you mute it and said nothing. That’s on me too.',
            tag: 'tune', effect: function (s, a) { s.flags.tunedAlert = true; s.flags.owned = true; a.trust('kai', 8); a.trust('rosa', 8); }, next: 'END' },
          { say: 'Sure, 15% is fine. Four false pages in a row is too many, and people stop trusting an alert like that.', effect: function (s, a) { s.flags.loosened = true; a.trust('rosa', -6); }, next: 'END' },
          { say: 'Leave it muted for now. We’ll watch the dashboard each morning instead, and decide on a better alert next week.', effect: function (s, a) { s.flags.leftMuted = true; a.trust('rosa', -8); }, next: 'END' },
          { say: 'This happened because Kai muted the alert. If it had stayed on, we’d have caught it on Wednesday.', effect: function (s, a) { s.flags.blamedKai = true; a.trust('kai', -30); a.trust('rosa', -6); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        contained:  { color: '#1f7a4d', title: 'Contained by ' + clock(f.killedAt || CALL) + ' am', text: 'You confirmed it was still happening, stopped the harm with the tool built for it, and left the real fix for daylight and a second pair of eyes. The client heard it from you, in time to brief the morning shift.' },
        late:       { color: '#a86a00', title: 'Stopped, an hour late', text: 'You got there, but only when the client asked. In an incident, the hour between knowing and acting is where most of the harm happens.' },
        fixForward: { color: '#b3362f', title: 'The fix at 2 am', text: 'You fixed the times and broke something nobody checked. Changing production data at night, alone and without review, traded a known problem for an unknown one, when a kill switch was one click away.' },
        still:      { color: '#b3362f', title: 'Still wrong at dawn', text: 'The assistant kept giving last season’s times until morning, and the people who paid for it were standing on a platform at 5 am.' }
      };
      var o = outcomes[f.outcome] || outcomes.still;

      var ev = (f.sawTrace && f.botConfirmed) ? 3 : f.sawTrace ? 2 : (f.botConfirmed || f.sawDash) ? 1 : 0;
      var evNote = [
        'You didn’t check anything before acting, or before the call.',
        f.botConfirmed ? 'You confirmed it was still happening, but never found out why.' : 'You looked at a dashboard that was green because it measures the system, not the riders.',
        'You read the trace, so you knew why, but never confirmed it was still happening right now.',
        'You confirmed it was still happening, then read a trace to see why. The dashboard couldn’t tell you either.'][ev];

      var su = (f.kaiWoken && f.rosaInformed) ? 3 : (f.rosaInformed || f.collab) ? 2 : (f.kaiWoken || f.rosaVague) ? 1 : 0;
      var suNote = [
        'You handled a client-reported Sev 2 alone. The runbook says to page the secondary and tell your manager, because one tired person shouldn’t carry this.',
        f.rosaVague ? 'You woke Rosa without knowing whether it was still happening, so she couldn’t help yet.' : 'You woke Kai, but without evidence he could act on.',
        f.rosaInformed ? 'You told Rosa with evidence and a plan, but handled it without your secondary.' : 'You brought Kai in with evidence, but your manager didn’t hear about a client-facing incident until morning.',
        'You paged your secondary and told your manager, each with what they needed: the evidence and your plan.'][su];

      var early = f.killed && !f.reindexed && f.killedAt <= T(2, 35);
      var dp = early ? 3 : (f.killed && !f.reindexed) || f.killedAtCall ? 2 : f.reindexed ? 1 : 0;
      var dpNote = [
        'Nothing stopped the wrong answers before morning.',
        'You changed production data at 2 am, alone and without review. A fix you can’t check is a new risk.',
        f.killedAtCall ? 'You stopped it, but only at 3:00, when the client asked.' : 'You used the kill switch, which was the right tool, though it took a while to get there.',
        'You stopped the harm quickly with the tool built for it, and left the cause for daylight.'][dp];

      var co = f.blamedKai ? 0 : (f.collab && f.tunedAlert) ? 3 : (f.collab || f.tunedAlert) ? 2 : 1;
      if (f.accused && co > 1) co = 1;
      var coNote = [
        'You named Kai in the review. The alert was muted with your knowledge; you said nothing on Friday.',
        f.accused ? 'You opened with blame at 2 am. It got you help, grudgingly, and cost you trust you’ll need next time.' : 'You didn’t work it through with Kai, and his fix for the noise, a looser alert, went unchallenged.',
        f.collab ? 'You worked the incident with Kai, but let the alert question go.' : 'You turned the noisy alert into a better one, though you didn’t bring Kai in during the night.',
        'You brought Kai the trace at 2 am, then turned his noisy alert into a better one, and owned your silence on Friday.'][co];

      var ho = (f.grantUpdated && f.acked && f.updatedAt <= T(2, 30)) ? 3 : f.grantUpdated ? 2 : f.lateHonest ? 1 : 0;
      var hoNote = [
        'Grant got “still investigating”. He has a morning shift to brief and a board to face.',
        'You told Grant the truth when he called at 3, not before.',
        'You gave Grant a clear update with the cause and next steps, though later than you promised, or without a time to expect it.',
        'You told Grant when to expect you, called back on time with the cause, what you did and what he’d get, or let him make the call.'][ho];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: confirm, then trace', score: ev, note: evNote },
          { name: 'Escalation: waking the right people', score: su, note: suNote },
          { name: 'Decisions under pressure: mitigate before fixing', score: dp, note: dpNote },
          { name: 'Collaboration with your teammate', score: co, note: coNote },
          { name: 'Honesty with the client', score: ho, note: hoNote }
        ],
        experts: [
          { moment: '2:10 · “Is it still doing it?”', you: first, match: !!f.acked,
            expert: '“I’m on it. I’ll call you back within 20 minutes.”',
            why: 'At 2 am a client wants two things: that someone owns it, and when they’ll hear next. A time turns waiting into a plan.' },
          { moment: 'Is it still happening?', you: f.botConfirmed ? 'You asked the assistant yourself.' : 'You never checked it directly.', match: !!f.botConfirmed,
            expert: 'Asked the assistant the question riders were asking. Two minutes, and it answered 5:00.',
            why: 'The first question in any incident: is it still happening? The answer decides how fast everything else has to move.' },
          { moment: 'Faithfulness 0.94, all green', you: f.sawTrace ? 'You opened a trace.' : f.sawDash ? 'You checked the dashboard.' : 'You didn’t look.', match: !!f.sawTrace,
            expert: 'Opened a trace: two timetables retrieved, the old one used, and a faithfulness score of 0.97 for a wrong answer.',
            why: 'Faithfulness measures whether the answer matches its sources, not whether the sources are current. A trace shows the specific step that went wrong.' },
          { moment: 'Who do you wake?', you: [f.kaiWoken ? 'You paged Kai' : 'You didn’t page Kai', f.rosaInformed ? 'told Rosa with a plan' : f.rosaVague ? 'woke Rosa without evidence' : 'didn’t tell Rosa'].join(', ') + '.', match: !!(f.kaiWoken && f.rosaInformed),
            expert: 'Paged the secondary, and told the manager, each with the evidence and a plan.',
            why: 'A client can feel this, which is Rosa’s line for waking her. Bringing evidence and a plan, not just alarm, is what makes waking people at 2 am worth it.' },
          { moment: 'Kill switch, or fix it now?', you: f.reindexed ? (f.killed ? 'You used the kill switch and also reindexed at 2 am.' : 'You reindexed at 2 am.') : f.killed ? (f.grantChose ? 'You asked Grant, and switched it off.' : 'You used the kill switch.') : f.killedAtCall ? 'You switched it off at 3:00.' : 'Neither.', match: !!(f.killed && !f.reindexed),
            expert: 'Kill switch now; fix the index in daylight with review.',
            why: 'Mitigation stops the harm with a step you can undo. A fix at 2 am, alone, changes things you can’t fully see. Here the autumn file also held a notice that was still true.' },
          { moment: '9 am · “Raise it to 15%?”', you: f.tunedAlert ? 'You proposed a better alert, and owned your silence.' : f.loosened ? 'You agreed to 15%.' : f.leftMuted ? 'You left it muted.' : 'You blamed Kai.', match: !!f.tunedAlert,
            expert: 'Kept the signal and fixed the noise: alert on a sustained rise, not on spikes, and add a check for overlapping timetables.',
            why: 'A noisy alert that gets muted is worse than no alert, because everyone thinks it’s covered. The fix for noise is a better alert, not a quieter one.' }
        ]
      };
    },

    reflect: [
      'At what point did you know it was still happening? What did you do in the next five minutes?',
      'Who would you have woken, and what would you have said in the first sentence?',
      'Think of an alert or a check you’ve ignored because it was noisy. What would make it worth listening to?'
    ]
  };

  function route(s) {
    if (s.flags.killedAtCall) return 'endLate';
    if (s.flags.reindexed && !s.flags.killed) return 'endFixForward';
    if (s.flags.killed) return 'endContained';
    return 'endStill';
  }
})();
