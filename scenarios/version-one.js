/* Scenario: Version one.
   The capstone: launch day for a whole system. Every part passes its own checks; the
   failure is where two parts meet. Skills: testing the whole journey, including the
   unhappy path, on a real device; finding everyone affected; owning your side of a seam;
   choosing between a tested fix and a switch-off; telling the client; and changing how
   the team tests, not just this bug.
   All people and companies are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['version-one'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var LAUNCH = T(11, 0), PING = T(10, 0);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function backToDesk() { return { does: 'Back to your desk', next: 'hub' }; }
  function knows(s) { return s.flags.sawPhone || s.flags.sawTraces; }

  return {
    id: 'version-one',
    title: 'Version one',
    length: 'about 12 minutes',
    company: 'Harrow Digital · Claimwise',
    channel: 'claimwise-launch',
    start: T(9, 50), deadline: LAUNCH, deadlineLabel: 'the 11:00 launch',
    first: 'start', late: 'launch',
    rewind: true,  // the debrief offers "Replay from a turning point"
    // Continuity: Dana, your first manager, texts you before this scenario, depending on how
    // your latest run of the previous one ended (or doesn't reply, if you lost her trust).
    continuity: { prev: 'walk-me-through', prevTitle: 'Walk me through this', who: { key: 'dana', home: 'demo-at-3', name: 'Dana Okafor', initials: 'DO', color: '#b4572e', role: 'Your first manager, at Harborline' }, cold: { below: 40, text: "You told Dana it’s launch week. She read it, and hasn’t replied." },
      lines: {
        good: "Launch week? You owned that review at Kestrel instead of hiding behind the tests. A launch needs the same thing.",
        mixed: "Launch week? You got through the Kestrel review. Next time, understand it before someone asks you to explain it.",
        poor: "Launch week? The Kestrel review sounded hard. Before 30,000 people get it, look at it the way one of them will."
      } },
    remember: true,  // "X will remember that." after a big trust shift
    // "Your case": the evidence shown as chips at the scenes where you argue with someone.
    case: { at: ["theo", "dee", "launch"], pieces: [
      { flag: 'sawDash', label: "Every test and the demo pass" },
      { flag: 'sawPhone', label: "Your phone said “approved” for a doubted claim" },
      { flag: 'sawTraces', label: "Five pilot members got it too" }
    ] },

    setting: [
      'You’re an engineer at **Harrow Digital**. For six months your team has built **Claimwise** for **Fieldstone Mutual**, a home-insurance co-op. Members photograph storm damage on their phone; an assistant asks follow-up questions and looks up their policy; a background job checks the photos and drafts an estimate, sending anything doubtful to a human adjuster; and a push notification tells the member when it’s done.',
      'Forty members have piloted it since Monday. At **11:00 am** today the newsletter goes to **30,000 members** with the download link.'
    ],
    brief: [
      'Last month you wrote the check that sends doubtful claims to an adjuster. When it does, the background job still finishes with status **“complete”**. You never told Theo, who built the notifications, that “complete” can mean “a person still has to look at this”.'
    ],

    cast: {
      dee:   { name: 'Dee Achebe', initials: 'DA', role: 'Member services manager, Fieldstone Mutual (client)', color: '#6b4fb3',
               history: 'Her team answers the phones when anything goes wrong. She argued for the app at Fieldstone, against people who wanted to wait a year.' },
      theo:  { name: 'Theo Lindqvist', initials: 'TL', role: 'Teammate, built the notifications', color: '#2f7d6d',
               history: 'Sat next to you for the whole project. Got the app onto real phones in a week when everyone said it would take a month.' },
      sofia: { name: 'Sofia Marsh', initials: 'SM', role: 'Head of product, owns the launch', color: '#b4572e',
               history: 'Gave you the guardrail work because you asked for something hard. She showed Fieldstone’s board the demo video last night.' }
    },
    trust: { dee: 45, theo: 60, sofia: 55 },

    nodes: {
      start: {
        label: '“Which is it?”',
        msgs: [
          { sys: '**Thursday, 9:50 am.** Launch day.' },
          { from: 'dee', text: 'A pilot member just called. The app told her **her roof claim was approved**, so she booked a roofer for Saturday. Our adjuster says the claim is still waiting for review. **Which is it?** The newsletter goes to 30,000 members at 11.' },
          { evidence: 'Notification on the member’s phone, 8:41 am\n  Claimwise\n  Good news! Your claim has been approved. We’ll be in touch about payment.', label: 'Member’s screenshot' }
        ],
        ask: 'Dee is on the line.',
        choices: [
          { say: 'Please ask her not to start repairs yet: the adjuster’s review stands. I’ll find out how many members got that message and call you back by 10.', cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; a.trust('dee', 6); }, next: 'hub' },
          { say: 'If the app says approved, it’s approved. It reads the claims system directly, so the adjuster’s view is probably just behind.', cost: 1, effect: function (s, a) { s.flags.trustedApp = true; a.trust('dee', -8); }, next: 'hub' },
          { say: 'Probably a glitch in the notifications. I’ll look into it and get back to you.', cost: 1, effect: function (s, a) { s.flags.vague = true; a.trust('dee', -3); }, next: 'hub' }
        ]
      },

      hub: {
        label: 'Launch morning',
        // One line reacting to the check you just made (see `after` in writing-scenarios.md).
        after: {
          dash: {"from": "sofia", "text": "Have you seen the board’s comments on the demo? Best launch we’ve had.", "ping": false},
          phone: {"sys": "Your phone buzzes on the desk: “Good news! Your claim has been approved.”"},
          traces: {"sys": "Five members who think their claim is paid."},
          retest: {"sys": "Three outcomes, three right messages, on a real phone."}
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'dee', text: 'Okay. I’ll call her now. By 10, please.' }];
            if (s.flags.trustedApp) return [{ from: 'dee', text: 'Our adjuster is looking at the claim right now. It is not approved.' }];
            return [{ from: 'dee', text: 'She’s booked a roofer. “Probably” isn’t much to tell her.' }];
          }
          var out = [{ sys: 'It’s **' + clock(s.t) + ' am**. ' + (LAUNCH - s.t) + ' minutes to launch.' }];
          if (s.t >= PING && !s.flags.sofiaPinged) {
            s.flags.sofiaPinged = true;
            out.push({ from: 'sofia', text: 'The board saw the demo video last night and loved it. Newsletter’s scheduled for 11. **We’re go, right?**' });
          }
          if (s.flags.acked && !s.flags.deeCalled && !s.flags.deeChased && s.t >= T(10, 5)) {
            s.flags.deeChased = true;
            out.push({ from: 'dee', text: 'It’s past 10.' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Check the launch dashboard and rewatch the demo video', cost: 5, show: function (s) { return !s.flags.sawDash; }, effect: function (s) { s.flags.sawDash = true; }, next: 'dash' },
          { does: 'Submit a claim on your own phone with a photo the check should doubt', cost: 15, show: function (s) { return !s.flags.sawPhone; }, effect: function (s) { s.flags.sawPhone = true; }, next: 'phone' },
          { does: 'Pull the traces for all 40 pilot claims', cost: 10, show: function (s) { return !s.flags.sawTraces; }, effect: function (s) { s.flags.sawTraces = true; }, next: 'traces' },
          { does: 'Talk to Theo', cost: 10, show: function (s) { return !s.flags.collab && !s.flags.accused && (!s.visits.theo || (knows(s) && s.visits.theo < 2)); }, next: 'theo' },
          { does: 'Switch push notifications off with the feature flag', cost: 3, show: function (s) { return !s.flags.flagOff; }, next: 'flag' },
          { does: 'Fix it: one message per outcome', cost: 15, show: function (s) { return knows(s) && !s.flags.fixed; }, next: 'fix' },
          { does: 'Call Dee back', cost: 5, show: function (s) { return !s.flags.deeCalled; }, next: 'dee' },
          { does: 'Join Sofia’s launch call', next: 'launch' }
        ]
      },

      dash: {
        label: 'Dashboard and demo',
        msgs: [
          { evidence: 'Claimwise · launch readiness\n  Assistant tool calls      100% succeeded     ● green\n  Policy answers grounded   0.96               ● green\n  Photo check               12% sent to adjuster ● green\n  Background jobs           40 of 40 complete  ● green\n  Push delivered            99.8%              ● green\n  End-to-end tests          38 / 38 pass       ● green',
            label: 'Launch dashboard' },
          { sys: 'The demo video is lovely: a clear photo of a dented gutter, a friendly question about the policy, and **“Good news! Your claim has been approved.”** Every part is green. Every test, and the video, uses a claim that gets approved.' }
        ],
        choices: [backToDesk()]
      },

      phone: {
        label: 'The whole journey, on a phone',
        msgs: [
          { evidence: 'Your test claim\n  Photo: blurry, half of it a neighbour’s fence\n  Assistant: asks about the date of the storm, looks up the policy    ✓\n  Photo check: “needs_adjuster” (image unclear)                        ✓\n  Background job: status complete                                     ✓\n  Your phone buzzes:\n    Good news! Your claim has been approved. We’ll be in touch about payment.',
            label: 'Your test', note: 'A claim the photo check sends to an adjuster still gets “Your claim has been approved”. Each part did its job; the notification fires on “complete”, whatever the outcome.' },
          { sys: 'Every step works. The message is wrong. The job says “complete” whether the claim was approved or sent to a person, and the notification only listens for “complete”.' }
        ],
        choices: [backToDesk()]
      },

      traces: {
        label: 'Every pilot claim',
        msgs: function (s) {
          return [
            { evidence: 'Pilot claims since Monday (40)\n  outcome              count   push sent\n  approved              35     “approved”   ✓\n  needs_adjuster         5     “approved”   ✗\n\n  needs_adjuster: claims 1042, 1057, 1063, 1071, 1088',
              label: 'Pilot traces', note: 'Five of forty pilot members were told “approved” for claims still waiting for an adjuster. Claim numbers 1042, 1057, 1063, 1071 and 1088.' },
            { sys: s.flags.sawPhone ? 'Your test wasn’t a one-off. Five real members got it, and one has already booked a roofer.' : 'Every claim the photo check doubted got the same “approved” message. Five members, not one.' }
          ];
        },
        choices: [backToDesk()]
      },

      theo: {
        label: 'Talk to Theo',
        msgs: function (s) { return [{ from: 'theo', text: s.visits.theo === 1 ? 'Morning! Big day. What’s up?' : 'Back again. Find something?' }]; },
        ask: 'Theo built the notifications. You built the check.',
        choices: [
          { say: 'The push says “approved” whenever the job completes, but my photo check completes jobs that need an adjuster too. I never told you “complete” could mean that. Can we fix it together: one message per outcome?',
            cost: 2, tag: 'collab', show: knows, effect: function (s, a) { s.flags.collab = true; a.trust('theo', 10); }, next: 'theoYes' },
          { say: 'Your notification is telling people they’re approved when they’re not. We need it fixed before the newsletter.', cost: 2,
            show: knows, effect: function (s, a) { s.flags.accused = true; a.trust('theo', -12); }, next: 'theoHurt' },
          { say: 'A member says the app told her she was approved when she wasn’t. Any idea what’s happening?',
            show: function (s) { return !knows(s) && !s.flags.theoVague; }, effect: function (s) { s.flags.theoVague = true; }, next: 'theoShrug' }
        ]
      },
      theoYes: {
        label: 'Theo’s side of it',
        msgs: [{ from: 'theo', text: 'Oh. The spec said “notify the member when processing is done”, and done meant approved in every test we had. Yes. Two messages: “approved” and “an adjuster will review your photos within two days”. I’ll write it, you check it.' }],
        choices: [backToDesk()]
      },
      theoHurt: {
        label: '“It did what the spec said”',
        msgs: [{ from: 'theo', text: 'It does exactly what the spec says: notify when the job is complete. Nobody told me complete could mean anything else. …What do you need?' }],
        choices: [backToDesk()]
      },
      theoShrug: {
        label: '“Done means approved”',
        msgs: [{ from: 'theo', text: 'The push fires when the job’s done. Done means approved, doesn’t it? All 38 end-to-end tests pass. Run one yourself if you’re worried.' }],
        choices: [backToDesk()]
      },

      flag: {
        label: 'Push switched off',
        enter: function (s) { s.flags.flagOff = true; },
        msgs: [{ sys: 'You turn off the **push_notifications** flag. Members can still see their claim’s status in the app; nothing buzzes their phone. One switch, and you can turn it back on.' }],
        choices: [backToDesk()]
      },

      fix: {
        label: 'One message per outcome',
        enter: function (s) { s.flags.fixed = true; if (s.flags.collab) s.flags.fixedTogether = true; },
        msgs: function (s) {
          return [{ sys: (s.flags.fixedTogether ? 'Theo writes it while you watch' : 'You write it') + ': if the claim is approved, “Good news! Your claim has been approved.” If it needs an adjuster, **“Thanks, we’ve got your photos. An adjuster will review them within two days. Please don’t start repairs yet.”** The unit tests pass.' }];
        },
        ask: 'It’s a small change.',
        choices: [
          { does: 'Run both outcomes on a real phone before calling it done', cost: 10, tag: 'test', effect: function (s) { s.flags.retested = true; }, next: 'retest' },
          { does: 'Ship it. The unit tests pass', next: 'hub' }
        ]
      },
      retest: {
        label: 'Both outcomes, on a phone',
        msgs: [
          { evidence: 'Retest on your phone\n  clear photo     → approved          → “Good news! Your claim has been approved.”     ✓\n  blurry photo    → needs_adjuster    → “An adjuster will review them within two days.” ✓\n  approved, with conditions → (status: approved_conditional) → no message at all ✗', label: 'Retest' },
          { sys: 'A third outcome nobody listed: approved with conditions. The new code sent nothing for it. You add it, and run all three again. All three are right.' }
        ],
        choices: [backToDesk()]
      },

      dee: {
        label: 'Call Dee back',
        enter: function (s) { s.flags.deeCalled = true; s.flags.deeAt = s.t; },
        msgs: [{ from: 'dee', text: 'Go ahead.' }],
        ask: 'Dee needs to know what to tell members.',
        choices: [
          { say: 'Five pilot members were told “approved” on claims still waiting for an adjuster: 1042, 1057, 1063, 1071 and 1088. Our bug, not your adjusters. Could you call them today? We’ll send corrections.',
            tag: 'honest', show: function (s) { return s.flags.sawTraces; }, effect: function (s, a) { s.flags.deeList = true; a.trust('dee', 14); }, next: 'deeYes' },
          { say: 'The app says “approved” whenever our processing finishes, even when an adjuster still has to review it. That’s our bug. I don’t know yet how many pilot members got it. I’ll have the list within the hour.',
            tag: 'honest', show: function (s) { return !s.flags.sawTraces && knows(s); }, effect: function (s, a) { s.flags.deeHonest = true; a.trust('dee', 6); }, next: 'hub' },
          { say: 'It was a one-off display glitch in the app for one member. We’ve found it, and it won’t happen again.',
            effect: function (s, a) { s.flags.deeBluff = true; a.trust('dee', -6); }, next: 'hub' }
        ]
      },
      deeYes: {
        label: 'Dee’s five calls',
        msgs: [{ from: 'dee', text: 'Five, with claim numbers. Thank you. My team will call them before lunch. That’s the difference between a bug and a story in the local paper.' }],
        choices: [backToDesk()]
      },

      /* ---------- 11:00 ---------- */
      launch: {
        label: '11:00 · Go or no-go',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, LAUNCH); },
        msgs: [{ from: 'sofia', text: 'Okay, it’s time. Newsletter is queued for 30,000 members. **Are we go?**' }],
        ask: 'Sofia wants a yes or a no.',
        call: { from: 'sofia', kind: 'video' },  // a live call: answer within about 25 seconds, or the timeout choice happens
        choices: [
          { say: 'Go. The notification now says what actually happened: approved, approved with conditions, or “an adjuster will review it”. I’ve tested all three on a phone.',
            tag: 'go', show: function (s) { return s.flags.fixed && s.flags.retested; }, effect: function (s, a) { s.flags.goClean = true; a.trust('sofia', 8); }, next: route },
          { say: 'Go, with push notifications switched off. Members see the status in the app. Theo and I fix the message next week and test every outcome on a phone.',
            tag: 'go', show: function (s) { return s.flags.flagOff && !(s.flags.fixed && s.flags.retested); }, effect: function (s, a) { s.flags.goClean = true; a.trust('sofia', 4); }, next: route },
          { say: 'Go. We fixed the notification this morning, and the pilot members have been told.',
            show: function (s) { return s.flags.fixed && !s.flags.retested && !s.flags.flagOff; }, effect: function (s) { s.flags.goUntested = true; }, next: route },
          { say: 'Go. Everything’s ready.',
            show: function (s) { return !s.flags.fixed && !s.flags.flagOff; }, effect: function (s) { s.flags.goAsIs = true; }, next: route },
          { say: 'Hold the launch a week. I’d rather test everything again than risk 30,000 members.',
            effect: function (s, a) { s.flags.held = true; a.trust('sofia', -6); }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Sofia: “I’ll take that as a go.” She sends the newsletter.', effect: function (s, a) { s.flags.froze = true; if (s.flags.flagOff || (s.flags.fixed && s.flags.retested)) s.flags.goClean = true; else if (s.flags.fixed) s.flags.goUntested = true; else s.flags.goAsIs = true; a.trust('sofia', -4); }, next: route }
        ]
      },

      endClean: {
        label: 'Launched',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'clean'; a.trust('dee', 6); },
        msgs: function (s) {
          return [
            { sys: 'The newsletter goes out at 11. By Friday, 2,300 members have filed claims. ' + (s.flags.fixed && s.flags.retested ? 'About one in eight hears “an adjuster will review your photos”, and nobody books a roofer for a claim that isn’t approved.' : 'Nobody’s phone buzzes yet, and nobody is told they’re approved when they aren’t.') },
            { from: 'dee', text: s.flags.deeList ? 'All five pilot members called back. Two were annoyed, none were angry. The roofer was cancelled.' : 'Launch is calm. I still have pilot members to sort out, though.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'retro' }]
      },
      endUntested: {
        label: 'Fixed, not tested',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'untested'; a.trust('dee', -6); a.trust('sofia', -4); },
        msgs: [
          { sys: 'The newsletter goes out at 11. Approved and doubtful claims get the right message now. But claims **approved with conditions**, about one in five, get no message at all. By Friday, Dee’s team has 300 calls asking “did my claim go through?”' },
          { from: 'sofia', text: 'The fix was right. Nobody checked what else it touched.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'retro' }]
      },
      endHeld: {
        label: 'Held a week',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'held'; a.trust('sofia', -6); a.trust('dee', -2); },
        msgs: function (s) {
          return [
            { sys: 'Sofia pulls the newsletter. Fieldstone’s board, who loved the video last night, hears that the launch is off.' },
            { from: 'sofia', text: knows(s) ? 'Safe, I’ll give you that. But there was a switch for exactly this. We could have launched with push off.' : 'A week? On a hunch? Did anyone actually test what’s wrong?' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'retro' }]
      },
      endAsIs: {
        label: '“Approved”, 30,000 times',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'asIs'; a.trust('dee', -25); a.trust('sofia', -12); },
        msgs: [
          { sys: 'The newsletter goes out at 11. By Friday, 2,300 members have filed claims, and **about 280 have been told “approved”** for claims still waiting for an adjuster. Some have booked contractors. A local reporter calls Fieldstone on Monday.' },
          { from: 'dee', text: 'I argued for this app for a year. What do I tell 280 people?' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'retro' }]
      },

      retro: {
        label: 'Two weeks later · Version two',
        final: true,
        msgs: [
          { sys: '**Two weeks later.** Planning for version two. Sofia, Theo and you.' },
          { from: 'sofia', text: 'Every part of this passed its own tests. **What do we change so this can’t happen again?**' }
        ],
        ask: 'Sofia is writing it down.',
        choices: [
          { say: 'Test the whole journey: every outcome, end to end, on a real phone. And whoever adds an outcome, like my “needs an adjuster”, tells whoever writes the messages. That was mine.',
            tag: 'system', effect: function (s, a) { s.flags.e2e = true; a.trust('sofia', 6); a.trust('theo', 6); }, next: 'END' },
          { say: 'Add a test for this exact bug, so it can never come back. Every bug we fix gets its own test.', effect: function (s) { s.flags.narrow = true; }, next: 'END' },
          { say: 'More unit tests for each part, so every piece is checked thoroughly before it’s merged.', effect: function (s) { s.flags.units = true; }, next: 'END' },
          { say: 'Theo should own testing the notifications from now on. He built them, so he knows best what can go wrong.', effect: function (s, a) { s.flags.retroBlame = true; a.trust('theo', -20); a.trust('sofia', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        clean:    { color: '#1f7a4d', title: f.fixed && f.retested ? 'Launched, with the right message' : 'Launched, with push switched off', text: 'You tested the whole journey, including the path where things go wrong, found everyone it had already reached, and launched with something you knew was safe.' },
        untested: { color: '#a86a00', title: 'Fixed, not tested', text: 'You found the real problem and fixed it, then shipped the fix on unit tests alone. The one outcome nobody had listed went silent.' },
        held:     { color: '#a86a00', title: 'Held a week', text: f.flagOff || f.fixed ? 'Safe, but you held a launch you’d already made safe.' : 'Holding the launch was safe, and expensive. A switch for the broken part was right there.' },
        asIs:     { color: '#b3362f', title: '“Approved”, 30,000 times', text: 'You launched a system whose parts all passed their tests, and whose message to members was wrong whenever a claim needed a person.' }
      };
      var o = outcomes[f.outcome] || outcomes.asIs;
      var knew = knows(s);

      var ev = (f.sawPhone && f.sawTraces) ? 3 : (f.sawPhone || f.sawTraces) ? 2 : f.sawDash ? 1 : 0;
      var evNote = [
        'You never checked what members actually saw.',
        'You checked the dashboard and the demo video. Both only ever show a claim that gets approved.',
        f.sawPhone ? 'You reproduced it on a phone, but never found the other members it had already reached.' : 'You found the five pilot members from the traces, but never ran the journey yourself to see it.',
        'You ran the unhappy path on a real phone, then pulled every pilot trace to see who else it reached.'][ev];

      var dp = f.goClean ? 3 : f.held ? (knew ? 2 : 1) : f.goUntested ? 1 : 0;
      var dpNote = [
        'You launched as it was, to 30,000 members.',
        f.held ? 'You held the launch without knowing what was wrong.' : 'You shipped a fix tested only by unit tests, which can’t see the phone.',
        'You held the launch. Safe, but a switch for the broken part was right there.',
        f.fixed && f.retested ? 'You fixed it and tested every outcome on a real phone, which found a third outcome nobody had listed.' : 'You launched with the broken part switched off, and left the fix for when it can be tested.'][dp];

      var co = (f.accused || f.retroBlame) ? 0 : (f.collab && f.fixedTogether) ? 3 : f.collab ? 2 : 1;
      var coNote = [
        f.retroBlame ? 'You made notifications Theo’s problem, though the outcome that broke them was yours.' : 'You told Theo his notification was wrong. It did exactly what the spec said.',
        'You didn’t work it through with Theo, so the seam between your parts is still nobody’s.',
        'You owned your side of the seam with Theo, though you didn’t fix it together.',
        'You owned your side of the seam, and fixed it with Theo.'][co];

      var ho = f.deeList ? 3 : f.deeHonest ? 2 : (f.acked && !f.deeBluff) ? 1 : 0;
      var hoNote = [
        f.deeBluff ? 'You told Dee it was a one-off glitch. Five members had it.' : f.trustedApp ? 'You told Dee the app was right and her adjuster was wrong.' : 'Dee never heard back from you.',
        'You protected the member who called, but never called Dee back with what you found.',
        'You told Dee it was your bug, but not who else it reached.',
        'You told Dee it was your bug, and gave her the five claim numbers so her team could call them first.'][ho];

      var sy = f.e2e ? 3 : f.narrow ? 2 : f.units ? 1 : 0;
      var syNote = [
        'You put it on one person. The gap was between two people’s work.',
        'More unit tests check each part harder. This bug lived between the parts.',
        'A test for this bug catches this bug. The next new outcome will slip through the same gap.',
        'You changed how the team tests the whole system, and named your own part in it.'][sy];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: the whole system, not its parts', score: ev, note: evNote },
          { name: 'Decisions under pressure: launch day', score: dp, note: dpNote },
          { name: 'Collaboration at the seam', score: co, note: coNote },
          { name: 'Honesty with the client', score: ho, note: hoNote },
          { name: 'Learning from it', score: sy, note: syNote }
        ],
        experts: [
          { moment: '9:50 · “Which is it?”', you: first, match: !!f.acked,
            expert: '“Please ask her not to start repairs yet: the adjuster’s review stands. I’ll call you back by 10.”',
            why: 'Before you know anything, you can still stop the harm in front of you: a member about to pay a roofer. Then say when the client will hear next.' },
          { moment: 'Everything is green', you: f.sawPhone ? 'You ran a doubtful claim on your own phone.' : f.sawDash ? 'You checked the dashboard and the video.' : 'You didn’t check.', match: !!f.sawPhone,
            expert: 'Submitted a claim with a photo the check should doubt, on a real phone, and read the notification.',
            why: 'Every test, and the demo, used a claim that gets approved. The bug only shows on the unhappy path, and only where two parts meet, on the device the member holds.' },
          { moment: 'Who else got it?', you: f.sawTraces ? 'You pulled all 40 pilot traces.' : 'You didn’t look.', match: !!f.sawTraces,
            expert: 'Pulled the traces for every pilot claim: five members told “approved” for claims waiting on an adjuster.',
            why: 'One phone call is one member. The traces tell you who else is about to book a roofer, and give the client something to act on.' },
          { moment: 'Theo’s notification, your outcome', you: f.collab ? 'You owned your side and asked to fix it together.' : f.accused ? 'You told him his notification was wrong.' : 'You didn’t talk it through.', match: !!f.collab,
            expert: '“My check completes jobs that need an adjuster. I never told you ‘complete’ could mean that. Can we fix it together?”',
            why: 'Each part did what its spec said. The bug was the unwritten agreement between them. Saying your half first makes it a shared problem instead of a blame.' },
          { moment: '11:00 · Go or no-go?', you: f.froze ? 'You hesitated, and Sofia took it as a go.' : f.goClean ? (f.fixed && f.retested ? 'Go, with the fix tested on a phone.' : 'Go, with push switched off.') : f.goUntested ? 'Go, with an untested fix.' : f.held ? 'Hold a week.' : 'Go, as it was.', match: !!f.goClean,
            expert: 'Go, with either a fix tested end to end on a phone, or the push switched off until there is one.',
            why: 'Holding the whole launch for one broken part, or shipping a fix you haven’t seen work, both skip the middle option: switch off the part you can’t vouch for, and launch the rest.' },
          { moment: '“What do we change?”', you: f.e2e ? 'End-to-end tests for every outcome, and telling each other about new ones.' : f.narrow ? 'A test for this bug.' : f.units ? 'More unit tests.' : 'Make it Theo’s job.', match: !!f.e2e,
            expert: 'An end-to-end test for every outcome, on a real phone, before every release; and whoever adds an outcome tells whoever writes the messages.',
            why: 'Version one is where the parts meet for the first time. The lasting fix is to test the system the member uses, and to make the agreements between parts explicit.' }
        ]
      };
    },

    reflect: [
      'Think of something you built from parts that each worked. Where did two parts make an assumption about each other that nobody wrote down?',
      'What’s the unhappy path in what you’re building now? Have you seen it on the device a real user holds?',
      'Looking back across these scenarios: which moment would have been hardest for you at work, and what would you say in the first sentence?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.held) return 'endHeld';
    if (f.goClean) return 'endClean';
    if (f.goUntested) return 'endUntested';
    return 'endAsIs';
  }
})();
