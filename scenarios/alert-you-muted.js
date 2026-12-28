/* Scenario: The alert you muted.
   The same night as "The page at 2 am", from the other seat: you're Kai, the secondary on call,
   and the alert that would have caught it is the one you muted on Friday.
   Skills: backing up a junior primary without taking over; owning your part in an incident,
   early and out loud; mitigating before fixing; telling a client the whole story; and fixing
   a noisy alert instead of silencing it.
   All people and companies are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['alert-you-muted'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(3, 0);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function back() { return { does: 'Back to the incident', next: 'hub' }; }
  // Times are kept as buckets, not minutes, so the walker's state space stays small.
  function when(t) { return t <= T(2, 40) ? 'early' : t <= T(2, 45) ? 'mid' : 'late'; }
  function knows(s) { return s.flags.askedStill || s.flags.sawTrace; }

  return {
    id: 'alert-you-muted',
    title: 'The alert you muted',
    length: 'about 10 minutes',
    company: 'Signalpath · On call',
    channel: 'incident-bayline',
    start: T(2, 14), deadline: CALL, deadlineLabel: 'Grant’s 3:00 call',
    first: 'start', late: 'call',
    rewind: true,    // the debrief offers "Replay from a turning point"
    remember: true,  // "X will remember that." after a big trust shift
    // "Your case": the evidence shown as chips at the scenes where you argue with someone.
    case: { at: ['avReindex', 'rosa', 'call'], pieces: [
      { flag: 'sawDash', label: 'The alert you muted saw it on Wednesday' },
      { flag: 'askedStill', label: 'It’s still happening now' },
      { flag: 'sawTrace', label: 'The autumn timetable is still indexed' }
    ] },

    setting: [
      'You’re **Kai Morrow**, an engineer at **Signalpath**. Your team runs **Ask Bayline**, the trip-planner assistant for **Bayline Transit**. It answers riders from Bayline’s timetables and service notices, and every answer is traced.',
      'This is the same night as *The page at 2 am*, from the other seat. Tonight you’re the **secondary on call**. **Avery Lin** is primary, in their first week. At **2:14 am** your phone buzzes.'
    ],
    brief: [
      'On Friday at 6:12 pm you muted the **thumbs-down alert**. It had paged you four nights running, and each time the system looked fine. “Too noisy,” you wrote in the mute note.',
      'Avery was at the next desk when you did it.'
    ],

    cast: {
      avery: { name: 'Avery Lin', initials: 'AL', role: 'Primary on call, first week', color: '#2a7ab0',
               history: 'Joined a month ago. Asked you twice on Friday how paging works. Watched you mute the alert, and didn’t say anything.' },
      grant: { name: 'Grant Whitfield', initials: 'GW', role: 'Night duty manager, Bayline Transit (client)', color: '#6b4fb3',
               history: 'Bayline’s main contact. He’s pushing his board to renew Signalpath’s contract, and he heard about the last outage from a reporter.' },
      rosa:  { name: 'Rosa Delgado', initials: 'RD', role: 'Engineering manager', color: '#b4572e',
               history: 'Your manager. Ten years of on-call. Her rule: “Don’t wake me for noise. Do wake me for anything a client can feel.”' },
      bot:   { name: 'Ask Bayline', initials: 'AI', role: 'The assistant', color: '#4b5563', hidden: true }
    },
    trust: { avery: 55, grant: 40, rosa: 60 },

    nodes: {
      start: {
        label: 'Avery’s page',
        msgs: [
          { sys: '**2:14 am.** Your phone, on the bedside table.' },
          { from: 'avery', text: 'Sorry to wake you. Grant from Bayline says the bot told riders the last Blue Line train was 1:10. It was **12:20**. People are stuck at Harbor Station. I’m not sure what to do first.' }
        ],
        ask: 'Avery is waiting.',
        choices: [
          { say: 'I’m up. You’re doing the right thing. First question: is it still happening? Ask it when tomorrow’s first Blue Line train is. I’m opening my laptop.',
            cost: 1, tag: 'coach', effect: function (s, a) { s.flags.coached = true; s.flags.askedStill = true; a.trust('avery', 8); }, next: 'hub' },
          { say: 'One wrong answer? Faithfulness is 0.94, all green. Pull a trace, and ping me if it’s real.',
            cost: 1, effect: function (s, a) { s.flags.shrugged = true; a.trust('avery', -6); }, next: 'shrugged' },
          { say: 'You’ve done the right thing calling me. Go back to bed: I’m opening my laptop and I’ll take it from here, so you’re fresh for the morning.',
            cost: 1, effect: function (s, a) { s.flags.tookOver = true; a.trust('avery', -4); }, next: 'hub' }
        ]
      },

      shrugged: {
        label: '“Ping me if it’s real”',
        enter: function (s) { s.t = Math.max(s.t, T(2, 31)); },
        msgs: [
          { sys: 'You put the phone face down. It buzzes again.' },
          { from: 'avery', text: 'It’s real. I asked it: it says the first Blue Line train tomorrow is 5:00. Bayline’s site says 5:30. The early shift plans their trips in a few hours.' }
        ],
        ask: 'It’s 2:31.',
        choices: [
          { does: 'Get up and open your laptop', effect: function (s, a) { a.trust('avery', 2); }, next: 'hub' },
          { does: 'Reply “ok, you’ve got this” and go back to sleep', next: 'asleep' }
        ]
      },

      hub: {
        label: 'The incident',
        after: {
          askBot: { sys: 'Five hours until the early shift. They plan their trips on it.' },
          dash: { sys: 'Muted Fri 6:12 pm by Kai. Your name, in grey, in the corner of the screen.' },
          trace: { sys: 'timetable-autumn.pdf. Still in the index, still being quoted.' }
        },
        msgs: function (s) {
          var out = [];
          if (s.visits.hub === 1) {
            if (s.flags.coached) out.push({ from: 'avery', text: 'It says the first Blue Line train tomorrow is **5:00 am**. Bayline’s site says 5:30. So yes, it’s still happening.' });
            else if (s.flags.tookOver) out.push({ sys: 'Avery reacts with a thumbs-up and goes quiet. The incident is yours now.' });
            else out.push({ sys: 'You open your laptop. Avery is in the incident channel, typing.' });
            return out;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' am**. ' + (CALL - s.t) + ' minutes until Grant’s 3:00 call.' });
          if (!s.flags.tookOver && !s.flags.avAsked && s.t >= T(2, 28)) {
            s.flags.avAsked = true;
            out.push({ from: 'avery', text: s.flags.killed
              ? 'The kill switch is on. I found the cause: the autumn timetable is still in the index next to the winter one. **Should I delete it and reindex now?** It takes about 25 minutes.'
              : 'Found it, I think. The autumn timetable is still in the index next to the winter one. **I can delete it and reindex now.** About 25 minutes. Should I?' });
          }
          if (s.flags.avAsked && !s.flags.avAnswered && !s.flags.killed && !s.flags.reindexed && s.t >= T(2, 45)) {
            s.flags.reindexed = true; s.flags.averyAlone = true;
            out.push({ sys: 'Avery hasn’t heard back from you. They delete the autumn timetable and start the reindex on their own.' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Ask the assistant yourself about tomorrow’s first train', cost: 3, show: function (s) { return !s.flags.askedStill; }, effect: function (s) { s.flags.askedStill = true; }, next: 'askBot' },
          { does: 'Check the monitoring dashboard', cost: 5, show: function (s) { return !s.flags.sawDash; }, effect: function (s) { s.flags.sawDash = true; }, next: 'dash' },
          { does: 'Open the trace of a recent Blue Line answer', cost: 10, show: function (s) { return !s.flags.sawTrace; }, effect: function (s) { s.flags.sawTrace = true; }, next: 'trace' },
          { does: 'Tell Avery you muted that alert', quiet: true, cost: 2, show: function (s) { return s.flags.sawDash && !s.flags.ownedMute && !s.flags.unmuted; }, next: 'ownMute' },
          { does: 'Quietly unmute the alert', cost: 1, show: function (s) { return s.flags.sawDash && !s.flags.unmuted && !s.flags.ownedMute; }, next: 'unmute' },
          { does: 'Answer Avery about the reindex', cost: 2, show: function (s) { return s.flags.avAsked && !s.flags.avAnswered && !s.flags.reindexed; }, next: 'avReindex' },
          { does: 'Flip the kill switch yourself', cost: 2, show: function (s) { return !s.flags.killed; }, next: 'killSelf' },
          { does: 'Call Rosa', cost: 5, show: function (s) { return !s.flags.rosaIn && (knows(s) || !s.flags.rosaVague); }, next: 'rosa' },
          { does: 'Help Avery with the update to Grant', cost: 5, show: function (s) { return !s.flags.grantUpdated && !s.visits.grantPrep; }, next: 'grantPrep' },
          { does: 'Go back to sleep', next: 'asleep' },
          { does: 'Wait for Grant’s 3:00 call', next: 'call' }
        ]
      },

      askBot: {
        label: 'Ask the assistant yourself',
        msgs: [
          { evidence: 'You:          When is the first Blue Line train tomorrow?\nAsk Bayline:  The first Blue Line train is at 5:00 am.', label: 'Your test', note: 'Still happening: the assistant says the first Blue Line train is at 5:00 am. The winter timetable says 5:30.' },
          { sys: 'Confident, specific, and half an hour early.' }
        ],
        choices: [back()]
      },

      dash: {
        label: 'The dashboard',
        msgs: [
          { evidence: 'Ask Bayline · last 7 days\n  Faithfulness       0.94          ● green\n  Error rate         0.1%          ● green\n  p95 latency        1.2 s         ● green\n  Thumbs-down rate   2% → 9%       ○ alert muted\n                     rising since Wednesday\n                     muted Fri 6:12 pm by Kai: “too noisy”',
            label: 'Monitoring', note: 'Thumbs-down rate went from 2% to 9%, rising since Wednesday, the day the winter timetable went in. You muted the alert on Friday.' },
          { sys: 'It wasn’t noise. It started climbing the day the winter timetable went in.' }
        ],
        choices: [back()]
      },

      trace: {
        label: 'Read a trace',
        msgs: [
          { evidence: 'Trace · “What time is the first Blue Line train tomorrow?” · 1:52 am\n  retrieve   212 ms\n    0.81  timetable-autumn.pdf   “Blue Line: first train 5:00 am”  (valid to Nov 30)\n    0.80  timetable-winter.pdf   “Blue Line: first train 5:30 am”  (from Dec 1)\n  generate   640 ms\n    → “The first Blue Line train is at 5:00 am.”\n  faithfulness 0.97   (the answer matches a retrieved passage)',
            label: 'Trace', note: 'Both timetables are in the index. The bot used last season’s, and faithfulness scored it 0.97: it checks the answer matches a source, not that the source is current.' },
          { sys: 'Nobody took the autumn file out on Wednesday. It also holds the Harbor Station elevator-outage notice, which is still true.' }
        ],
        choices: [back()]
      },

      ownMute: {
        label: 'Telling Avery',
        msgs: [
          { from: 'you', text: 'Look at the thumbs-down rate. It’s been climbing since Wednesday, and **I muted that alert on Friday.** You saw me do it. That one’s on me, not you.' },
          { from: 'avery', text: '…Okay. Thanks for saying it. I wasn’t going to bring it up.' }
        ],
        enter: function (s, a) { s.flags.ownedMute = true; a.trust('avery', 8); },
        choices: [back()]
      },

      unmute: {
        label: 'Unmute it quietly',
        enter: function (s) { s.flags.unmuted = true; s.flags.hidMute = true; },
        msgs: function (s) { return [{ sys: 'You click Unmute. The grey note disappears from the dashboard. The audit log records it: **unmuted ' + clock(s.t) + ' am by Kai**. Nobody is reading the audit log tonight.' }]; },
        choices: [back()]
      },

      avReindex: {
        label: '“Should I reindex?”',
        ask: 'Avery wants to fix the cause now.',
        choices: [
          { say: 'Don’t touch the index at 2 am. Kill switch first: riders get Bayline’s timetable page. You flip it, I’ll watch. We fix the index at 9, with review.',
            cost: 2, tag: 'mitigate', show: function (s) { return !s.flags.killed; },
            effect: function (s, a) { s.flags.avAnswered = true; s.flags.coachedKill = true; s.flags.killed = true; s.flags.killedAt = when(s.t); a.trust('avery', 8); }, next: 'avKill' },
          { say: 'No. The kill switch is on, so riders are safe. We fix the index at 9, with review and a second pair of eyes.',
            cost: 1, tag: 'mitigate', show: function (s) { return s.flags.killed; },
            effect: function (s, a) { s.flags.avAnswered = true; s.flags.coachedKill = true; a.trust('avery', 4); }, next: 'hub' },
          { say: 'Yes, go for it. You know the index, and the sooner it’s rebuilt the sooner riders get the right times.', cost: 2,
            effect: function (s) { s.flags.avAnswered = true; s.flags.reindexed = true; }, next: 'hub' },
          { say: 'Leave it till morning. Faithfulness is green, so it’s probably a handful of answers, and a 2 am change is riskier.', cost: 2,
            show: function (s) { return !s.flags.killed; }, effect: function (s, a) { s.flags.avAnswered = true; s.flags.leftIt = true; a.trust('avery', -3); }, next: 'hub' },
          { does: 'Do the reindex yourself',
            cost: 1, effect: function (s, a) { s.flags.avAnswered = true; s.flags.reindexed = true; s.flags.tookOver = true; a.trust('avery', -6); }, next: 'hub' }
        ]
      },
      avKill: {
        label: 'Avery flips the switch',
        msgs: [
          { from: 'avery', text: 'Done. It says “Trip planner temporarily unavailable” and links to Bayline’s timetable. The wrong answers have stopped.' },
          { from: 'avery', text: 'I was really about to delete that file.' }
        ],
        choices: [back()]
      },

      killSelf: {
        label: 'Kill switch',
        enter: function (s, a) { s.flags.killed = true; s.flags.killedAt = when(s.t); if (!s.flags.tookOver) { s.flags.killSelf = true; a.trust('avery', -2); } },
        msgs: function (s) {
          var out = [{ sys: 'You flip the kill switch. Riders now see “Trip planner temporarily unavailable” and a link to Bayline’s official timetable. The wrong answers stop.' }];
          if (!s.flags.tookOver) out.push({ from: 'avery', text: 'Oh. I was about to ask whether we should. Okay.' });
          return out;
        },
        choices: [back()]
      },

      rosa: {
        label: 'Call Rosa',
        msgs: [{ sys: 'Rosa picks up on the third ring.' }, { from: 'rosa', text: 'Kai. What’ve we got?' }],
        ask: 'Rosa wants it in one breath.',
        choices: [
          { say: 'Sev 2, Avery’s primary. Bayline’s assistant is still giving last season’s times. Plan: kill switch, keep Grant updated, fix the index in daylight. And the alert that would have caught it on Wednesday: I muted it on Friday.',
            cost: 2, tag: 'escalate', show: function (s) { return knows(s) && s.flags.sawDash; },
            effect: function (s, a) { s.flags.rosaIn = true; s.flags.rosaMute = true; a.trust('rosa', 8); }, next: 'rosaYes' },
          { say: 'Sev 2, Avery’s primary. Bayline’s assistant is still giving last season’s times. Plan: kill switch, keep Grant updated, fix the index in daylight.',
            cost: 2, tag: 'escalate', show: function (s) { return knows(s); },
            effect: function (s, a) { s.flags.rosaIn = true; a.trust('rosa', 6); }, next: 'rosaYes' },
          { say: 'Something’s off with Bayline’s assistant; riders were given wrong times. Not sure what yet. Avery and I are on it.',
            show: function (s) { return !knows(s) && !s.flags.rosaVague; }, effect: function (s, a) { s.flags.rosaVague = true; a.trust('rosa', -3); }, next: 'rosaFirst' }
        ]
      },
      rosaYes: {
        label: 'Rosa’s go-ahead',
        msgs: function (s) {
          return [{ from: 'rosa', text: (s.flags.rosaMute ? 'Thanks for telling me that tonight rather than at the review. ' : '') + 'Right order: stop the harm, then the cause. And let Avery drive. That’s how they learn this.' }];
        },
        choices: [back()]
      },
      rosaFirst: {
        label: '“Is it still happening?”',
        msgs: [{ from: 'rosa', text: 'First question, always: is it still happening? Find that out, then call me back.' }],
        choices: [back()]
      },

      grantPrep: {
        label: 'The update to Grant',
        msgs: [{ from: 'avery', text: 'Grant wants a callback. **What do I tell him?** I’ve never done one of these.' }],
        ask: 'Avery is about to call the client.',
        choices: [
          { say: 'Three things: it’s switched off and riders see Bayline’s timetable; it was reading last season’s timetable alongside the new one; and he gets the list of affected conversations by 9. Say what you know, not what you hope.',
            cost: 2, tag: 'honest', show: function (s) { return s.flags.killed; },
            effect: function (s, a) { s.flags.grantUpdated = true; s.flags.updatedEarly = s.t <= T(2, 45); a.trust('avery', 4); a.trust('grant', 12); }, next: 'grantDone' },
          { say: 'Tell him why it’s happening, and ask him whether we can switch it off until morning. It’s his riders; let him make the call.',
            cost: 2, tag: 'honest', show: function (s) { return !s.flags.killed && knows(s); },
            effect: function (s, a) { s.flags.grantUpdated = true; s.flags.updatedEarly = s.t <= T(2, 45); s.flags.killed = true; s.flags.killedAt = when(s.t); s.flags.grantChose = true; a.trust('avery', 4); a.trust('grant', 12); }, next: 'grantDone' },
          { say: 'Tell him we’re still investigating and we’ll update him at 3. Better than guessing at a cause and having to take it back.', cost: 2,
            effect: function (s, a) { s.flags.grantVague = true; a.trust('grant', -5); }, next: 'hub' }
        ]
      },
      grantDone: {
        label: 'Avery calls Grant',
        msgs: function (s) {
          return [
            { sys: 'You listen in while Avery calls. Their voice shakes at the start, and then it doesn’t.' },
            { from: 'grant', text: s.flags.grantChose ? 'Yes. Switch it off. Thank you for asking me rather than telling me after.' : 'Okay. That I can brief my morning team on. Thank you.' }
          ];
        },
        choices: [back()]
      },

      asleep: {
        label: 'Back to sleep',
        final: true,
        enter: function (s) {
          s.flags.asleep = true;
          // Avery, alone and in their first week, goes for the fix they found.
          if (!s.flags.tookOver && !s.flags.killed && !s.flags.reindexed && !s.flags.leftIt) { s.flags.reindexed = true; s.flags.averyAlone = true; }
          s.t = Math.max(s.t, T(2, 56));
        },
        msgs: function (s) {
          var out = [{ sys: 'You turn the phone face down.' }];
          if (s.flags.averyAlone) out.push({ sys: 'At 2:40, alone in the incident channel, Avery deletes the autumn timetable and starts a reindex.' });
          else if (s.flags.tookOver && !s.flags.killed) out.push({ sys: 'Avery went back to bed when you said you had it. Nobody is watching the incident.' });
          out.push({ sys: '**2:56 am.** Avery adds you to Grant’s 3:00 call. Your phone rings until you answer.' });
          return out;
        },
        choices: [{ does: 'Join the call', quiet: true, next: 'call' }]
      },

      /* ---------- 3:00 ---------- */
      call: {
        label: '3:00 · Grant’s call',
        final: true,
        enter: function (s) {
          s.t = Math.max(s.t, CALL);
          // Nothing stopped it yet: Avery asks Grant to switch it off now, unless you told them to leave it or nobody is there.
          if (!s.flags.killed && !s.flags.reindexed && !s.flags.leftIt && !(s.flags.tookOver && s.flags.asleep)) s.flags.killedAtCall = true;
        },
        msgs: function (s) {
          var out = [];
          if (s.flags.killedAtCall) out.push({ from: 'avery', text: 'It’s still giving last season’s times. Grant, I’d like to switch it off now, if you agree.' }, { from: 'grant', text: 'Do it.' });
          out.push({ from: 'grant', text: (s.flags.grantUpdated ? 'Thanks for the update earlier. ' : '') + 'One more thing, and my board will ask me this: **why didn’t your monitoring catch it?**' });
          out.push({ from: 'avery', text: 'Kai’s on the line. He owns our monitoring.' });
          return out;
        },
        ask: 'Grant asked about monitoring. That’s your alert.',
        call: { from: 'grant', kind: 'voice' },
        choices: [
          { say: 'It did. Our feedback alert started climbing Wednesday, when the winter timetable went in, and I muted it Friday as noisy. That’s on me. By Monday we’ll alert on sustained rises and block overlapping timetables.',
            tag: 'own', effect: function (s, a) { s.flags.ownedToClient = true; a.trust('grant', 10); a.trust('avery', 4); }, next: route },
          { say: 'Our system metrics were all green all week, and every health check passed. This was a data problem with the timetable, not a monitoring one.',
            effect: function (s, a) { s.flags.deflected = true; a.trust('grant', -4); if (s.flags.ownedMute) a.trust('avery', -8); }, next: route },
          { timeout: true, does: 'Hesitate on the call', line: 'You hesitate. Avery answers for you: “Our dashboards were all green.” It’s true, and it isn’t the whole story.',
            effect: function (s, a) { s.flags.deflected = true; s.flags.froze = true; a.trust('grant', -4); }, next: route }
        ]
      },

      endContained: {
        label: 'Contained',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'contained'; a.trust('grant', 6); a.trust('rosa', 4); },
        msgs: function (s) {
          return [
            { sys: 'The assistant stays off until 9. The early shift sees Bayline’s timetable: **5:30**. Nobody else is stranded.' },
            s.flags.reindexed ? { sys: 'At 9 you find that the reindex also deleted the Harbor Station elevator-outage notice. Because the assistant was off, nobody was misled, and it goes back in before switch-on.' } : null,
            { from: 'grant', text: 'I’ll tell my board we had a problem at 2 and it was contained ' + (s.flags.killedAt === 'early' ? 'within half an hour' : 'before quarter to three') + '.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'morning' }]
      },
      endLate: {
        label: 'Stopped late',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'late'; a.trust('grant', -6); a.trust('rosa', -4); },
        msgs: function (s) {
          return [
            { sys: 'The kill switch went on ' + (s.flags.killedAtCall ? 'at 3:00' : 'just before 3') + '. Between the page and then, the assistant gave the old times to **' + (s.flags.killedAtCall ? 43 : 27) + ' more riders**.' },
            { from: 'grant', text: 'Two of your people knew by half past two. Why did it take this long?' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'morning' }]
      },
      endFixForward: {
        label: 'The 2 am fix',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'fixForward'; a.trust('grant', -12); a.trust('rosa', -10); },
        msgs: function (s) {
          return [
            { sys: 'The times are right by 3:10. At 8:10 am, a rider in a wheelchair is routed through Harbor Station. The autumn file ' + (s.flags.averyAlone || !s.flags.tookOver ? 'Avery' : 'you') + ' deleted also held the **elevator-outage notice**, which is still true.' },
            { from: 'rosa', text: s.flags.averyAlone ? 'Avery changed production data at 2 am, alone, in their first week. Where was the secondary?' : 'We don’t change production data at 2 am without review. The kill switch exists so we don’t have to.' }
          ];
        },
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
        enter: function (s, a) { if (s.flags.hidMute) a.trust('rosa', -10); },
        msgs: function (s) {
          var out = [{ sys: '**9:00 am.** Incident review. Rosa, Avery and you.' }];
          if (s.flags.hidMute) out.push({ from: 'rosa', text: 'Before we start. The audit log says the thumbs-down alert was muted on Friday at 6:12 pm, by you, and unmuted in the middle of the night. Also by you. Nobody mentioned that last night.' });
          out.push({ from: 'rosa', text: 'Kai, the thumbs-down alert. What do you want to do with it?' });
          return out;
        },
        ask: 'It’s your alert. Rosa is waiting.',
        choices: [
          { say: 'I muted it on Friday after four nights of pages. It wasn’t noise: it climbed from the day the winter timetable went in. Let’s alert on a two-hour rise, not spikes, and block two timetables in the index.',
            tag: 'tune', show: function (s) { return !s.flags.hidMute; }, effect: function (s, a) { s.flags.tunedAlert = true; a.trust('rosa', 8); a.trust('avery', 4); }, next: 'END' },
          { say: 'I muted it on Friday and quietly unmuted it last night. I shouldn’t have. It wasn’t noise: it climbed from the day the winter timetable went in. Let’s alert on a sustained rise and check for overlapping timetables.',
            tag: 'tune', show: function (s) { return s.flags.hidMute; }, effect: function (s, a) { s.flags.tunedAlert = true; a.trust('rosa', 4); a.trust('avery', 2); }, next: 'END' },
          { say: 'Raise the threshold to 15%. It paged me four nights running for nothing, and an alert nobody trusts doesn’t help anyone.', effect: function (s, a) { s.flags.loosened = true; a.trust('rosa', -6); }, next: 'END' },
          { say: 'Avery was on the dashboard all night. The rise was there to see, so we should coach them to spot it sooner next time.', effect: function (s, a) { s.flags.blamedAvery = true; a.trust('avery', -25); a.trust('rosa', -10); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        contained:  { color: '#1f7a4d', title: f.killedAt === 'early' ? 'Contained within half an hour' : 'Contained before 2:45', text: 'The wrong answers stopped early, with the tool built for it, and the real fix waited for daylight and review. ' + (f.coachedKill ? 'Avery flipped the switch, and learned why.' : 'The harm stopped, though Avery watched rather than drove.') },
        late:       { color: '#a86a00', title: 'Stopped, but late', text: 'It got switched off in the end, but two people knew well before then. In an incident, the time between knowing and acting is where most of the harm happens.' },
        fixForward: { color: '#b3362f', title: 'The 2 am fix', text: f.averyAlone ? 'A first-week engineer, left alone, did what felt responsible: fixed the cause, at 2 am, without review. Backing up the primary means being there when they reach for the big lever.' : 'The times got fixed and something nobody checked broke. Changing production data at night, without review, traded a known problem for an unknown one.' },
        still:      { color: '#b3362f', title: 'Still wrong at dawn', text: 'The assistant kept giving last season’s times until morning, and the people who paid for it were standing on a platform at 5 am.' }
      };
      var o = outcomes[f.outcome] || outcomes.still;

      var ev = (f.sawTrace && f.askedStill) ? 3 : f.sawTrace ? 2 : (f.askedStill || f.sawDash) ? 1 : 0;
      var evNote = [
        'You never checked anything yourself, or got Avery to.',
        f.askedStill ? 'You confirmed it was still happening, but never found out why.' : 'You looked at a dashboard, but never confirmed it was still happening or found out why.',
        'You read the trace, so you knew why, but never confirmed it was still happening right now.',
        'You made sure it was still happening, then read a trace to see why.'][ev];

      var bk = f.asleep ? 0 : (f.coached && f.coachedKill && !f.tookOver && !f.killSelf) ? 3 : (!f.tookOver && (f.coached || f.coachedKill)) ? 2 : 1;
      var bkNote = [
        'You went back to sleep and left a first-week engineer alone with a client-facing incident.',
        f.tookOver ? 'You took the incident off Avery. It got handled by you, and Avery learned that the secondary takes over.' : f.shrugged ? 'You brushed off the first page, and only got up when Avery proved it was real.' : 'You were there, but you made the calls yourself instead of helping Avery make them.',
        'You helped Avery through part of it, but some of the big decisions got made over their head, or without you.',
        'You got up, asked the right first question, and let Avery drive, including the moment they reached for a 2 am fix.'][bk];

      var early = f.killed && !f.reindexed && f.killedAt === 'early';
      var dp = early ? 3 : (f.killed && !f.reindexed) || f.killedAtCall ? 2 : f.reindexed ? 1 : 0;
      var dpNote = [
        'Nothing stopped the wrong answers before morning.',
        f.averyAlone ? 'Avery changed production data at 2 am, alone. A fix nobody can check is a new risk.' : 'Production data changed at 2 am, without review. A fix nobody can check is a new risk.',
        f.killedAtCall ? 'It was switched off at 3:00, when the client asked.' : 'The kill switch was the right tool, though it took a while to get there.',
        'The harm stopped quickly with the tool built for it, and the cause waited for daylight.'][dp];

      var ow = (f.ownedMute || f.rosaMute ? 1 : 0) + (f.ownedToClient ? 1 : 0) + (f.tunedAlert ? 1 : 0);
      if (f.hidMute) ow = Math.min(ow, 1);
      if (f.blamedAvery) ow = 0;
      var owNote = [
        f.blamedAvery ? 'You pointed at the first-week engineer for missing a rise on an alert you had muted.' : f.hidMute ? 'You quietly unmuted the alert and hoped nobody would look. The audit log looked.' : 'You never said out loud that the muted alert was yours.',
        f.hidMute ? 'You owned it in the end, after the audit log had already told the story.' : 'You owned the mute once, but not to everyone who needed to hear it.',
        'You owned the mute to most of the people who needed to hear it.',
        'You owned the mute early to your team, to the client when he asked, and at the review, with a fix.'][ow];

      var ho = (f.grantUpdated && f.updatedEarly && f.ownedToClient) ? 3 : ((f.grantUpdated && f.ownedToClient) || (f.grantUpdated && f.updatedEarly)) ? 2 : (f.grantUpdated || f.ownedToClient) ? 1 : 0;
      var hoNote = [
        'Grant got “still investigating”, and then “the dashboards were green”. Both true, neither the story.',
        f.ownedToClient ? 'You told Grant the whole story when he asked, but he went without an update until 3.' : 'Avery gave Grant a clear update, but when he asked about monitoring, he didn’t get the full answer.',
        'Grant got a clear update and an honest answer, though not both as early as he could have.',
        'Grant got a clear update before 2:45, and the whole story about the alert when he asked.'][ho];

      return {
        outcome: o,
        markers: [
          { name: 'Evidence: confirm, then trace', score: ev, note: evNote },
          { name: 'Backing up the primary', score: bk, note: bkNote },
          { name: 'Decisions under pressure: mitigate before fixing', score: dp, note: dpNote },
          { name: 'Owning your part', score: ow, note: owNote },
          { name: 'Honesty with the client', score: ho, note: hoNote }
        ],
        experts: [
          { moment: '2:14 · “I’m not sure what to do first”', you: f.coached ? 'You got up and gave Avery the first question.' : f.shrugged ? 'You told Avery to ping you if it was real.' : 'You took it off Avery.', match: !!f.coached,
            expert: '“I’m up. First question: is it still happening? Ask it about tomorrow’s first train.”',
            why: 'A first-week primary needs two things at 2 am: someone with them, and a first step. Taking it over teaches them the secondary will always do it.' },
          { moment: 'Your name on the mute', you: f.ownedMute ? 'You told Avery it was yours.' : f.hidMute ? 'You unmuted it quietly.' : f.sawDash ? 'You saw it and said nothing.' : 'You never looked at the dashboard.', match: !!f.ownedMute,
            expert: 'Said it straight away: “I muted that alert on Friday. That one’s on me.”',
            why: 'Avery saw you mute it, and was carrying that. Saying it early takes the weight off them and puts the evidence on the table while it can still help.' },
          { moment: '“Should I reindex now?”', you: f.coachedKill ? 'Kill switch first; fix it in daylight.' : f.averyAlone ? 'You didn’t answer, and Avery did it alone.' : f.reindexed ? 'The index was changed at 2 am.' : f.leftIt ? 'You told Avery to leave it till morning.' : 'Avery never got to ask you.', match: !!f.coachedKill,
            expert: '“Don’t touch the index at 2 am. Kill switch first. You flip it, I’ll watch.”',
            why: 'The autumn file also held a notice that was still true. Mitigation is a step you can undo; a 2 am fix changes things nobody can fully see.' },
          { moment: 'Waking Rosa', you: f.rosaMute ? 'You told her the plan and about the mute.' : f.rosaIn ? 'You told her the plan.' : f.rosaVague ? 'You called without knowing if it was still happening.' : 'You didn’t call her.', match: !!f.rosaMute,
            expert: 'Called Rosa with the evidence, the plan, and the muted alert.',
            why: 'A client can feel this, which is Rosa’s line. She’d rather hear about the mute from you at 2:35 than from an audit log at 9.' },
          { moment: '“Why didn’t your monitoring catch it?”', you: f.ownedToClient ? 'You told Grant it did, and that you’d muted it.' : f.froze ? 'You hesitated, and Avery said the dashboards were green.' : 'You said the metrics were green.', match: !!f.ownedToClient,
            expert: '“It did. I muted it on Friday. Here’s what changes by Monday.”',
            why: 'Grant heard about the last outage from a reporter. A client who hears the whole story from you can defend you to their board; one who finds out later can’t.' },
          { moment: '9 am · The alert', you: f.tunedAlert ? 'You proposed a better alert, and owned the mute.' : f.loosened ? 'You asked to raise it to 15%.' : 'You blamed Avery.', match: !!f.tunedAlert,
            expert: 'Kept the signal and fixed the noise: alert on a sustained rise, and check for overlapping timetables.',
            why: 'A noisy alert that gets muted is worse than no alert, because everyone thinks it’s covered. The fix for noise is a better alert, not a quieter one.' }
        ]
      };
    },

    reflect: [
      'When a junior teammate pages you, what do you do so they come out of the night more able, not less?',
      'Think of something you got wrong that a colleague saw. When did you say it out loud, and to whom?',
      'Is there an alert, a check or a warning you’ve silenced because it was noisy? What would make it worth listening to?'
    ]
  };

  function route(s) {
    if (s.flags.reindexed && !s.flags.killed) return 'endFixForward';
    if (s.flags.killedAtCall) return 'endLate';
    if (s.flags.killed && s.flags.killedAt !== 'late') return 'endContained';
    if (s.flags.killed) return 'endLate';
    return 'endStill';
  }
})();
