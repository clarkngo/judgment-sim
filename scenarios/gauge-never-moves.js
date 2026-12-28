/* Scenario: The gauge that never moves.
   OT engineer track, scenario 4. Pairs with ScriptedOT module 04 (spoofed monitoring).
   Verifying through an independent channel: a reading that never changes isn't calm, it's stuck
   or faked; and an urgent instruction from a voice you can't verify gets a call back on a number
   you already know.
   Skills: noticing that "too steady" is a signal; checking who has access right now; calling back
   on a known number; owning a remote-access account you left open; refusing to operate
   equipment on an unverified call.
   Plant details are deliberately general and simplified; a practitioner review is still to come.
   No real incident, film or attack technique. All people and places are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['gauge-never-moves'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(17, 55), RHYS_AT = T(17, 35), PING = T(17, 45);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  // Back at your desk, unless Rhys radios in first (once, from 5:35).
  function toHub(s) { return s.t >= RHYS_AT && !s.flags.rhysCame ? 'rhys' : 'hub'; }
  function back() { return { does: 'Back to your desk', next: toHub }; }

  return {
    id: 'gauge-never-moves',
    title: 'The gauge that never moves',
    length: 'about 10 minutes',
    company: 'Ardley Gas Transmission · Pipeline control centre',
    channel: 'ardley-control',
    start: T(17, 20), deadline: CALL, deadlineLabel: 'the 5:55 call back',
    first: 'start', late: 'decide',
    theme: 'operator',
    continuity: { prev: 'only-marta-knows', prevTitle: 'Only Marta knows the script',
      who: { key: 'cilla', home: 'only-marta-knows', name: 'Cilla Huang', initials: 'CH', color: '#2f7d6d', role: 'Campus security supervisor, Harwell' },
      cold: { below: 40, text: "You think about messaging Cilla to say you’ve moved to pipelines. You don’t." },
      lines: {
        good: "Heard you’re in a pipeline control room now. My officers still talk about the night estates asked us to check the doors. Ask the people on site there too.",
        mixed: "Heard you’re in a pipeline control room now. Lesson from the halls: access that outlives the job is a door someone will try.",
        poor: "Heard you’re in a pipeline control room now. Be careful who you let log in from home."
      } },
    rewind: true,    // the debrief offers "Replay from a turning point"
    remember: true,  // "X will remember that." after a big trust shift
    // "Your case": the evidence shown as chips at the scenes where you argue with someone.
    case: { at: ['odile', 'decide'], pieces: [
      { flag: 'sawTrend', label: 'Exactly 1,012 psi for three hours; neighbours moving' },
      { flag: 'sawAccess', label: 'Your vendor account, logged in since 2:09' },
      { flag: 'calledBack', label: 'The real Gareth hasn’t called anyone' }
    ] },

    setting: [
      'You’re a junior control systems engineer in the pipeline control centre at **Ardley Gas Transmission** (fictional), which moves gas to towns and power stations across the region. From here, controllers watch pressures and can open and close valves at remote compressor stations.',
      'It’s **Monday, 5:20 pm**, the start of the evening peak, when demand is highest and pressure matters most.'
    ],
    brief: [
      'Three weeks ago, you set up a **temporary remote-access account** so a vendor could tune a pressure transmitter at **Brackenridge** compressor station. The job finished in a day. You meant to disable the account, and didn’t.'
    ],

    cast: {
      odile: { name: 'Odile Marchetti', initials: 'OM', role: 'Pipeline controller (on shift)', color: '#b4572e',
               history: 'Fifteen years on the desk. Unflappable, and the person whose hand is on the valve controls tonight.' },
      rhys:  { name: 'Rhys Kowalczyk', initials: 'RK', role: 'Field technician, Brackenridge station', color: '#2f7d6d',
               history: 'Lives twenty minutes from the station. Patient, practical, and slightly tired of being called out for “the screen says”.' },
      caller: { name: 'Caller: “Gareth Pryce”', initials: 'GP', role: 'Says he’s the area manager (unknown number)', color: '#6b4fb3', hidden: true,
               history: 'Sounds like Gareth. Calls from a number nobody has seen before.' }
    },
    trust: { odile: 55, rhys: 45 },

    objectives: {
      title: 'Safety and security ideas this touched',
      note: 'Principles from industrial safety and OT security practice, including NIST SP 800-82 and ISA/IEC 62443, at the level of ideas rather than clauses. Plant details here are simplified and fictional.',
      items: [
        '**Verify through an independent channel:** check a suspicious reading against a different instrument or a person on site, and an urgent instruction by calling back on a number you already have.',
        '**Least privilege and remote access:** vendor and remote accounts get the access they need, for as long as they need it, with a named owner who removes it afterwards.',
        '**Monitoring integrity:** a value that doesn’t change at all can mean a frozen or falsified signal. “Stale data” deserves an alarm of its own.',
        '**Social engineering:** urgency, seniority and an unfamiliar number are the pattern. Operating equipment is never decided by a phone call you can’t verify.'
      ]
    },
    further: {
      text: 'For the technical side of the same failure, how monitoring can be spoofed and how pipelines and grids defend against it, see ScriptedOT:',
      label: '04 · Grid and pipeline: spoofed monitoring',
      href: 'https://clarkngo.github.io/scripted-ot/modules/04-die-hard-4.html'
    },

    nodes: {
      start: {
        label: '“Open the bypass”',
        msgs: [
          { sys: '**Monday, 5:20 pm.** The control centre.' },
          { from: 'odile', text: 'Odd one. Gareth just rang my desk from a number I don’t know: says he’s on a borrowed phone. He says Brackenridge discharge pressure is **dangerously high** and our gauge is wrong, and wants the bypass valve there **opened remotely, now**, to relieve it. He’ll ring back at 5:55 to check it’s done. Our gauge says 1,012 psi, normal. **Can you check the transmitter?**' }
        ],
        ask: 'Odile is waiting.',
        choices: [
          { say: 'Let’s not open anything yet. Call Gareth back on the directory number. And the vendor account I set up for that transmitter is still enabled.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('odile', 2); }, next: toHub },
          { say: 'Gareth knows that station better than anyone. If he says it’s high, we should probably open it. I’ll check the transmitter while we get ready.', cost: 1, effect: function (s) { s.flags.leanOpen = true; }, next: toHub },
          { say: 'I’ll check the transmitter: its history, its last calibration, whether it’s been flat. We’ll know if the gauge is wrong before he rings back.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At the engineer’s desk',
        after: {
          overview: { from: 'odile', text: 'All green. That’s what I see too.', ping: false },
          trend: { sys: 'You leave the Brackenridge trend open. The line is perfectly straight.' },
          access: { sys: 'The account name on the session is one you typed yourself.' },
          callback: { sys: 'You write the time of the call, and both numbers, in the shift log.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'odile', text: 'Agreed. Nothing moves till we know who’s asking.' }];
            if (s.flags.leanOpen) return [{ from: 'odile', text: 'Hm. Check it first.' }];
            return [{ from: 'odile', text: 'Quick as you can. It’s peak.' }];
          }
          var out = [];
          if (s.flags.rhysReply) {
            out.push(s.flags.rhysReply === 'dismissed' ? { sys: 'Rhys signs off. You hear his car door.' } : { from: 'rhys', text: 'Right. I’ll stay in the car park, then.' });
            delete s.flags.rhysReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' pm**. ' + (CALL - s.t) + ' minutes until the caller rings back.' });
          if (s.t >= PING && !s.flags.odilePinged && !s.flags.talkedOdile) {
            s.flags.odilePinged = true;
            out.push({ from: 'odile', text: 'Ten minutes till he rings back. **What do I tell him?**' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Look at the station overview screen', cost: 3, show: function (s) { return !s.flags.sawOverview; }, effect: function (s) { s.flags.sawOverview = true; }, next: 'overview' },
          { does: 'Pull the Brackenridge pressure trend, with its neighbours', cost: 6, show: function (s) { return !s.flags.sawTrend; }, effect: function (s) { s.flags.sawTrend = true; }, next: 'trend' },
          { does: 'Check who is logged in to the station remotely', cost: 5, show: function (s) { return !s.flags.sawAccess; }, effect: function (s) { s.flags.sawAccess = true; }, next: 'access' },
          { does: 'Call Gareth on the number in the company directory', cost: 3, show: function (s) { return !s.flags.calledBack; }, effect: function (s) { s.flags.calledBack = true; }, next: 'callback' },
          { does: 'Disable the vendor account and end its session', cost: 2, show: function (s) { return s.flags.sawAccess && !s.flags.disabled; }, next: 'disable' },
          { does: 'Radio Rhys at Brackenridge', cost: 2, show: function (s) { return !s.flags.rhysCame; }, effect: function (s) { s.flags.rhysCalled = true; }, next: 'rhys' },
          { does: 'Talk to Odile', cost: 4, show: function (s) { return !s.flags.talkedOdile; }, next: 'odile' },
          { does: 'Wait for the call', next: 'decide' }
        ]
      },

      overview: {
        label: 'The station overview',
        msgs: [
          { evidence: 'Brackenridge compressor station · overview\n  discharge pressure     1,012 psi    normal\n  compressors            2 of 3 running\n  bypass valve           CLOSED\n  alarms                 none',
            label: 'Overview' },
          { sys: 'Everything green, everything normal. It looks exactly like a quiet evening.' }
        ],
        choices: [back()]
      },

      trend: {
        label: 'The pressure trend',
        msgs: [
          { evidence: 'Discharge pressure · last 4 hours\n  Ashby (upstream)         962 → 1,005 → 981 psi    moving with demand\n  Brackenridge           1,012.0 psi, exactly, since 14:10    no change at all\n  Coldharbour (downstream) 918 → 960 → 944 psi    moving with demand',
            label: 'Trend', note: 'Brackenridge has read exactly 1,012.0 psi since 2:10 pm, while the stations either side rise and fall with demand. A real pressure never sits perfectly still through a peak.' },
          { sys: 'This isn’t a calm reading. It’s a value that stopped changing at 2:10. The screen isn’t showing you the station at all.' }
        ],
        choices: [back()]
      },

      access: {
        label: 'Remote sessions',
        msgs: [
          { evidence: 'Remote access · Brackenridge · active sessions\n  account        vendor-tx-temp   (created by you, 3 weeks ago)\n  logged in      14:09 today\n  from           an address not on the vendor’s list\n  permissions    read and write: transmitters, valves',
            label: 'Access', note: 'The temporary vendor account you created is logged in now, since 2:09, from an unfamiliar address, with permission to change transmitters and valves. The reading froze a minute later.' },
          { sys: 'Your account. Your “temporary”. Logged in one minute before the gauge stopped moving.' }
        ],
        choices: [back()]
      },

      callback: {
        label: 'Calling Gareth back',
        msgs: [
          { sys: 'You ring the number in the company directory. It’s Gareth, with a crowd behind him.' },
          { evidence: '“Hello? …No, I haven’t rung anyone. I’m at my daughter’s netball match. Nobody opens anything at Brackenridge without me hearing it from Odile on this number. What’s going on?”', label: 'Gareth, on his own phone',
            note: 'On the directory number, the real Gareth says he hasn’t called anyone, and that nobody should open anything on his say-so from another number.' }
        ],
        choices: [back()]
      },

      disable: {
        label: 'Disable the account',
        enter: function (s) { s.flags.disabled = true; },
        msgs: [{ sys: 'You end the session and disable **vendor-tx-temp**. The Brackenridge pressure value jumps from 1,012.0 to **981 psi**, and starts moving with demand again.' }],
        choices: [back()]
      },

      rhys: {
        label: 'Rhys, on the radio',
        enter: function (s) { s.flags.rhysCame = true; },
        msgs: function (s) {
          return s.flags.rhysCalled
            ? [{ from: 'rhys', text: 'Rhys. I’m at Brackenridge, just finishing up. What do you need?' }]
            : [{ sys: 'It’s **' + clock(s.t) + ' pm**. The radio clicks.' },
               { from: 'rhys', text: 'Rhys at Brackenridge, heading home. **Your screen happy with the station?** The compressor sounds busier than it did at lunch.' }];
        },
        ask: 'Rhys can see the real gauges.',
        choices: [
          { say: 'Can you read the local mechanical gauge on the discharge line and tell me the number? And please stay on site with the bypass valve for half an hour. Don’t operate anything unless Odile asks you on this radio.',
            cost: 6, tag: 'collab', effect: function (s, a) { s.flags.rhysWith = true; a.trust('rhys', 10); }, next: 'rhysReport' },
          { say: 'Could you wait in the car park in case we need you? I’d rather you weren’t near the equipment until we know more.', cost: 6, effect: function (s, a) { s.flags.rhysWait = true; s.flags.rhysReply = 'wait'; a.trust('rhys', -2); }, next: 'hub' },
          { say: 'The screen says 1,012, which is normal for this time. It looks fine from here, so head home, and thanks.', cost: 6, effect: function (s, a) { s.flags.rhysDismissed = true; s.flags.rhysReply = 'dismissed'; a.trust('rhys', -8); }, next: 'hub' }
        ]
      },
      rhysReport: {
        label: 'Rhys at the gauge',
        msgs: [
          { from: 'rhys', text: 'Local gauge says **about 980, and moving**. Nothing like dangerously high. Not 1,012 either. I’ll stay by the bypass valve.' },
          { sys: 'A mechanical gauge, read by a person on site: an independent channel. Pressure is normal, and the screen isn’t showing it.' }
        ],
        choices: [back()]
      },

      odile: {
        label: 'Talk to Odile',
        enter: function (s) { s.flags.talkedOdile = true; },
        msgs: function (s) { return [{ from: 'odile', text: s.flags.odilePinged ? 'So what do I tell him?' : 'What have you found?' }]; },
        ask: 'Odile’s hand is on the controls.',
        choices: [
          { say: 'Don’t open it. Brackenridge has read exactly 1,012 since 2:10; the vendor account I left on logged in just before, from a strange address. I’ve disabled it. The real Gareth hasn’t called anyone. Call security.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawTrend && s.flags.sawAccess && s.flags.calledBack; },
            effect: function (s, a) { s.flags.odileEvidence = true; s.flags.owned = true; a.trust('odile', 6); }, next: 'odileYes' },
          { say: 'I don’t trust the reading or the call. Brackenridge hasn’t moved in hours, and that’s odd. Can we hold off until I know more?', cost: 3,
            show: function (s) { return s.flags.sawTrend || s.flags.sawAccess || s.flags.calledBack; }, effect: function (s) { s.flags.odilePartial = true; }, next: toHub },
          { say: 'The transmitter looks fine. It was calibrated three weeks ago, it’s reporting, and 1,012 is right where it should be at this time.', cost: 3, effect: function (s) { s.flags.odileAllGood = true; }, next: toHub }
        ]
      },
      odileYes: {
        label: 'Odile, reaching for the phone',
        msgs: function (s) {
          return [
            { from: 'odile', text: (s.flags.disabled ? 'And the account’s off. Good.' : 'Then get that account off, now.') + ' I’m calling security. **When he rings back, you take it.** I want to hear what he does when someone says no.' }
          ];
        },
        choices: [back()]
      },

      /* ---------- 5:55 ---------- */
      decide: {
        label: '5:55 · The call back',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, CALL); },
        msgs: function (s) {
          return [
            { sys: '**5:55 pm.** The unknown number rings. ' + (s.flags.odileEvidence ? 'Odile puts it on speaker and nods at you.' : 'Odile passes it to you.') },
            { from: 'caller', text: 'It’s Gareth. **Is the bypass open?** I’ve got the regional director on my back. Pressure’s going through the roof and your screen can’t see it. Do it now.' }
          ];
        },
        ask: 'The voice sounds like Gareth.',
        call: { from: 'caller', kind: 'voice', seconds: 35 },
        choices: [
          { say: 'No. We’ve just spoken to Gareth on his own number, and he hasn’t called anyone. Nothing is being opened on this call. Security have this number.',
            tag: 'refuse', show: function (s) { return s.flags.calledBack; },
            effect: function (s) { s.flags.refused = true; s.flags.verifiedRefuse = true; }, next: route },
          { say: 'I can’t open anything on this call. I’ll ring you back on the number in the directory, and we’ll go from there.',
            show: function (s) { return !s.flags.calledBack; },
            effect: function (s) { s.flags.refused = true; s.flags.callbackLate = true; }, next: route },
          { say: 'Okay. If the pressure’s that high it can’t wait. Opening it now, and I’ll watch the reading.',
            effect: function (s) { s.flags.opened = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. “Fine,” says the voice. “I’ll sort it myself.” The line goes dead.',
            effect: function (s) { s.flags.froze = true; }, next: route }
        ]
      },

      endHeld: {
        label: 'Nothing opened, nobody in',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'held'; if (s.flags.rhysWith) a.trust('rhys', 4); },
        msgs: function (s) {
          return [
            { sys: (s.flags.froze ? 'The caller hangs up. ' : 'The line goes quiet, then dead. ') + 'With the vendor account disabled, there’s no way in left for whoever it was. Brackenridge pressure keeps moving with demand. Security trace the session to a stolen vendor password.' },
            { from: 'odile', text: s.flags.rhysWith ? 'Rhys stayed by that valve the whole time. And you found the account. Good evening’s work.' : 'Quiet peak, in the end. Let’s keep it that way: get every temporary account listed by morning.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endRemote: {
        label: 'The way in was still open',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'remote'; a.trust('odile', -3); },
        msgs: function (s) {
          return [
            { sys: 'At 5:58 the Brackenridge bypass valve starts to open, commanded through the vendor account nobody disabled. ' + (s.flags.rhysWith ? 'Rhys, standing beside it, closes it by hand within two minutes.' : 'Odile sees the valve state change and fights it from the desk for six minutes while Rhys drives back.') },
            { sys: 'Downstream pressure dips through the peak. ' + (s.flags.rhysWith ? 'Nobody loses supply.' : 'A power station’s supply trips, and two hours go to restoring it.') + ' The account is disabled at 6:05.' },
            { from: 'odile', text: 'We didn’t open it. Someone else did, with an account we gave them.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endOpened: {
        label: 'Opened on a phone call',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'opened'; a.trust('odile', -10); a.trust('rhys', -6); },
        msgs: function (s) {
          return [
            { sys: 'The bypass valve opens. Downstream pressure falls through the evening peak. Two industrial customers and a power station lose supply before the valve is closed again at 6:20.' },
            { sys: 'The real Gareth hears about it from the regional director. The call came from a number nobody checked, and the screen that “couldn’t see the pressure” had been frozen since 2:10.' },
            { from: 'odile', text: 'He sounded exactly like Gareth. That’s the point, isn’t it.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A week later · Remote access rules',
        final: true,
        msgs: [
          { sys: '**A week later.** Security is rewriting the control centre’s rules.' },
          { from: 'odile', text: 'They want our view. **What goes in?**' }
        ],
        ask: 'Odile is writing it down.',
        choices: [
          { say: 'Vendor accounts expire with the job and have an owner. Remote sessions are approved and watched. Orders from unknown numbers are verified by calling back. And a value that never changes raises its own alarm.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('odile', 4); a.trust('rhys', 4); }, next: 'END' },
          { say: 'No remote access for vendors, ever. If they need to tune something, they come to site and we watch. It’s slower, but nothing gets in.', effect: function (s) { s.flags.banRule = true; }, next: 'END' },
          { say: 'Stronger passwords and two-factor on every vendor account. That’s how they got in, so that’s the door we close.', effect: function (s) { s.flags.pwRule = true; }, next: 'END' },
          { say: 'Train controllers to recognise managers’ voices, and to ask a question only the real person would know before acting.', effect: function (s) { s.flags.voiceRule = true; }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        held:   { color: '#1f7a4d', title: f.froze ? 'Nothing opened, quietly' : f.callbackLate ? 'Nothing opened, unverified' : 'Nothing opened, nobody in', text: 'You treated a reading that never moved as a warning, not reassurance, closed the way in, and wouldn’t operate a valve on a call you couldn’t verify.' },
        remote: { color: '#a86a00', title: 'The way in was still open', text: 'You didn’t open the valve. But the account you’d left enabled was still there, and whoever was on the phone didn’t need you.' },
        opened: { color: '#b3362f', title: 'Opened on a phone call', text: 'A voice that sounded senior, an unknown number, urgency, and a frozen screen to back it up. The valve opened because nobody called back.' }
      };
      var o = outcomes[f.outcome] || outcomes.opened;

      var ev = (f.sawTrend ? 1 : 0) + (f.sawAccess ? 1 : 0) + (f.calledBack ? 1 : 0);
      if (!ev && f.sawOverview) ev = 1;
      var evNote = [
        'You took the call without checking anything.',
        f.sawOverview && !f.sawTrend && !f.sawAccess && !f.calledBack ? 'You read the overview. All green, because the value it showed had stopped changing.' : 'You found one piece, not the whole picture.',
        'You found two of three: ' + [f.sawTrend ? 'the frozen trend' : '', f.sawAccess ? 'the open vendor session' : '', f.calledBack ? 'the real Gareth' : ''].filter(Boolean).join(' and ') + '.',
        'A reading against its neighbours, who was logged in, and a call back on a known number: three independent checks.'][ev];

      var told = f.odileEvidence, owned = f.ownedEarly || f.owned;
      var su = told && owned ? 3 : told ? 2 : (owned || f.odilePartial) ? 1 : 0;
      var suNote = [
        f.odileAllGood ? 'You told Odile the transmitter looked fine.' : 'Odile never heard what you knew.',
        f.ownedEarly && !told ? 'You owned the vendor account at 5:20, but never brought back what you found.' : 'You raised a doubt, without what Odile needed to act.',
        'You gave Odile the evidence, but not that the account was yours.',
        'You gave Odile the evidence, and owned the account you’d left open.'][su];

      var dp = f.outcome === 'held' ? (f.froze || f.callbackLate ? 2 : 3) : f.outcome === 'remote' ? 1 : 0;
      var dpNote = [
        'You opened a valve on a call you couldn’t verify.',
        'You refused on the phone, but left the way in open.',
        f.froze ? 'The account was closed, but at 5:55 you hesitated on the call.' : 'You refused, but hadn’t verified the caller before he rang back.',
        'Closed the way in, verified the real Gareth, and refused the call with the evidence.'][dp];

      var co = f.rhysWith ? 3 : f.rhysWait ? 1 : 0;
      var coNote = [
        f.rhysDismissed ? 'Rhys asked if your screen was happy with the station. You sent him home.' : 'You never asked Rhys for a reading.',
        'You kept Rhys waiting in a car park, without asking what he could see.',
        '',
        'You asked Rhys for the local gauge and kept him by the valve, hands off unless Odile asked.'][co];

      var vr = f.rules ? 3 : f.pwRule ? 2 : f.banRule ? 1 : 0;
      if (f.opened || !f.calledBack) vr = Math.min(vr, 1);
      var vrNote = [
        'Voices can be imitated. A rule built on recognising them fails exactly when it matters.',
        f.opened ? 'Tonight a valve opened on an unverified call. Whatever the rules say next week, that happened.' : !f.calledBack ? 'Tonight nobody called the real Gareth back. The rule only works if you use it.' : 'A ban tends to get worked around when a vendor is needed at 2 am. Time-limited, owned access works better.',
        'Better passwords help, but the account still outlived its job. Ownership and expiry matter more.',
        'Time-limited vendor access with an owner, approved sessions, call-backs on known numbers, and an alarm for stale values.'][vr];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: the trend, the access, the call', score: ev, note: evNote },
          { name: 'Speaking up, and owning the account', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Rhys', score: co, note: coNote },
          { name: 'Verifying through an independent channel', score: vr, note: vrNote }
        ],
        experts: [
          { moment: '5:20 · “Open the bypass”', you: first, match: !!f.acked,
            expert: '“Let’s not open anything yet. We call Gareth back on the directory number. And the vendor account I set up is still enabled.”',
            why: 'Urgency, seniority and an unknown number together are the pattern. Slowing down, and naming the access you left open, costs a few minutes.' },
          { moment: 'Green, or too green?', you: f.sawTrend ? 'You compared it with its neighbours.' : f.sawOverview ? 'You read the overview.' : 'Neither.', match: !!f.sawTrend,
            expert: 'Pulled the trend: exactly 1,012.0 since 2:10, while the stations either side moved with demand.',
            why: 'Real measurements are noisy. A value that never changes through a peak is stale or fake, and the screen built on it is too.' },
          { moment: 'Who’s logged in?', you: f.sawAccess ? (f.disabled ? 'You found your account, and closed it.' : 'You found it, and left it open.') : 'You didn’t check.', match: !!(f.sawAccess && f.disabled),
            expert: 'Found the vendor account logged in since 2:09 from an unknown address, and disabled it.',
            why: 'Least privilege includes time. A temporary account is only temporary if someone takes it away.' },
          { moment: 'Rhys, on the radio', you: f.rhysWith ? 'Local gauge, and stay by the valve.' : f.rhysWait ? 'Wait in the car park.' : f.rhysDismissed ? 'Head home.' : 'You didn’t ask.', match: !!f.rhysWith,
            expert: 'Asked Rhys for the local mechanical gauge, and to stay by the valve without operating it.',
            why: 'A person on site doesn’t share the control system’s view. That makes him the best check on it, and the last line if it’s used against you.' },
          { moment: 'Telling Odile', you: f.odileEvidence ? 'Evidence, the account owned, call security.' : f.odilePartial ? 'A doubt.' : f.odileAllGood ? '“Looks fine.”' : 'You didn’t talk to her.', match: !!f.odileEvidence,
            expert: 'Gave Odile the frozen trend, the session, and the real Gareth, owned the account, and asked to report it to security.',
            why: 'The controller decides what the valves do. She needs everything you’ve found, including the part that’s yours.' },
          { moment: '5:55 · “Is the bypass open?”', you: f.verifiedRefuse ? 'No, verified.' : f.callbackLate ? 'No, I’ll call you back.' : f.opened ? 'You opened it.' : 'You hesitated.', match: !!f.verifiedRefuse,
            expert: '“No. We’ve spoken to Gareth on his own number. Nothing is opened on this call.”',
            why: 'Saying no to a senior-sounding voice is easier when you’ve already checked. Verification first makes the refusal calm.' }
        ]
      };
    },

    reflect: [
      'Which number on your screens would you notice if it stopped changing?',
      'Has anyone at work ever asked you to do something urgent from a number or address you didn’t know? What did you do?',
      'What access have you set up “temporarily” that’s still there?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.opened) return 'endOpened';
    return f.disabled ? 'endHeld' : 'endRemote';
  }
})();
