/* Scenario: The date you promised.
   First-time manager track, scenario 2.
   Protecting the team's capacity: a new team lead promised a client a launch date on a sales call
   without asking the team. One person has been working past midnight to hit it, and the
   accessibility checks the contract requires were skipped.
   Skills: looking at hours, not the progress bar; checking what was skipped; finding the team's
   own estimate; owning the promise; asking the person doing the work; offering a phased launch.
   All people and companies are fictional. */
(window.JS_SCENARIOS = window.JS_SCENARIOS || {})['date-you-promised'] = (function () {
  var T = function (h, m) { return h * 60 + m; };
  var CALL = T(10, 37), MATE_AT = T(10, 15), PING = T(10, 30);
  function clock(m) { var h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  function toHub(s) { return s.t >= MATE_AT && !s.flags.mateCame ? 'mateo' : 'hub'; }
  function back() { return { does: 'Back to your desk', next: toHub }; }

  return {
    id: 'date-you-promised',
    title: 'The date you promised',
    length: 'about 10 minutes',
    expert: 'manager',
    company: 'Saltwick Studio · Web team',
    channel: 'harrow-finch-site',
    start: T(10, 0), deadline: CALL, deadlineLabel: 'Gwen’s 10:37 call',
    first: 'start', late: 'decide',
    rewind: true,
    remember: true,
    continuity: { prev: 'the-quiet-one', prevTitle: 'The quiet one',
      who: { key: 'tariq', home: 'the-quiet-one', name: 'Tariq Bashir', initials: 'TB', color: '#2f7d6d', role: 'Engineer at Copperline Software' },
      cold: { below: 40, text: 'You think about messaging Tariq to say you’ve moved to an agency. You don’t.' },
      lines: {
        good: 'Heard you’ve moved to an agency. I lead stand-up on Thursdays now. Still the best thing a manager did for me: you came back and asked.',
        mixed: 'Heard you’ve moved to an agency. The release slipped that week, but nothing was lost. The switch was there.',
        poor: 'Heard you’ve moved to an agency. I don’t really raise things in stand-up any more. Hope your new team does.'
      } },
    case: { at: ['odette', 'decide'], pieces: [
      { flag: 'sawHours', label: 'Mateo: 71 hours last week, working until 3 am' },
      { flag: 'sawAccess', label: 'Accessibility checks skipped; contract requires them' },
      { flag: 'sawScope', label: 'The team estimated three weeks; you promised two' }
    ] },

    setting: [
      'Six weeks ago you became **lead of the four-person web team** at **Saltwick Studio** (fictional), a small design agency. You used to be a designer here.',
      'It’s **Wednesday, 10:00 am**. The new online shop for **Harrow & Finch** (a fictional outdoor-clothing brand) is due to launch **Friday**. Gwen, their head of marketing, calls at **10:37** to confirm; she’s booked the launch ads.'
    ],
    brief: [
      'On the sales call two weeks ago, Gwen asked if Friday was possible. You said **“Absolutely, we’ll make it work”** before asking the team. You told them afterwards.'
    ],

    cast: {
      odette: { name: 'Odette Fairweather', initials: 'OF', role: 'Studio director (your manager)', color: '#b4572e',
                history: 'Built the studio on never missing a launch. Harrow & Finch is its biggest client.' },
      mateo:  { name: 'Mateo Ferraz', initials: 'MF', role: 'Designer and developer (your report)', color: '#2f7d6d',
                history: 'Your old desk-mate. Never says no, and is building the whole checkout.' },
      gwen:   { name: 'Gwen Ashdown', initials: 'GA', role: 'Head of marketing, Harrow & Finch (by phone)', color: '#6b4fb3', hidden: true,
                history: 'Has paid for Friday’s launch ads. Values being told the truth early.' }
    },
    trust: { odette: 55, mateo: 45 },

    objectives: {
      title: 'Management ideas this touched',
      note: 'General practice in leading a team, at the level of ideas.',
      items: [
        '**Ask before you promise.** A date agreed without the people doing the work isn’t a plan; it’s a cost they pay later, usually in evenings.',
        '**Progress bars hide hours.** A project can be “on track” because someone is working nights. Look at time and wellbeing, not just tasks done.',
        '**What gets skipped under pressure is usually quality and safety.** Accessibility, testing and security checks are the first things to go, and the most expensive to put back.',
        '**Change the scope, not the people.** Launching the most important part on time and the rest later is often better for the client too.'
      ]
    },

    nodes: {
      start: {
        label: '“Friday’s fine?”',
        msgs: [
          { sys: '**Wednesday, 10:00 am.** The studio.' },
          { from: 'odette', text: 'Gwen calls at 10:37 to confirm Friday. They’ve bought the ads. **We’re on track, yes?**' }
        ],
        ask: 'Odette is waiting.',
        choices: [
          { say: 'I want to check before I say yes. I promised Gwen Friday without asking the team, so I don’t really know what it’s costing them.',
            cost: 1, tag: 'ack', effect: function (s, a) { s.flags.acked = true; s.flags.ownedEarly = true; a.trust('odette', -2); }, next: toHub },
          { say: 'Yes. The board says 92% done, and the team’s been hitting every sprint goal. Gwen can tell them Friday holds.', cost: 1, effect: function (s, a) { s.flags.promised = true; a.trust('odette', 3); }, next: toHub },
          { say: 'Mostly. A few loose ends I want to go through with the team before Gwen calls, so I can give you a straight yes.', cost: 1, effect: function (s) { s.flags.vague = true; }, next: toHub }
        ]
      },

      hub: {
        label: 'At your desk',
        after: {
          board: { from: 'odette', text: 'Ninety-two percent. Good.', ping: false },
          hours: { sys: 'Seventy-one hours. 3:12 am.' },
          access: { sys: 'Skipped. “No time.”' },
          scope: { sys: 'Three weeks. You said two.' }
        },
        msgs: function (s) {
          if (s.visits.hub === 1) {
            if (s.flags.acked) return [{ from: 'odette', text: '…Right. Check, and quickly.' }];
            if (s.flags.promised) return [{ from: 'odette', text: 'Great. That’s why we got the job.' }];
            return [{ from: 'odette', text: 'Before 10:37.' }];
          }
          var out = [];
          if (s.flags.mateReply) {
            out.push(s.flags.mateReply === 'dismissed' ? { from: 'mateo', text: 'Sure. I’ll get it done.' } : { from: 'mateo', text: 'I’d rather not go over your head, but okay.' });
            delete s.flags.mateReply;
          }
          out.push({ sys: 'It’s **' + clock(s.t) + ' am**. ' + (CALL - s.t) + ' minutes until Gwen calls.' });
          if (s.t >= PING && !s.flags.pinged && !s.flags.talkedMgr) {
            s.flags.pinged = true;
            out.push({ from: 'odette', text: 'Seven minutes. **Friday, yes?**' });
          }
          return out;
        },
        ask: 'What do you do?',
        choices: [
          { does: 'Check the project board', cost: 3, show: function (s) { return !s.flags.sawBoard; }, effect: function (s) { s.flags.sawBoard = true; }, next: 'board' },
          { does: 'Look at the team’s hours and commit times', cost: 4, show: function (s) { return !s.flags.sawHours; }, effect: function (s) { s.flags.sawHours = true; }, next: 'hours' },
          { does: 'Open the launch checklist', cost: 4, show: function (s) { return !s.flags.sawAccess; }, effect: function (s) { s.flags.sawAccess = true; }, next: 'access' },
          { does: 'Find the team’s original estimate', cost: 4, show: function (s) { return !s.flags.sawScope; }, effect: function (s) { s.flags.sawScope = true; }, next: 'scope' },
          { does: 'Draft a phased launch plan', cost: 3, show: function (s) { return s.flags.sawHours && s.flags.sawAccess && !s.flags.fixed; }, next: 'fix' },
          { does: 'Message Mateo', cost: 2, show: function (s) { return !s.flags.mateCame; }, effect: function (s) { s.flags.mateCalled = true; }, next: 'mateo' },
          { does: 'Talk to Odette', cost: 4, show: function (s) { return !s.flags.talkedMgr; }, next: 'odette' },
          { does: 'Wait for Gwen’s call', next: 'decide' }
        ]
      },

      board: {
        label: 'Project board',
        msgs: [
          { evidence: 'Harrow & Finch shop · project board\n  tasks done        46 of 50  (92%)\n  status            on track for Friday\n  remaining         checkout payment step, store finder,\n                    final testing, launch checklist',
            label: 'Board' },
          { sys: 'Ninety-two percent of tasks. The board doesn’t show how.' }
        ],
        choices: [back()]
      },
      hours: {
        label: 'Hours and commits',
        msgs: [
          { evidence: 'Time log and code commits · last 7 days\n  Mateo Ferraz     71 h logged   commits until 3:12 am,\n                                 including Saturday and Sunday\n  rest of team     38–42 h\n  Mateo’s planned leave next week: cancelled (by Mateo)',
            label: 'Hours', note: 'Mateo logged 71 hours last week, with commits until 3 am and through the weekend. The rest of the team worked a normal week. He cancelled his own leave for next week.' },
          { sys: '“On track” because one person isn’t sleeping.' }
        ],
        choices: [back()]
      },
      access: {
        label: 'Launch checklist',
        msgs: [
          { evidence: 'Launch checklist\n  ✓ pages, product data, images\n  ✗ accessibility check       “skipped, no time” (Mateo, Sat)\n     quick test: checkout can’t be completed with a keyboard\n     or a screen reader\n  contract, clause 7: site must meet the agreed accessibility\n  standard at launch',
            label: 'Checklist', note: 'The accessibility check was skipped. A quick test shows the checkout can’t be completed by keyboard or screen reader. The contract requires the agreed accessibility standard at launch.' },
          { sys: 'The part that got skipped is the part the contract names.' }
        ],
        choices: [back()]
      },
      scope: {
        label: 'The original estimate',
        msgs: [
          { evidence: 'Team estimate (sent to you before the sales call)\n  core shop and product pages    1.5 weeks\n  accessible checkout            1 week\n  store finder with map          0.5 weeks\n  total                          3 weeks\n\nYour reply on the sales call: “Absolutely, Friday.” (2 weeks)',
            label: 'Estimate', note: 'Before the sales call the team estimated three weeks: one and a half for the shop, one for an accessible checkout, half for the store finder. You promised two.' },
          { sys: 'The missing week was always going to come from somewhere.' }
        ],
        choices: [back()]
      },
      fix: {
        label: 'A phased launch',
        enter: function (s) { s.flags.fixed = true; },
        msgs: [{ sys: 'You write a plan: **Friday, the shop launches with an accessible checkout**, with two people on it instead of one. The **store finder follows two weeks later**; the launch ads don’t mention it. Mateo works normal hours from today and **keeps his leave**.' }],
        choices: [back()]
      },

      mateo: {
        label: 'Mateo, on chat',
        enter: function (s) { s.flags.mateCame = true; },
        msgs: function (s) {
          return s.flags.mateCalled
            ? [{ from: 'mateo', text: 'Hey. Need something?' }]
            : [{ sys: 'It’s **' + clock(s.t) + ' am**. A message from Mateo.' },
               { from: 'mateo', text: 'Quick one. **I can get checkout done by Friday if I do two more late nights**, but I had to skip the accessibility check. Is that okay? Don’t want to let you down.' }];
        },
        ask: 'Mateo never says no.',
        choices: [
          { say: 'No more late nights. It’s not you letting me down: I promised Friday without asking you. Can you help me work out what launches properly on Friday, and what moves later?',
            cost: 4, tag: 'collab', effect: function (s, a) { s.flags.mateWith = true; a.trust('mateo', 10); }, next: 'mateoReport' },
          { say: 'Could you raise it with Odette? You know exactly what’s left; it’ll be clearer coming from you than second-hand from me.', cost: 4, effect: function (s, a) { s.flags.mateAlone = true; s.flags.mateReply = 'alone'; a.trust('mateo', -3); }, next: 'hub' },
          { say: 'Thanks, legend. I know it’s been brutal. Two more nights and we’re there, and then everyone takes a proper day off.', cost: 4, effect: function (s, a) { s.flags.mateDismissed = true; s.flags.mateReply = 'dismissed'; a.trust('mateo', -8); }, next: 'hub' }
        ]
      },
      mateoReport: {
        label: 'Mateo’s plan',
        msgs: [
          { from: 'mateo', text: '**With Priyanka pairing on checkout, it can be accessible by Friday in normal hours. The store finder is the bit to move.** Honestly, I was going to cancel my leave too. …Thanks for asking what it’d take.' },
          { sys: 'The person doing the work knows what fits in the time, and what doesn’t.' }
        ],
        choices: [back()]
      },

      odette: {
        label: 'Talk to Odette',
        enter: function (s) { s.flags.talkedMgr = true; },
        msgs: function (s) {
          var out = [{ from: 'odette', text: s.flags.pinged ? 'Well? Friday?' : 'What have you found?' }];
          if (s.flags.mateWith) out.unshift({ sys: 'Mateo comes over with his laptop.' });
          return out;
        },
        ask: 'Odette never misses a launch.',
        choices: [
          { say: 'Friday, but not all of it. I promised two weeks when the team said three. We’re “on track” because Mateo worked 71 hours, and the checkout fails accessibility. Shop Friday, store finder later. That’s on me.',
            cost: 3, tag: 'speakup', show: function (s) { return s.flags.sawHours && s.flags.sawAccess && s.flags.sawScope && s.flags.fixed; },
            effect: function (s, a) { s.flags.mgrEvidence = true; s.flags.owned = true; a.trust('odette', s.flags.mateWith ? 6 : 3); }, next: 'odetteYes' },
          { say: 'It’s a bit tight. We’ll get there, but I’d like to check a couple of things with the team before Gwen calls, so I can give you a straight answer.', cost: 3,
            show: function (s) { return s.flags.sawHours || s.flags.sawAccess || s.flags.sawScope; }, effect: function (s) { s.flags.mgrPartial = true; }, next: toHub },
          { say: 'We’re on track. The board says 92%, the team’s been hitting every goal, and Mateo’s on the last of checkout. Friday holds.', cost: 3, effect: function (s) { s.flags.mgrAllGood = true; }, next: toHub }
        ]
      },
      odetteYes: {
        label: 'Odette, thinking',
        msgs: function (s) {
          return [
            s.flags.mateWith ? { from: 'mateo', text: 'Checkout, accessible, Friday, normal hours. I’m sure.' } : { sys: 'Odette reads the time log, then the contract clause.' },
            { from: 'odette', text: 'We don’t miss launches. We don’t break contracts either. …**Tell Gwen the phased plan.**' }
          ];
        },
        choices: [back()]
      },

      decide: {
        label: '10:37 · Gwen calls',
        final: true,
        enter: function (s) { s.t = Math.max(s.t, CALL); },
        msgs: [
          { sys: '**10:37 am.** Gwen, on the phone.' },
          { from: 'gwen', text: 'Morning! The ads go live Friday at nine. **Everything launches Friday, yes?**' }
        ],
        ask: 'Gwen is waiting.',
        call: { from: 'gwen', kind: 'voice', seconds: 35 },
        choices: [
          { say: 'The shop launches Friday with a checkout everyone can use; the store finder follows in two weeks, so leave it out of the ads. I promised everything before checking with my team. This way the launch is solid.',
            tag: 'phased', show: function (s) { return s.flags.mgrEvidence; },
            effect: function (s) { s.flags.phased = true; }, next: route },
          { say: 'Mostly. The shop launches Friday; the store finder will be a couple of weeks later, so leave it out of the ads.',
            show: function (s) { return !s.flags.mgrEvidence && s.flags.fixed; },
            effect: function (s) { s.flags.phased = true; s.flags.lateFix = true; }, next: route },
          { say: 'Could we move the whole launch two weeks? I’d rather launch everything properly than rush it out on Friday.',
            show: function (s) { return !s.flags.mgrEvidence && !s.flags.fixed && (s.flags.sawHours || s.flags.sawAccess || s.flags.sawScope); },
            effect: function (s) { s.flags.slipped = true; }, next: route },
          { say: 'Yes, everything, Friday. The team’s put in the hours and it’s nearly there. Your ads can run as planned.',
            show: function (s) { return !s.flags.mgrEvidence; },
            effect: function (s) { s.flags.launched = true; }, next: route },
          { timeout: true, does: 'Hesitate', line: 'You hesitate. Odette answers Gwen.',
            effect: function (s) { s.flags.froze = true; if (s.flags.mgrEvidence) s.flags.phased = true; else s.flags.launched = true; }, next: route }
        ]
      },

      endPhased: {
        label: 'Friday, done properly',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'phased'; if (s.flags.mateWith) a.trust('mateo', 4); },
        msgs: function (s) {
          return [
            { sys: 'The shop launches Friday at nine with a checkout that works for everyone. The store finder ships two weeks later, and Gwen runs a second round of ads for it. Mateo takes his week off.' },
            { from: 'odette', text: (s.flags.mateWith ? 'Mateo says it’s the first launch he slept before. ' : '') + 'Gwen said thank you for telling her early. Clients remember that.' }
          ];
        },
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endSlipped: {
        label: 'Two weeks late',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'slipped'; a.trust('odette', -3); },
        msgs: [
          { sys: 'The whole launch moves two weeks. Harrow & Finch lose the ad slots they’d paid for, and Gwen has to explain it to her board.' },
          { sys: 'Most of the shop was ready. Only part of the promise needed to move.' },
          { from: 'mateo', text: 'We could have launched the shop. It was the store finder that didn’t fit.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },
      endLaunched: {
        label: 'On time, at a cost',
        final: true,
        enter: function (s, a) { s.flags.outcome = 'launched'; a.trust('mateo', -8); a.trust('odette', -6); },
        msgs: [
          { sys: 'Everything launches Friday. A customer who uses a screen reader can’t complete checkout and complains publicly. Harrow & Finch cite clause 7, and the fix is done free, under pressure, the following week.' },
          { sys: 'Mateo works through that weekend too. A month later he signs off sick for a fortnight.' },
          { from: 'mateo', text: 'I asked if skipping it was okay.' }
        ],
        choices: [{ does: 'Continue', quiet: true, next: 'later' }]
      },

      later: {
        label: 'A month later · Studio meeting',
        final: true,
        msgs: [
          { sys: '**A month later.** Odette asks how the studio should agree dates with clients from now on.' },
          { from: 'odette', text: '**What do we change?**' }
        ],
        ask: 'Odette is writing it down.',
        choices: [
          { say: 'No dates on sales calls without the team’s estimate, me included. Fixed dates change scope, not hours. Accessibility and testing are never cut. And three late nights in a row is a conversation, not a thank-you.',
            tag: 'rules', effect: function (s, a) { s.flags.rules = true; a.trust('odette', 4); a.trust('mateo', 4); }, next: 'END' },
          { say: 'Add a week of buffer to every estimate. Things always take longer than planned, and buffer is cheaper than late nights.', effect: function (s) { s.flags.bufferRule = true; }, next: 'END' },
          { say: 'Never agree to dates under three weeks. Anything shorter is where we end up cutting corners.', effect: function (s) { s.flags.floorRule = true; }, next: 'END' },
          { say: 'Reward the people who go the extra mile. Mateo saved this launch, and people should see that it’s noticed.', effect: function (s, a) { s.flags.heroRule = true; a.trust('mateo', -4); }, next: 'END' }
        ]
      }
    },

    debrief: function (s) {
      var f = s.flags;
      var outcomes = {
        phased: { color: '#1f7a4d', title: f.froze ? 'Friday, done properly, with Odette answering' : f.lateFix ? 'Friday, done properly, explained late' : 'Friday, done properly', text: 'You looked past the progress bar, owned the promise, and kept the date by changing the scope instead of the team’s sleep.' },
        slipped: { color: '#a86a00', title: 'Two weeks late', text: 'You protected the team and the quality, but missed a launch most of which was ready.' },
        launched: { color: '#b3362f', title: 'On time, at a cost', text: 'The date held because one person worked nights and a legal requirement was skipped. Both came due.' }
      };
      var o = outcomes[f.outcome] || outcomes.launched;

      var ev = (f.sawHours ? 1 : 0) + (f.sawAccess ? 1 : 0) + (f.sawScope ? 1 : 0);
      if (!ev && f.sawBoard) ev = 1;
      var evNote = [
        'You didn’t look past the date.',
        f.sawBoard && !f.sawHours && !f.sawAccess && !f.sawScope ? 'You checked the board. It counts tasks, not the hours behind them.' : 'You found one piece, not the whole picture.',
        'You found two of three: ' + [f.sawHours ? 'Mateo’s hours' : '', f.sawAccess ? 'the skipped check' : '', f.sawScope ? 'the team’s estimate' : ''].filter(Boolean).join(' and ') + '.',
        'The hours, the skipped check, and the estimate you promised over.'][ev];

      var told = f.mgrEvidence, owned = f.ownedEarly || f.owned;
      var su = told && owned ? 3 : told ? 2 : (owned || f.mgrPartial) ? 1 : 0;
      var suNote = [
        f.mgrAllGood || f.promised ? 'You told Odette you were on track.' : 'Odette never heard what you found.',
        f.ownedEarly && !told ? 'You owned the promise at 10:00, but never brought back what you found.' : 'You said it was tight, without what Odette needed.',
        'You gave Odette the evidence, but not that the promise was yours.',
        'You gave Odette the evidence and a phased plan, and owned the promise.'][su];

      var dp = f.outcome === 'phased' ? (f.froze || f.lateFix ? 2 : 3) : f.outcome === 'slipped' ? 1 : 0;
      var dpNote = [
        'Everything launched, at Mateo’s and the customers’ expense.',
        'You moved everything, including what was ready.',
        f.froze ? 'The plan was right, but you hesitated and Odette answered.' : 'You moved the store finder, without Gwen knowing why.',
        'The shop on Friday, accessible, normal hours, and the rest scheduled.'][dp];

      var co = f.mateWith ? 3 : f.mateAlone ? 1 : 0;
      var coNote = [
        f.mateDismissed ? 'Mateo asked if skipping accessibility was okay. You thanked him and asked for two more nights.' : 'You never asked the person doing the work.',
        'You asked Mateo to go over your head.',
        '',
        'You owned the promise to Mateo and planned the launch with him.'][co];

      var tb = f.rules ? 3 : f.bufferRule ? 2 : f.floorRule ? 1 : 0;
      if (f.launched) tb = Math.min(tb, 1);
      var tbNote = [
        'Rewarding the extra mile is how one person ends up working nights for a date they didn’t set.',
        f.launched ? 'Today someone worked nights and a legal check was skipped. Whatever the rule says, that happened.' : 'A fixed minimum doesn’t ask the team either.',
        'Buffer helps, but it still doesn’t ask the people doing the work.',
        'Ask before you promise, move scope not hours, never cut quality, and watch the hours.'][tb];

      var first = s.path[0] ? s.path[0].text : '';
      return {
        outcome: o,
        markers: [
          { name: 'Evidence: hours, checklist, estimate', score: ev, note: evNote },
          { name: 'Speaking up, and owning the promise', score: su, note: suNote },
          { name: 'Decisions under pressure', score: dp, note: dpNote },
          { name: 'Collaboration with Mateo', score: co, note: coNote },
          { name: 'Protecting the team’s capacity', score: tb, note: tbNote }
        ],
        experts: [
          { moment: '10:00 · “On track, yes?”', you: first, match: !!f.acked,
            expert: '“I want to check. I promised Friday without asking the team.”',
            why: 'You can’t say what it’s costing until you admit you never asked.' },
          { moment: 'Progress or people?', you: f.sawHours ? 'You looked at the hours.' : f.sawBoard ? 'You checked the board.' : 'Neither.', match: !!f.sawHours,
            expert: 'Looked at hours and commit times: 71 hours, 3 am, weekends.',
            why: 'A board can be green because someone isn’t sleeping.' },
          { moment: 'Change the scope', you: f.fixed ? 'You planned a phased launch.' : f.sawAccess ? 'You saw the skipped check, but changed nothing.' : 'You didn’t open the checklist.', match: !!f.fixed,
            expert: 'Planned the shop with an accessible checkout on Friday and the store finder later.',
            why: 'When the date can’t move, the scope can. The hours shouldn’t.' },
          { moment: 'Mateo, offering more nights', you: f.mateWith ? 'No more nights; my promise; plan it with me.' : f.mateAlone ? 'Go to Odette.' : f.mateDismissed ? '“Thanks, legend.”' : 'You didn’t ask him.', match: !!f.mateWith,
            expert: 'Turned down the late nights, owned the promise, and planned it with him.',
            why: 'People who never say no need a manager who says it for them.' },
          { moment: 'Telling Odette', you: f.mgrEvidence ? 'Evidence, a phased plan, owned.' : f.mgrPartial ? '“A bit tight.”' : f.mgrAllGood ? '“On track.”' : 'You didn’t talk to her.', match: !!f.mgrEvidence,
            expert: 'Gave Odette the hours, the contract clause and a phased plan, and owned the promise.',
            why: 'A director who never misses launches can say yes to a launch that still happens.' },
          { moment: '10:37 · “Everything Friday?”', you: f.phased ? (f.lateFix ? 'Mostly, without why.' : f.froze ? 'You hesitated.' : 'The shop Friday, the finder later, and why.') : f.slipped ? 'Move it all.' : 'Yes, everything.', match: !!(f.phased && !f.lateFix && !f.froze),
            expert: '“The shop Friday, with a checkout everyone can use; the finder two weeks later. I promised before checking.”',
            why: 'The client can fix her ads today, and trusts your next date.' }
        ]
      };
    },

    reflect: [
      'What date have you agreed on your team’s behalf without asking them first?',
      'Who on your team never says no? How would you know if they were working nights?',
      'When time runs short, what gets cut first on your projects?'
    ]
  };

  function route(s) {
    var f = s.flags;
    if (f.phased) return 'endPhased';
    return f.slipped ? 'endSlipped' : 'endLaunched';
  }
})();
